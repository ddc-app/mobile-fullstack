import { useRouter } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn } from '@/components/ui';
import { onboardingDraft, useAccount } from '@/constants/account-store';
import { TRACK_HEX, TRACKS, type TrackId } from '@/constants/tracks';

export default function OnboardingStepOneScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [sel, setSel] = useState<TrackId[]>(onboardingDraft.tracks);
  const toggle = (id: TrackId) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  // Minors get one extra step: parent/guardian contact, collected once during
  // signup so the apply form never has to ask again. Minor status is the
  // SERVER's is_minor (useAccount loads /me with the signup session's token).
  const totalSteps = useAccount()?.minor ? 4 : 3;

  const next = () => {
    onboardingDraft.tracks = sel; // survives the route pushes; step-3 submits it
    router.push('/onboarding/step-2');
  };

  return (
    <View
      className="flex-1 bg-white px-5 dark:bg-slate-950"
      style={{ paddingTop: insets.top + 32, paddingBottom: insets.bottom + 32 }}
    >
      <View className="mb-6 flex-row gap-1.5">
        {Array.from({ length: totalSteps }, (_, i) => i + 1).map((i) => (
          <View key={i} className={`h-1.5 flex-1 rounded-full ${i === 1 ? 'bg-blue-600' : 'bg-gray-200 dark:bg-slate-700'}`} />
        ))}
      </View>
      <Text className="mb-1 text-xs font-bold tracking-widest text-gray-400 dark:text-slate-500">
        STEP 1 OF {totalSteps}
      </Text>
      <Text className="mb-1 text-xl font-extrabold text-gray-900 dark:text-slate-100">Choose your path</Text>
      <Text className="mb-5 text-sm text-gray-500 dark:text-slate-400">Pick the healthcare tracks you want to explore.</Text>
      <ScrollView className="flex-1" contentContainerClassName="gap-3">
        {TRACKS.map((t) => {
          const on = sel.includes(t.id);
          const Icon = t.icon;
          return (
            <Pressable
              key={t.id}
              onPress={() => toggle(t.id)}
              className={`flex-row items-center gap-3 rounded-2xl border-2 p-3.5 ${on ? `border-blue-600 ${t.bg}` : 'border-gray-200 bg-gray-50 dark:border-slate-700 dark:bg-slate-800/50'}`}
            >
              <View className={`h-[42px] w-[42px] items-center justify-center rounded-xl ${on ? 'bg-white dark:bg-slate-900' : t.bg}`}>
                <Icon size={20} color={TRACK_HEX[t.id]} />
              </View>
              <View className="flex-1">
                <Text className={`text-sm font-bold ${on ? t.text : 'text-gray-900 dark:text-slate-100'}`}>{t.name}</Text>
                <Text className="mt-0.5 text-xs text-gray-500 dark:text-slate-400">{t.desc}</Text>
              </View>
              {on && (
                <View className={`h-[22px] w-[22px] items-center justify-center rounded-full ${t.solid}`}>
                  <Check size={12} color="#ffffff" strokeWidth={3} />
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
      <View className="mt-4">
        {sel.length === 0 && (
          <Text className="mb-3 text-center text-xs font-semibold text-gray-400 dark:text-slate-500">
            Pick at least one to continue — you can change these later.
          </Text>
        )}
        <Btn label="Next →" onPress={sel.length ? next : undefined} className={sel.length ? '' : 'opacity-40'} />
      </View>
    </View>
  );
}
