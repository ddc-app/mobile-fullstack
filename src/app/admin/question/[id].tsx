import { useLocalSearchParams } from 'expo-router';
import { Send } from 'lucide-react-native';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, Tag } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

const THREADS = {
  jr: {
    name: 'Jordan Rivera',
    initials: 'JR',
    color: C.primary,
    grade: '11th Grade · Lincoln High School',
    question: "What's a typical day like for an ER physician?",
    time: '2h ago',
    replies: [] as string[],
  },
  cv: {
    name: 'Carlos Vega',
    initials: 'CV',
    color: C.green,
    grade: '11th Grade · Westside High',
    question: 'Do I need research experience before applying to med school?',
    time: '5h ago',
    replies: [],
  },
  aw: {
    name: 'Aisha Williams',
    initials: 'AW',
    color: C.amber,
    grade: '12th Grade · Lincoln High School',
    question: 'How do I decide between NP and MD?',
    time: '1d ago',
    replies: [
      'Great question! Think about how much autonomy you want, how long you can commit to training, and whether you prefer a nursing or medical model of care. Happy to talk through specifics.',
    ],
  },
  sp: {
    name: 'Sam Park',
    initials: 'SP',
    color: C.purple,
    grade: '10th Grade · Westside High',
    question: 'What specialties offer the best work-life balance?',
    time: '2d ago',
    replies: [
      'It varies a lot by practice setting, but dermatology, psychiatry, and family medicine are commonly cited. That said — pick what energizes you first.',
    ],
  },
} as const;

type ThreadId = keyof typeof THREADS;

export default function QuestionThreadScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const thread = THREADS[(id as ThreadId) in THREADS ? (id as ThreadId) : 'jr'];
  const [replies, setReplies] = useState<string[]>([...thread.replies]);
  const [input, setInput] = useState('');

  const send = () => {
    if (!input.trim()) return;
    setReplies((r) => [...r, input.trim()]);
    setInput('');
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <BackHeader title="Question" />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.studentCard}>
          <Av size={44} initials={thread.initials} color={thread.color} />
          <View style={styles.studentBody}>
            <Text style={styles.studentName}>{thread.name}</Text>
            <Text style={styles.studentGrade}>{thread.grade}</Text>
          </View>
          <Tag
            label={replies.length ? 'Replied' : 'New'}
            bg={replies.length ? C.gray100 : C.primaryLight}
            color={replies.length ? C.gray400 : C.primary}
          />
        </View>
        <View>
          <Text style={styles.timeLabel}>ASKED {thread.time.toUpperCase()}</Text>
          <View style={styles.questionBubble}>
            <Text style={styles.questionText}>{thread.question}</Text>
          </View>
        </View>
        {replies.map((r, i) => (
          <View key={i} style={styles.replyRow}>
            <View style={styles.replyBubble}>
              <Text style={styles.replyText}>{r}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={[styles.inputBar, { paddingBottom: insets.bottom + 8 }]}>
        <TextInput
          value={input}
          onChangeText={setInput}
          onSubmitEditing={send}
          placeholder="Write a reply..."
          placeholderTextColor={C.gray400}
          style={styles.input}
        />
        <Pressable onPress={send} style={styles.sendBtn}>
          <Send size={15} color={C.white} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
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
    gap: 16,
  },
  studentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    backgroundColor: C.gray50,
    borderWidth: 1.5,
    borderColor: C.gray100,
  },
  studentBody: {
    flex: 1,
  },
  studentName: {
    fontWeight: '700',
    fontSize: 14,
    color: C.gray900,
  },
  studentGrade: {
    fontSize: 12,
    color: C.gray500,
  },
  timeLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: C.gray400,
    letterSpacing: 2,
    marginBottom: 6,
  },
  questionBubble: {
    backgroundColor: C.gray100,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 18,
    alignSelf: 'flex-start',
    maxWidth: '85%',
  },
  questionText: {
    fontSize: 14,
    color: C.gray900,
    lineHeight: 21,
  },
  replyRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  replyBubble: {
    backgroundColor: C.primary,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 4,
    maxWidth: '85%',
  },
  replyText: {
    fontSize: 14,
    color: C.white,
    lineHeight: 21,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: C.gray200,
  },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    fontSize: 14,
    backgroundColor: C.gray100,
    color: C.gray900,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.primary,
  },
});
