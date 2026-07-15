import { useRouter } from 'expo-router';
import { Calendar, Clock, Users } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProgressBar, Tag } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

const STATS = [
  { label: 'Hours', value: '12' },
  { label: 'Lessons', value: '8' },
  { label: 'Streak', value: '5d' },
];

const PROGRESS = [
  { label: 'Emergency Medicine', pct: 72 },
  { label: 'Patient Communication', pct: 45 },
];

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.greeting}>Good morning,</Text>
        <Text style={styles.name}>Ananeah Dhanamjay 👋</Text>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.statsRow}>
          {STATS.map((s) => (
            <View key={s.label} style={styles.statCard}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
        <View style={styles.progressCard}>
          <Text style={styles.sectionTitle}>Your Progress</Text>
          {PROGRESS.map((p) => (
            <View key={p.label}>
              <View style={styles.progressRow}>
                <Text style={styles.progressLabel}>{p.label}</Text>
                <Text style={styles.progressPct}>{p.pct}%</Text>
              </View>
              <ProgressBar pct={p.pct} />
            </View>
          ))}
        </View>
        <View>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Upcoming Opportunity</Text>
            <Text style={styles.seeAll} onPress={() => router.push('/schedule')}>
              See all →
            </Text>
          </View>
          <Pressable style={styles.oppCard} onPress={() => router.push('/opportunity/er-shadow-shift')}>
            <View style={styles.oppTop}>
              <View>
                <Text style={styles.oppTitle}>ER Shadow Shift</Text>
                <Text style={styles.oppSub}>St. Mary&apos;s Medical Center</Text>
              </View>
              <Tag label="Confirmed" bg={C.greenLight} color={C.green} />
            </View>
            <View style={styles.oppMeta}>
              <View style={styles.metaItem}>
                <Calendar size={11} color={C.gray400} />
                <Text style={styles.metaText}>Jul 15</Text>
              </View>
              <View style={styles.metaItem}>
                <Clock size={11} color={C.gray400} />
                <Text style={styles.metaText}>9:00 AM</Text>
              </View>
              <View style={styles.metaItem}>
                <Users size={11} color={C.gray400} />
                <Text style={styles.metaText}>2 spots</Text>
              </View>
            </View>
          </Pressable>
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
  },
  greeting: {
    fontSize: 14,
    color: C.gray500,
  },
  name: {
    fontSize: 24,
    fontWeight: '800',
    color: C.gray900,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 20,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    gap: 4,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: C.primary,
  },
  statLabel: {
    fontSize: 12,
    color: C.gray500,
    fontWeight: '500',
  },
  progressCard: {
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
  sectionTitle: {
    fontWeight: '700',
    fontSize: 14,
    color: C.gray900,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  seeAll: {
    fontSize: 12,
    fontWeight: '600',
    color: C.primary,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: {
    fontSize: 12,
    color: C.gray600,
    fontWeight: '500',
  },
  progressPct: {
    fontSize: 12,
    fontWeight: '700',
    color: C.primary,
  },
  oppCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  oppTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  oppTitle: {
    fontWeight: '700',
    fontSize: 14,
    color: C.gray900,
  },
  oppSub: {
    fontSize: 12,
    color: C.gray500,
  },
  oppMeta: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: C.gray400,
  },
});
