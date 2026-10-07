import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../middleware/errorHandler';
import { currentUserId, requireAuth } from '../middleware/auth';
import { getUser, login, register, updateUser } from '../services/authService';

export const authRouter = Router();

// Slows password guessing: 20 attempts per IP per 15 minutes across login and sign-up.
const credentialLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      error: { message: 'Too many attempts. Please wait a few minutes and try again.', code: 'RATE_LIMITED' },
    });
  },
});

const email = z.string().trim().email().max(254);

const registerSchema = z.object({
  email,
  // scrypt cost grows with input length, so cap it.
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  displayName: z.string().trim().min(1, 'Please enter your name').max(60),
});

const loginSchema = z.object({
  email,
  password: z.string().min(1).max(128),
});

const updateSchema = z.object({
  displayName: z.string().trim().min(1).max(60).optional(),
});

function parse<T>(schema: z.ZodType<T>, body: unknown, code: string): T {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new HttpError(400, parsed.error.issues[0]?.message ?? 'Invalid request', code);
  }
  return parsed.data;
}

authRouter.post(
  '/register',
  credentialLimiter,
  asyncHandler(async (req, res) => {
    res.status(201).json({ data: await register(parse(registerSchema, req.body, 'INVALID_SIGNUP')) });
  }),
);

authRouter.post(
  '/login',
  credentialLimiter,
  asyncHandler(async (req, res) => {
    res.json({ data: await login(parse(loginSchema, req.body, 'INVALID_LOGIN')) });
  }),
);

authRouter.get(
  '/me',
  requireAuth,
  asyncHandler(async (_req, res) => {
    res.json({ data: await getUser(currentUserId(res)) });
  }),
);

authRouter.patch(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const data = parse(updateSchema, req.body, 'INVALID_PROFILE');
    res.json({ data: await updateUser(currentUserId(res), data) });
  }),
);
