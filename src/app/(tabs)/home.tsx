import { useRouter } from 'expo-router';
import { BadgeCheck, Bell, Calendar, Clock, Users } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProgressBar, Tag } from '@/components/ui-kit';
import { ACADEMY_MODULES, useAcademyProgress } from '@/constants/academy';
import { useAssessmentResult } from '@/constants/assessment';
import { Palette as C } from '@/constants/design';
import { STUDENT, liveShiftById, useApplications, useNotifications } from '@/constants/program';
import { timeBlockById } from '@/constants/shifts';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { progress } = useAcademyProgress();
  const modules = ACADEMY_MODULES.filter((m) => !m.assessment);
  const modulesDone = modules.filter((m) => progress[m.id]).length;
  const certified = useAssessmentResult().result?.passed ?? false;

  const apps = useApplications();
  const hours = apps.reduce((sum, a) => sum + (a.completedAt ? (a.hours ?? 0) : 0), 0);
  const upcomingApp = apps.find((a) => a.status === 'approved' && !a.completedAt);
  const upcoming = upcomingApp ? liveShiftById(upcomingApp.shiftId) : null;

  const unread = useNotifications().filter((n) => !n.read).length;

  const academyCta = certified
    ? { label: 'Explore shadowing shifts →', to: '/(tabs)/explore' as const }
    : modulesDone === modules.length
      ? { label: 'Take the readiness assessment →', to: '/module/m10' as const }
      : { label: 'Continue learning →', to: '/(tabs)/learn' as const };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.greeting}>Good morning,</Text>
          <Text style={styles.name}>{STUDENT.name} 👋</Text>
        </View>
        <Pressable style={styles.bellBtn} onPress={() => router.push('/notifications')}>
          <Bell size={20} color={C.gray600} />
          {unread > 0 && (
            <View style={styles.bellBadge}>
              <Text style={styles.bellBadgeText}>{unread}</Text>
            </View>
          )}
        </Pressable>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scrollContent}>
        <View style={styles.statsRow}>
          {[
            { label: 'Shadowing hours', value: `${hours}h` },
            { label: 'Modules', value: `${modulesDone}/${modules.length}` },
            { label: 'Streak', value: `🔥 ${STUDENT.streak}` },
          ].map((s) => (
            <View key={s.label} style={styles.statCard}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Academy progress */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.sectionTitle}>Readiness Academy</Text>
            {certified && (
              <View style={styles.readyChip}>
                <BadgeCheck size={13} color={C.green} />
                <Text style={styles.readyChipText}>Shadow360 Ready</Text>
              </View>
            )}
          </View>
          <View style={styles.progressRow}>
            <Text style={styles.progressLabel}>
              {modulesDone === modules.length
                ? certified
                  ? 'Academy complete. You are certified!'
                  : 'Modules done, pass the assessment to get certified'
                : `${modules.length - modulesDone} module${modules.length - modulesDone === 1 ? '' : 's'} to go`}
            </Text>
            <Text style={styles.progressPct}>
              {Math.round((modulesDone / modules.length) * 100)}%
            </Text>
          </View>
          <ProgressBar pct={(modulesDone / modules.length) * 100} />
          <Text style={styles.seeAll} onPress={() => router.push(academyCta.to)}>
            {academyCta.label}
          </Text>
        </View>

        {/* Upcoming shift */}
        <View>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Upcoming Shift</Text>
            <Text style={styles.seeAll} onPress={() => router.push('/schedule')}>
              See all →
            </Text>
          </View>
          {upcoming ? (
            <Pressable style={styles.oppCard} onPress={() => router.push(`/opportunity/${upcoming.id}`)}>
              <View style={styles.oppTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.oppTitle}>{upcoming.title}</Text>
                  <Text style={styles.oppSub}>
                    {upcoming.practice} · {upcoming.location}
                  </Text>
                </View>
                <Tag label="Confirmed" bg={C.greenLight} color={C.green} />
              </View>
              <View style={styles.oppMeta}>
                <View style={styles.metaItem}>
                  <Calendar size={11} color={C.gray400} />
                  <Text style={styles.metaText}>
                    {upcoming.day} · {upcoming.date}
                  </Text>
                </View>
                <View style={styles.metaItem}>
                  <Clock size={11} color={C.gray400} />
                  <Text style={styles.metaText}>{timeBlockById(upcoming.block).hours}</Text>
                </View>
                <View style={styles.metaItem}>
                  <Users size={11} color={C.gray400} />
                  <Text style={styles.metaText}>with {upcoming.mentor}</Text>
                </View>
              </View>
            </Pressable>
          ) : (
            <Pressable style={styles.oppCard} onPress={() => router.push('/(tabs)/explore')}>
              <Text style={styles.oppSub}>
                Nothing scheduled yet.{' '}
                <Text style={{ fontWeight: '700', color: C.primary }}>Explore open shifts</Text>
              </Text>
            </Pressable>
          )}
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
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  greeting: {
    fontSize: 14,
    color: C.gray500,
  },
  name: {
    fontSize: 22,
    fontWeight: '800',
    color: C.gray900,
  },
  bellBtn: {
    padding: 10,
    borderRadius: 14,
    backgroundColor: C.gray100,
  },
  bellBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: C.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  bellBadgeText: {
    color: C.white,
    fontSize: 9,
    fontWeight: '800',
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
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: C.primary,
  },
  statLabel: {
    fontSize: 11,
    color: C.gray500,
    fontWeight: '500',
    textAlign: 'center',
  },
  progressCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  readyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  readyChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: C.green,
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
    gap: 10,
  },
  progressLabel: {
    flex: 1,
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
  },
  oppTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 8,
  },
  oppTitle: {
    fontWeight: '700',
    fontSize: 14,
    color: C.gray900,
  },
  oppSub: {
    fontSize: 12,
    lineHeight: 17,
    color: C.gray500,
  },
  oppMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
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
