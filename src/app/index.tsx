/**
 * Public landing screen — native mirror of website/src/pages/Landing.tsx.
 * The body is shared with the post-login "Overview" screen
 * (app/(tabs)/overview.tsx, see components/landing-content.tsx); only this
 * screen's own header (Log in / Get Started, not a hamburger) and the
 * already-logged-in redirect are specific to being the pre-login entry point.
 */
import { Redirect, useRootNavigationState, useRouter } from 'expo-router';
import { Moon, Sun } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LandingContent } from '@/components/landing-content';
import { Logo } from '@/components/ui';
import { useIsLoggedIn } from '@/constants/auth-store';
import { useIsDark, useToggleTheme } from '@/constants/theme-store';

export default function LandingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const dark = useIsDark();
  const toggleTheme = useToggleTheme();
  const loggedIn = useIsLoggedIn();
  // <Redirect> alone still races the Root Layout's navigator mounting (it can
  // fire on a remount triggered by, e.g., the native appearance-change event
  // from the theme toggle). Gate it on the navigation state actually existing
  // — the documented fix for "Attempted to navigate before mounting..." — so
  // there's nothing to redirect through until the router is truly ready.
  const navState = useRootNavigationState();

  // Already logged in ("stay logged in" was checked last time) — skip the pitch.
  if (navState?.key && loggedIn) {
    return <Redirect href="/(tabs)/home" />;
  }

  return (
    <View className="flex-1 bg-white dark:bg-slate-950">
      {/* Header */}
      <View
        className="flex-row items-center justify-between border-b border-white/10 bg-[#0B1220] px-5 pb-4"
        style={{ paddingTop: insets.top + 12 }}
      >
        <Logo dark big />
        <View className="flex-row items-center gap-2">
          <Pressable
            onPress={toggleTheme}
            className="h-9 w-9 items-center justify-center rounded-xl active:bg-white/10"
          >
            {dark ? <Sun size={16} color="#cbd5e1" /> : <Moon size={16} color="#cbd5e1" />}
          </Pressable>
          <Pressable
            onPress={() => router.push('/sign-up')}
            className="rounded-xl bg-blue-600 px-3.5 py-2 active:opacity-80"
          >
            <Text className="text-sm font-bold text-white">Get Started</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/log-in')}
            className="rounded-xl bg-white px-3.5 py-2 active:bg-blue-50"
          >
            <Text className="text-sm font-bold text-slate-900">Log in</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView className="flex-1">
        <LandingContent />
      </ScrollView>
    </View>
  );
}
