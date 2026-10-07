// Metro needs to know about the shared domain package, which lives outside the
// app folder. Without this, `@shared/...` imports would fail at bundle time
// even though TypeScript resolves them fine.
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const projectRoot = __dirname;
const sharedRoot = path.resolve(projectRoot, '..', 'shared');

const config = getDefaultConfig(projectRoot);

// Watch the shared folder so edits there trigger a fast refresh.
config.watchFolders = [sharedRoot];

// Teach the resolver that `@shared` means the repo-root shared package.
config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  '@shared': sharedRoot,
};

module.exports = config;
