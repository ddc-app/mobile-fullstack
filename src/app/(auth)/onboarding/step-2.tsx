import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

const OPTIONS = [
  { label: 'I know exactly what I want', sub: 'Specific role in mind' },
  { label: 'General direction', sub: 'Open to a few areas' },
  { label: 'Still exploring', sub: 'Want to learn before deciding' },
  { label: 'Open to anything', sub: 'Show me everything' },
];

export default function OnboardingStepTwoScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [sel, setSel] = useState<number | null>(null);

  return (
    <View
      style={[styles.container, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 32 }]}
    >
      <View style={styles.stepBar}>
        {[1, 2, 3].map((i) => (
          <View
            key={i}
            style={[styles.stepSeg, { backgroundColor: i <= 2 ? C.primary : C.gray200 }]}
          />
        ))}
      </View>
      <Text style={styles.stepLabel}>STEP 2 OF 3</Text>
      <Text style={styles.title}>How focused is your path?</Text>
      <Text style={styles.subtitle}>Helps us personalize your experience.</Text>
      <View style={styles.options}>
        {OPTIONS.map((o, i) => {
          const on = sel === i;
          return (
            <Pressable
              key={o.label}
              onPress={() => setSel(i)}
              style={[
                styles.option,
                {
                  backgroundColor: on ? C.primaryLight : C.gray50,
                  borderColor: on ? C.primary : C.gray200,
                },
              ]}
            >
              <Text style={[styles.optionLabel, { color: on ? C.primary : C.gray900 }]}>
                {o.label}
              </Text>
              <Text style={styles.optionSub}>{o.sub}</Text>
            </Pressable>
          );
        })}
      </View>
      <Btn label="Next →" onPress={() => router.push('/onboarding/step-3')} />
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
  options: {
    flex: 1,
    gap: 12,
    marginBottom: 24,
  },
  option: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
  },
  optionLabel: {
    fontWeight: '700',
    fontSize: 14,
  },
  optionSub: {
    fontSize: 12,
    color: C.gray500,
    marginTop: 2,
  },
});
