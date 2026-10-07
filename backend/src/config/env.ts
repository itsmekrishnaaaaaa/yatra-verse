import 'dotenv/config';
import { z } from 'zod';

// Environment is validated once, at boot. If something is missing the process
// exits with a readable message instead of failing later at request time.

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),

  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required (see .env.example)'),

  CORS_ORIGINS: z.string().default('*'),

  // Third-party services. Optional until the matching integration is switched
  // on; each integration reports a clear "not configured" error if missing.
  GOOGLE_MAPS_API_KEY: z.string().optional(),
  BOOKING_API_KEY: z.string().optional(),
  BOOKING_PARTNER_ID: z.string().optional(),
  AI_API_KEY: z.string().optional(),
  AI_BASE_URL: z.string().optional(),
  AI_MODEL: z.string().optional(),
  AI_FALLBACK_MODEL: z.string().optional(),

  API_CACHE_TTL_SECONDS: z.coerce.number().int().positive().default(86400),

  AUTH_SECRET: z.string().min(32, 'AUTH_SECRET must be at least 32 characters (see .env.example)'),
  AUTH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(30),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `  - ${issue.path.join('.') || 'env'}: ${issue.message}`)
    .join('\n');
  console.error(`Invalid environment configuration:\n${details}\n`);
  process.exit(1);
}

const raw = parsed.data;

export const env = {
  nodeEnv: raw.NODE_ENV,
  isProduction: raw.NODE_ENV === 'production',
  port: raw.PORT,
  databaseUrl: raw.DATABASE_URL,
  /** `true` allows any origin, otherwise an explicit allow-list. */
  corsOrigins:
    raw.CORS_ORIGINS === '*'
      ? true
      : raw.CORS_ORIGINS.split(',')
          .map((origin) => origin.trim())
          .filter(Boolean),
  cacheTtlSeconds: raw.API_CACHE_TTL_SECONDS,
  auth: {
    secret: raw.AUTH_SECRET,
    tokenTtlDays: raw.AUTH_TOKEN_TTL_DAYS,
  },
  maps: {
    apiKey: raw.GOOGLE_MAPS_API_KEY || undefined,
  },
  ai: {
    apiKey: raw.AI_API_KEY,
    baseUrl: raw.AI_BASE_URL ?? 'https://generativelanguage.googleapis.com/v1beta',
    model: raw.AI_MODEL ?? 'gemini-3.8-flash',
    fallbackModel: raw.AI_FALLBACK_MODEL ?? 'gemini-flash-lite-latest',
  },
  integrations: {
    googlePlaces: Boolean(raw.GOOGLE_MAPS_API_KEY),
    booking: Boolean(raw.BOOKING_API_KEY),
    ai: Boolean(raw.AI_API_KEY),
  },
} as const;

export type Env = typeof env;
