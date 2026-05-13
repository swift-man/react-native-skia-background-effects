const path = require("path");

const { getDefaultConfig } = require("expo/metro-config");
const { wrapWithReanimatedMetroConfig } = require("react-native-reanimated/metro-config");

const projectRoot = __dirname;
const packageRoot = path.resolve(projectRoot, "..");
const appNodeModules = path.resolve(projectRoot, "node_modules");
const packageNodeModules = path.resolve(packageRoot, "node_modules");

const config = getDefaultConfig(projectRoot);

// The example installs the library through a local symlink, so Metro must watch the
// package source while still resolving React Native dependencies from the app itself.
config.watchFolders = [packageRoot];
config.resolver.extraNodeModules = {
  "@shopify/react-native-skia": path.resolve(
    appNodeModules,
    "@shopify/react-native-skia"
  ),
  react: path.resolve(appNodeModules, "react"),
  "react-native": path.resolve(appNodeModules, "react-native"),
  "react-native-reanimated": path.resolve(
    appNodeModules,
    "react-native-reanimated"
  )
};
config.resolver.blockList = [
  ...(config.resolver.blockList ?? []),
  new RegExp(`^${escapeForRegExp(packageNodeModules)}\\/.*$`)
];
config.resolver.nodeModulesPaths = [appNodeModules];

module.exports = wrapWithReanimatedMetroConfig(config);

function escapeForRegExp(value) {
  return value.replace(/[|\\\\{}()[\]^$+*?.]/g, "\\$&");
}
