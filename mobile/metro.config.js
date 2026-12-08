// Metro config: lets the app import the shared, generated API client from the
// monorepo (`lib/api-client-react`) while making sure React, React Query and
// every other package come from this app's own node_modules (one copy only).
const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const projectRoot = __dirname;
const sharedApiClient = path.resolve(projectRoot, "../lib/api-client-react");

const config = getDefaultConfig(projectRoot);

config.watchFolders = [...(config.watchFolders ?? []), sharedApiClient];
config.resolver.extraNodeModules = {
  ...(config.resolver.extraNodeModules ?? {}),
  "@workspace/api-client-react": path.join(sharedApiClient, "src"),
};

const appEntry = path.join(projectRoot, "package.json");
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const fromSharedClient = context.originModulePath.startsWith(sharedApiClient + path.sep);
  const isPackageImport = !moduleName.startsWith(".") && !path.isAbsolute(moduleName);
  if (fromSharedClient && isPackageImport) {
    // Resolve the shared client's dependencies as if they were imported by the app.
    return context.resolveRequest({ ...context, originModulePath: appEntry }, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
