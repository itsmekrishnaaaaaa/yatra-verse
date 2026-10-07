import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    environment: 'node',
    // Hermetic: these override anything in backend/.env so tests never call paid APIs or a real database.
    env: {
      NODE_ENV: 'test',
      TZ: 'Australia/Sydney',
      DATABASE_URL: 'postgresql://test:test@127.0.0.1:1/test',
      AUTH_SECRET: 'test-secret-that-is-at-least-32-characters-long',
      AI_API_KEY: '',
      GOOGLE_MAPS_API_KEY: '',
      BOOKING_API_KEY: '',
    },
  },
});
