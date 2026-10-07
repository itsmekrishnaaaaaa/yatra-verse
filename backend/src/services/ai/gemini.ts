import { env } from '../../config/env';
import { HttpError } from '../../middleware/errorHandler';

// The primary model gets a shorter leash so a hung or overloaded request still
// leaves time for the fallback before the app's 120 s request timeout.
const PRIMARY_TIMEOUT_MS = 50_000;
const FALLBACK_TIMEOUT_MS = 60_000;
const MAX_ATTEMPTS = 2;
// Gemini returns 503 when overloaded; it usually clears within seconds.
const RETRYABLE = new Set([500, 503]);

type JsonSchema = Record<string, unknown>;

type GeminiResponse = {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
};

/** A failure worth retrying on the fallback model rather than surfacing. */
class ModelUnavailable extends Error {
  constructor(readonly status: number) {
    super(`model unavailable (${status})`);
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Asks Gemini for JSON matching `schema` and returns it parsed. Falls back to
 * `AI_FALLBACK_MODEL` when the primary model is overloaded, out of quota or
 * hangs. The schema is enforced by the API, but callers should still validate.
 */
export async function generateJson<T>(
  prompt: string,
  schema: JsonSchema,
  options: { system?: string } = {},
): Promise<T> {
  const apiKey = env.ai.apiKey;
  if (!apiKey) throw new HttpError(503, 'AI planning is not configured on the server', 'AI_NOT_CONFIGURED');

  const body = JSON.stringify({
    ...(options.system ? { systemInstruction: { parts: [{ text: options.system }] } } : {}),
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseJsonSchema: schema,
      temperature: 0.7,
      thinkingConfig: { thinkingLevel: 'low' },
    },
  });

  const models = [env.ai.model];
  if (env.ai.fallbackModel && env.ai.fallbackModel !== env.ai.model) models.push(env.ai.fallbackModel);

  let lastStatus = 0;
  for (const [index, model] of models.entries()) {
    const timeoutMs = index === 0 ? PRIMARY_TIMEOUT_MS : FALLBACK_TIMEOUT_MS;
    try {
      return await callModel<T>(model, apiKey, body, timeoutMs);
    } catch (err) {
      if (!(err instanceof ModelUnavailable)) throw err;
      lastStatus = err.status;
      const next = models[index + 1];
      console.warn(`[gemini] ${model} unavailable (${err.status})${next ? `, falling back to ${next}` : ''}`);
    }
  }

  if (lastStatus === 504) {
    throw new HttpError(504, 'The AI planner took too long. Please try again.', 'AI_TIMEOUT');
  }
  if (lastStatus === 429) {
    throw new HttpError(429, 'The AI planner has reached its usage limit for now. Please try again later.', 'AI_QUOTA');
  }
  throw new HttpError(503, 'The AI planner is busy right now. Please try again in a moment.', 'AI_BUSY');
}

async function callModel<T>(model: string, apiKey: string, body: string, timeoutMs: number): Promise<T> {
  const url = `${env.ai.baseUrl}/models/${model}:generateContent`;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let res: Response;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body,
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch {
      // A hung model rarely recovers on an immediate retry.
      throw new ModelUnavailable(504);
    }

    if (RETRYABLE.has(res.status)) {
      if (attempt < MAX_ATTEMPTS) {
        await sleep(1000);
        continue;
      }
      throw new ModelUnavailable(res.status);
    }

    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      console.error(`[gemini] ${model} ${res.status}: ${detail.slice(0, 400)}`);
      // Quota is per model, and an unknown model id is a config problem; both
      // are worth trying the fallback for.
      if (res.status === 429 || res.status === 404) throw new ModelUnavailable(res.status);
      throw new HttpError(502, 'The AI planner is unavailable right now. Please try again.', 'AI_UPSTREAM');
    }

    const data = (await res.json()) as GeminiResponse;
    if (data.promptFeedback?.blockReason) {
      throw new HttpError(422, 'The AI planner could not plan this request.', 'AI_BLOCKED');
    }

    const text = data.candidates?.[0]?.content?.parts
      ?.filter((part) => !part.thought && part.text)
      .map((part) => part.text)
      .join('');
    if (!text) {
      console.error(`[gemini] ${model} empty response`, JSON.stringify(data).slice(0, 400));
      throw new HttpError(502, 'The AI planner returned an empty plan. Please try again.', 'AI_EMPTY');
    }

    try {
      return JSON.parse(text) as T;
    } catch {
      console.error(`[gemini] ${model} invalid JSON`, text.slice(0, 400));
      if (attempt < MAX_ATTEMPTS) continue;
      throw new HttpError(502, 'The AI planner returned an unreadable plan. Please try again.', 'AI_BAD_JSON');
    }
  }

  throw new ModelUnavailable(503);
}
