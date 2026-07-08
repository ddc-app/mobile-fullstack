import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, Btn, Tag } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

const SECTIONS = [
  {
    label: 'PERSONAL STATEMENT',
    text: "I've always been drawn to emergency medicine because of its fast-paced environment and the direct impact it has on patients' lives. This shadowing experience will help me understand what that path looks like.",
  },
  {
    label: 'RELEVANT EXPERIENCE',
    text: 'Volunteered at a local hospital for 6 months. Completed CPR certification. Participated in health science club for 2 years.',
  },
  {
    label: 'WHY THIS OPPORTUNITY',
    text: "St. Mary's has an excellent reputation for student mentorship and I'm eager to learn from the emergency team specifically.",
  },
];

export default function ApplicantReviewScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <BackHeader title="Applicant Review" />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.applicant}>
          <Av size={52} initials="MT" color={C.amber} />
          <View style={styles.applicantBody}>
            <Text style={styles.applicantName}>Maya Thompson</Text>
            <Text style={styles.applicantSub}>10th Grade · Westside High</Text>
          </View>
          <Tag label="Score: 87" bg={C.primaryLight} color={C.primary} />
        </View>
        {SECTIONS.map((s) => (
          <View key={s.label}>
            <Text style={styles.sectionLabel}>{s.label}</Text>
            <Text style={styles.sectionText}>{s.text}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.footerBtn}>
          <Btn label="Decline" variant="danger" onPress={() => router.back()} />
        </View>
        <View style={styles.footerBtn}>
          <Btn label="Approve" onPress={() => router.back()} />
        </View>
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
  },
  applicant: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: C.gray50,
    borderWidth: 1.5,
    borderColor: C.gray200,
  },
  applicantBody: {
    flex: 1,
  },
  applicantName: {
    fontWeight: '700',
    fontSize: 16,
    color: C.gray900,
  },
  applicantSub: {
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
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: C.gray200,
  },
  footerBtn: {
    flex: 1,
  },
});
