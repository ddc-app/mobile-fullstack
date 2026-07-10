import { useLocalSearchParams, useRouter } from 'expo-router';
import { CheckCircle } from 'lucide-react-native';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MENTORS, type MentorId } from '@/app/mentor/[id]';
import { Av, BackHeader, Btn } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

const MAX = 300;

export default function AskQuestionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { mentor: mentorParam } = useLocalSearchParams<{ mentor?: string }>();
  const mentor = MENTORS[(mentorParam as MentorId) in MENTORS ? (mentorParam as MentorId) : 'ps'];
  const [text, setText] = useState('');
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <View style={[styles.container, styles.sentContainer, { paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.sentBadge}>
          <CheckCircle size={52} color={C.green} />
        </View>
        <Text style={styles.sentTitle}>Question Sent!</Text>
        <Text style={styles.sentSub}>
          {mentor.name} usually replies within 2 days. You&apos;ll get a notification when they
          answer.
        </Text>
        <View style={styles.spacer} />
        <Btn label="Done" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <BackHeader title="Ask a Question" />
      <View style={styles.body}>
        <View style={styles.mentorRow}>
          <Av size={44} initials={mentor.initials} color={mentor.color} />
          <View>
            <Text style={styles.mentorName}>{mentor.name}</Text>
            <Text style={[styles.mentorRole, { color: mentor.color }]}>{mentor.role}</Text>
          </View>
        </View>
        <Text style={styles.prompt}>What would you like to ask?</Text>
        <View style={styles.textareaWrap}>
          <TextInput
            value={text}
            onChangeText={(t) => setText(t.slice(0, MAX))}
            placeholder="e.g. What's a typical day like in your role?"
            placeholderTextColor={C.gray400}
            multiline
            textAlignVertical="top"
            style={styles.textarea}
          />
          <Text style={styles.counter}>
            {text.length}/{MAX}
          </Text>
        </View>
        <Text style={styles.hint}>
          Keep it specific — mentors give the best answers to focused questions.
        </Text>
      </View>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Btn label="Send Question" onPress={() => text.trim() && setSent(true)} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.white,
  },
  body: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 16,
  },
  mentorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    backgroundColor: C.gray50,
    borderWidth: 1.5,
    borderColor: C.gray100,
  },
  mentorName: {
    fontWeight: '700',
    fontSize: 14,
    color: C.gray900,
  },
  mentorRole: {
    fontSize: 12,
    fontWeight: '600',
  },
  prompt: {
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
  },
  textareaWrap: {
    flex: 1,
  },
  textarea: {
    flex: 1,
    minHeight: 160,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    fontSize: 14,
    backgroundColor: C.gray50,
    borderWidth: 1.5,
    borderColor: C.gray200,
    color: C.gray900,
  },
  counter: {
    fontSize: 12,
    color: C.gray400,
    textAlign: 'right',
    marginTop: 6,
    fontWeight: '500',
  },
  hint: {
    fontSize: 12,
    color: C.gray500,
    lineHeight: 18,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: C.gray200,
  },
  sentContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 96,
  },
  sentBadge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.greenLight,
    marginBottom: 20,
  },
  sentTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: C.gray900,
  },
  sentSub: {
    fontSize: 14,
    color: C.gray500,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 22,
  },
  spacer: {
    flex: 1,
  },
});
