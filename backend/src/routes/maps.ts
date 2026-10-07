import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../middleware/errorHandler';
import { autocompleteCities, computeRoute, geocode, searchPlaces } from '../services/googleMaps';

export const mapsRouter = Router();

// Each uncached call spends Google quota, so cap per-IP usage.
mapsRouter.use(
  rateLimit({
    windowMs: 60 * 1000,
    limit: 60,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({ error: { message: 'Too many map requests. Please slow down.', code: 'RATE_LIMITED' } });
    },
  }),
);

const query = z.string().trim().min(2, 'Type at least 2 characters').max(120);
const lat = z.coerce.number().min(-90).max(90);
const lng = z.coerce.number().min(-180).max(180);
const point = z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) });

function parse<T>(schema: z.ZodType<T, z.ZodTypeDef, unknown>, input: unknown): T {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    throw new HttpError(400, parsed.error.issues[0]?.message ?? 'Invalid request', 'INVALID_QUERY');
  }
  return parsed.data;
}

mapsRouter.get(
  '/autocomplete',
  asyncHandler(async (req, res) => {
    const { q } = parse(z.object({ q: query }), req.query);
    res.json({ data: await autocompleteCities(q) });
  }),
);

mapsRouter.get(
  '/places',
  asyncHandler(async (req, res) => {
    const input = parse(
      z.object({
        q: query,
        lat: lat.optional(),
        lng: lng.optional(),
        radius: z.coerce.number().int().min(100).max(50_000).optional(),
        limit: z.coerce.number().int().min(1).max(20).default(10),
      }),
      req.query,
    );
    const near =
      input.lat !== undefined && input.lng !== undefined
        ? { lat: input.lat, lng: input.lng, radiusMeters: input.radius }
        : undefined;
    res.json({ data: await searchPlaces(input.q, near, input.limit) });
  }),
);

mapsRouter.get(
  '/geocode',
  asyncHandler(async (req, res) => {
    const { q } = parse(z.object({ q: query }), req.query);
    const place = await geocode(q);
    if (!place) throw new HttpError(404, `No location found for "${q}"`, 'LOCATION_NOT_FOUND');
    res.json({ data: place });
  }),
);

mapsRouter.post(
  '/route',
  asyncHandler(async (req, res) => {
    const input = parse(
      z.object({
        origin: point,
        destination: point,
        mode: z.enum(['drive', 'walk', 'transit', 'bicycle']).default('drive'),
      }),
      req.body,
    );
    const route = await computeRoute(input.origin, input.destination, input.mode);
    if (!route) throw new HttpError(404, `No ${input.mode} route found between these points`, 'ROUTE_NOT_FOUND');
    res.json({ data: route });
  }),
);
