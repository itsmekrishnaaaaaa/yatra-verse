// The domain types live in the shared package (repo-root `shared/`) so the
// mobile app and the API use exactly one definition. This file keeps the
// existing `../../types` imports working while screens are migrated.
export * from '@shared/types';
