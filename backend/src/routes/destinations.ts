import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../middleware/errorHandler';
import { getCityContent, listPopularDestinations, searchCities } from '../services/destinationService';

export const destinationsRouter = Router();

destinationsRouter.get(
  '/popular',
  asyncHandler(async (_req, res) => {
    const data = await listPopularDestinations();
    res.json({ data });
  }),
);

destinationsRouter.get(
  '/search',
  asyncHandler(async (req, res) => {
    const parsed = z.object({ q: z.string().optional().default('') }).safeParse(req.query);
    if (!parsed.success) {
      throw new HttpError(400, 'Invalid search query', 'INVALID_QUERY');
    }
    const data = await searchCities(parsed.data.q);
    res.json({ data });
  }),
);

destinationsRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = typeof req.params.id === 'string' ? req.params.id : req.params.id?.[0];
    if (!id) throw new HttpError(400, 'City id is required', 'INVALID_CITY_ID');
    const data = await getCityContent(id);
    res.json({ data });
  }),
);
