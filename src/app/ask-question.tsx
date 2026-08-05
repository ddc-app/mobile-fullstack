import { useLocalSearchParams, useRouter } from 'expo-router';
import { CheckCircle } from 'lucide-react-native';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, Btn, SectionLabel } from '@/components/ui';
import {
  describeRole,
  mentorColor,
  mentorInitials,
  useMentorDirectory,
} from '@/constants/mentors';
import { ApiError, askQuestion, getMyQuestions, type Question } from '@/lib/api';

const MAX = 300;

export default function AskQuestionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { mentor: mentorParam } = useLocalSearchParams<{ mentor?: string }>();
  const { mentors, error: dirError } = useMentorDirectory();
  const mentor = mentors?.find((m) => m.id === mentorParam);

  const [text, setText] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** The student's questions to this mentor, fetched after a send. */
  const [questions, setQuestions] = useState<Question[] | null>(null);

  const submit = async () => {
    if (!text.trim() || !mentor || busy) return;
    setBusy(true);
    setError(null);
    try {
      await askQuestion(mentor.id, text.trim());
      setSent(true);
      getMyQuestions()
        .then((all) => setQuestions(all.filter((q) => q.mentor_slug === mentor.id)))
        .catch(() => setQuestions([]));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not send — check your connection.');
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <View className="flex-1 bg-white dark:bg-slate-950" style={{ paddingTop: insets.top }}>
        <ScrollView className="flex-1" contentContainerClassName="px-5 pt-16 pb-6">
          <View className="items-center">
            <View className="mb-5 h-24 w-24 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/40">
              <CheckCircle size={52} color="#10b981" />
            </View>
            <Text className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">
              Question Sent!
            </Text>
            <Text className="mt-2 text-center text-sm leading-relaxed text-gray-500 dark:text-slate-400">
              {mentor?.full_name ?? 'Your mentor'} will see it in their portal. Answers show up
              below and on their mentor page under &ldquo;Your questions&rdquo;.
            </Text>
          </View>

          <View className="mt-10">
            <SectionLabel>Your questions</SectionLabel>
            {questions === null && (
              <Text className="text-sm text-gray-500 dark:text-slate-400">Loading…</Text>
            )}
            {questions !== null && questions.length === 0 && (
              <Text className="text-sm text-gray-500 dark:text-slate-400">
                Your questions to this mentor will appear here.
              </Text>
            )}
            <View className="gap-2">
              {(questions ?? []).map((q) => (
                <View key={q.id} className="rounded-2xl bg-gray-50 p-4 dark:bg-slate-800/50">
                  <Text className="text-sm font-semibold text-gray-800 dark:text-slate-200">
                    {q.text}
                  </Text>
                  {q.answer ? (
                    <View className="mt-2 rounded-xl bg-white px-3 py-2 dark:bg-slate-900">
                      <Text className="text-sm text-gray-700 dark:text-slate-300">{q.answer}</Text>
                      {q.answered_by && (
                        <Text className="mt-1 text-xs font-semibold text-gray-400 dark:text-slate-500">
                          — {q.answered_by}
                        </Text>
                      )}
                    </View>
                  ) : (
                    <Text className="mt-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                      Waiting for a reply
                    </Text>
                  )}
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
        <View
          className="border-t border-gray-200 px-5 pt-3 dark:border-slate-700"
          style={{ paddingBottom: insets.bottom + 16 }}
        >
          <Btn label="Done" onPress={() => router.back()} />
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white dark:bg-slate-950"
      style={{ paddingTop: insets.top }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <BackHeader title="Ask a Question" />
      <View className="flex-1 gap-4 px-5 py-4">
        {mentor ? (
          <View className="flex-row items-center gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
            <Av
              size="md"
              initials={mentorInitials(mentor.full_name)}
              color={mentorColor(mentor.id).solid}
            />
            <View>
              <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">
                {mentor.full_name}
              </Text>
              <Text className={`text-xs font-semibold ${mentorColor(mentor.id).text}`}>
                {describeRole(mentor.role_title)}
              </Text>
            </View>
          </View>
        ) : (
          <View className="rounded-2xl border border-gray-100 bg-gray-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
            <Text className="text-sm text-gray-500 dark:text-slate-400">
              {dirError ?? (mentors ? "That mentor isn't in the directory." : 'Loading mentor…')}
            </Text>
          </View>
        )}
        <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">
          What would you like to ask?
        </Text>
        <View className="flex-1">
          <TextInput
            value={text}
            onChangeText={(t) => setText(t.slice(0, MAX))}
            placeholder="e.g. What's a typical day like in your role?"
            placeholderTextColor="#9ca3af"
            multiline
            textAlignVertical="top"
            className="min-h-[160px] flex-1 rounded-2xl border-[1.5px] border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-100"
          />
          <Text className="mt-1.5 text-right text-xs font-medium text-gray-400 dark:text-slate-500">
            {text.length}/{MAX}
          </Text>
        </View>
        <Text className="text-xs leading-relaxed text-gray-500 dark:text-slate-400">
          Keep it specific, mentors give the best answers to focused questions.
        </Text>
        {error && (
          <Text className="text-sm font-semibold text-red-600 dark:text-red-400">{error}</Text>
        )}
      </View>
      <View
        className="border-t border-gray-200 px-5 pt-3 dark:border-slate-700"
        style={{ paddingBottom: insets.bottom + 16 }}
      >
        <Btn label={busy ? 'Sending…' : 'Send Question'} onPress={() => void submit()} />
      </View>
    </KeyboardAvoidingView>
  );
}
