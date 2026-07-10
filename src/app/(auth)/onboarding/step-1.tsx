import { useRouter } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';
import { TRACKS, type TrackId } from '@/constants/tracks';

export default function OnboardingStepOneScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [sel, setSel] = useState<TrackId[]>([]);
  const toggle = (id: TrackId) =>
    setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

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
      <Text style={styles.title}>Choose your path</Text>
      <Text style={styles.subtitle}>Pick the healthcare tracks you want to explore.</Text>
      <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
        {TRACKS.map((t) => {
          const on = sel.includes(t.id);
          return (
            <Pressable
              key={t.id}
              onPress={() => toggle(t.id)}
              style={[
                styles.trackCard,
                {
                  backgroundColor: on ? t.bg : C.gray50,
                  borderColor: on ? t.color : C.gray200,
                },
              ]}
            >
              <View style={[styles.trackIcon, { backgroundColor: on ? C.white : t.bg }]}>
                <t.icon size={20} color={t.color} />
              </View>
              <View style={styles.trackBody}>
                <Text style={[styles.trackName, { color: on ? t.color : C.gray900 }]}>
                  {t.name}
                </Text>
                <Text style={styles.trackDesc}>{t.desc}</Text>
              </View>
              {on && (
                <View style={[styles.checkBadge, { backgroundColor: t.color }]}>
                  <Check size={12} color={C.white} strokeWidth={3} />
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={styles.footer}>
        <Btn label="Next →" onPress={() => router.push('/onboarding/step-2')} />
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
    marginBottom: 20,
  },
  list: {
    flex: 1,
  },
  listContent: {
    gap: 12,
  },
  trackCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 2,
  },
  trackIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackBody: {
    flex: 1,
  },
  trackName: {
    fontSize: 14,
    fontWeight: '700',
  },
  trackDesc: {
    fontSize: 12,
    color: C.gray500,
    marginTop: 1,
  },
  checkBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    marginTop: 16,
  },
});
