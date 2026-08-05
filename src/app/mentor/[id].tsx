import { useLocalSearchParams, useRouter } from 'expo-router';
import { MapPin } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, Btn, Card, SectionLabel, Tag } from '@/components/ui';
import {
  describeRole,
  mentorColor,
  mentorInitials,
  useMentorDirectory,
} from '@/constants/mentors';
import { getMyQuestions, type Question } from '@/lib/api';

/** The logged-in student's Q&A with this mentor — answers appear here. */
function YourQuestions({ mentorSlug }: { mentorSlug: string }) {
  const [questions, setQuestions] = useState<Question[] | null>(null);
  useEffect(() => {
    getMyQuestions()
      .then((all) => setQuestions(all.filter((q) => q.mentor_slug === mentorSlug)))
      .catch(() => setQuestions([]));
  }, [mentorSlug]);

  if (!questions || questions.length === 0) return null;
  return (
    <View>
      <SectionLabel>Your questions</SectionLabel>
      <View className="gap-2">
        {questions.map((q) => (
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
  );
}

export default function MentorProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { mentors, error, retry } = useMentorDirectory();
  const mentor = mentors?.find((m) => m.id === id);

  if (error || !mentors || !mentor) {
    return (
      <View className="flex-1 bg-white dark:bg-slate-950" style={{ paddingTop: insets.top }}>
        <BackHeader title="Mentor Profile" />
        <View className="px-5 py-4">
          {error ? (
            <Card>
              <Text className="text-sm font-semibold text-red-600 dark:text-red-400">{error}</Text>
              <Pressable onPress={retry} className="mt-2 self-start">
                <Text className="text-sm font-bold text-blue-600 dark:text-blue-400">
                  Try again
                </Text>
              </Pressable>
            </Card>
          ) : !mentors ? (
            <Card>
              <Text className="text-sm text-gray-500 dark:text-slate-400">Loading…</Text>
            </Card>
          ) : (
            <Card className="items-center !p-8">
              <Text className="text-sm font-semibold text-gray-700 dark:text-slate-300">
                That mentor isn&apos;t in the directory.
              </Text>
              <Btn
                label="Back to Mentors"
                variant="secondary"
                className="mt-4"
                onPress={() => router.replace('/mentor-connect')}
              />
            </Card>
          )}
        </View>
      </View>
    );
  }

  const color = mentorColor(mentor.id);
  return (
    <View className="flex-1 bg-white dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader title="Mentor Profile" />
      <ScrollView className="flex-1" contentContainerClassName="gap-5 px-5 py-4 pb-6">
        <View className="items-center">
          <Av size="xl" initials={mentorInitials(mentor.full_name)} color={color.solid} />
          <Text className="mt-3 text-xl font-extrabold text-gray-900 dark:text-slate-100">
            {mentor.full_name}
          </Text>
          <Text className={`mt-0.5 text-sm font-semibold ${color.text}`}>
            {describeRole(mentor.role_title)}
          </Text>
          <Text className="text-sm text-gray-500 dark:text-slate-400">
            {mentor.practice ?? 'Digestive Disease Care'}
          </Text>
          {mentor.location && (
            <View className="mt-1 flex-row items-center gap-1.5">
              <MapPin size={12} color="#9ca3af" />
              <Text className="text-xs text-gray-400 dark:text-slate-500">{mentor.location}</Text>
            </View>
          )}
          <View className="mt-3 flex-row flex-wrap justify-center gap-2">
            <Tag label={mentor.role_title} tone="blue" />
          </View>
        </View>

        <View>
          <SectionLabel>About</SectionLabel>
          <Text className="text-sm leading-relaxed text-gray-700 dark:text-slate-300">
            {mentor.full_name} hosts shadowing shifts through Shadow360 at{' '}
            {mentor.practice ?? 'Digestive Disease Care'}. Watch Explore for open slots — shift
            listings show the day, time block, and what you&apos;ll observe.
          </Text>
        </View>

        <View className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
          <Text className="text-sm text-gray-600 dark:text-slate-400">
            Mentor profiles are being expanded — bios and specialties are coming. For now, the best
            way to learn about a mentor&apos;s work is to shadow a shift or ask them a question
            directly.
          </Text>
        </View>

        <YourQuestions mentorSlug={mentor.id} />
      </ScrollView>
      <View
        className="border-t border-gray-200 px-5 pt-4 dark:border-slate-700"
        style={{ paddingBottom: insets.bottom + 16 }}
      >
        <Btn label="Ask a Question" onPress={() => router.push(`/ask-question?mentor=${mentor.id}`)} />
      </View>
    </View>
  );
}
