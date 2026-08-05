import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="log-in" />
      <Stack.Screen name="sign-up" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="onboarding/step-1" />
      <Stack.Screen name="onboarding/step-parent" />
      <Stack.Screen name="onboarding/step-2" />
      <Stack.Screen name="onboarding/step-3" />
    </Stack>
  );
}
