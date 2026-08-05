// Learn more: https://docs.expo.dev/guides/customizing-metro/
//
// NativeWind v5 applies its babel plugin from here, so there is deliberately no
// babel.config.js in this project — adding `nativewind/babel` would double-apply it.
const { getDefaultConfig } = require('expo/metro-config');
const { withNativewind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// The stylesheet itself is pulled in by the app (src/constants/theme.ts imports
// '@/global.css'); v5 discovers it through that import rather than a config path.
module.exports = withNativewind(config);
