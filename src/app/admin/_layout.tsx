import { Stack } from 'expo-router';

export default function AdminLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="post-slot" />
      <Stack.Screen name="applicant-review" />
      <Stack.Screen name="confirm-attendance" />
      <Stack.Screen name="mentor-questions" />
      <Stack.Screen name="question/[id]" />
      <Stack.Screen name="talent-pipeline" />
    </Stack>
  );
}
