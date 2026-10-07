import { type Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { HttpError } from '../middleware/errorHandler';
import { generateTrip, type GenerateTripInput } from './tripPlanner';
import { cityIdFor, planTripWithAi, type AiTripInput, type PlaceRef } from './aiTripPlanner';
import type { Trip, TripStatus, UpcomingTrip } from '../../../shared/types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_MS = 86_400_000;

function utcDate(iso: string): Date {
  return new Date(`${iso}T00:00:00.000Z`);
}

function formatRange(start: Date, end: Date): string {
  const s = `${start.getUTCDate()} ${MONTHS[start.getUTCMonth()]}`;
  const e = `${end.getUTCDate()} ${MONTHS[end.getUTCMonth()]} ${end.getUTCFullYear()}`;
  return `${s} – ${e}`;
}

function money(amount: number, currency: string): string {
  return `${Math.round(amount).toLocaleString('en-AU')} ${currency}`;
}

type CityRefs = {
  originCityId: string;
  /** Only catalog hotels have rows; AI-suggested hotels live in the snapshot. */
  chosenHotelId: string | null;
};

/** Writes the plan to the normalised tables and the JSON snapshot. */
function toCreateData(trip: Trip, refs: CityRefs, userId: string): Prisma.TripCreateInput {
  const snapshot = JSON.parse(JSON.stringify(trip)) as Prisma.InputJsonValue;

  return {
    id: trip.id,
    user: { connect: { id: userId } },
    destination: { connect: { id: trip.destinationId } },
    origin: { connect: { id: refs.originCityId } },
    destinationName: trip.destinationName,
    originName: trip.originName,
    startDate: utcDate(trip.startDate),
    endDate: utcDate(trip.endDate),
    adults: trip.travellers.adults,
    children: trip.travellers.children,
    currency: trip.budget.currency,
    totalBudget: trip.budget.total,
    status: trip.status,
    coverColor: trip.coverColor,
    createdAt: new Date(trip.createdAt),
    ...(refs.chosenHotelId ? { chosenHotel: { connect: { id: refs.chosenHotelId } } } : {}),
    plan: snapshot,
    preferences: {
      create: {
        interests: trip.preferences.interests,
        accommodation: trip.preferences.accommodation,
        food: trip.preferences.food,
        activityLevel: trip.preferences.activityLevel,
        travelStyles: trip.preferences.travelStyles,
        transport: trip.preferences.transport,
        spending: trip.preferences.spending,
        notes: trip.preferences.notes,
      },
    },
    days: {
      create: trip.days.map((day) => ({
        dayIndex: day.index,
        date: utcDate(day.date),
        area: day.area,
        summary: day.summary,
        items: {
          create: day.items.map((item, position) => ({
            position,
            kind: item.kind,
            title: item.title,
            subtitle: item.subtitle,
            startTime: item.startTime,
            endTime: item.endTime,
            area: item.area,
            placeName: item.place?.name,
            lat: item.place?.lat,
            lng: item.place?.lng,
            estimatedCost: item.estimatedCost,
            locked: item.locked ?? false,
          })),
        },
      })),
    },
    budgetAllocations: {
      create: trip.budget.lines.map((line) => ({
        category: line.category,
        amount: line.amount,
        share: line.share,
        trimmed: line.trimmed,
      })),
    },
  };
}

function catalogRefs(trip: Trip, input: GenerateTripInput): CityRefs {
  return { originCityId: input.originId, chosenHotelId: trip.accommodation?.id ?? null };
}

export async function createTrip(userId: string, input: GenerateTripInput): Promise<Trip> {
  const trip = await generateTrip(input);
  await prisma.trip.create({ data: toCreateData(trip, catalogRefs(trip, input), userId) });
  return trip;
}

function notFound(id: string): HttpError {
  return new HttpError(404, `Trip "${id}" was not found`, 'TRIP_NOT_FOUND');
}

// --- AI plan drafts ---------------------------------------------------------
// A generated plan is kept server-side for a day so that saving stores exactly
// what the traveller saw, without trusting a plan sent back from the client.

const DRAFT_PROVIDER = 'trip-draft';
const DRAFT_TTL_MS = 24 * 60 * 60 * 1000;

type Draft = { trip: Trip; input: AiTripInput; region: string };

export async function planAndStoreDraft(input: AiTripInput): Promise<Trip> {
  const { trip, region } = await planTripWithAi(input);
  const draft: Draft = { trip, input, region };
  await prisma.tripApiCache.create({
    data: {
      provider: DRAFT_PROVIDER,
      cacheKey: trip.id,
      payload: JSON.parse(JSON.stringify(draft)) as Prisma.InputJsonValue,
      expiresAt: new Date(Date.now() + DRAFT_TTL_MS),
    },
  });
  return trip;
}

function cityData(place: PlaceRef, region: string, coverColor: string) {
  return {
    name: place.name,
    country: place.country,
    region,
    lat: place.lat,
    lng: place.lng,
    coverColor,
    source: 'google' as const,
  };
}

/** Saves a generated plan to the user's account. Saving twice is a no-op. */
export async function saveDraft(userId: string, draftId: string): Promise<Trip> {
  const existing = await prisma.trip.findUnique({ where: { id: draftId }, select: { userId: true } });
  if (existing) {
    if (existing.userId !== userId) throw notFound(draftId);
    return getTrip(userId, draftId);
  }

  const row = await prisma.tripApiCache.findUnique({
    where: { provider_cacheKey: { provider: DRAFT_PROVIDER, cacheKey: draftId } },
  });
  if (!row || row.expiresAt < new Date()) {
    throw new HttpError(410, 'This plan has expired. Please plan the trip again to save it.', 'PLAN_EXPIRED');
  }

  const { trip: planned, input, region } = row.payload as unknown as Draft;
  const trip: Trip = { ...planned, status: 'saved' };
  const originCityId = cityIdFor(input.origin);
  const destination = cityData(input.destination, region, trip.coverColor);
  const origin = cityData(input.origin, 'Global', '#123B63');

  await prisma.$transaction([
    prisma.city.upsert({
      where: { id: trip.destinationId },
      create: { id: trip.destinationId, ...destination },
      update: {},
    }),
    prisma.city.upsert({
      where: { id: originCityId },
      create: { id: originCityId, ...origin },
      update: {},
    }),
    prisma.trip.create({ data: toCreateData(trip, { originCityId, chosenHotelId: null }, userId) }),
  ]);
  return trip;
}

function snapshotToTrip(row: { id: string; status: string; createdAt: Date; plan: Prisma.JsonValue }): Trip {
  if (!row.plan || typeof row.plan !== 'object' || Array.isArray(row.plan)) {
    throw new HttpError(500, 'Stored trip plan is unreadable', 'PLAN_CORRUPT');
  }
  return {
    ...(row.plan as unknown as Trip),
    id: row.id,
    status: row.status === 'saved' ? 'saved' : 'planned',
    createdAt: row.createdAt.toISOString(),
  };
}

// Another user's trip is reported as not found rather than forbidden, so ids
// can't be probed.
export async function getTrip(userId: string, id: string): Promise<Trip> {
  const row = await prisma.trip.findFirst({ where: { id, userId } });
  if (!row) throw notFound(id);
  return snapshotToTrip(row);
}

export type TripListFilter = {
  when?: 'upcoming' | 'past';
  status?: TripStatus;
};

export async function listTrips(userId: string, filter: TripListFilter = {}): Promise<UpcomingTrip[]> {
  const today = utcDate(new Date().toISOString().slice(0, 10));

  const rows = await prisma.trip.findMany({
    where: {
      userId,
      status: filter.status ?? { not: 'archived' },
      ...(filter.when === 'upcoming' ? { endDate: { gte: today } } : {}),
      ...(filter.when === 'past' ? { endDate: { lt: today } } : {}),
    },
    include: { destination: { select: { country: true, imageKey: true } } },
    orderBy: filter.when === 'past' ? { startDate: 'desc' } : { startDate: 'asc' },
  });

  return rows.map((row) => {
    const travellers = row.adults + row.children;
    return {
      id: row.id,
      title: `${row.destinationName} Trip`,
      destination: row.destinationName,
      country: row.destination.country,
      dates: formatRange(row.startDate, row.endDate),
      budget: money(row.totalBudget, row.currency),
      daysToGo: Math.max(0, Math.ceil((row.startDate.getTime() - today.getTime()) / DAY_MS)),
      endDate: row.endDate.toISOString().slice(0, 10),
      travellersLabel: `${travellers} ${travellers === 1 ? 'traveller' : 'travellers'}`,
      color: row.coverColor,
    };
  });
}

export async function setTripStatus(userId: string, id: string, status: TripStatus): Promise<Trip> {
  const existing = await prisma.trip.findFirst({ where: { id, userId }, select: { plan: true } });
  if (!existing) throw notFound(id);

  const plan =
    existing.plan && typeof existing.plan === 'object' && !Array.isArray(existing.plan)
      ? { ...existing.plan, status }
      : existing.plan;

  const row = await prisma.trip.update({
    where: { id },
    data: { status, plan: plan as Prisma.InputJsonValue },
  });
  return snapshotToTrip(row);
}

/**
 * Re-plans an existing trip in place (new dates, budget, hotel, preferences)
 * while keeping its id, so links and saved state survive an edit.
 */
export async function replanTrip(userId: string, id: string, input: GenerateTripInput): Promise<Trip> {
  const existing = await prisma.trip.findFirst({
    where: { id, userId },
    select: { status: true, createdAt: true, destinationCityId: true },
  });
  if (!existing) throw notFound(id);
  if (existing.destinationCityId.startsWith('g_')) {
    throw new HttpError(
      400,
      'AI-planned trips cannot be re-planned yet. Plan a new trip instead.',
      'REPLAN_UNSUPPORTED',
    );
  }

  const generated = await generateTrip(input);
  const trip: Trip = {
    ...generated,
    id,
    status: existing.status === 'saved' ? 'saved' : 'planned',
    createdAt: existing.createdAt.toISOString(),
  };

  await prisma.$transaction([
    prisma.trip.delete({ where: { id } }),
    prisma.trip.create({ data: toCreateData(trip, catalogRefs(trip, input), userId) }),
  ]);
  return trip;
}

export async function deleteTrip(userId: string, id: string): Promise<void> {
  const result = await prisma.trip.deleteMany({ where: { id, userId } });
  if (result.count === 0) throw notFound(id);
}
