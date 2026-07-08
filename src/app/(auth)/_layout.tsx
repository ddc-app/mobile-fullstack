import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack>
      <Stack.Screen name="log-in" options={{ title: 'Log In' }} />
      <Stack.Screen name="sign-up" options={{ title: 'Sign Up' }} />
      <Stack.Screen name="onboarding/step-1" options={{ title: 'Onboarding · 1 of 3' }} />
      <Stack.Screen name="onboarding/step-2" options={{ title: 'Onboarding · 2 of 3' }} />
      <Stack.Screen name="onboarding/step-3" options={{ title: 'Onboarding · 3 of 3' }} />
    </Stack>
  );
}
