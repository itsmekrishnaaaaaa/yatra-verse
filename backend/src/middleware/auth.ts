import type { NextFunction, Request, Response } from 'express';
import { verifyToken } from '../services/authService';
import { HttpError } from './errorHandler';

function bearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return null;
  return header.slice('Bearer '.length).trim() || null;
}

/** Rejects the request unless it carries a valid token; sets `res.locals.userId`. */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = bearerToken(req);
  const userId = token ? verifyToken(token) : null;
  if (!userId) {
    next(new HttpError(401, 'Please sign in to continue', 'UNAUTHENTICATED'));
    return;
  }
  res.locals.userId = userId;
  next();
}

export function currentUserId(res: Response): string {
  const userId: unknown = res.locals.userId;
  if (typeof userId !== 'string') {
    throw new HttpError(401, 'Please sign in to continue', 'UNAUTHENTICATED');
  }
  return userId;
}
