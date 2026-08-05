/** Tailwind runs via the @tailwindcss/vite plugin (see vite.config.ts), not
 * PostCSS. This file exists only to stop Vite's PostCSS config search from
 * walking up into the repo root's postcss.config.mjs, which is for the
 * Expo/nativewind app and requires a package not installed here. */
export default {
  plugins: {},
};
