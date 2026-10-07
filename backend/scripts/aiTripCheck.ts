/**
 * End-to-end check of AI planning + saving against a running API.
 * Uses one Gemini call. Cleans up its test user afterwards.
 *   npx tsx scripts/aiTripCheck.ts [destination name] [country] [lat] [lng]
 */
import { prisma } from '../src/config/prisma';
import type { Trip } from '../../shared/types';

const BASE = process.env.API_URL ?? 'http://localhost:4000';
const [, , name = 'Kathmandu', country = 'Nepal', lat = '27.7172', lng = '85.3240'] = process.argv;

async function call(method: string, path: string, body?: unknown, token?: string) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, json: text ? JSON.parse(text) : null };
}

function check(label: string, ok: boolean, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) process.exitCode = 1;
}

async function main() {
  const email = `ai.check.${Date.now()}@example.com`;
  try {
    const started = Date.now();
    const plan = await call('POST', '/api/trips/plan', {
      destination: { name, country, lat: Number(lat), lng: Number(lng) },
      origin: { name: 'Sydney', country: 'Australia', lat: -33.8688, lng: 151.2093 },
      startDate: '2026-11-12',
      endDate: '2026-11-16',
      adults: 2,
      children: 0,
      budget: 3500,
      currency: 'AUD',
      preferences: {
        interests: { culture: 'must', food: 'must', nature: 'nice' },
        accommodation: 'comfort',
        food: 'local',
        activityLevel: 'moderate',
        travelStyles: ['balanced'],
        transport: 'mixed',
        spending: 'medium',
        notes: '',
      },
    });
    check(
      'plan trip with Gemini',
      plan.status === 200,
      `${plan.status} in ${Date.now() - started} ms ${plan.status !== 200 ? JSON.stringify(plan.json) : ''}`,
    );
    if (plan.status !== 200) return;

    const trip: Trip = plan.json.data;
    const items = trip.days.flatMap((d) => d.items);
    const located = items.filter((i) => i.place);
    check('5 days returned', trip.days.length === 5, `${trip.days.length} days`);
    check(
      'places located on Google Maps',
      located.length >= items.length / 3,
      `${located.length}/${items.length} items have coordinates`,
    );
    check(
      'hotels suggested',
      trip.accommodationOptions.length >= 3,
      trip.accommodationOptions.map((h) => `${h.name} (${h.nightlyRate})`).join(', '),
    );
    check(
      'budget lines',
      trip.budget.lines.length === 6,
      `estimated ${trip.budget.estimated} of ${trip.budget.total} ${trip.budget.currency}`,
    );
    console.log('\nDay 1:', trip.days[0].summary);
    for (const item of trip.days[0].items) {
      console.log(
        `  ${item.startTime}-${item.endTime} ${item.title}${item.place ? ` @ ${item.place.lat.toFixed(4)},${item.place.lng.toFixed(4)}` : ''} (${item.estimatedCost})`,
      );
    }
    console.log();

    const reg = await call('POST', '/api/auth/register', {
      email,
      password: 'check-password-1',
      displayName: 'AI Check',
    });
    const token: string = reg.json.data.token;

    check('guest cannot save', (await call('POST', '/api/trips', { draftId: trip.id })).status === 401);
    const saved = await call('POST', '/api/trips', { draftId: trip.id }, token);
    check(
      'save draft',
      saved.status === 201,
      `${saved.status} ${saved.status !== 201 ? JSON.stringify(saved.json) : ''}`,
    );
    check('save again is a no-op', (await call('POST', '/api/trips', { draftId: trip.id }, token)).status === 201);

    const list = await call('GET', '/api/trips', undefined, token);
    check('listed in my trips', list.json.data.length === 1, JSON.stringify(list.json.data[0]));

    const opened = await call('GET', `/api/trips/${trip.id}`, undefined, token);
    check(
      'reopens identical plan',
      opened.status === 200 && opened.json.data.days[0].items[0].title === trip.days[0].items[0].title,
    );

    const rows = await prisma.trip.findUnique({
      where: { id: trip.id },
      include: { _count: { select: { days: true, budgetAllocations: true } }, destination: true },
    });
    check(
      'normalised rows written',
      rows?._count.days === 5 && rows._count.budgetAllocations === 6,
      `city ${rows?.destination.id} (${rows?.destination.region})`,
    );

    check('unsave (delete)', (await call('DELETE', `/api/trips/${trip.id}`, undefined, token)).status === 204);
    check('re-save from draft', (await call('POST', '/api/trips', { draftId: trip.id }, token)).status === 201);
  } finally {
    await prisma.trip.deleteMany({ where: { user: { email } } });
    await prisma.user.deleteMany({ where: { email } });
    await prisma.$disconnect();
  }
}

main();
