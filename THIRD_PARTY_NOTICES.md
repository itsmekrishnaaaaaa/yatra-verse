# Third-party software, assets and services

This file inventories third-party material in or used by this repository and flags items whose licence, terms or
provenance must be checked before release or transfer. It is an engineering inventory, not legal advice, and it does
not state who owns the first-party code. Ownership and transfer terms are handled separately.

Last reviewed: 2026-10-07.

## 1. Items that need action before release

| #   | Item                                    | Where                                                                                                                      | Status / what to check                                                                                                                                                                                                                                                                     |
| --- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Stock photographs (Unsplash, hotlinked) | `mobile/src/mock/covers.ts` (splash, onboarding, planning backgrounds), `mobile/src/mock/data.ts` (home destination cards) | Loaded from `images.unsplash.com` with no attribution and no record of the individual photos' licences. Replace with owned/licensed images, or confirm each photo under the Unsplash Licence and follow the Unsplash API guidelines if hotlinking continues.                               |
| 2   | Logo and app icons                      | `mobile/assets/images/` (`logo-*.png`, `icon.png`, `splash-icon.png`, `favicon.png`, `android-icon-*.png`)                 | Provenance not documented (possibly AI-generated). Confirm who created them, with what tool, and under what terms, before relying on them as a brand. `logo-glow.png` and `logo-source.png` are not referenced by the app.                                                                 |
| 3   | Expo project template                   | `mobile/` was created from `create-expo-app`                                                                               | MIT (650 Industries, Inc.). Notice reproduced in section 5. Template screens/assets have been removed; some config and boilerplate remain.                                                                                                                                                 |
| 4   | App identifiers                         | `mobile/app.json` (`com.yatraverse.app`, scheme `yatraverse`)                                                              | Placeholders. Must match the Apple/Google developer accounts that will publish the app. Check name/trademark availability for "Yatra Verse".                                                                                                                                               |
| 5   | Seeded destination catalog              | `backend/prisma/data/catalog.ts`                                                                                           | City/landmark names and coordinates described in-file as public geographic facts; hours, ratings, visit times, hotel names and nightly rates are estimates/placeholders (`isPlaceholder = true`). Confirm none of it was copied from a source whose terms forbid reuse (e.g. Google Maps). |
| 6   | Google Maps Platform data               | `backend/src/services/googleMaps.ts`, `trip_api_cache` table, saved trip snapshots                                         | Places API (New) and Routes API are used server-side. Review the Google Maps Platform Terms: display-attribution requirements for Places content, and the limits on caching/storing Places data (coordinates and details persisted in caches and saved trips).                             |
| 7   | Google Gemini output                    | `backend/src/services/ai/`                                                                                                 | Itinerary text and place suggestions are AI-generated. Review the Gemini API terms for the key's account type (free vs paid tiers differ on data use) and whether user prompts may be used by the provider.                                                                                |
| 8   | Maps on device                          | `react-native-maps` (Apple Maps on iOS, Google Maps SDK on Android)                                                        | Native map attribution is drawn by the SDKs and must not be hidden. An Android release needs a Google Maps SDK key and acceptance of its terms.                                                                                                                                            |
| 9   | Provider account keys                   | `backend/.env`, `mobile/.env` (gitignored)                                                                                 | Keys used in development belong to the developer's personal accounts. The Gemini and Maps keys were shared during development and should be restricted and rotated; the buyer should issue their own.                                                                                      |

## 2. Fonts and icons

- No custom font files are bundled. Text uses the platform system font.
- Icons: Ionicons via `@expo/vector-icons` (MIT). The icon font ships inside the app binary.

## 3. npm dependencies

All dependencies are installed from the public npm registry; versions are pinned by the lock files
(`package-lock.json`, `backend/package-lock.json`, `mobile/package-lock.json`).

Direct runtime dependencies at time of review:

- Backend: `@prisma/client` (Apache-2.0), `cors`, `express`, `express-rate-limit`, `helmet`, `jsonwebtoken`, `zod`
  (MIT), `dotenv` (BSD-2-Clause).
- Mobile: `expo` and `expo-*` modules, `@expo/vector-icons`, `react`, `react-dom`, `react-native`,
  `react-native-gesture-handler`, `react-native-maps`, `react-native-reanimated`, `react-native-safe-area-context`,
  `react-native-screens`, `react-native-web`, `react-native-worklets`, `zustand` (all MIT).

Transitive licence mix of the non-dev trees (from the lock files):

- Backend (125 packages): MIT, ISC, Apache-2.0, BSD-2/3-Clause. Nothing flagged.
- Mobile (~620 packages, including the Expo CLI/build toolchain): predominantly MIT/ISC/Apache-2.0/BSD, plus a
  few that should be confirmed as build-time only (not shipped in the app bundle):
  - `lightningcss` and its platform binaries: MPL-2.0 (CSS tooling used by Metro).
  - `node-forge`: BSD-3-Clause OR GPL-2.0 (dev-server HTTPS tooling; elect BSD-3-Clause).
  - `caniuse-lite`: CC-BY-4.0 (browser-support data used at build time).
  - `argparse` (Python-2.0), `big-integer` and `stream-buffers` (Unlicense): permissive, CLI tooling.
  - `@expo-google-fonts/material-symbols`: MIT AND Apache-2.0.

Before release, generate a full attribution list for what actually ships in the app binary and the API image
(e.g. with `npx license-checker --production` per package) and include it with the store listing or about screen
if required.

## 4. External services used at runtime

| Service                                            | Used for                                    | Required today |
| -------------------------------------------------- | ------------------------------------------- | -------------- |
| PostgreSQL (any host)                              | Users, trips, catalog, provider cache       | Yes            |
| Google Gemini API                                  | Trip reasoning / itinerary generation       | Yes (for now)  |
| Google Maps Platform: Places API (New), Routes API | City search, place resolution, travel times | Optional       |
| Unsplash CDN (hotlinked images)                    | Placeholder imagery                         | To be removed  |
| Apple Maps / Google Maps apps (deep links)         | "Open in Maps" and directions               | Optional       |

## 5. Licence texts

### Expo project template (`create-expo-app`)

```
The MIT License (MIT)

Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
