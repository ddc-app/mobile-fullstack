/**
 * Credits — the founder's story, adapted from the website's About page
 * (website/src/pages/About.tsx). Reached from the landing page footer.
 *
 * Same visual language as the landing hero: dark navy stage with soft
 * color glows for the identity, then the story as a labeled journey.
 */
import { Quote, Sparkles } from 'lucide-react-native';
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
    <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader title="Credits" />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
      >
        {/* Founder hero — same dark stage as the landing page. */}
        <View className="overflow-hidden bg-[#0B1220] px-6 py-12">
          <View pointerEvents="none" className="absolute -top-14 -right-10 h-52 w-52 rounded-full bg-blue-600/25" />
          <View pointerEvents="none" className="absolute -bottom-16 -left-12 h-56 w-56 rounded-full bg-violet-600/15" />

          <View className="items-center">
            <View className="h-24 w-24 items-center justify-center rounded-full border-2 border-white/20 bg-blue-600">
              <Text className="font-display text-3xl font-extrabold text-white">KM</Text>
            </View>
            <Text className="mt-5 text-xs font-extrabold tracking-widest text-blue-400 uppercase">
              The Founder
            </Text>
            <Text className="font-display mt-1.5 text-3xl font-extrabold tracking-tight text-white">
              Khush Mehta
            </Text>
            <View className="mt-3 rounded-full border border-white/15 bg-white/10 px-4 py-1.5">
              <Text className="text-xs font-bold text-slate-200">Founder and Director</Text>
            </View>
          </View>
        </View>

        {/* His story, in his words — one card, no chapter labels. */}
        <View className="px-6 py-8">
          <View className="gap-5 rounded-3xl border border-gray-100 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            {STORY.map((text) => (
              <Text
                key={text.slice(0, 24)}
                className="text-[15px] leading-relaxed text-gray-700 dark:text-slate-300"
              >
                {text}
              </Text>
            ))}
          </View>
        </View>

        {/* The quote — one bold blue moment. */}
        <View className="px-6">
          <View className="overflow-hidden rounded-[2rem] bg-blue-600 p-7">
            <View pointerEvents="none" className="absolute -top-8 right-0 h-32 w-32 rounded-full bg-white/10" />
            <Quote size={26} color="#bfdbfe" />
            <Text className="font-display mt-3 text-xl leading-snug font-extrabold tracking-tight text-white">
              A single afternoon in a clinic can ignite a lifetime of service. Shadow360 exists to
              make sure that spark is open to everyone.
            </Text>
            <Text className="mt-4 text-sm font-bold text-blue-100">— Khush Mehta</Text>
          </View>
        </View>

        {/* Mission */}
        <View className="px-6 pt-8">
          <View className="rounded-3xl border border-gray-100 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <View className="flex-row items-center gap-2.5">
              <Sparkles size={16} color="#2563eb" />
              <Text className="text-xs font-extrabold tracking-widest text-blue-600 uppercase dark:text-blue-400">
                Our mission
              </Text>
            </View>
            <Text className="mt-3 text-sm leading-relaxed text-gray-700 dark:text-slate-300">
              To eliminate social, economic and institutional gatekeeping in pre-health education,
              by giving every curious student direct, cost-free access to real clinical observation
              and the medical literacy to make sense of it.
            </Text>
          </View>
          <Text className="mt-8 text-center text-xs font-semibold text-gray-400 dark:text-slate-500">
            Built by students, for students.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
