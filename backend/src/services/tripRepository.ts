import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { HttpError } from '../middleware/errorHandler';
import { generateTrip, type GenerateTripInput } from './tripPlanner';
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

/** Writes the plan to the normalised tables and the JSON snapshot. */
function toCreateData(trip: Trip, input: GenerateTripInput, userId: string): Prisma.TripCreateInput {
  const snapshot = JSON.parse(JSON.stringify(trip)) as Prisma.InputJsonValue;

  return {
    id: trip.id,
    user: { connect: { id: userId } },
    destination: { connect: { id: trip.destinationId } },
    origin: { connect: { id: input.originId } },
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
    ...(trip.accommodation ? { chosenHotel: { connect: { id: trip.accommodation.id } } } : {}),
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

export async function createTrip(userId: string, input: GenerateTripInput): Promise<Trip> {
  const trip = await generateTrip(input);
  await prisma.trip.create({ data: toCreateData(trip, input, userId) });
  return trip;
}

function notFound(id: string): HttpError {
  return new HttpError(404, `Trip "${id}" was not found`, 'TRIP_NOT_FOUND');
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
    select: { status: true, createdAt: true },
  });
  if (!existing) throw notFound(id);

  const generated = await generateTrip(input);
  const trip: Trip = {
    ...generated,
    id,
    status: existing.status === 'saved' ? 'saved' : 'planned',
    createdAt: existing.createdAt.toISOString(),
  };

  await prisma.$transaction([
    prisma.trip.delete({ where: { id } }),
    prisma.trip.create({ data: toCreateData(trip, input, userId) }),
  ]);
  return trip;
}

export async function deleteTrip(userId: string, id: string): Promise<void> {
  const result = await prisma.trip.deleteMany({ where: { id, userId } });
  if (result.count === 0) throw notFound(id);
}
