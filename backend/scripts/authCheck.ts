/**
 * End-to-end check of auth and per-user trip scoping against a running API.
 * Creates two throwaway users, verifies isolation, then deletes them.
 *   npx tsx scripts/authCheck.ts
 */
import { prisma } from '../src/config/prisma';

const BASE = process.env.API_URL ?? 'http://localhost:4000';

async function call(method: string, path: string, body?: unknown, token?: string) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, json: text ? JSON.parse(text) : null };
}

function expect(label: string, actual: number, wanted: number) {
  const ok = actual === wanted;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label} (got ${actual}, want ${wanted})`);
  if (!ok) process.exitCode = 1;
}

async function main() {
  const stamp = Date.now();
  const alice = { email: `alice.${stamp}@example.com`, password: 'correct-horse-1', displayName: 'Alice' };
  const bob = { email: `bob.${stamp}@example.com`, password: 'battery-staple-2', displayName: 'Bob' };

  try {
    const reg = await call('POST', '/api/auth/register', alice);
    expect('register', reg.status, 201);
    expect('duplicate email', (await call('POST', '/api/auth/register', alice)).status, 409);
    expect('short password', (await call('POST', '/api/auth/register', { ...bob, password: 'short' })).status, 400);

    const login = await call('POST', '/api/auth/login', { email: alice.email.toUpperCase(), password: alice.password });
    expect('login (email case-insensitive)', login.status, 200);
    expect(
      'wrong password',
      (await call('POST', '/api/auth/login', { email: alice.email, password: 'nope-nope' })).status,
      401,
    );
    expect(
      'unknown email',
      (await call('POST', '/api/auth/login', { email: `x${stamp}@example.com`, password: 'whatever1' })).status,
      401,
    );

    const aliceToken: string = login.json.data.token;
    const me = await call('GET', '/api/auth/me', undefined, aliceToken);
    expect('me', me.status, 200);
    expect('me without token', (await call('GET', '/api/auth/me')).status, 401);
    expect('me with forged token', (await call('GET', '/api/auth/me', undefined, `${aliceToken}x`)).status, 401);
    expect('trips without token', (await call('GET', '/api/trips')).status, 401);

    const tripInput = {
      destinationId: 'tyo',
      originId: 'syd',
      startDate: '2026-11-10',
      endDate: '2026-11-14',
      adults: 2,
      children: 0,
      budget: 4000,
      currency: 'AUD',
      preferences: {
        interests: {},
        accommodation: 'hotel',
        food: 'local',
        activityLevel: 'balanced',
        travelStyles: [],
        transport: 'public',
        spending: 'balanced',
        notes: '',
      },
    };
    const created = await call('POST', '/api/trips', tripInput, aliceToken);
    expect('alice creates trip', created.status, 201);
    const tripId: string = created.json?.data?.id;

    const bobToken: string = (await call('POST', '/api/auth/register', bob)).json.data.token;
    expect('bob cannot read alice trip', (await call('GET', `/api/trips/${tripId}`, undefined, bobToken)).status, 404);
    expect(
      'bob cannot delete alice trip',
      (await call('DELETE', `/api/trips/${tripId}`, undefined, bobToken)).status,
      404,
    );
    const bobList = await call('GET', '/api/trips', undefined, bobToken);
    expect(`bob sees 0 trips (saw ${bobList.json.data.length})`, bobList.json.data.length, 0);
    const aliceList = await call('GET', '/api/trips', undefined, aliceToken);
    expect(`alice sees 1 trip (saw ${aliceList.json.data.length})`, aliceList.json.data.length, 1);
    expect('alice reads own trip', (await call('GET', `/api/trips/${tripId}`, undefined, aliceToken)).status, 200);
  } finally {
    const emails = { in: [alice.email, bob.email] };
    await prisma.trip.deleteMany({ where: { user: { email: emails } } });
    await prisma.user.deleteMany({ where: { email: emails } });
    await prisma.$disconnect();
  }
}

main();
