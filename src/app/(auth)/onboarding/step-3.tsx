import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn } from '@/components/ui';
import {
  onboardingDraft,
  primeAccount,
  resetOnboardingDraft,
  useAccount,
} from '@/constants/account-store';
import { ApiError, submitOnboarding } from '@/lib/api';

// One question per track: doctor, nurse, technician, IT, data.
const QUESTIONS = [
  'Have you shadowed a doctor or another healthcare professional before?',
  'Do you know the difference between an RN and MD?',
  'Have you ever used lab or medical equipment in a class?',
  'Are you comfortable working with computers and software?',
  'Have you worked with spreadsheets or data tools before?',
];

export default function OnboardingStepThreeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [qi, setQi] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The quiz is always last; minors passed through an extra parent step.
  // Server-computed is_minor via the account store — never a local DOB check.
  const totalSteps = useAccount()?.minor ? 4 : 3;

  // The last answer submits the whole questionnaire collected across the steps.
  const finish = async (allAnswers: boolean[]) => {
    setSaving(true);
    setError(null);
    try {
      const me = await submitOnboarding({
        tracks: onboardingDraft.tracks,
        focus: onboardingDraft.focus ?? undefined,
        answers: QUESTIONS.map((q, i) => ({ q, a: allAnswers[i] ?? false })),
      });
      primeAccount(me); // onboarding.completed flips — cache the fresh /me
      resetOnboardingDraft();
      router.replace('/(tabs)/home');
    } catch (e) {
      setError(
        e instanceof ApiError ? e.message : 'Could not save your answers. Check your connection.',
      );
      setSaving(false);
    }
  };

  const answer = (value: boolean) => {
    const next = [...answers];
    next[qi] = value;
    setAnswers(next);
    if (qi < QUESTIONS.length - 1) setQi((q) => q + 1);
    else void finish(next);
  };

  return (
    <View
      className="flex-1 bg-white px-5 dark:bg-slate-950"
      style={{ paddingTop: insets.top + 32, paddingBottom: insets.bottom + 32 }}
    >
      <View className="mb-3 flex-row gap-1.5">
        {Array.from({ length: totalSteps }, (_, i) => i + 1).map((i) => (
          <View key={i} className="h-1.5 flex-1 rounded-full bg-blue-600" />
        ))}
      </View>
      <View className="mb-6 flex-row gap-1">
        {QUESTIONS.map((_, i) => (
          <View key={i} className={`h-1 flex-1 rounded-full ${i <= qi ? 'bg-blue-600' : 'bg-gray-200 dark:bg-slate-700'}`} />
        ))}
      </View>
      <Text className="mb-1 text-xs font-bold tracking-widest text-gray-400 dark:text-slate-500">
        STEP {totalSteps} OF {totalSteps} · Q{qi + 1} OF {QUESTIONS.length}
      </Text>
      <View className="flex-1 justify-center">
        <Text className="text-xl leading-snug font-extrabold text-gray-900 dark:text-slate-100">{QUESTIONS[qi]}</Text>
      </View>
      {error && (
        <Text className="mt-4 text-center text-sm font-semibold text-red-600 dark:text-red-400">
          {error}
        </Text>
      )}
      <View className="mt-4 flex-row gap-3">
        <Btn
          label={saving ? 'Saving…' : 'Yes'}
          variant="success"
          onPress={saving ? undefined : () => answer(true)}
          className="flex-1"
        />
        <Btn
          label={saving ? '…' : 'No'}
          variant="secondary"
          onPress={saving ? undefined : () => answer(false)}
          className="flex-1"
        />
      </View>
    </View>
  );
}
