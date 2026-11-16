/**
 * Student Testimonials — native mirror of website/src/pages/Testimonials.tsx.
 * Reached from the landing page's "Read more student stories" link.
 */
import { Image } from 'expo-image';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader } from '@/components/ui';

/** Students who've shadowed through the platform — names to follow once their
 *  stories are written up; the photos alone are worth putting up now. */
const SHADOWING_STUDENTS = [
  require('../../assets/images/testimonials/student-1.jpg'),
  require('../../assets/images/testimonials/student-2.jpg'),
];

export default function TestimonialsScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-white dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader title="Student Testimonials" />
      <ScrollView
        className="flex-1"
        contentContainerClassName="items-center px-6 py-4"
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
      >
        <Text className="text-center text-sm leading-relaxed text-gray-500 dark:text-slate-400">
          We&apos;re collecting stories from students who&apos;ve shadowed through shadow360.
          Check back soon to hear how it went, in their own words.
        </Text>

        <Text className="font-display mt-10 text-lg font-extrabold tracking-tight text-gray-900 dark:text-white">
          Students Who&apos;ve Shadowed With Us
        </Text>
        <View className="mt-5 flex-row flex-wrap justify-center gap-5">
          {SHADOWING_STUDENTS.map((source, i) => (
            <Image
              key={i}
              source={source}
              style={{ width: 112, height: 112, borderRadius: 56 }}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
