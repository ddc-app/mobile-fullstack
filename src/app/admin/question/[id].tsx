/**
 * One question thread: the student's question, the standing answer if any,
 * and a reply box. Answering goes out as the program (admin override on the
 * same endpoint mentors use).
 */
import { useLocalSearchParams } from 'expo-router';
import { Send } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, Card } from '@/components/ui';
import { answerQuestion, ApiError, getAdminQuestions, type Question } from '@/lib/api';

const initialsOf = (name: string) =>
  name.split(/\s+/).map((w) => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase() || '?';

export default function AdminQuestionScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [q, setQ] = useState<Question | null>(null);
  const [missing, setMissing] = useState(false);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAdminQuestions()
      .then((all) => {
        const found = all.find((x) => x.id === Number(id));
        if (found) setQ(found);
        else setMissing(true);
      })
      .catch(() => setMissing(true));
  }, [id]);

  const send = async () => {
    if (!q || !draft.trim()) return;
    setBusy(true);
    setError(null);
    try {
      setQ(await answerQuestion(q.id, draft.trim()));
      setDraft('');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not send. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-canvas dark:bg-slate-950"
      style={{ paddingTop: insets.top }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <BackHeader title="Question" />
      <ScrollView contentContainerClassName="gap-3.5 px-5 py-4">
        {missing ? (
          <Card>
            <Text className="text-sm text-gray-500 dark:text-slate-400">
              Question not found — it may have been removed.
            </Text>
          </Card>
        ) : q === null ? (
          <Card>
            <Text className="text-sm text-gray-500 dark:text-slate-400">Loading…</Text>
          </Card>
        ) : (
          <>
            <Card className="!p-5">
              <View className="flex-row items-center gap-3">
                <Av initials={initialsOf(q.student_name ?? '?')} />
                <View className="flex-1">
                  <Text className="font-display font-bold text-gray-900 dark:text-slate-100">
                    {q.student_name ?? 'Student'}
                  </Text>
                  <Text className="text-xs text-gray-500 dark:text-slate-400">
                    {q.student_school ?? ''}
                  </Text>
                </View>
              </View>
              <Text className="mt-3 text-sm leading-relaxed text-gray-800 dark:text-slate-200">
                {q.text}
              </Text>
            </Card>
            {q.answer && (
              <Card className="!p-5">
                <Text className="text-xs font-bold tracking-wider text-gray-500 uppercase dark:text-slate-400">
                  Answer{q.answered_by ? ` · ${q.answered_by}` : ''}
                </Text>
                <Text className="mt-2 text-sm leading-relaxed text-gray-800 dark:text-slate-200">
                  {q.answer}
                </Text>
              </Card>
            )}
          </>
        )}
        {error && <Text className="text-xs font-semibold text-red-500">{error}</Text>}
      </ScrollView>
      {q && (
        <View
          className="flex-row items-end gap-2.5 border-t border-gray-100 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900"
          style={{ paddingBottom: insets.bottom + 10 }}
        >
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder={q.answer ? 'Replace the answer…' : 'Write an answer…'}
            placeholderTextColor="#9ca3af"
            multiline
            className="max-h-28 flex-1 rounded-xl bg-gray-100 px-3.5 py-2.5 text-sm text-gray-900 dark:bg-slate-800 dark:text-slate-100"
          />
          <Pressable
            disabled={busy || !draft.trim()}
            onPress={() => void send()}
            className={`h-10 w-10 items-center justify-center rounded-xl bg-blue-600 ${busy || !draft.trim() ? 'opacity-40' : 'active:opacity-80'}`}
          >
            <Send size={16} color="#ffffff" />
          </Pressable>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
