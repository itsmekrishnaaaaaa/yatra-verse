import { env } from '../../config/env';
import { HttpError } from '../../middleware/errorHandler';

const TIMEOUT_MS = 90_000;
const MAX_ATTEMPTS = 3;
// Gemini returns 503 when overloaded and 429 when rate limited; both clear quickly.
const RETRYABLE = new Set([429, 500, 503]);

type JsonSchema = Record<string, unknown>;

type GeminiResponse = {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Asks Gemini for JSON matching `schema` and returns it parsed. The schema is
 * enforced by the API, but callers should still validate the result.
 */
export async function generateJson<T>(prompt: string, schema: JsonSchema, options: { system?: string } = {}): Promise<T> {
  const apiKey = env.ai.apiKey;
  if (!apiKey) throw new HttpError(503, 'AI planning is not configured on the server', 'AI_NOT_CONFIGURED');

  const url = `${env.ai.baseUrl}/models/${env.ai.model}:generateContent`;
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

  let lastStatus = 0;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let res: Response;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch {
      lastStatus = 504;
      if (attempt < MAX_ATTEMPTS) continue;
      throw new HttpError(504, 'The AI planner took too long. Please try again.', 'AI_TIMEOUT');
    }

    if (RETRYABLE.has(res.status) && attempt < MAX_ATTEMPTS) {
      lastStatus = res.status;
      await sleep(800 * 2 ** (attempt - 1));
      continue;
    }

    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      console.error(`[gemini] ${res.status}: ${detail.slice(0, 400)}`);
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
      console.error('[gemini] empty response', JSON.stringify(data).slice(0, 400));
      throw new HttpError(502, 'The AI planner returned an empty plan. Please try again.', 'AI_EMPTY');
    }

    try {
      return JSON.parse(text) as T;
    } catch {
      console.error('[gemini] invalid JSON', text.slice(0, 400));
      if (attempt < MAX_ATTEMPTS) continue;
      throw new HttpError(502, 'The AI planner returned an unreadable plan. Please try again.', 'AI_BAD_JSON');
    }
  }

  throw new HttpError(503, `The AI planner is busy (${lastStatus}). Please try again in a moment.`, 'AI_BUSY');
}
