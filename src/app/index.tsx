/**
 * Public landing screen — native mirror of website/src/pages/Landing.tsx.
 * The body is shared with the post-login "Overview" screen
 * (app/(tabs)/overview.tsx, see components/landing-content.tsx); only this
 * screen's own header (Log in / Get Started, not a hamburger) and the
 * already-logged-in redirect are specific to being the pre-login entry point.
 */
import { Redirect, useRootNavigationState, useRouter } from 'expo-router';
import { Moon, Sun } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LandingContent } from '@/components/landing-content';
import { Logo } from '@/components/ui';
import { loadAccount, useAccount } from '@/constants/account-store';
import { setLoggedIn, useIsLoggedIn } from '@/constants/auth-store';
import { useIsDark, useToggleTheme } from '@/constants/theme-store';
import { getToken } from '@/lib/api';

export default function LandingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const dark = useIsDark();
  const toggleTheme = useToggleTheme();
  const loggedIn = useIsLoggedIn();
  const account = useAccount();
  // <Redirect> alone still races the Root Layout's navigator mounting (it can
  // fire on a remount triggered by, e.g., the native appearance-change event
  // from the theme toggle). Gate it on the navigation state actually existing
  // — the documented fix for "Attempted to navigate before mounting..." — so
  // there's nothing to redirect through until the router is truly ready.
  const navState = useRootNavigationState();

  // The launch screen must NEVER wait forever. The persisted "stay logged in"
  // flag can outlive the session (a dead refresh token clears the tokens but,
  // before this fix, not the flag), and /me can fail; in both cases the
  // spinner below had no way out — the builds 22/23 infinite "loading" hang.
  // So: reconcile the flag against reality, and fall back to the landing
  // page whenever the account can't be loaded.
  const [accountUnavailable, setAccountUnavailable] = useState(false);
  useEffect(() => {
    if (!loggedIn || account) return;
    let stale = false;
    void loadAccount().then((a) => {
      if (stale || a) return;
      if (!getToken()) {
        setLoggedIn(false); // the flag outlived the tokens: actually logged out
      } else {
        setAccountUnavailable(true); // live session but /me failed: show landing
      }
    });
    return () => {
      stale = true;
    };
  }, [loggedIn, account]);

  // Already logged in ("stay logged in" was checked last time) — route by
  // role instead of always assuming student. account is null for a moment on
  // a cold start (it loads from /me asynchronously); wait for it rather than
  // sending an admin/mentor into student Home and jumping away a beat later.
  if (navState?.key && loggedIn) {
    if (account) {
      if (account.role === 'admin') return <Redirect href="/admin" />;
      if (account.role === 'mentor') return <Redirect href="/mentor-portal" />;
      return <Redirect href="/(tabs)/home" />;
    }
    if (!accountUnavailable) {
      return (
        <View className="flex-1 items-center justify-center bg-white dark:bg-slate-950">
          <ActivityIndicator size="small" />
        </View>
      );
    }
    // Fall through to the landing page: the student can log in again, and a
    // transient failure heals on the next launch without logging them out.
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
