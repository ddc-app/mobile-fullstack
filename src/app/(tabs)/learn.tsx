import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Tag } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';
import { TRACKS, TRACK_LESSONS, trackById, type TrackId } from '@/constants/tracks';

const badgeStyle = {
  New: { bg: C.primaryLight, color: C.primary },
  'In Progress': { bg: C.amberLight, color: C.amber },
  Locked: { bg: C.gray100, color: C.gray400 },
} as const;

export default function LearnScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [active, setActive] = useState<TrackId | 'all'>('all');
  const lessons =
    active === 'all' ? TRACK_LESSONS : TRACK_LESSONS.filter((l) => l.track === active);

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.title}>Learn</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.filters}>
            <Pressable
              onPress={() => setActive('all')}
              style={[
                styles.filter,
                { backgroundColor: active === 'all' ? C.primary : C.gray100 },
              ]}
            >
              <Text
                style={[styles.filterText, { color: active === 'all' ? C.white : C.gray700 }]}
              >
                All Paths
              </Text>
            </Pressable>
            {TRACKS.map((t) => {
              const on = active === t.id;
              return (
                <Pressable
                  key={t.id}
                  onPress={() => setActive(t.id)}
                  style={[styles.filter, { backgroundColor: on ? t.color : C.gray100 }]}
                >
                  <Text style={[styles.filterText, { color: on ? C.white : C.gray700 }]}>
                    {t.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {lessons.map((l) => {
          const track = trackById(l.track);
          const b = badgeStyle[l.badge];
          return (
            <Pressable
              key={l.id}
              onPress={() => l.badge !== 'Locked' && router.push(`/lesson/${l.id}`)}
              style={[styles.card, l.badge === 'Locked' && styles.cardLocked]}
            >
              <View style={[styles.icon, { backgroundColor: track.bg }]}>
                <track.icon size={18} color={track.color} />
              </View>
              <View style={styles.cardBody}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {l.title}
                </Text>
                <Text style={styles.cardSub}>
                  {track.name} · {l.sub}
                </Text>
              </View>
              <Tag label={l.badge} bg={b.bg} color={b.color} />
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
  cardLocked: {
    opacity: 0.6,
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
