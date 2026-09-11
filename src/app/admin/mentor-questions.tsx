/**
 * Student questions, program-wide: everything asked to any mentor, so the
 * program can answer whatever mentors haven't.
 */
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, Card, Tag } from '@/components/ui';
import { getAdminQuestions, type Question } from '@/lib/api';

const initialsOf = (name: string) =>
  name.split(/\s+/).map((w) => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase() || '?';

export default function AdminQuestionsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [rows, setRows] = useState<Question[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    () =>
      getAdminQuestions()
        .then(setRows)
        .catch(() => setRows((r) => r ?? [])),
    [],
  );
  useEffect(() => {
    void load();
  }, [load]);

  const sorted = [...(rows ?? [])].sort((a, b) => Number(!!a.answer) - Number(!!b.answer));

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader title="Student Questions" />
      <ScrollView
        contentContainerClassName="gap-3.5 px-5 py-4"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void load().finally(() => setRefreshing(false));
            }}
          />
        }
      >
        {rows === null ? (
          <Card>
            <Text className="text-sm text-gray-500 dark:text-slate-400">Loading…</Text>
          </Card>
        ) : sorted.length === 0 ? (
          <Card>
            <Text className="text-sm text-gray-500 dark:text-slate-400">No questions yet.</Text>
          </Card>
        ) : (
          sorted.map((q) => (
            <Pressable key={q.id} onPress={() => router.push(`/admin/question/${q.id}`)}>
              <Card className="!p-5">
                <View className="flex-row items-center gap-3">
                  <Av initials={initialsOf(q.student_name ?? '?')} />
                  <View className="flex-1">
                    <Text className="font-display font-bold text-gray-900 dark:text-slate-100">
                      {q.student_name ?? 'Student'}
                    </Text>
                    <Text className="text-xs text-gray-500 dark:text-slate-400">
                      {q.student_school ?? ''}
                      {q.mentor_name ? ` · asked ${q.mentor_name}` : ''}
                    </Text>
                  </View>
                  <Tag
                    label={q.answer ? 'Answered' : 'Waiting'}
                    tone={q.answer ? 'green' : 'amber'}
                  />
                </View>
                <Text className="mt-3 text-sm leading-relaxed text-gray-800 dark:text-slate-200">
                  {q.text}
                </Text>
              </Card>
            </Pressable>
          ))
        )}
      </ScrollView>
    </View>
  );
}
