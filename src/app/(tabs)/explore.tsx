import { useRouter } from 'expo-router';
import { ChevronDown, Lock } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Tag } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

const OPPORTUNITIES = [
  {
    id: 'er-shadow-shift',
    title: 'ER Shadow Shift',
    sub: "St. Mary's Medical Center",
    tags: ['Emergency', 'In-person'],
    match: 95,
    locked: false,
  },
  {
    id: 'pediatrics-observation',
    title: 'Pediatrics Observation',
    sub: "Children's Hospital",
    tags: ['Pediatrics', 'Beginner'],
    match: 88,
    locked: false,
  },
  {
    id: 'surgery-suite-tour',
    title: 'Surgery Suite Tour',
    sub: 'University Hospital',
    tags: ['Surgery', 'Advanced'],
    match: 76,
    locked: false,
  },
  {
    id: 'nursing-practicum',
    title: 'Nursing Practicum',
    sub: 'Community Health Clinic',
    tags: ['Nursing', 'Weekly'],
    match: 62,
    locked: true,
  },
];

export default function ExploreScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.title}>Explore</Text>
        <View style={styles.filterRow}>
          <Pressable style={styles.select}>
            <Text style={styles.selectText}>All Specialties</Text>
            <ChevronDown size={14} color={C.gray500} />
          </Pressable>
          <Pressable style={styles.select}>
            <Text style={styles.selectText}>Any Date</Text>
            <ChevronDown size={14} color={C.gray500} />
          </Pressable>
        </View>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {OPPORTUNITIES.map((o) => (
          <View key={o.id}>
            <Pressable
              onPress={() => !o.locked && router.push(`/opportunity/${o.id}`)}
              style={styles.card}
            >
              <View style={styles.cardTop}>
                <View>
                  <Text style={styles.cardTitle}>{o.title}</Text>
                  <Text style={styles.cardSub}>{o.sub}</Text>
                </View>
                <View style={styles.match}>
                  <Text style={styles.matchText}>{o.match}%</Text>
                </View>
              </View>
              <View style={styles.tags}>
                {o.tags.map((t) => (
                  <Tag key={t} label={t} />
                ))}
              </View>
            </Pressable>
            {o.locked && (
              <View style={styles.lockOverlay}>
                <Lock size={20} color={C.gray500} />
                <Text style={styles.lockText}>Complete Module 3 to unlock</Text>
              </View>
            )}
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
  header: {
    backgroundColor: C.white,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: C.gray900,
    marginBottom: 12,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  select: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: C.gray100,
  },
  selectText: {
    fontSize: 12,
    fontWeight: '600',
    color: C.gray700,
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
    marginBottom: 8,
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
  match: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: C.primaryLight,
  },
  matchText: {
    fontSize: 12,
    fontWeight: '800',
    color: C.primary,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  lockOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.85)',
  },
  lockText: {
    fontSize: 12,
    fontWeight: '700',
    color: C.gray500,
  },
});
