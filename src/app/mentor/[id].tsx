import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, Btn, SectionLabel, Tag } from '@/components/ui';
import { MENTORS, type MentorId } from '@/constants/mentors';

export default function MentorProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const mentor = MENTORS[(id as MentorId) in MENTORS ? (id as MentorId) : 'ps'];

  return (
    <View className="flex-1 bg-white dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader title="Mentor Profile" />
      <ScrollView className="flex-1" contentContainerClassName="gap-5 px-5 py-4 pb-6">
        <View className="items-center">
          <Av size="xl" initials={mentor.initials} color={mentor.solid} />
          <Text className="mt-3 text-xl font-extrabold text-gray-900 dark:text-slate-100">{mentor.name}</Text>
          <Text className={`mt-0.5 text-sm font-semibold ${mentor.text}`}>{mentor.role}</Text>
          <Text className="text-sm text-gray-500 dark:text-slate-400">{mentor.org}</Text>
          <View className="mt-3 flex-row flex-wrap justify-center gap-2">
            {mentor.tags.map((t) => (
              <Tag key={t} label={t} tone="blue" />
            ))}
          </View>
        </View>

        <View>
          <SectionLabel>About</SectionLabel>
          <Text className="text-sm leading-relaxed text-gray-700 dark:text-slate-300">
            {mentor.name} hosts shadowing shifts through Shadow360 at {mentor.org}. Watch Explore for open slots —
            shift listings show the day, time block, and what you'll observe.
          </Text>
        </View>

        <View className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
          <Text className="text-sm text-gray-600 dark:text-slate-400">
            Mentor profiles are being expanded — bios and specialties are coming. For now, the best way to learn
            about a mentor's work is to shadow a shift or ask them a question directly.
          </Text>
        </View>
      </ScrollView>
      <View
        className="border-t border-gray-200 px-5 pt-4 dark:border-slate-700"
        style={{ paddingBottom: insets.bottom + 16 }}
      >
        <Btn label="Ask a Question" onPress={() => router.push(`/ask-question?mentor=${id}`)} />
      </View>
    </View>
  );
}
