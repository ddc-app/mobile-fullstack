import { useRouter } from 'expo-router';
import { BookOpen } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Tag } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

const FILTERS = ['All', 'Beginner', 'Intermediate', 'Advanced'];

const LESSONS = [
  { title: 'Intro to Emergency Care', sub: 'Module 1', badge: 'New', bc: C.primary, bg: C.primaryLight },
  { title: 'Vital Signs 101', sub: 'Module 2', badge: 'In Progress', bc: C.amber, bg: C.amberLight },
  { title: 'Patient Communication', sub: 'Module 3', badge: 'Locked', bc: C.gray400, bg: C.gray100 },
  { title: 'Anatomy Basics', sub: 'Module 4', badge: 'Locked', bc: C.gray400, bg: C.gray100 },
  { title: 'Medical Ethics', sub: 'Module 5', badge: 'Locked', bc: C.gray400, bg: C.gray100 },
];

export default function LearnScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [active, setActive] = useState('All');

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.title}>Learn</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.filters}>
            {FILTERS.map((f) => (
              <Pressable
                key={f}
                onPress={() => setActive(f)}
                style={[
                  styles.filter,
                  { backgroundColor: active === f ? C.primary : C.gray100 },
                ]}
              >
                <Text
                  style={[styles.filterText, { color: active === f ? C.white : C.gray700 }]}
                >
                  {f}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {LESSONS.map((l, i) => (
          <Pressable
            key={l.title}
            onPress={() => router.push(`/lesson/module-${i + 1}`)}
            style={styles.card}
          >
            <View style={[styles.icon, { backgroundColor: l.bg }]}>
              <BookOpen size={18} color={l.bc} />
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.cardTitle} numberOfLines={1}>
                {l.title}
              </Text>
              <Text style={styles.cardSub}>{l.sub}</Text>
            </View>
            <Tag label={l.badge} bg={l.bg} color={l.bc} />
          </Pressable>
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
    marginBottom: 16,
  },
  filters: {
    flexDirection: 'row',
    gap: 8,
  },
  filter: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 999,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '700',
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
    minWidth: 0,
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
});
