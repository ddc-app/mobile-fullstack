import { useLocalSearchParams, useRouter } from 'expo-router';
import { Award, Clock, Users } from 'lucide-react-native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, Btn, Tag } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

export const MENTORS = {
  ps: {
    name: 'Dr. Preeti Mehta',
    role: 'Gastroenterologist',
    initials: 'PM',
    color: C.primary,
    org: "DDC",
    tags: ['Gastroenterology', 'Surgery', 'Pre-Med Advising'],
    about:
      "10+ years in gastroenterology at DDC. Passionate about mentoring aspiring doctors and showing students what a career in acute care really looks like — the highs, the hard days, and everything in between.",
    stats: [
      { icon: Clock, label: 'Years', value: '12' },
      { icon: Users, label: 'Mentees', value: '34' },
      { icon: Award, label: 'Rating', value: '4.9' },
    ],
    quote:
      'lorem ipsum dolor sit amet, consectetur adipiscing elit.',
  },
  jo: {
    name: 'Uma Narayanan, RN',
    role: 'Nurse Practitioner',
    initials: 'UN',
    color: C.green,
    org: "DDC",
    tags: ['Gastroenterology', 'Nursing', 'Patient Care'],
    about:
      'Specialist in gastroenterology, dedicated to nurturing the next generation of nurses. I help students understand the many paths into nursing — RN, BSN, NP — and which fits their goals.',
    stats: [
      { icon: Clock, label: 'Years', value: '9' },
      { icon: Users, label: 'Mentees', value: '21' },
      { icon: Award, label: 'Rating', value: '4.8' },
    ],
    quote:
      'lorem ipsum dolor sit amet, consectetur adipiscing elit.',
  },
  lc: {
    name: 'Anusha Seshadri',
    role: 'Data Scientist',
    initials: 'AS',
    color: C.amber,
    org: 'NHPE',
    tags: ['Data Science', 'AI', 'Software Development'],
    about:
      'Focused on health-tech and automation. I mentor students interested in data science and AI applications in healthcare.',
    stats: [
      { icon: Clock, label: 'Years', value: '15' },
      { icon: Users, label: 'Mentees', value: '18' },
      { icon: Award, label: 'Rating', value: '5.0' },
    ],
    quote:
      'lorem ipsum dolor sit amet, consectetur adipiscing elit.',
  },
} as const;

export type MentorId = keyof typeof MENTORS;

export default function MentorProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const mentor = MENTORS[(id as MentorId) in MENTORS ? (id as MentorId) : 'ps'];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <BackHeader title="Mentor Profile" />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.hero}>
          <Av size={76} initials={mentor.initials} color={mentor.color} />
          <Text style={styles.name}>{mentor.name}</Text>
          <Text style={[styles.role, { color: mentor.color }]}>{mentor.role}</Text>
          <Text style={styles.org}>{mentor.org}</Text>
          <View style={styles.tags}>
            {mentor.tags.map((t) => (
              <Tag key={t} label={t} bg={C.primaryLight} color={C.primary} />
            ))}
          </View>
        </View>
        <View style={styles.statsRow}>
          {mentor.stats.map((s) => (
            <View key={s.label} style={styles.statCard}>
              <s.icon size={16} color={mentor.color} />
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
        <View>
          <Text style={styles.sectionLabel}>ABOUT</Text>
          <Text style={styles.sectionText}>{mentor.about}</Text>
        </View>
        <View style={styles.quote}>
          <Text style={styles.quoteMark}>&ldquo;</Text>
          <Text style={styles.quoteText}>{mentor.quote}</Text>
          <Text style={styles.quoteAuthor}>— {mentor.name}</Text>
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Btn label="Ask a Question" onPress={() => router.push(`/ask-question?mentor=${id}`)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.white,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 20,
    paddingBottom: 24,
  },
  hero: {
    alignItems: 'center',
  },
  name: {
    fontSize: 20,
    fontWeight: '800',
    color: C.gray900,
    marginTop: 12,
  },
  role: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  org: {
    fontSize: 12,
    color: C.gray500,
    marginTop: 2,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: C.gray50,
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1.5,
    borderColor: C.gray100,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: C.gray900,
  },
  statLabel: {
    fontSize: 12,
    color: C.gray500,
    fontWeight: '500',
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
