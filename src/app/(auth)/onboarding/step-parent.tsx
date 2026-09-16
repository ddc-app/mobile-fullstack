/**
 * Minors-only onboarding step: parent/guardian contact, ported from the
 * website's `Onboarding` step 3 (website/src/pages/Auth.tsx).
 *
 * Collected ONCE here so the apply form never has to ask. The consent packet is
 * emailed to this address after a first approval; one signature then covers
 * every shift for the year.
 *
 * Reached from step-2 for accounts the SERVER says are minors (is_minor on
 * /me); non-minors skip straight to step-3. Saves via PUT /me/profile — the
 * backend rejects a parent email that matches the student's own (422), which
 * is surfaced verbatim.
 */
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn, Field } from '@/components/ui';
import { primeAccount, useAccount } from '@/constants/account-store';
import { ApiError, updateProfile } from '@/lib/api';
import { sanitizeName } from '@/lib/name-input';
import { stripEmojis } from '@/lib/strip-emoji';

/** Minors are the only ones who see this screen, so the flow is always 4 long. */
const TOTAL_STEPS = 4;
const STEP = 3;

export default function OnboardingParentScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const account = useAccount();
  const [parentName, setParentName] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Pre-fill once the profile loads — a student re-running onboarding after a
  // half-finished signup may already have these on file.
  useEffect(() => {
    if (!account) return;
    setParentName((v) => v || account.parentName);
    setParentEmail((v) => v || account.parentEmail);
  }, [account]);

  const save = async () => {
    if (!parentName.trim() || !parentEmail.trim()) {
      setError("Add your parent or guardian's name and email to continue.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const me = await updateProfile({
        parent_name: parentName.trim(),
        parent_email: parentEmail.trim(),
      });
      primeAccount(me); // the endpoint returns the fresh /me — no refetch
      router.push('/onboarding/step-3');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not save. Check your connection.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View
      className="flex-1 bg-white px-5 dark:bg-slate-950"
      style={{ paddingTop: insets.top + 32, paddingBottom: insets.bottom + 32 }}
    >
      <View className="mb-6 flex-row gap-1.5">
        {Array.from({ length: TOTAL_STEPS }, (_, i) => i + 1).map((i) => (
          <View
            key={i}
            className={`h-1.5 flex-1 rounded-full ${i <= STEP ? 'bg-blue-600' : 'bg-gray-200 dark:bg-slate-700'}`}
          />
        ))}
      </View>
      <Text className="mb-1 text-xs font-bold tracking-widest text-gray-400 dark:text-slate-500">
        STEP {STEP} OF {TOTAL_STEPS}
      </Text>
      <Text className="mb-1 text-xl font-extrabold text-gray-900 dark:text-slate-100">
        Your parent or guardian
      </Text>
      <Text className="mb-6 text-sm text-gray-500 dark:text-slate-400">
        When a shadowing application is approved, the consent packet is emailed to them to e-sign —
        once. One signature covers all your shifts for the year. Nothing to print.
      </Text>
      <ScrollView className="flex-1" contentContainerClassName="gap-4">
        <Field
          label="Parent/guardian full name"
          value={parentName}
          onChangeText={(t) => setParentName(sanitizeName(t))}
          autoCapitalize="words"
        />
        <Field
          label="Parent/guardian email"
          value={parentEmail}
          onChangeText={(t) => setParentEmail(stripEmojis(t))}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <Text className="text-xs text-gray-400 dark:text-slate-500">
          Must be different from your own email — this is how the program verifies a real parent or
          guardian signed.
        </Text>
        {error && <Text className="text-sm font-semibold text-red-600 dark:text-red-400">{error}</Text>}
      </ScrollView>
      <View className="mt-4">
        <Btn
          label={saving ? 'Saving…' : 'Continue →'}
          onPress={saving ? undefined : save}
          className={saving ? 'opacity-40' : ''}
        />
      </View>
    </View>
  );
}
