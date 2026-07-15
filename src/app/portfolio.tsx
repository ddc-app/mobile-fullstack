import { CheckCircle, Download, Share2, Star } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, ProgressBar, Tag } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

const STATS = [
  { label: 'Hours', v: '12' },
  { label: 'Shifts', v: '3' },
  { label: 'Modules', v: '8' },
];

const EXPERIENCE = [
  { title: 'ER Shadow Shift', org: "St. Mary's Medical Center", date: 'Jun 20, 2026', hours: '4 hrs' },
  { title: 'Pediatrics Observation', org: "Children's Hospital", date: 'May 10, 2026', hours: '3 hrs' },
  { title: 'Anatomy Seminar', org: 'University Hospital', date: 'Apr 5, 2026', hours: '2 hrs' },
];

export default function PortfolioScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <BackHeader title="Portfolio" />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <Av size={64} initials="AD" color={C.primary} />
            <View style={styles.sheetHeaderText}>
              <Text style={styles.name}>Ananeah Dhanamjay</Text>
              <Text style={styles.school}>11th Grade · Syosset High School</Text>
              <View style={styles.trackRow}>
                <Star size={12} color={C.amber} fill={C.amber} />
                <Text style={styles.track}>Healthcare Track · 60% complete</Text>
              </View>
            </View>
          </View>
          <View style={styles.statsRow}>
            {STATS.map((s) => (
              <View key={s.label} style={styles.stat}>
                <Text style={styles.statValue}>{s.v}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>CLINICAL EXPERIENCE</Text>
            {EXPERIENCE.map((e) => (
              <View key={e.title} style={styles.expRow}>
                <CheckCircle size={14} color={C.green} />
                <View style={styles.expBody}>
                  <Text style={styles.expTitle}>{e.title}</Text>
                  <Text style={styles.expSub}>
                    {e.org} · {e.date} · {e.hours}
                  </Text>
                </View>
              </View>
            ))}
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>COMPLETED MODULES</Text>
            <View style={styles.modules}>
              {['EM Module 1', 'Vital Signs', 'Ethics 101'].map((m) => (
                <Tag key={m} label={m} bg={C.greenLight} color={C.green} />
              ))}
            </View>
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>REFLECTION HIGHLIGHT</Text>
            <View style={styles.quote}>
              <Text style={styles.quoteText}>
                Watching the ED team coordinate a trauma response showed me how much communication
                matters in medicine. I want to be part of a team like that.
              </Text>
              <Text style={styles.quoteAuthor}>— ER Shadow Shift reflection, Jun 2026</Text>
            </View>
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>TRACK PROGRESS</Text>
            <ProgressBar pct={60} />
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
