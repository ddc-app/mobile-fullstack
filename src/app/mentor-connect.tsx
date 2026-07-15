import { useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

const MENTORS = [
  {
    id: 'ps',
    name: 'Dr. Preeti Mehta',
    role: 'Gastroenterologist',
    desc: "10+ years in gastroenterology at DDC. Passionate about mentoring aspiring doctors.",
    initials: 'PM',
    color: C.primary,
  },
  {
    id: 'jo',
    name: 'Uma Narayanan, RN',
    role: 'Nurse Practitioner',
    desc: 'Specialist in gastroenterology, dedicated to nurturing the next generation of nurses.',
    initials: 'UN',
    color: C.green,
  },
  {
    id: 'lc',
    name: 'Anusha Seshadri',
    role: 'Data Scientist',
    desc: 'Focused on health-tech and automation. I mentor students interested in data science and AI applications in healthcare.',
    initials: 'AS',
    color: C.amber,
  },
];

export default function MentorConnectScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <BackHeader title="Mentor Connect" />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {MENTORS.map((m) => (
          <Pressable
            key={m.name}
            style={styles.card}
            onPress={() => router.push(`/mentor/${m.id}`)}
          >
            <Av size={54} initials={m.initials} color={m.color} />
            <View style={styles.cardBody}>
              <Text style={styles.name}>{m.name}</Text>
              <Text style={[styles.role, { color: m.color }]}>{m.role}</Text>
              <Text style={styles.desc}>{m.desc}</Text>
            </View>
            <ChevronRight size={16} color={C.gray300} />
          </Pressable>
        ))}
      </ScrollView>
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
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.gray100,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  cardBody: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontWeight: '700',
    fontSize: 14,
    color: C.gray900,
  },
  role: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  desc: {
    fontSize: 12,
    color: C.gray500,
    marginTop: 4,
    lineHeight: 17,
  },
});
