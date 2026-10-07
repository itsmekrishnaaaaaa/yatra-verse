import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public code = 'REQUEST_FAILED',
  ) {
    super(message);
  }
}

export function notFound(_req: Request, res: Response) {
  res.status(404).json({ error: { message: 'Not found', code: 'NOT_FOUND' } });
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: { message: err.message, code: err.code } });
    return;
  }

  console.error(err);
  res.status(500).json({
    error: {
      message: env.isProduction ? 'Something went wrong' : err instanceof Error ? err.message : 'Unknown error',
      code: 'INTERNAL',
    },
  });
}
