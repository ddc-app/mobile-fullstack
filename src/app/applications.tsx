import { useRouter } from 'expo-router';
import { Calendar, ChevronRight } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Tag } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';
import { liveShiftById, useApplications } from '@/constants/program';

const STATUS_STYLE = {
  approved: { label: 'Approved', bg: C.greenLight, color: C.green },
  pending: { label: 'Pending', bg: C.amberLight, color: C.amber },
  declined: { label: 'Declined', bg: C.dangerLight, color: C.danger },
} as const;

export default function ApplicationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const apps = useApplications();
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <BackHeader title="My Applications" />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {apps.length === 0 && (
          <Pressable style={styles.card} onPress={() => router.push('/(tabs)/explore')}>
            <Text style={styles.cardSub}>
              You haven't applied to anything yet.{' '}
              <Text style={{ fontWeight: '700', color: C.primary }}>Explore open shifts</Text>
            </Text>
          </Pressable>
        )}
        {apps.map((a) => {
          const shift = liveShiftById(a.shiftId);
          const s = a.completedAt
            ? { label: 'Completed', bg: C.gray100, color: C.gray500 }
            : STATUS_STYLE[a.status];
          return (
            <Pressable
              key={a.id}
              style={styles.card}
              onPress={() => router.push(`/opportunity/${shift.id}`)}
            >
              <View style={styles.cardTop}>
                <View style={styles.cardBody}>
                  <Text style={styles.cardTitle}>{shift.title}</Text>
                  <Text style={styles.cardSub}>
                    {shift.practice} · {shift.location}
                  </Text>
                </View>
                <Tag label={s.label} bg={s.bg} color={s.color} />
              </View>
              <View style={styles.cardBottom}>
                <View style={styles.metaItem}>
                  <Calendar size={11} color={C.gray400} />
                  <Text style={styles.metaText}>
                    {shift.day} · {shift.date}
                  </Text>
                </View>
                <Text style={styles.metaText}>Applied {a.appliedAt}</Text>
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
