import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { PropsWithChildren } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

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
      <View style={[styles.frame, wide && styles.frameWide]}>{children}</View>
    </View>
  );
}

export default function RootLayout() {
  // The Figma prototype is a fixed light-mode design with custom in-screen headers.
  return (
    <WebFrame>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#FFFFFF' } }}>
        <Stack.Screen name="index" />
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
        <Stack.Screen name="mentor-connect" />
        <Stack.Screen name="mentor/[id]" />
        <Stack.Screen name="ask-question" />
        <Stack.Screen name="edit-profile" />
        <Stack.Screen name="portfolio" />
        <Stack.Screen name="applications" />
        <Stack.Screen name="schedule" />
        <Stack.Screen name="shift-check-in" />
        <Stack.Screen name="reflection" />
        <Stack.Screen name="shift-complete" />
        <Stack.Screen name="request-letter" />
        <Stack.Screen name="admin" />
      </Stack>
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
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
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
