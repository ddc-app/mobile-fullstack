import { useRouter } from 'expo-router';
import { ArrowLeft, BarChart2, ChevronRight, FileText } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Palette as C } from '@/constants/design';

const STATS = [
  { label: 'Applicants', v: '24' },
  { label: 'Open Slots', v: '6' },
  { label: 'This Week', v: '3' },
];

const ACTIONS = [
  { title: 'Maya Thompson applied', sub: 'ER Shadow Shift · Review required' },
  { title: 'Shift confirmation pending', sub: 'James Wu · Jul 15' },
  { title: 'Reflection submitted', sub: 'Priya Patel · needs review' },
];

const SHIFTS = [
  { title: 'ER Shadow Shift', info: 'Jul 15 · 9 AM · 2 students' },
  { title: 'Pediatrics Observation', info: 'Jul 18 · 1 PM · 1 student' },
  { title: 'Surgery Tour', info: 'Jul 22 · 10 AM · 3 students' },
];

export default function AdminDashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <View style={styles.headerLeft}>
          <Pressable style={styles.menuBtn} onPress={() => router.back()}>
            <ArrowLeft size={18} color={C.gray900} />
          </Pressable>
          <Text style={styles.headerTitle}>Admin</Text>
        </View>
        <Pressable style={styles.postBtn} onPress={() => router.push('/admin/post-slot')}>
          <Text style={styles.postBtnText}>+ Post Slot</Text>
        </Pressable>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.statsRow}>
          {STATS.map((s) => (
            <View key={s.label} style={styles.statCard}>
              <Text style={styles.statValue}>{s.v}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
        <View style={styles.card}>
          <Text style={styles.cardHeader}>Action Needed</Text>
          {ACTIONS.map((r, i) => (
            <Pressable
              key={r.title}
              onPress={() => router.push('/admin/applicant-review')}
              style={[styles.actionRow, i < ACTIONS.length - 1 && styles.rowBorder]}
            >
              <View style={styles.rowBody}>
                <Text style={styles.rowTitle}>{r.title}</Text>
                <Text style={styles.rowSub}>{r.sub}</Text>
              </View>
              <ChevronRight size={16} color={C.gray300} />
            </Pressable>
          ))}
        </View>
        <View style={styles.card}>
          <Text style={styles.cardHeader}>Upcoming Shifts</Text>
          {SHIFTS.map((r, i) => (
            <View key={r.title} style={[styles.shiftRow, i < SHIFTS.length - 1 && styles.rowBorder]}>
              <View>
                <Text style={styles.rowTitle}>{r.title}</Text>
                <Text style={styles.rowSub}>{r.info}</Text>
              </View>
              <Pressable
                style={styles.confirmBtn}
                onPress={() => router.push('/admin/confirm-attendance')}
              >
                <Text style={styles.confirmBtnText}>Confirm</Text>
              </Pressable>
            </View>
          ))}
        </View>
        <View style={styles.quickRow}>
          <Pressable style={styles.quickBtn} onPress={() => router.push('/admin/mentor-questions')}>
            <FileText size={15} color={C.gray700} />
            <Text style={styles.quickBtnText}>Questions</Text>
          </Pressable>
          <Pressable style={styles.quickBtn} onPress={() => router.push('/admin/talent-pipeline')}>
            <BarChart2 size={15} color={C.gray700} />
            <Text style={styles.quickBtnText}>Pipeline</Text>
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
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuBtn: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: C.gray100,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: C.gray900,
  },
  postBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: C.primary,
  },
  postBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: C.white,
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
  card: {
    backgroundColor: C.white,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  cardHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontWeight: '700',
    fontSize: 14,
    color: C.gray900,
    borderBottomWidth: 1,
    borderBottomColor: C.gray200,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  shiftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: C.gray200,
  },
  rowBody: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
  },
  rowSub: {
    fontSize: 12,
    color: C.gray500,
  },
  confirmBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: C.primaryLight,
  },
  confirmBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: C.primary,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 12,
  },
  quickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.gray200,
  },
  quickBtnText: {
    fontWeight: '700',
    fontSize: 14,
    color: C.gray700,
  },
});
