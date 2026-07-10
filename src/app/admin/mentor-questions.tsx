import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, Tag } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

const QUESTIONS = [
  {
    id: 'jr',
    name: 'Jordan Rivera',
    preview: "What's a typical day like for an ER physician?",
    time: '2h ago',
    status: 'New',
    color: C.primary,
  },
  {
    id: 'cv',
    name: 'Carlos Vega',
    preview: 'Do I need research experience before applying to med school?',
    time: '5h ago',
    status: 'New',
    color: C.green,
  },
  {
    id: 'aw',
    name: 'Aisha Williams',
    preview: 'How do I decide between NP and MD?',
    time: '1d ago',
    status: 'Replied',
    color: C.amber,
  },
  {
    id: 'sp',
    name: 'Sam Park',
    preview: 'What specialties offer the best work-life balance?',
    time: '2d ago',
    status: 'Replied',
    color: C.purple,
  },
];

export default function MentorQuestionsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <BackHeader title="Student Questions" />
      <ScrollView style={styles.scroll}>
        {QUESTIONS.map((q) => (
          <Pressable
            key={q.name}
            style={styles.row}
            onPress={() => router.push(`/admin/question/${q.id}`)}
          >
            <Av
              size={42}
              initials={q.name
                .split(' ')
                .map((n) => n[0])
                .join('')}
              color={q.color}
            />
            <View style={styles.rowBody}>
              <Text style={styles.name}>{q.name}</Text>
              <Text style={styles.preview} numberOfLines={1}>
                {q.preview}
              </Text>
            </View>
            <View style={styles.rowRight}>
              <Text style={styles.time}>{q.time}</Text>
              <Tag
                label={q.status}
                bg={q.status === 'New' ? C.primaryLight : C.gray100}
                color={q.status === 'New' ? C.primary : C.gray400}
              />
            </View>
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.gray100,
  },
  rowBody: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
  },
  preview: {
    fontSize: 12,
    color: C.gray500,
  },
  rowRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  time: {
    fontSize: 12,
    color: C.gray400,
    fontWeight: '500',
  },
});
