import { Calendar, ChevronRight } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Tag } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

type Status = 'Approved' | 'Pending' | 'Waitlisted' | 'Declined';

const STATUS_STYLE: Record<Status, { bg: string; color: string }> = {
  Approved: { bg: C.greenLight, color: C.green },
  Pending: { bg: C.amberLight, color: C.amber },
  Waitlisted: { bg: C.gray100, color: C.gray500 },
  Declined: { bg: C.dangerLight, color: C.danger },
};

const APPLICATIONS: {
  title: string;
  org: string;
  date: string;
  applied: string;
  status: Status;
}[] = [
  {
    title: 'ER Shadow Shift',
    org: "St. Mary's Medical Center",
    date: 'Jul 15, 2026',
    applied: 'Applied Jul 2',
    status: 'Approved',
  },
  {
    title: 'Pediatrics Observation',
    org: "Children's Hospital",
    date: 'Jul 24, 2026',
    applied: 'Applied Jul 8',
    status: 'Pending',
  },
  {
    title: 'Surgery Suite Tour',
    org: 'University Hospital',
    date: 'Aug 2, 2026',
    applied: 'Applied Jul 9',
    status: 'Waitlisted',
  },
  {
    title: 'Radiology Lab Visit',
    org: 'City Imaging Center',
    date: 'Jun 12, 2026',
    applied: 'Applied May 30',
    status: 'Declined',
  },
];

export default function ApplicationsScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <BackHeader title="My Applications" />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {APPLICATIONS.map((a) => {
          const s = STATUS_STYLE[a.status];
          return (
            <Pressable key={a.title} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.cardBody}>
                  <Text style={styles.cardTitle}>{a.title}</Text>
                  <Text style={styles.cardSub}>{a.org}</Text>
                </View>
                <Tag label={a.status} bg={s.bg} color={s.color} />
              </View>
              <View style={styles.cardBottom}>
                <View style={styles.metaItem}>
                  <Calendar size={11} color={C.gray400} />
                  <Text style={styles.metaText}>{a.date}</Text>
                </View>
                <Text style={styles.metaText}>{a.applied}</Text>
                <View style={styles.flexSpacer} />
                <ChevronRight size={14} color={C.gray300} />
              </View>
            </Pressable>
          );
        })}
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
    gap: 12,
  },
  card: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardBody: {
    flex: 1,
  },
  cardTitle: {
    fontWeight: '700',
    fontSize: 14,
    color: C.gray900,
  },
  cardSub: {
    fontSize: 12,
    color: C.gray500,
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
  flexSpacer: {
    flex: 1,
  },
});
