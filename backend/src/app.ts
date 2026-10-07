import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { authRouter } from './routes/auth';
import { destinationsRouter } from './routes/destinations';
import { healthRouter } from './routes/health';
import { mapsRouter } from './routes/maps';
import { tripsRouter } from './routes/trips';
import { errorHandler, notFound } from './middleware/errorHandler';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.corsOrigins }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/', (_req, res) => {
    res.json({ data: { name: 'Yatra Verse API', docs: '/health' } });
  });

  app.use('/health', healthRouter);
  app.use('/api/destinations', destinationsRouter);
  app.use('/api/places', destinationsRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/trips', tripsRouter);
  app.use('/api/maps', mapsRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
