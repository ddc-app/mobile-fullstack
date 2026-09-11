import { Redirect, Stack } from 'expo-router';

import { useAccount } from '@/constants/account-store';

export default function AdminLayout() {
  const account = useAccount();
  // Guard: these screens call admin endpoints — a student deep-linking here
  // would only collect 403s. Wait for the account to load before judging.
  if (account && account.role !== 'admin') return <Redirect href="/" />;
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="post-slot" />
      <Stack.Screen name="applicant-review" />
      <Stack.Screen name="health-queue" />
      <Stack.Screen name="confirm-attendance" />
      <Stack.Screen name="mentor-questions" />
      <Stack.Screen name="question/[id]" />
      <Stack.Screen name="talent-pipeline" />
    </Stack>
  );
}
