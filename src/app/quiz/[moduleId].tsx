import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn, Tag } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

const ANSWERS = [
  'Sorting patients by severity of condition',
  'Cleaning and sterilizing equipment',
  'Scheduling follow-up appointments',
  'Documenting patient medical history',
];

export default function ModuleQuizScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [sel, setSel] = useState<number | null>(null);

  return (
    <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Emergency Care — Module 1</Text>
        <Tag label="1 of 10" bg={C.primaryLight} color={C.primary} />
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.question}>
          What does &ldquo;triage&rdquo; mean in an emergency department?
        </Text>
        <View style={styles.answers}>
          {ANSWERS.map((a, i) => {
            const on = sel === i;
            return (
              <Pressable
                key={a}
                onPress={() => setSel(i)}
                style={[
                  styles.answer,
                  {
                    backgroundColor: on ? C.primaryLight : C.gray50,
                    borderColor: on ? C.primary : C.gray200,
                  },
                ]}
              >
                <Text style={[styles.answerText, { color: on ? C.primary : C.gray700 }]}>{a}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 24 }]}>
        <Btn label="Submit Answer" onPress={() => router.push('/quiz/results')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.gray200,
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 24,
  },
  question: {
    fontSize: 18,
    fontWeight: '800',
    color: C.gray900,
    lineHeight: 26,
  },
  answers: {
    gap: 12,
  },
  answer: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
  },
  answerText: {
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: 20,
  },
});
