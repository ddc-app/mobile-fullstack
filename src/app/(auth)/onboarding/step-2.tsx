import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn } from '@/components/ui';
import { isMinor, useAccount } from '@/constants/account-store';

const OPTIONS = [
  { label: 'I know exactly what I want', sub: 'Specific role in mind' },
  { label: 'General direction', sub: 'Open to a few areas' },
  { label: 'Still exploring', sub: 'Want to learn before deciding' },
  { label: 'Open to anything', sub: 'Show me everything' },
];

export default function OnboardingStepTwoScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [sel, setSel] = useState<number | null>(null);
  // Minors get the parent/guardian step next; everyone else goes to the quiz.
  const minor = isMinor(useAccount().dob);
  const totalSteps = minor ? 4 : 3;

  return (
    <View
      className="flex-1 bg-white px-5 dark:bg-slate-950"
      style={{ paddingTop: insets.top + 32, paddingBottom: insets.bottom + 32 }}
    >
      <View className="mb-6 flex-row gap-1.5">
        {Array.from({ length: totalSteps }, (_, i) => i + 1).map((i) => (
          <View key={i} className={`h-1.5 flex-1 rounded-full ${i <= 2 ? 'bg-blue-600' : 'bg-gray-200 dark:bg-slate-700'}`} />
        ))}
      </View>
      <Text className="mb-1 text-xs font-bold tracking-widest text-gray-400 dark:text-slate-500">
        STEP 2 OF {totalSteps}
      </Text>
      <Text className="mb-1 text-xl font-extrabold text-gray-900 dark:text-slate-100">How focused is your path?</Text>
      <Text className="mb-6 text-sm text-gray-500 dark:text-slate-400">Helps us personalize your experience.</Text>
      <View className="mb-6 flex-1 gap-3">
        {OPTIONS.map((o, i) => {
          const on = sel === i;
          return (
            <Pressable
              key={o.label}
              onPress={() => setSel(i)}
              className={`rounded-2xl border-2 p-4 ${on ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40' : 'border-gray-200 bg-gray-50 dark:border-slate-700 dark:bg-slate-800/50'}`}
            >
              <Text className={`text-sm font-bold ${on ? 'text-blue-600 dark:text-blue-400' : 'text-gray-900 dark:text-slate-100'}`}>
                {o.label}
              </Text>
              <Text className="mt-0.5 text-xs text-gray-500 dark:text-slate-400">{o.sub}</Text>
            </Pressable>
          );
        })}
      </View>
      <Btn label="Next →" onPress={() => router.push(minor ? '/onboarding/step-parent' : '/onboarding/step-3')} />
    </View>
  );
}
