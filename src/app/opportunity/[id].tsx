import { useLocalSearchParams, useRouter } from 'expo-router';
import { Calendar, CheckCircle, Circle, Clock, MapPin, Users } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Btn } from '@/components/ui-kit';
import { markModulesComplete } from '@/constants/academy';
import { setDemoResult } from '@/constants/assessment';
import { Palette as C } from '@/constants/design';
import { demoCertify, liveShiftById, useLiveShifts } from '@/constants/program';
import { STATIC_REQUIREMENTS, experienceById, timeBlockById } from '@/constants/shifts';
import { useEligibility } from '@/hooks/use-eligibility';

export default function OpportunityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  useLiveShifts(); // re-render when live shift data changes
  const shift = liveShiftById(id);
  const exp = experienceById(shift.experience);
  const block = timeBlockById(shift.block);
  const { modulesDone, assessmentPassed, eligible } = useEligibility();

  const autoRequirements = [
    { label: 'Completed Shadow360 modules', done: modulesDone },
    { label: 'Passed readiness assessment', done: assessmentPassed },
  ];

  return (
    <View style={styles.container}>
      <View style={{ paddingTop: insets.top }}>
        <BackHeader title="" />
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.heroChip}>
            <Text style={styles.heroChipText}>{exp.name} Experience</Text>
          </View>
          <Text style={styles.heroTitle}>{shift.title}</Text>
          <Text style={styles.heroSub}>
            {shift.practice} · {shift.location}
          </Text>
          <View style={styles.heroMeta}>
            <View style={styles.heroMetaItem}>
              <Calendar size={14} color="#DBEAFE" />
              <Text style={styles.heroMetaText}>
                {shift.day} · {shift.date}
              </Text>
            </View>
            <View style={styles.heroMetaItem}>
              <Clock size={14} color="#DBEAFE" />
              <Text style={styles.heroMetaText}>{block.hours}</Text>
            </View>
            <View style={styles.heroMetaItem}>
              <Users size={14} color="#DBEAFE" />
              <Text style={styles.heroMetaText}>
                {shift.spots} spot{shift.spots > 1 ? 's' : ''}
              </Text>
            </View>
            <View style={styles.heroMetaItem}>
              <MapPin size={14} color="#DBEAFE" />
              <Text style={styles.heroMetaText}>{shift.location}</Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.sectionLabel}>ABOUT THIS EXPERIENCE</Text>
          <Text style={styles.bodyText}>{shift.about}</Text>
          <Text style={[styles.bodyText, { color: C.gray500, marginTop: 6 }]}>
            {exp.duration}. {exp.desc}
          </Text>

          <Text style={styles.sectionLabel}>YOUR MENTOR</Text>
          <Text style={styles.bodyText}>
            <Text style={{ fontWeight: '700', color: C.gray900 }}>{shift.mentor}</Text> ·{' '}
            {shift.mentorRole}
          </Text>

          <Text style={styles.sectionLabel}>REQUIREMENTS</Text>
          <View style={{ gap: 10 }}>
            {autoRequirements.map((r) => (
              <View key={r.label} style={styles.reqRow}>
                {r.done ? (
                  <CheckCircle size={17} color="#10B981" />
                ) : (
                  <Circle size={17} color={C.gray300} />
                )}
                <Text
                  style={[
                    styles.bodyText,
                    { flex: 1, color: r.done ? C.gray700 : C.gray500 },
                  ]}
                >
                  {r.label}
                </Text>
                {!r.done && (
                  <Pressable onPress={() => router.push('/(tabs)/learn')}>
                    <Text style={styles.finishLink}>Finish this</Text>
                  </Pressable>
                )}
              </View>
            ))}
            {STATIC_REQUIREMENTS.map((r) => (
              <View key={r} style={styles.reqRow}>
                <CheckCircle size={17} color={C.gray300} />
                <Text style={[styles.bodyText, { flex: 1, color: C.gray500 }]}>{r}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.reqNote}>
            You'll confirm the remaining items during your application.
          </Text>

          {eligible ? (
            <Btn
              label="Apply Now"
              onPress={() => router.push(`/apply/${shift.id}`)}
              style={{ marginTop: 20 }}
            />
          ) : (
            <View style={styles.lockedCard}>
              <Text style={styles.lockedTitle}>Applying unlocks when you're certified</Text>
              <Text style={[styles.bodyText, { textAlign: 'center' }]}>
                Complete the Academy modules and pass the readiness assessment, then come back to
                apply.
              </Text>
              <Btn
                label="Go to the Academy"
                variant="secondary"
                onPress={() => router.push('/(tabs)/learn')}
                style={{ marginTop: 10 }}
              />
              <Pressable onPress={() => demoCertify(markModulesComplete, setDemoResult)}>
                <Text style={styles.demoLink}>Demo: skip ahead, certify me instantly</Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.white,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  hero: {
    backgroundColor: '#1E40AF',
    borderRadius: 24,
    padding: 22,
    gap: 6,
  },
  heroChip: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  heroChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: C.white,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: C.white,
    marginTop: 6,
  },
  heroSub: {
    fontSize: 13,
    color: '#BFDBFE',
  },
  heroMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 10,
  },
  heroMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  heroMetaText: {
    fontSize: 12,
    color: '#EFF6FF',
  },
  body: {
    marginTop: 8,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: C.gray400,
    marginTop: 22,
    marginBottom: 8,
  },
  bodyText: {
    fontSize: 13,
    lineHeight: 19,
    color: C.gray700,
  },
  reqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  finishLink: {
    fontSize: 12,
    fontWeight: '700',
    color: C.primary,
    textDecorationLine: 'underline',
  },
  reqNote: {
    fontSize: 11,
    color: C.gray400,
    marginTop: 10,
  },
  lockedCard: {
    marginTop: 20,
    backgroundColor: C.gray50,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 6,
  },
  lockedTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
  },
  demoLink: {
    marginTop: 10,
    fontSize: 11,
    fontWeight: '700',
    color: C.gray400,
    textDecorationLine: 'underline',
  },
});
