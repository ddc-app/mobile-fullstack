import { useRouter } from 'expo-router';
import { Calendar, Clock, Sparkles, Users } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { markModulesComplete } from '@/constants/academy';
import { setDemoResult } from '@/constants/assessment';
import { Palette as C } from '@/constants/design';
import { demoCertify, useLiveShifts, type LiveShift } from '@/constants/program';
import {
  DAYS,
  EXPERIENCES,
  TIME_BLOCKS,
  experienceById,
  matchesPrefs,
  timeBlockById,
  useShiftPrefs,
  type ExperienceId,
} from '@/constants/shifts';
import { useEligibility } from '@/hooks/use-eligibility';

function ShiftCard({ shift, recommended }: { shift: LiveShift; recommended?: boolean }) {
  const router = useRouter();
  const exp = experienceById(shift.experience);
  const block = timeBlockById(shift.block);
  return (
    <Pressable onPress={() => router.push(`/opportunity/${shift.id}`)} style={styles.shiftCard}>
      <View style={styles.shiftTopRow}>
        <View style={[styles.tierChip, { backgroundColor: exp.bg }]}>
          <Text style={[styles.tierChipText, { color: exp.text }]}>{exp.name}</Text>
        </View>
        {recommended && (
          <View
            style={[
              styles.tierChip,
              { backgroundColor: C.primaryLight, flexDirection: 'row', gap: 4, alignItems: 'center' },
            ]}
          >
            <Sparkles size={11} color={C.primary} />
            <Text style={[styles.tierChipText, { color: C.primary }]}>Fits your hours</Text>
          </View>
        )}
      </View>
      <Text style={styles.shiftTitle}>{shift.title}</Text>
      <Text style={styles.shiftSub}>
        {shift.practice} · {shift.location}
      </Text>
      <Text style={styles.shiftSub}>
        with <Text style={{ fontWeight: '600', color: C.gray700 }}>{shift.mentor}</Text>,{' '}
        {shift.mentorRole}
      </Text>
      <View style={styles.shiftMetaRow}>
        <View style={styles.metaItem}>
          <Calendar size={11} color={C.gray400} />
          <Text style={styles.metaText}>
            {shift.day} · {shift.date}
          </Text>
        </View>
        <View style={styles.metaItem}>
          <Clock size={11} color={C.gray400} />
          <Text style={styles.metaText}>{block.hours}</Text>
        </View>
        <View style={styles.metaItem}>
          <Users size={11} color={C.gray400} />
          <Text style={styles.metaText}>
            {shift.spots} spot{shift.spots > 1 ? 's' : ''}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function ExploreScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { prefs, toggleDay, toggleBlock } = useShiftPrefs();
  const [tierFilter, setTierFilter] = useState<ExperienceId | 'all'>('all');
  const { eligible } = useEligibility();

  const openShifts = useLiveShifts().filter((s) => s.status === 'open');
  const hasPrefs = prefs.days.length > 0 || prefs.blocks.length > 0;
  const filtered =
    tierFilter === 'all' ? openShifts : openShifts.filter((s) => s.experience === tierFilter);
  const recommended = filtered.filter((s) => matchesPrefs(s, prefs));
  const others = filtered.filter((s) => !recommended.includes(s));

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.title}>Explore</Text>
        <Text style={styles.sub}>
          Real shadowing shifts at partner practices. Set your availability and we'll surface what
          fits.
        </Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scrollContent}>
        {!eligible && (
          <View style={styles.unlockBanner}>
            <Pressable style={styles.unlockMain} onPress={() => router.push('/(tabs)/learn')}>
              <Text style={{ fontSize: 16 }}>🔓</Text>
              <Text style={styles.unlockText}>
                You can browse shifts now. Finish the{' '}
                <Text style={{ fontWeight: '700', color: C.primary }}>Readiness Academy</Text> and
                pass the assessment to unlock applying.
              </Text>
            </Pressable>
            <Pressable
              style={styles.demoBtn}
              onPress={() => demoCertify(markModulesComplete, setDemoResult)}
            >
              <Text style={styles.demoBtnText}>Demo: certify me</Text>
            </Pressable>
          </View>
        )}

        {/* Experience tiers */}
        <View style={{ gap: 8 }}>
          {EXPERIENCES.map((e) => (
            <View key={e.id} style={styles.tierCard}>
              <View style={[styles.tierChip, { backgroundColor: e.bg }]}>
                <Text style={[styles.tierChipText, { color: e.text }]}>{e.name}</Text>
              </View>
              <Text style={styles.tierDuration}>{e.duration}</Text>
              <Text style={styles.tierDesc}>{e.desc}</Text>
            </View>
          ))}
        </View>

        {/* Availability picker */}
        <View style={styles.prefsCard}>
          <Text style={styles.sectionLabel}>YOUR AVAILABILITY</Text>
          <Text style={styles.tierDesc}>
            Pick the days and times you're free, we'll recommend shifts that fit.
          </Text>
          <View style={styles.chipRow}>
            {DAYS.map((d) => {
              const on = prefs.days.includes(d);
              return (
                <Pressable
                  key={d}
                  onPress={() => toggleDay(d)}
                  style={[styles.chip, { backgroundColor: on ? C.primary : C.gray100 }]}
                >
                  <Text style={[styles.chipText, { color: on ? C.white : C.gray600 }]}>{d}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.chipRow}>
            {TIME_BLOCKS.map((b) => {
              const on = prefs.blocks.includes(b.id);
              return (
                <Pressable
                  key={b.id}
                  onPress={() => toggleBlock(b.id)}
                  style={[styles.chip, { backgroundColor: on ? C.primary : C.gray100 }]}
                >
                  <Text style={[styles.chipText, { color: on ? C.white : C.gray600 }]}>
                    {b.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Tier filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.chipRow}>
            <Pressable
              onPress={() => setTierFilter('all')}
              style={[
                styles.chip,
                { backgroundColor: tierFilter === 'all' ? C.gray900 : C.gray100 },
              ]}
            >
              <Text
                style={[styles.chipText, { color: tierFilter === 'all' ? C.white : C.gray600 }]}
              >
                All experiences
              </Text>
            </Pressable>
            {EXPERIENCES.map((e) => (
              <Pressable
                key={e.id}
                onPress={() => setTierFilter(e.id)}
                style={[
                  styles.chip,
                  { backgroundColor: tierFilter === e.id ? e.solid : C.gray100 },
                ]}
              >
                <Text
                  style={[styles.chipText, { color: tierFilter === e.id ? C.white : C.gray600 }]}
                >
                  {e.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>

        {/* Recommended */}
        {hasPrefs && (
          <View style={{ gap: 10 }}>
            <Text style={styles.sectionLabel}>RECOMMENDED FOR YOU</Text>
            {recommended.length > 0 ? (
              recommended.map((s) => <ShiftCard key={s.id} shift={s} recommended />)
            ) : (
              <View style={styles.emptyCard}>
                <Text style={styles.tierDesc}>
                  Nothing matches those hours yet, new shifts are added all the time. The full list
                  is below.
                </Text>
              </View>
            )}
          </View>
        )}

        {/* All / other shifts */}
        <View style={{ gap: 10 }}>
          <Text style={styles.sectionLabel}>{hasPrefs ? 'OTHER SHIFTS' : 'ALL SHIFTS'}</Text>
          {!hasPrefs && (
            <Text style={styles.tierDesc}>
              Tip: set your availability above to see recommendations first.
            </Text>
          )}
          {others.map((s) => (
            <ShiftCard key={s.id} shift={s} />
          ))}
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
    gap: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: C.gray900,
  },
  sub: {
    fontSize: 13,
    lineHeight: 18,
    color: C.gray500,
  },
  scrollContent: {
    padding: 20,
    gap: 16,
    paddingBottom: 32,
  },
  unlockBanner: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  unlockMain: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  demoBtn: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#FCD34D',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  demoBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  unlockText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: C.gray700,
  },
  tierCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 14,
    gap: 4,
    alignItems: 'flex-start',
  },
  tierChip: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tierChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  tierDuration: {
    fontSize: 12,
    fontWeight: '700',
    color: C.gray900,
    marginTop: 4,
  },
  tierDesc: {
    fontSize: 12,
    lineHeight: 17,
    color: C.gray500,
  },
  prefsCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: C.gray400,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  shiftCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    gap: 4,
  },
  shiftTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  shiftTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
  },
  shiftSub: {
    fontSize: 12,
    color: C.gray500,
  },
  shiftMetaRow: {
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
    fontSize: 11,
    color: C.gray400,
  },
  emptyCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
  },
});
