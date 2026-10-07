// shared/ has no package.json of its own; it is linted with the backend's toolchain (see backend "lint" script).
export { default } from '../backend/eslint.config.mjs';
