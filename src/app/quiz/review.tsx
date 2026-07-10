import { useRouter } from 'expo-router';
import { Check, X } from 'lucide-react-native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Btn, Tag } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

const REVIEW = [
  {
    q: 'What does "triage" mean in an emergency department?',
    yours: 'Sorting patients by severity of condition',
    correct: 'Sorting patients by severity of condition',
    right: true,
  },
  {
    q: 'Which vital sign is measured with a sphygmomanometer?',
    yours: 'Blood pressure',
    correct: 'Blood pressure',
    right: true,
  },
  {
    q: 'What does "Code Blue" typically indicate in a hospital?',
    yours: 'A fire in the building',
    correct: 'A patient in cardiac or respiratory arrest',
    right: false,
  },
  {
    q: 'Who typically performs the initial patient assessment in the ED?',
    yours: 'The triage nurse',
    correct: 'The triage nurse',
    right: true,
  },
];

export default function QuizReviewScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <BackHeader title="Answer Review" />
      <View style={styles.summary}>
        <Text style={styles.summaryTitle}>Emergency Care — Module 1</Text>
        <Tag label="9/10 correct" bg={C.greenLight} color={C.green} />
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {REVIEW.map((r, i) => (
          <View key={i} style={styles.card}>
            <View style={styles.cardTop}>
              <View
                style={[
                  styles.mark,
                  { backgroundColor: r.right ? C.greenLight : C.dangerLight },
                ]}
              >
                {r.right ? (
                  <Check size={14} color={C.green} strokeWidth={3} />
                ) : (
                  <X size={14} color={C.danger} strokeWidth={3} />
                )}
              </View>
              <Text style={styles.question}>
                Q{i + 1}. {r.q}
              </Text>
            </View>
            <View style={styles.answerBlock}>
              <Text style={styles.answerLabel}>YOUR ANSWER</Text>
              <Text style={[styles.answerText, { color: r.right ? C.green : C.danger }]}>
                {r.yours}
              </Text>
            </View>
            {!r.right && (
              <View style={styles.answerBlock}>
                <Text style={styles.answerLabel}>CORRECT ANSWER</Text>
                <Text style={[styles.answerText, { color: C.green }]}>{r.correct}</Text>
              </View>
            )}
          </View>
        ))}
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Btn label="Continue Learning" onPress={() => router.dismissTo('/(tabs)/learn')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.screenBg,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: C.white,
    borderBottomWidth: 1,
    borderBottomColor: C.gray200,
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  card: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  cardTop: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  mark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  question: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
    lineHeight: 20,
  },
  answerBlock: {
    gap: 2,
  },
  answerLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: C.gray400,
    letterSpacing: 1,
  },
  answerText: {
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderTopColor: C.gray200,
  },
});
