import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

const CHIPS = [
  'Emergency Medicine',
  'Pediatrics',
  'Surgery',
  'Nursing',
  'Mental Health',
  'Research',
];

export default function OnboardingStepOneScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [sel, setSel] = useState<string[]>([]);
  const toggle = (c: string) =>
    setSel((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]));

  return (
    <View
      style={[styles.container, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 32 }]}
    >
      <View style={styles.stepBar}>
        {[1, 2, 3].map((i) => (
          <View
            key={i}
            style={[styles.stepSeg, { backgroundColor: i === 1 ? C.primary : C.gray200 }]}
          />
        ))}
      </View>
      <Text style={styles.stepLabel}>STEP 1 OF 3</Text>
      <Text style={styles.title}>What interests you?</Text>
      <Text style={styles.subtitle}>Pick areas you want to explore in healthcare.</Text>
      <View style={styles.grid}>
        {CHIPS.map((c) => {
          const on = sel.includes(c);
          return (
            <Pressable
              key={c}
              onPress={() => toggle(c)}
              style={[
                styles.chip,
                {
                  backgroundColor: on ? C.primaryLight : C.gray50,
                  borderColor: on ? C.primary : C.gray200,
                },
              ]}
            >
              <Text style={[styles.chipText, { color: on ? C.primary : C.gray700 }]}>{c}</Text>
            </Pressable>
          );
        })}
      </View>
      <Btn label="Next →" onPress={() => router.push('/onboarding/step-2')} />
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
    marginBottom: 24,
  },
  stepSeg: {
    height: 6,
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
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: C.gray900,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: C.gray500,
    marginBottom: 24,
  },
  grid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    alignContent: 'flex-start',
    marginBottom: 24,
  },
  chip: {
    width: '47%',
    flexGrow: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});
