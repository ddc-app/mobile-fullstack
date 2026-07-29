import { useRouter } from 'expo-router';
import { Clock, HeartPulse, MapPin } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Tag } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';
import { ALL_HEALTH_REQUIREMENTS, useHealthDocs } from '@/constants/health';
import { liveShiftById, useApplications, type ShiftApplication } from '@/constants/program';
import { timeBlockById } from '@/constants/shifts';

const dayNum = (date: string) => date.match(/\d+/)?.[0] ?? '–';

export default function ScheduleScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const apps = useApplications();
  const upcoming = apps.filter((a) => a.status === 'approved' && !a.completedAt);
  const pending = apps.filter((a) => a.status === 'pending');
  const past = apps.filter((a) => a.completedAt);

  const healthDocs = useHealthDocs();
  const healthMissing =
    ALL_HEALTH_REQUIREMENTS.length -
    ALL_HEALTH_REQUIREMENTS.filter((r) => healthDocs[r.id]).length;

  const shiftCard = (a: ShiftApplication, opts: { canCheckIn?: boolean; done?: boolean }) => {
    const s = liveShiftById(a.shiftId);
    return (
      <View key={a.id} style={styles.card}>
        <View style={styles.dateCol}>
          <Text style={styles.weekday}>{s.day.toUpperCase()}</Text>
          <Text style={styles.day}>{dayNum(s.date)}</Text>
        </View>
        <View style={styles.cardBody}>
          <View style={styles.cardTop}>
            <Text style={styles.cardTitle}>{s.title}</Text>
            {opts.done ? (
              <Tag
                label={a.hoursVerified ? `${a.hours}h verified` : `${a.hours}h pending review`}
                bg={a.hoursVerified ? C.greenLight : C.amberLight}
                color={a.hoursVerified ? C.green : C.amber}
              />
            ) : (
              <Tag
                label={a.status === 'approved' ? 'Confirmed' : 'Pending'}
                bg={a.status === 'approved' ? C.greenLight : C.amberLight}
                color={a.status === 'approved' ? C.green : C.amber}
              />
            )}
          </View>
          <View style={styles.metaItem}>
            <MapPin size={11} color={C.gray400} />
            <Text style={styles.metaText}>
              {s.practice} · {s.location}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Clock size={11} color={C.gray400} />
            <Text style={styles.metaText}>
              {s.date} · {timeBlockById(s.block).hours} · with {s.mentor}
            </Text>
          </View>
          {opts.canCheckIn && (
            <Pressable
              style={styles.checkInBtn}
              onPress={() => router.push({ pathname: '/shift-check-in', params: { app: a.id } })}
            >
              <Text style={styles.checkInText}>Check In</Text>
            </Pressable>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <BackHeader title="My Schedule" />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scrollContent}>
        {apps.length > 0 && healthMissing > 0 && (
          <Pressable style={styles.healthBanner} onPress={() => router.push('/health')}>
            <HeartPulse size={18} color="#D97706" />
            <Text style={styles.healthText}>
              <Text style={{ fontWeight: '700' }}>
                {healthMissing} health document{healthMissing === 1 ? '' : 's'} still needed
              </Text>{' '}
              before your first shift. Tap to upload your physical, titers, and vaccine records.
            </Text>
          </Pressable>
        )}

        <View>
          <Text style={styles.month}>UPCOMING</Text>
          <View style={styles.cards}>
            {upcoming.length === 0 && (
              <Pressable style={styles.emptyCard} onPress={() => router.push('/(tabs)/explore')}>
                <Text style={styles.emptyText}>
                  Nothing scheduled yet.{' '}
                  <Text style={{ fontWeight: '700', color: C.primary }}>Explore open shifts</Text>{' '}
                  to apply.
                </Text>
              </Pressable>
            )}
            {upcoming.map((a) => shiftCard(a, { canCheckIn: true }))}
          </View>
        </View>

        {pending.length > 0 && (
          <View>
            <Text style={styles.month}>AWAITING APPROVAL</Text>
            <View style={styles.cards}>{pending.map((a) => shiftCard(a, {}))}</View>
          </View>
        )}

        {past.length > 0 && (
          <View>
            <Text style={styles.month}>COMPLETED</Text>
            <View style={styles.cards}>{past.map((a) => shiftCard(a, { done: true }))}</View>
          </View>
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
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 20,
  },
  healthBanner: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 16,
    padding: 14,
  },
  healthText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: C.gray700,
  },
  month: {
    fontSize: 12,
    fontWeight: '800',
    color: C.gray400,
    letterSpacing: 2,
    marginBottom: 10,
  },
  cards: {
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    gap: 16,
  },
  emptyCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 19,
    color: C.gray500,
  },
  dateCol: {
    alignItems: 'center',
    width: 40,
  },
  weekday: {
    fontSize: 12,
    fontWeight: '700',
    color: C.gray400,
    letterSpacing: 1,
  },
  day: {
    fontSize: 22,
    fontWeight: '800',
    color: C.gray900,
  },
  cardBody: {
    flex: 1,
    gap: 4,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 2,
  },
  cardTitle: {
    flex: 1,
    fontWeight: '700',
    fontSize: 14,
    color: C.gray900,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    flex: 1,
    fontSize: 12,
    color: C.gray400,
  },
  checkInBtn: {
    marginTop: 10,
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: C.green,
  },
  checkInText: {
    fontSize: 12,
    fontWeight: '700',
    color: C.white,
  },
});
