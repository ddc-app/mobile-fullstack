import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="lesson/[id]" options={{ title: 'Lesson' }} />
        <Stack.Screen name="quiz/[moduleId]" options={{ title: 'Module Quiz' }} />
        <Stack.Screen name="opportunity/[id]" options={{ title: 'Opportunity' }} />
        <Stack.Screen
          name="application-confirmation"
          options={{ title: 'Application Submitted' }}
        />
        <Stack.Screen name="mentor-connect" options={{ title: 'Mentor Connect' }} />
        <Stack.Screen name="shift-check-in" options={{ title: 'Shift Check-In' }} />
        <Stack.Screen name="reflection" options={{ title: 'Reflection' }} />
        <Stack.Screen name="admin" options={{ headerShown: false }} />
      </Stack>
    </ThemeProvider>
  );
}
