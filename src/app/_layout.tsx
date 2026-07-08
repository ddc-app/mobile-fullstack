import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  // The Figma prototype is a fixed light-mode design with custom in-screen headers.
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#FFFFFF' } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="lesson/[id]" />
        <Stack.Screen name="quiz/[moduleId]" />
        <Stack.Screen name="quiz/results" />
        <Stack.Screen name="opportunity/[id]" />
        <Stack.Screen name="application-confirmation" />
        <Stack.Screen name="mentor-connect" />
        <Stack.Screen name="shift-check-in" />
        <Stack.Screen name="reflection" />
        <Stack.Screen name="admin" />
      </Stack>
    </>
  );
}
