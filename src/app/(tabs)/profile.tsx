import { useRouter } from 'expo-router';
import { CheckCircle } from 'lucide-react-native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, Btn, ProgressBar, Tag } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

const STATS = [
  { label: 'Hours', v: '12' },
  { label: 'Shifts', v: '3' },
  { label: 'Modules', v: '8' },
];

const EXPERIENCE = [
  { title: 'ER Shadow Shift', date: 'Jun 20, 2026', hours: '4 hrs' },
  { title: 'Pediatrics Observation', date: 'May 10, 2026', hours: '3 hrs' },
  { title: 'Anatomy Seminar', date: 'Apr 5, 2026', hours: '2 hrs' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Av size={76} initials="AD" color={C.primary} />
        <Text style={styles.name}>Ananeah Dhanamjay</Text>
        <Text style={styles.school}>11th Grade · Syosset High School</Text>
        <View style={styles.statsRow}>
          {STATS.map((s) => (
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
          {EXPERIENCE.map((e) => (
            <View key={e.title} style={styles.expCard}>
              <CheckCircle size={16} color={C.green} />
              <View style={styles.expBody}>
                <Text style={styles.expTitle}>{e.title}</Text>
                <Text style={styles.expSub}>
                  {e.date} · {e.hours}
                </Text>
              </View>
            </View>
          ))}
        </View>
        <View>
          <Text style={styles.sectionTitle}>Completed Modules</Text>
          <View style={styles.modules}>
            {['EM Module 1', 'Vital Signs', 'Ethics 101'].map((m) => (
              <Tag key={m} label={m} bg={C.greenLight} color={C.green} />
            ))}
          </View>
        </View>
        <View>
          <View style={styles.trackRow}>
            <Text style={styles.trackTitle}>Healthcare Track Progress</Text>
            <Text style={styles.trackPct}>60%</Text>
          </View>
          <ProgressBar pct={60} />
        </View>
        <View style={styles.actions}>
          <Btn label="Download Portfolio" onPress={() => router.push('/portfolio')} />
          <Btn label="Edit Profile" variant="secondary" onPress={() => router.push('/edit-profile')} />
          {/* Entry points not present in the prototype (it used a debug drawer) */}
          <Btn label="My Applications" variant="ghost" onPress={() => router.push('/applications')} />
          <Btn label="My Schedule" variant="ghost" onPress={() => router.push('/schedule')} />
          <Btn label="Mentor Connect" variant="ghost" onPress={() => router.push('/mentor-connect')} />
          <Btn label="Admin Dashboard" variant="ghost" onPress={() => router.push('/admin')} />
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
