import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Btn, Tag } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

const SECTIONS = [
  {
    label: 'ABOUT',
    text: "Spend a 4-hour shift shadowing emergency medicine physicians and nurses at St. Mary's. You'll observe triage, patient assessment, and team communication in a real ED setting.",
  },
  {
    label: "WHAT YOU'LL LEARN",
    text: 'Emergency triage protocols, patient communication techniques, how the ED team coordinates under pressure, and basic medical documentation.',
  },
  {
    label: 'REQUIREMENTS',
    text: 'Must have completed Modules 1 and 2. Closed-toe shoes required. Arrive 10 minutes early for orientation.',
  },
];

export default function OpportunityDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.container}>
      <View style={[styles.hero, { paddingTop: insets.top + 8 }]}>
        <BackHeader title="Opportunity" light />
        <View style={styles.heroBody}>
          <Text style={styles.heroTitle}>ER Shadow Shift</Text>
          <Text style={styles.heroSub}>St. Mary&apos;s Medical Center</Text>
          <View style={styles.heroTags}>
            {['Emergency', 'In-person', '4 Hours'].map((t) => (
              <Tag key={t} label={t} bg="rgba(255,255,255,0.25)" color={C.white} />
            ))}
          </View>
        </View>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {SECTIONS.map((s) => (
          <View key={s.label}>
            <Text style={styles.sectionLabel}>{s.label}</Text>
            <Text style={styles.sectionText}>{s.text}</Text>
          </View>
        ))}
        <View style={styles.quote}>
          <Text style={styles.quoteMark}>&ldquo;</Text>
          <Text style={styles.quoteText}>
            This was the most eye-opening experience of my high school career. I knew I wanted to
            be an ER physician after this shift.
          </Text>
          <Text style={styles.quoteAuthor}>— Maya T., Class of 2024</Text>
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Btn label="Apply Now" onPress={() => router.push('/application-confirmation')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.white,
  },
  hero: {
    backgroundColor: C.primary,
    paddingBottom: 24,
  },
  heroBody: {
    paddingHorizontal: 20,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: C.white,
    marginTop: 8,
  },
  heroSub: {
    fontSize: 14,
    color: C.blue100,
    marginTop: 4,
  },
  heroTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 20,
    paddingBottom: 24,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: C.gray400,
    letterSpacing: 2,
    marginBottom: 6,
  },
  sectionText: {
    fontSize: 14,
    color: C.gray700,
    lineHeight: 22,
  },
  quote: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: C.gray50,
    borderWidth: 1.5,
    borderColor: C.gray200,
  },
  quoteMark: {
    fontSize: 30,
    color: C.gray300,
    lineHeight: 30,
  },
  quoteText: {
    fontSize: 14,
    fontStyle: 'italic',
    color: C.gray600,
    lineHeight: 22,
    marginTop: -8,
  },
  quoteAuthor: {
    fontSize: 12,
    fontWeight: '700',
    color: C.gray400,
    marginTop: 8,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderTopColor: C.gray200,
  },
});
