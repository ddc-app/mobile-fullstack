import { useRouter } from 'expo-router';
import { CheckCircle } from 'lucide-react-native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, Btn, ProgressBar, Tag } from '@/components/ui-kit';
import { ACADEMY_MODULES, useAcademyProgress } from '@/constants/academy';
import { Palette as C } from '@/constants/design';
import { STUDENT, liveShiftById, useApplications } from '@/constants/program';

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { progress } = useAcademyProgress();
  const modules = ACADEMY_MODULES.filter((m) => !m.assessment);
  const doneModules = modules.filter((m) => progress[m.id]);
  const academyPct = Math.round((doneModules.length / modules.length) * 100);
  const completed = useApplications().filter((a) => a.completedAt);
  const verifiedHours = completed
    .filter((a) => a.hoursVerified)
    .reduce((sum, a) => sum + (a.hours ?? 0), 0);
  const stats = [
    { label: 'Hours', v: String(verifiedHours) },
    { label: 'Shifts', v: String(completed.length) },
    { label: 'Modules', v: `${doneModules.length}/${modules.length}` },
  ];
  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Av size={76} initials={STUDENT.initials} color={C.primary} />
        <Text style={styles.name}>{STUDENT.name}</Text>
        <Text style={styles.school}>
          {STUDENT.grade} · {STUDENT.school}
        </Text>
        <View style={styles.statsRow}>
          {stats.map((s) => (
            <View key={s.label} style={styles.stat}>
              <Text style={styles.statValue}>{s.v}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
        <View style={styles.badges}>
          {['Emergency Med', 'Pediatrics', 'First Aid'].map((b) => (
            <Tag key={b} label={b} bg={C.primaryLight} color={C.primary} />
          ))}
        </View>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View>
          <Text style={styles.sectionTitle}>Experience</Text>
          {completed.length === 0 && (
            <Text style={styles.expSub}>Completed shifts will appear here.</Text>
          )}
          {completed.map((a) => {
            const shift = liveShiftById(a.shiftId);
            return (
              <View key={a.id} style={styles.expCard}>
                <CheckCircle size={16} color={a.hoursVerified ? C.green : C.amber} />
                <View style={styles.expBody}>
                  <Text style={styles.expTitle}>{shift.title}</Text>
                  <Text style={styles.expSub}>
                    {shift.practice} · {shift.date} · {a.hours}h{' '}
                    {a.hoursVerified ? 'verified' : 'pending'}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
        <View>
          <Text style={styles.sectionTitle}>Completed Modules</Text>
          <View style={styles.modules}>
            {doneModules.length === 0 && <Text style={styles.expSub}>None yet.</Text>}
            {doneModules.map((m) => (
              <Tag key={m.id} label={m.title} bg={C.greenLight} color={C.green} />
            ))}
          </View>
        </View>
        <View>
          <View style={styles.trackRow}>
            <Text style={styles.trackTitle}>Academy Progress</Text>
            <Text style={styles.trackPct}>{academyPct}%</Text>
          </View>
          <ProgressBar pct={academyPct} />
        </View>
        <View style={styles.actions}>
          <Btn label="Download Portfolio" onPress={() => router.push('/portfolio')} />
          <Btn label="Edit Profile" variant="secondary" onPress={() => router.push('/edit-profile')} />
          {/* Entry points not present in the prototype (it used a debug drawer) */}
          <Btn label="My Applications" variant="ghost" onPress={() => router.push('/applications')} />
          <Btn label="My Schedule" variant="ghost" onPress={() => router.push('/schedule')} />
          <Btn label="Health Requirements" variant="ghost" onPress={() => router.push('/health')} />
          <Btn label="Agreements" variant="ghost" onPress={() => router.push('/consent')} />
          <Btn label="Mentor Connect" variant="ghost" onPress={() => router.push('/mentor-connect')} />
        </View>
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
    paddingBottom: 20,
    alignItems: 'center',
  },
  name: {
    fontSize: 20,
    fontWeight: '800',
    color: C.gray900,
    marginTop: 12,
  },
  school: {
    fontSize: 14,
    color: C.gray500,
    fontWeight: '500',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 40,
    marginTop: 16,
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontWeight: '800',
    fontSize: 24,
    color: C.gray900,
  },
  statLabel: {
    fontSize: 12,
    color: C.gray500,
    fontWeight: '500',
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 16,
  },
  sectionTitle: {
    fontWeight: '700',
    fontSize: 14,
    color: C.gray900,
    marginBottom: 8,
  },
  expCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  expBody: {
    flex: 1,
  },
  expTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
  },
  expSub: {
    fontSize: 12,
    color: C.gray500,
  },
  modules: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  trackRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  trackTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
  },
  trackPct: {
    fontSize: 12,
    fontWeight: '700',
    color: C.primary,
  },
  actions: {
    gap: 12,
    paddingBottom: 8,
  },
});
