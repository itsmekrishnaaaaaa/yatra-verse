import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';

// These requests are all rejected before any database or third-party call.
const app = createApp();

describe('API envelope', () => {
  it('returns a JSON error envelope for unknown routes', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: { message: 'Not found', code: 'NOT_FOUND' } });
  });

  it('serves the root descriptor as { data }', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Yatra Verse API');
  });
});

describe('auth validation', () => {
  it('rejects an invalid sign-up with 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'not-an-email', password: 'short', displayName: '' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_SIGNUP');
  });

  it('rejects a short password with a readable message', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'a@example.com', password: 'short', displayName: 'A' });
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('Password must be at least 8 characters');
  });

  it('requires a token for protected routes', async () => {
    const missing = await request(app).get('/api/auth/me');
    expect(missing.status).toBe(401);
    expect(missing.body.error.code).toBe('UNAUTHENTICATED');

    const forged = await request(app).get('/api/trips').set('Authorization', 'Bearer not-a-real-token');
    expect(forged.status).toBe(401);
  });
});
