import { useRouter } from 'expo-router';
import { CheckCircle } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

export default function QuizResultsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[styles.container, { paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24 }]}
    >
      <View style={styles.badge}>
        <CheckCircle size={52} color={C.green} />
      </View>
      <Text style={styles.title}>You Passed!</Text>
      <Text style={styles.score}>90%</Text>
      <Text style={styles.sub}>9 out of 10 correct</Text>
      <View style={styles.achievement}>
        <Text style={styles.achievementTitle}>🏆 Achievement Unlocked</Text>
        <Text style={styles.achievementSub}>Emergency Medicine — Module 1 Complete</Text>
      </View>
      <View style={styles.spacer} />
      <View style={styles.actions}>
        <Btn label="Continue Learning" onPress={() => router.dismissTo('/(tabs)/learn')} />
        <Btn label="Review Answers" variant="ghost" onPress={() => router.push('/quiz/review')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.white,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  badge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.greenLight,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: C.gray900,
  },
  score: {
    fontSize: 48,
    fontWeight: '800',
    color: C.primary,
    marginTop: 8,
  },
  sub: {
    fontSize: 14,
    color: C.gray500,
    marginTop: 4,
    fontWeight: '500',
  },
  achievement: {
    width: '100%',
    marginTop: 24,
    padding: 16,
    borderRadius: 16,
    backgroundColor: C.primaryLight,
  },
  achievementTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: C.primary,
  },
  achievementSub: {
    fontSize: 14,
    color: C.gray700,
    marginTop: 4,
  },
  spacer: {
    flex: 1,
  },
  actions: {
    width: '100%',
    gap: 12,
  },
});
