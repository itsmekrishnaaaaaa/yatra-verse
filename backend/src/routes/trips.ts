import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../middleware/errorHandler';
import { currentUserId, requireAuth } from '../middleware/auth';
import { generateTrip } from '../services/tripPlanner';
import {
  createTrip,
  deleteTrip,
  getTrip,
  listTrips,
  planAndStoreDraft,
  replanTrip,
  saveDraft,
  setTripStatus,
} from '../services/tripRepository';

export const tripsRouter = Router();

const interestLevel = z.enum(['nice', 'should', 'must', 'avoid']);
const budgetOption = z.enum([
  'cheaper-accommodation',
  'reduce-activities',
  'reduce-dining',
  'more-public-transport',
  'trim-personal',
  'increase-budget',
]);

const tripInputSchema = z.object({
  destinationId: z.string().min(1),
  originId: z.string().min(1),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  adults: z.number().int().min(1).max(20),
  children: z.number().int().min(0).max(20),
  budget: z.number().positive().max(1_000_000),
  currency: z.string().length(3),
  chosenHotelId: z.string().min(1).optional(),
  appliedOptions: z.array(budgetOption).optional(),
  preferences: z.object({
    interests: z.record(interestLevel),
    accommodation: z.string().min(1),
    food: z.string().min(1),
    activityLevel: z.string().min(1),
    travelStyles: z.array(z.string()),
    transport: z.string().min(1),
    spending: z.string().min(1),
    notes: z.string().max(500),
  }),
});

const placeRefSchema = z.object({
  placeId: z.string().min(1).max(300).optional(),
  name: z.string().trim().min(1).max(120),
  country: z.string().trim().min(1).max(120),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

const aiTripInputSchema = tripInputSchema
  .omit({ destinationId: true, originId: true, chosenHotelId: true, appliedOptions: true })
  .extend({ destination: placeRefSchema, origin: placeRefSchema });

const saveDraftSchema = z.object({ draftId: z.string().uuid() });

// Each plan is a Gemini call plus several Places lookups, so cap guest usage.
const planLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      error: { message: "You've planned a lot of trips this hour. Please try again later.", code: 'RATE_LIMITED' },
    });
  },
});

const listQuerySchema = z.object({
  when: z.enum(['upcoming', 'past']).optional(),
  status: z.enum(['planned', 'saved']).optional(),
});

const statusSchema = z.object({ status: z.enum(['planned', 'saved']) });

function parseInput(body: unknown) {
  const parsed = tripInputSchema.safeParse(body);
  if (!parsed.success) {
    throw new HttpError(400, 'Invalid trip request', 'INVALID_TRIP');
  }
  return parsed.data;
}

function idParam(value: string | string[] | undefined): string {
  const id = typeof value === 'string' ? value : value?.[0];
  if (!id) throw new HttpError(400, 'Trip id is required', 'INVALID_TRIP_ID');
  return id;
}

// AI plan for any destination. Open to guests; the plan is kept as a draft for
// a day and saved to an account with POST / { draftId }.
tripsRouter.post(
  '/plan',
  planLimiter,
  asyncHandler(async (req, res) => {
    const parsed = aiTripInputSchema.safeParse(req.body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      throw new HttpError(400, `Invalid trip request: ${issue?.path.join('.')} ${issue?.message}`, 'INVALID_TRIP');
    }
    res.json({ data: await planAndStoreDraft(parsed.data) });
  }),
);

// Preview only, from the seeded catalog: plans a trip without storing it.
tripsRouter.post(
  '/generate',
  asyncHandler(async (req, res) => {
    res.json({ data: await generateTrip(parseInput(req.body)) });
  }),
);

tripsRouter.use(requireAuth);

tripsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const parsed = listQuerySchema.safeParse(req.query);
    if (!parsed.success) throw new HttpError(400, 'Invalid trip filter', 'INVALID_QUERY');
    res.json({ data: await listTrips(currentUserId(res), parsed.data) });
  }),
);

tripsRouter.get(
  '/upcoming',
  asyncHandler(async (_req, res) => {
    res.json({ data: await listTrips(currentUserId(res), { when: 'upcoming' }) });
  }),
);

// Saves an AI draft ({ draftId }) or plans and saves a catalog trip.
tripsRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const userId = currentUserId(res);
    const draft = saveDraftSchema.safeParse(req.body);
    const trip = draft.success
      ? await saveDraft(userId, draft.data.draftId)
      : await createTrip(userId, parseInput(req.body));
    res.status(201).json({ data: trip });
  }),
);

tripsRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    res.json({ data: await getTrip(currentUserId(res), idParam(req.params.id)) });
  }),
);

// Re-plans the trip with new dates, budget, hotel or preferences.
tripsRouter.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const trip = await replanTrip(currentUserId(res), idParam(req.params.id), parseInput(req.body));
    res.json({ data: trip });
  }),
);

// Save / unsave a trip.
tripsRouter.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const parsed = statusSchema.safeParse(req.body);
    if (!parsed.success) throw new HttpError(400, 'Invalid trip status', 'INVALID_STATUS');
    const trip = await setTripStatus(currentUserId(res), idParam(req.params.id), parsed.data.status);
    res.json({ data: trip });
  }),
);

tripsRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await deleteTrip(currentUserId(res), idParam(req.params.id));
    res.status(204).end();
  }),
);
