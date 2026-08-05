import { Stack } from 'expo-router';

/**
 * These five screens used to be a bottom `Tabs` navigator. Primary nav is
 * now the sidebar drawer (see components/sidebar.tsx) triggered from each
 * screen's own header, so this is a plain stack — the `(tabs)` folder name
 * is kept only so existing `/(tabs)/home`-style routes and `router.push`
 * calls throughout the app don't need renaming.
 */
export default function TabsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="overview" />
      <Stack.Screen name="home" />
      <Stack.Screen name="learn" />
      <Stack.Screen name="explore" />
      <Stack.Screen name="advisor" />
      <Stack.Screen name="profile" />
    </Stack>
  );
}
