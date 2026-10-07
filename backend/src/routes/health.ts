import { Router } from 'express';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { asyncHandler } from '../utils/asyncHandler';

export const healthRouter = Router();

healthRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      data: {
        ok: true,
        service: 'yatra-verse-api',
        env: env.nodeEnv,
        integrations: env.integrations,
      },
    });
  }),
);
