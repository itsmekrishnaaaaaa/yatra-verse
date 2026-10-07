import { Router } from 'express';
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
  replanTrip,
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

// Preview only: plans a trip without storing it, so guests can try the planner.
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

tripsRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    res.status(201).json({ data: await createTrip(currentUserId(res), parseInput(req.body)) });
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
