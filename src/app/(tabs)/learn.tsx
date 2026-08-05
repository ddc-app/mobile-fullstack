import { useRouter } from 'expo-router';
import { Award, Check, Rocket } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MenuButton } from '@/components/sidebar';
import { BackToHomeButton, Card, PageTitle, ProgressBar } from '@/components/ui';
import { ACADEMY_MODULES, TONE_HEX, TONES, useAcademyProgress } from '@/constants/academy';

export default function LearnScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { progress } = useAcademyProgress();

  const modules = ACADEMY_MODULES.filter((m) => !m.assessment);
  const assessment = ACADEMY_MODULES.find((m) => m.assessment);
  const completedCount = modules.filter((m) => progress[m.id]).length;
  const allDone = completedCount === modules.length;

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950">
      <View
        className="border-b border-gray-100 bg-white px-5 pb-4 dark:border-slate-800 dark:bg-slate-900"
        style={{ paddingTop: insets.top + 12 }}
      >
        <Text className="mb-1 text-xs font-bold tracking-widest text-gray-400 uppercase dark:text-slate-500">
          Learn
        </Text>
        <PageTitle
          title="Shadow360 Readiness Academy"
          sub="Nine short modules that prepare you for real shadowing, then the assessment that earns your certificate. Each module ends with a quick check, no pressure, no pass/fail."
          left={<View className="flex-row items-center gap-2"><BackToHomeButton /><MenuButton /></View>}
        />
      </View>

      <ScrollView className="flex-1" contentContainerClassName="gap-3 px-5 py-4">
        <Card className="flex-row items-center gap-4">
          <View className="h-11 w-11 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/40">
            <Award size={20} color="#2563eb" />
          </View>
          <View className="flex-1 gap-1.5">
            <View className="flex-row items-center justify-between">
              <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">Modules complete</Text>
              <Text className="text-sm font-bold text-blue-600 dark:text-blue-400">
                {completedCount} / {modules.length}
              </Text>
            </View>
            <ProgressBar pct={(completedCount / modules.length) * 100} />
          </View>
        </Card>

        {modules.map((m) => {
          const t = TONES[m.tone];
          const Icon = m.icon;
          const done = !!progress[m.id];
          return (
            <Pressable key={m.id} onPress={() => router.push(`/module/${m.id}`)}>
              <Card className="gap-0 overflow-hidden !p-0">
                <View className={`h-24 items-center justify-center ${t.bg}`}>
                  <Icon size={34} color={TONE_HEX[m.tone]} />
                </View>
                <View className="gap-2 p-5">
                  <View className="flex-row items-center justify-between">
                    <Text className={`text-xs font-extrabold tracking-widest uppercase ${t.text}`}>
                      Module {m.number}
                    </Text>
                    {done && (
                      <View className="flex-row items-center gap-1">
                        <Check size={13} color="#059669" strokeWidth={3} />
                        <Text className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Done</Text>
                      </View>
                    )}
                  </View>
                  <Text className="font-bold text-gray-900 dark:text-slate-100">{m.title}</Text>
                  <Text className="text-xs leading-relaxed text-gray-500 dark:text-slate-400" numberOfLines={2}>
                    {m.objective}
                  </Text>
                  <Text className="mt-1 text-xs font-semibold text-gray-400 dark:text-slate-500">
                    5-question quick check
                  </Text>
                </View>
              </Card>
            </Pressable>
          );
        })}

        {assessment && (
          <Pressable onPress={() => router.push(`/module/${assessment.id}`)} className="mt-1">
            <Card className="flex-row items-center gap-4 border-emerald-200! bg-emerald-50/50! dark:border-emerald-900/60! dark:bg-emerald-950/20!">
              <View className="h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500 shadow-sm">
                <Award size={30} color="#ffffff" />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-extrabold tracking-widest text-emerald-600 uppercase dark:text-emerald-400">
                  Final step
                </Text>
                <Text className="mt-0.5 font-bold text-gray-900 dark:text-slate-100">{assessment.title}</Text>
                <Text className="mt-1 text-sm text-gray-600 dark:text-slate-400">
                  Pass the assessment to earn your Readiness Certificate and unlock shadowing.
                </Text>
              </View>
              <View className="flex-row items-center gap-1.5 self-start rounded-xl bg-emerald-500 px-4 py-2.5">
                <Text className="text-sm font-bold text-white">{allDone ? 'Start' : 'View'}</Text>
                <Rocket size={15} color="#ffffff" />
              </View>
            </Card>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}
