// Tailwind entry. Must be imported from the app entry point: NativeWind compiles
// the stylesheet only if it is reachable in the module graph, and the previous
// importer (constants/theme.ts) is template code no route pulls in.
import '@/global.css';

import { Stack, usePathname, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, type PropsWithChildren } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Sidebar } from '@/components/sidebar';
import { useIsDark } from '@/constants/theme-store';
import { SidebarProvider } from '@/hooks/use-sidebar';
import { onSessionDead } from '@/lib/api';

/** Canvas colors. Literals are unavoidable here because Stack.contentStyle takes
 *  a value, not a className — so they must be kept in step by hand:
 *    light = --color-canvas (shared/theme.css)
 *    dark  = Tailwind 4's slate-950, i.e. what `dark:bg-slate-950` resolves to.
 *  Note Tailwind 4 shifted the palette: slate-950 is #020618, not v3's #020617. */
const CANVAS = { light: '#eceff5', dark: '#020618' } as const;

/**
 * On web, contain the mobile-first UI in a centered phone-width column over
 * the gradient backdrop (see +html.tsx). Native renders children untouched.
 */
function WebFrame({ children }: PropsWithChildren) {
  const { width } = useWindowDimensions();
  if (Platform.OS !== 'web') {
    return <>{children}</>;
  }
  const wide = width >= 768;
  return (
    <View style={styles.page}>
      <View
        className="bg-canvas dark:bg-slate-950"
        style={[styles.frame, wide && styles.frameWide]}
      >
        {children}
      </View>
    </View>
  );
}

export default function RootLayout() {
  // Dark mode follows the OS unless the sidebar's theme toggle has overridden
  // it (see constants/theme-store.ts); NativeWind's dark: resolves the same way.
  const dark = useIsDark();
  const pathname = usePathname();
  const router = useRouter();

  // When the session is unrecoverable (refresh token spent or revoked), land
  // on the login screen — the API layer has already cleared the tokens.
  useEffect(
    () => onSessionDead(() => router.replace('/(auth)/log-in')),
    [router],
  );

  return (
    <WebFrame>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <SidebarProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: dark ? CANVAS.dark : CANVAS.light },
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="career/[id]" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="module/[id]" />
          <Stack.Screen name="assessment" />
          <Stack.Screen name="opportunity/[id]" />
          <Stack.Screen name="apply/[id]" />
          <Stack.Screen name="application-confirmation" />
          <Stack.Screen name="health" />
          <Stack.Screen name="consent" />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="ambassadors" />
          <Stack.Screen name="mentor-connect" />
          <Stack.Screen name="mentor/[id]" />
          <Stack.Screen name="ask-question" />
          <Stack.Screen name="edit-profile" />
          <Stack.Screen name="account" />
          <Stack.Screen name="portfolio" />
          <Stack.Screen name="applications" />
          <Stack.Screen name="schedule" />
          <Stack.Screen name="shift-check-in" />
          <Stack.Screen name="reflection" />
          <Stack.Screen name="shift-complete" />
          <Stack.Screen name="request-letter" />
          <Stack.Screen name="admin" />
          <Stack.Screen name="mentor-portal" />
        </Stack>
        <Sidebar active={pathname} />
      </SidebarProvider>
    </WebFrame>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: 'center',
  },
  frame: {
    flex: 1,
    width: '100%',
    maxWidth: 430,
    overflow: 'hidden',
    // Background comes from the className above so it can respond to dark mode.
  },
  frameWide: {
    marginVertical: 24,
    borderRadius: 32,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 40,
    shadowOffset: { width: 0, height: 24 },
  },
});
