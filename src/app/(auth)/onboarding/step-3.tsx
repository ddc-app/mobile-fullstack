import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Palette as C } from '@/constants/design';

// One question per track: doctor, nurse, technician, IT, data.
const QUESTIONS = [
  'Have you shadowed a doctor or another healthcare professional before?',
  'Do you know the difference between an RN and MD?',
  'Have you ever used lab or medical equipment in a class?',
  'Are you comfortable working with computers and software?',
  'Have you worked with spreadsheets or data tools before?',
];

export default function OnboardingStepThreeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [qi, setQi] = useState(0);
  const next = () =>
    qi < QUESTIONS.length - 1 ? setQi((q) => q + 1) : router.replace('/(tabs)/home');

  return (
    <View
      style={[styles.container, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 32 }]}
    >
      <View style={[styles.stepBar, { marginBottom: 12 }]}>
        {[1, 2, 3].map((i) => (
          <View key={i} style={[styles.stepSeg, { backgroundColor: C.primary }]} />
        ))}
      </View>
      <View style={[styles.stepBar, { gap: 4, marginBottom: 24 }]}>
        {QUESTIONS.map((_, i) => (
          <View
            key={i}
            style={[
              styles.qSeg,
              { backgroundColor: i <= qi ? C.primary : C.gray200 },
            ]}
          />
        ))}
      </View>
      <Text style={styles.stepLabel}>
        STEP 3 OF 3 · Q{qi + 1} OF {QUESTIONS.length}
      </Text>
      <View style={styles.questionWrap}>
        <Text style={styles.question}>{QUESTIONS[qi]}</Text>
      </View>
      <View style={styles.answers}>
        <Pressable onPress={next} style={styles.yesBtn}>
          <Text style={styles.yesText}>Yes</Text>
        </Pressable>
        <Pressable onPress={next} style={styles.noBtn}>
          <Text style={styles.noText}>No</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.white,
    paddingHorizontal: 20,
  },
  stepBar: {
    flexDirection: 'row',
    gap: 6,
  },
  stepSeg: {
    height: 6,
    flex: 1,
    borderRadius: 999,
  },
  qSeg: {
    height: 4,
    flex: 1,
    borderRadius: 999,
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: C.gray400,
    marginBottom: 4,
    letterSpacing: 2,
  },
  questionWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  question: {
    fontSize: 20,
    fontWeight: '800',
    color: C.gray900,
    lineHeight: 28,
  },
  answers: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  yesBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    backgroundColor: C.green,
  },
  yesText: {
    fontWeight: '700',
    color: C.white,
    fontSize: 18,
  },
  noBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: C.gray200,
  },
  noText: {
    fontWeight: '700',
    color: C.gray700,
    fontSize: 18,
  },
});
