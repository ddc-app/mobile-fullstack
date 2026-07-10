import { useRouter } from 'expo-router';
import { Clock, MapPin } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Tag } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

const SCHEDULE = [
  {
    month: 'JULY 2026',
    shifts: [
      {
        day: '15',
        weekday: 'WED',
        title: 'ER Shadow Shift',
        org: "St. Mary's Medical Center",
        time: '9:00 AM – 1:00 PM',
        status: 'Confirmed',
        canCheckIn: true,
      },
      {
        day: '24',
        weekday: 'FRI',
        title: 'Pediatrics Observation',
        org: "Children's Hospital",
        time: '1:00 PM – 4:00 PM',
        status: 'Pending',
        canCheckIn: false,
      },
    ],
  },
  {
    month: 'AUGUST 2026',
    shifts: [
      {
        day: '02',
        weekday: 'SUN',
        title: 'Surgery Suite Tour',
        org: 'University Hospital',
        time: '10:00 AM – 12:00 PM',
        status: 'Waitlisted',
        canCheckIn: false,
      },
    ],
  },
];

const STATUS_STYLE: Record<string, { bg: string; color: string }> = {
  Confirmed: { bg: C.greenLight, color: C.green },
  Pending: { bg: C.amberLight, color: C.amber },
  Waitlisted: { bg: C.gray100, color: C.gray500 },
};

export default function ScheduleScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <BackHeader title="My Schedule" />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {SCHEDULE.map((group) => (
          <View key={group.month}>
            <Text style={styles.month}>{group.month}</Text>
            <View style={styles.cards}>
              {group.shifts.map((s) => {
                const st = STATUS_STYLE[s.status];
                return (
                  <View key={s.title} style={styles.card}>
                    <View style={styles.dateCol}>
                      <Text style={styles.weekday}>{s.weekday}</Text>
                      <Text style={styles.day}>{s.day}</Text>
                    </View>
                    <View style={styles.cardBody}>
                      <View style={styles.cardTop}>
                        <Text style={styles.cardTitle}>{s.title}</Text>
                        <Tag label={s.status} bg={st.bg} color={st.color} />
                      </View>
                      <View style={styles.metaItem}>
                        <MapPin size={11} color={C.gray400} />
                        <Text style={styles.metaText}>{s.org}</Text>
                      </View>
                      <View style={styles.metaItem}>
                        <Clock size={11} color={C.gray400} />
                        <Text style={styles.metaText}>{s.time}</Text>
                      </View>
                      {s.canCheckIn && (
                        <Pressable
                          style={styles.checkInBtn}
                          onPress={() => router.push('/shift-check-in')}
                        >
                          <Text style={styles.checkInText}>Check In</Text>
                        </Pressable>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.screenBg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 20,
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
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  dateCol: {
    alignItems: 'center',
    justifyContent: 'flex-start',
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
