# Yatra Verse

Budget-first travel planning. A traveller picks a destination, dates, travellers, budget and interests; the app
returns a day-by-day itinerary, a hotel, a map, and a budget breakdown they can save to their account.

> Status: MVP in active development. This README describes the code as it is today. Full handover documentation
> (architecture, deployment, operations, provider accounts) is produced in a later phase.

## Repository layout

| Path       | What it is                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------------ |
| `mobile/`  | Expo (SDK 57) app for iOS, Android and web. Expo Router, TypeScript, Zustand, react-native-maps. |
| `backend/` | Express 5 API in TypeScript. Prisma + PostgreSQL, zod validation, JWT auth.                      |
| `shared/`  | Types and deterministic engines (budget, itinerary scheduling) used by both apps.                |

`shared/` is imported by relative path; it has no `package.json` of its own and is linted and tested with the
backend toolchain.

## Requirements

- Node.js 22 LTS (see `.nvmrc`)
- PostgreSQL 14+ (local or hosted, e.g. Neon/Supabase/Railway)
- For the phone: the Expo Go app, on the same Wi-Fi network as the development machine

## Setup

```bash
npm run setup                          # installs root, backend and mobile dependencies
cp backend/.env.example backend/.env   # then fill in DATABASE_URL and AUTH_SECRET at minimum
cp mobile/.env.example mobile/.env
npm --prefix backend run prisma:migrate
npm --prefix backend run db:seed       # seeds the destination catalog
```

## Running

```bash
npm run dev:api      # API on http://localhost:4000 (GET /health)
npm run dev:mobile   # Expo dev server; scan the QR code with Expo Go, or press w for web
```

On a physical phone the app automatically uses the development machine's LAN address when `EXPO_PUBLIC_API_URL`
points at `localhost`/`127.0.0.1`.

## Environment

Backend (`backend/.env`, validated at boot in `backend/src/config/env.ts`):

| Variable                 | Required | Purpose                                                                    |
| ------------------------ | -------- | -------------------------------------------------------------------------- |
| `DATABASE_URL`           | yes      | PostgreSQL connection string                                               |
| `AUTH_SECRET`            | yes      | Signs login tokens; 32+ characters. Changing it signs everyone out         |
| `AI_API_KEY`             | for now  | Google Gemini key. Trip planning currently requires it (see Known gaps)    |
| `AI_MODEL`               | no       | Primary Gemini model                                                       |
| `AI_FALLBACK_MODEL`      | no       | Used when the primary model is overloaded, out of quota or times out       |
| `GOOGLE_MAPS_API_KEY`    | no       | Places API (New) + Routes API, server-side only. Improves place resolution |
| `CORS_ORIGINS`           | no       | Comma-separated allow-list; `*` in development                             |
| `PORT`, `NODE_ENV`       | no       | Defaults: `4000`, `development`                                            |
| `API_CACHE_TTL_SECONDS`  | no       | Provider response cache lifetime                                           |
| `AUTH_TOKEN_TTL_DAYS`    | no       | Login token lifetime                                                       |
| `BOOKING_API_KEY`, `...` | no       | Reserved for a future accommodation provider; unused today                 |

Mobile (`mobile/.env`): `EXPO_PUBLIC_API_URL`, the API base URL. Values prefixed `EXPO_PUBLIC_` are bundled into the
app and must never contain secrets.

`.env` files are gitignored. Never commit real keys.

## Quality checks

```bash
npm run check          # format:check + typecheck + lint + test (what CI runs)
npm run format         # apply Prettier
npm test               # Vitest (backend + shared), hermetic: no database or provider calls
```

CI (`.github/workflows/ci.yml`) runs the same checks on every push to `main` and on pull requests.

End-to-end scripts against a running API and database (they create and delete their own test users):

```bash
cd backend
npx tsx scripts/authCheck.ts     # sign-up/login and per-user trip isolation
npx tsx scripts/aiTripCheck.ts   # AI plan -> save -> list -> reopen -> delete (uses one Gemini call)
npx tsx scripts/mapsProbe.ts     # which Google Maps Platform APIs the configured key can reach
```

## Known gaps (tracked for upcoming phases)

- No keyless demo mode yet: planning calls Gemini. A demo provider backed by the seeded catalog is planned.
- Money values are not yet labelled by source (live / estimate / AI / demo), and the AI and catalog planners are
  separate code paths.
- Some UI imagery is placeholder stock photography; see `THIRD_PARTY_NOTICES.md`.
- App identifiers (`com.yatraverse.app`) are placeholders until the store accounts are set up.

## Third-party software and assets

See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
