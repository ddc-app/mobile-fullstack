import { CheckCircle, Download, Share2, Star } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, ProgressBar, Tag } from '@/components/ui-kit';
import { ACADEMY_MODULES, useAcademyProgress } from '@/constants/academy';
import { useAssessmentResult } from '@/constants/assessment';
import { Palette as C } from '@/constants/design';
import { STUDENT, liveShiftById, useApplications } from '@/constants/program';

export default function PortfolioScreen() {
  const insets = useSafeAreaInsets();
  const { progress } = useAcademyProgress();
  const modules = ACADEMY_MODULES.filter((m) => !m.assessment);
  const doneModules = modules.filter((m) => progress[m.id]);
  const academyPct = Math.round((doneModules.length / modules.length) * 100);
  const certified = useAssessmentResult().result?.passed ?? false;

  const completed = useApplications().filter((a) => a.completedAt);
  const verifiedHours = completed
    .filter((a) => a.hoursVerified)
    .reduce((sum, a) => sum + (a.hours ?? 0), 0);
  const latestReflection = [...completed].reverse().find((a) => a.reflection);

  const stats = [
    { label: 'Verified hours', v: String(verifiedHours) },
    { label: 'Shifts', v: String(completed.length) },
    { label: 'Modules', v: `${doneModules.length}/${modules.length}` },
  ];
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <BackHeader title="Portfolio" />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <Av size={64} initials={STUDENT.initials} color={C.primary} />
            <View style={styles.sheetHeaderText}>
              <Text style={styles.name}>{STUDENT.name}</Text>
              <Text style={styles.school}>
                {STUDENT.grade} · {STUDENT.school}
              </Text>
              <View style={styles.trackRow}>
                <Star size={12} color={C.amber} fill={C.amber} />
                <Text style={styles.track}>
                  {certified ? 'Shadow360 Ready · Certified' : `Readiness Academy · ${academyPct}% complete`}
                </Text>
              </View>
            </View>
          </View>
          <View style={styles.statsRow}>
            {stats.map((s) => (
              <View key={s.label} style={styles.stat}>
                <Text style={styles.statValue}>{s.v}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>CLINICAL EXPERIENCE</Text>
            {completed.length === 0 && (
              <Text style={styles.expSub}>Your completed shifts will appear here.</Text>
            )}
            {completed.map((a) => {
              const shift = liveShiftById(a.shiftId);
              return (
                <View key={a.id} style={styles.expRow}>
                  <CheckCircle size={14} color={a.hoursVerified ? C.green : C.amber} />
                  <View style={styles.expBody}>
                    <Text style={styles.expTitle}>{shift.title}</Text>
                    <Text style={styles.expSub}>
                      {shift.practice} · {shift.date} · {a.hours}h{' '}
                      {a.hoursVerified ? 'verified' : 'pending'}
                    </Text>
                    {a.mentorFeedback ? (
                      <Text style={styles.expFeedback}>
                        "{a.mentorFeedback}" · {shift.mentor}
                      </Text>
                    ) : null}
                  </View>
                </View>
              );
            })}
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>COMPLETED MODULES</Text>
            <View style={styles.modules}>
              {doneModules.length === 0 && <Text style={styles.expSub}>None yet.</Text>}
              {doneModules.map((m) => (
                <Tag key={m.id} label={m.title} bg={C.greenLight} color={C.green} />
              ))}
            </View>
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>REFLECTION HIGHLIGHT</Text>
            {latestReflection ? (
              <View style={styles.quote}>
                <Text style={styles.quoteText}>{latestReflection.reflection}</Text>
                <Text style={styles.quoteAuthor}>
                  {liveShiftById(latestReflection.shiftId).title} reflection
                </Text>
              </View>
            ) : (
              <Text style={styles.expSub}>After your first shift, your reflection shows up here.</Text>
            )}
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>ACADEMY PROGRESS</Text>
            <ProgressBar pct={academyPct} />
          </View>
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Pressable style={styles.shareBtn}>
          <Share2 size={15} color={C.gray700} />
          <Text style={styles.shareText}>Share</Text>
        </Pressable>
        <Pressable style={styles.downloadBtn}>
          <Download size={15} color={C.white} />
          <Text style={styles.downloadText}>Download PDF</Text>
        </Pressable>
      </View>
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
    padding: 20,
  },
  sheet: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 20,
    gap: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  sheetHeader: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
  },
  sheetHeaderText: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: '800',
    color: C.gray900,
  },
  school: {
    fontSize: 12,
    color: C.gray500,
    fontWeight: '500',
    marginTop: 2,
  },
  trackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  track: {
    fontSize: 12,
    color: C.gray600,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    borderRadius: 12,
    backgroundColor: C.gray50,
    paddingVertical: 12,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontWeight: '800',
    fontSize: 20,
    color: C.primary,
  },
  statLabel: {
    fontSize: 12,
    color: C.gray500,
    fontWeight: '500',
  },
  section: {
    gap: 8,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: C.gray400,
    letterSpacing: 2,
  },
  expRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  expBody: {
    flex: 1,
  },
  expTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
  },
  expSub: {
    fontSize: 12,
    color: C.gray500,
  },
  expFeedback: {
    fontSize: 12,
    fontStyle: 'italic',
    color: C.gray600,
    marginTop: 2,
  },
  modules: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quote: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: C.primaryLight,
    borderLeftWidth: 4,
    borderLeftColor: C.primary,
  },
  quoteText: {
    fontSize: 14,
    fontStyle: 'italic',
    color: C.gray700,
    lineHeight: 21,
  },
  quoteAuthor: {
    fontSize: 12,
    fontWeight: '700',
    color: C.gray400,
    marginTop: 6,
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderTopColor: C.gray200,
  },
  shareBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.gray200,
  },
  shareText: {
    fontWeight: '700',
    fontSize: 14,
    color: C.gray700,
  },
  downloadBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: C.primary,
  },
  downloadText: {
    fontWeight: '700',
    fontSize: 14,
    color: C.white,
  },
});
