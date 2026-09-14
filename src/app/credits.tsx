/**
 * Credits — the founder's story, adapted from the website's About page
 * (website/src/pages/About.tsx). Reached from the landing page footer.
 */
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader } from '@/components/ui';

const STORY = [
  'My route into medicine ran through two places at once: computational oncology and pathology research on tumour microenvironments at Stony Brook University, and a job as a medical scribe in outpatient primary care.',
  'Documenting real visits is what made it concrete. Textbook diagrams turn into a person in front of you, a problem being worked through, and a conversation that has to go well. But standing in the clinic, something else became obvious: almost every peer of mine who had shadowed got there through a family connection, or a programme their parents paid for.',
  'Shadowing had become an unwritten prerequisite for pre-health success, and it was governed almost entirely by social capital. Having run community service work with Blossom Charity, the conclusion was hard to avoid: healthcare equity cannot wait for medical school. By then the sorting has already happened.',
];

export default function CreditsScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-white dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader title="Credits" />
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-6 py-6"
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
      >
        <Text className="text-xs font-extrabold tracking-widest text-blue-600 uppercase dark:text-blue-400">
          The founder
        </Text>
        <Text className="font-display mt-2 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
          Khush Mehta
        </Text>
        <Text className="mt-1 text-base text-gray-600 dark:text-slate-300">
          Founder and Director
        </Text>

        <View className="mt-6 gap-5">
          {STORY.map((p) => (
            <Text key={p.slice(0, 24)} className="text-base leading-relaxed text-gray-800 dark:text-slate-200">
              {p}
            </Text>
          ))}
        </View>

        <View className="mt-10 border-t border-gray-100 pt-8 dark:border-slate-800">
          <Text className="font-display text-xl leading-snug font-extrabold tracking-tight text-gray-900 dark:text-white">
            &ldquo;A single afternoon in a clinic can ignite a lifetime of service. Shadow360
            exists to make sure that spark is open to everyone.&rdquo;
          </Text>
          <Text className="mt-4 text-base font-semibold text-gray-600 dark:text-slate-300">
            Khush Mehta
          </Text>
        </View>

        <View className="mt-10 border-t border-gray-100 pt-8 dark:border-slate-800">
          <Text className="text-sm leading-relaxed text-gray-600 dark:text-slate-400">
            Our mission is to eliminate social, economic and institutional gatekeeping in
            pre-health education, by giving every curious student direct, cost-free access to real
            clinical observation and the medical literacy to make sense of it.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
