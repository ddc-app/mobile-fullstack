import { Redirect, Stack } from 'expo-router';

import { useAccount } from '@/constants/account-store';

export default function MentorPortalLayout() {
  const account = useAccount();
  // Guard: these screens call /mentor/* endpoints — a student or admin
  // deep-linking here would only collect 403s. Wait for the account to load
  // before judging.
  if (account && account.role !== 'mentor') return <Redirect href="/" />;
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
    </Stack>
  );
}
