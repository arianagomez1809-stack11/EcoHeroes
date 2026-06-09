const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Excluir react-native-webview del bundle web
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === "web" && moduleName === "react-native-webview") {
    return { type: "empty" };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;