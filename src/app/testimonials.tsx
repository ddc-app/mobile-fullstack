/**
 * Student Testimonials — native mirror of website/src/pages/Testimonials.tsx.
 * Reached from the landing page's "Read more student stories" link.
 */
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Card } from '@/components/ui';
import { ROLE_LABEL, TESTIMONIALS } from '@/constants/testimonials';

export default function TestimonialsScreen() {
  const insets = useSafeAreaInsets();
  const students = TESTIMONIALS.filter((t) => t.role === 'student');
  const others = TESTIMONIALS.filter((t) => t.role !== 'student');
  return (
    <View className="flex-1 bg-white dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader title="Student Testimonials" />
      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-4 px-5 py-4"
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
      >
        <Text className="text-center text-sm leading-relaxed text-gray-500 dark:text-slate-400">
          Straight from the people who know shadow360 best: the students who shadowed, the
          parents who signed off, and the mentors who hosted them. In their own words.
        </Text>

        {students.map((t, i) => (
          <Card key={i}>
            <Text className="font-display text-2xl leading-none font-extrabold text-blue-200 dark:text-blue-900">
              &ldquo;
            </Text>
            <Text className="mt-1 leading-relaxed text-gray-700 dark:text-slate-300">
              {t.quote}
            </Text>
            <Text className="mt-3 text-sm font-bold text-gray-400 dark:text-slate-500">
              {ROLE_LABEL[t.role]}
            </Text>
          </Card>
        ))}

        <Text className="font-display mt-6 text-center text-lg font-extrabold tracking-tight text-gray-900 dark:text-white">
          From Parents and Mentors
        </Text>
        {others.map((t, i) => (
          <Card key={i}>
            <Text className="font-display text-2xl leading-none font-extrabold text-blue-200 dark:text-blue-900">
              &ldquo;
            </Text>
            <Text className="mt-1 leading-relaxed text-gray-700 dark:text-slate-300">
              {t.quote}
            </Text>
            <Text className="mt-3 text-sm font-bold text-gray-400 dark:text-slate-500">
              {ROLE_LABEL[t.role]}
            </Text>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}
