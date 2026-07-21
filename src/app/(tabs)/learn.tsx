import { useRouter } from 'expo-router';
import { Award, Check, Rocket } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProgressBar } from '@/components/ui-kit';
import { ACADEMY_MODULES, TONES, useAcademyProgress } from '@/constants/academy';
import { Palette as C } from '@/constants/design';

export default function LearnScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { progress } = useAcademyProgress();

  const modules = ACADEMY_MODULES.filter((m) => !m.assessment);
  const assessment = ACADEMY_MODULES.find((m) => m.assessment);
  const completedCount = modules.filter((m) => progress[m.id]).length;
  const allDone = completedCount === modules.length;

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.eyebrow}>LEARN</Text>
        <Text style={styles.title}>Shadow360 Readiness Academy</Text>
        <Text style={styles.sub}>
          Nine short modules that prepare you for real shadowing, then the assessment that earns your
          certificate.
        </Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scrollContent}>
        {/* Progress */}
        <View style={styles.progressCard}>
          <View style={styles.progressIcon}>
            <Award size={20} color={C.primary} />
          </View>
          <View style={{ flex: 1, gap: 6 }}>
            <View style={styles.progressRow}>
              <Text style={styles.progressLabel}>Modules complete</Text>
              <Text style={styles.progressCount}>
                {completedCount} / {modules.length}
              </Text>
            </View>
            <ProgressBar pct={(completedCount / modules.length) * 100} />
          </View>
        </View>

        {/* Module cards */}
        {modules.map((m) => {
          const t = TONES[m.tone];
          const Icon = m.icon;
          const done = !!progress[m.id];
          return (
            <Pressable
              key={m.id}
              onPress={() => router.push(`/module/${m.id}`)}
              style={styles.moduleCard}
            >
              <View style={[styles.moduleIcon, { backgroundColor: t.bg }]}>
                <Icon size={24} color={t.text} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <View style={styles.moduleTopRow}>
                  <Text style={[styles.moduleEyebrow, { color: t.text }]}>MODULE {m.number}</Text>
                  {done && (
                    <View style={styles.doneChip}>
                      <Check size={12} color="#059669" strokeWidth={3} />
                      <Text style={styles.doneChipText}>Done</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.moduleTitle}>{m.title}</Text>
                <Text style={styles.moduleObjective} numberOfLines={2}>
                  {m.objective}
                </Text>
              </View>
            </Pressable>
          );
        })}

        {/* Capstone */}
        {assessment && (
          <Pressable
            onPress={() => router.push(`/module/${assessment.id}`)}
            style={styles.capstoneCard}
          >
            <View style={styles.capstoneIcon}>
              <Award size={26} color={C.white} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.capstoneEyebrow}>FINAL STEP</Text>
              <Text style={styles.moduleTitle}>{assessment.title}</Text>
              <Text style={styles.moduleObjective}>
                Pass the assessment to earn your Readiness Certificate and unlock shadowing.
              </Text>
            </View>
            <View style={styles.capstoneBtn}>
              <Text style={styles.capstoneBtnText}>{allDone ? 'Start' : 'View'}</Text>
              <Rocket size={14} color={C.white} />
            </View>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.screenBg,
  },
  header: {
    backgroundColor: C.white,
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 4,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    color: C.gray400,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: C.gray900,
  },
  sub: {
    fontSize: 13,
    lineHeight: 18,
    color: C.gray500,
  },
  scrollContent: {
    padding: 20,
    gap: 12,
    paddingBottom: 32,
  },
  progressCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: C.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: C.gray900,
  },
  progressCount: {
    fontSize: 13,
    fontWeight: '700',
    color: C.primary,
  },
  moduleCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  moduleIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moduleTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  moduleEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  doneChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  doneChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  moduleTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
    marginTop: 2,
  },
  moduleObjective: {
    fontSize: 12,
    lineHeight: 17,
    color: C.gray500,
    marginTop: 2,
  },
  capstoneCard: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  capstoneIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  capstoneEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: '#059669',
  },
  capstoneBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#10B981',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  capstoneBtnText: {
    color: C.white,
    fontWeight: '700',
    fontSize: 12,
  },
});
