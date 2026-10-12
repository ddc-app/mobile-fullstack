/**
 * Help & Support — the app twin of website/src/pages/Support.tsx. One form,
 * POST /support (public endpoint, but reached signed-in here, so name/email
 * prefill from the account store). No mailto: links anywhere — the support
 * address appears as plain text only, since a tappable mailto silently does
 * nothing on devices without a configured mail app.
 */
import { CheckCircle, LifeBuoy } from 'lucide-react-native';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Btn, Card, Field, SectionLabel } from '@/components/ui';
import { useAccount } from '@/constants/account-store';
import { useIsDark } from '@/constants/theme-store';
import { ApiError, submitSupportRequest, type SupportTopic } from '@/lib/api';

export const SUPPORT_EMAIL = 'developer@shadow360.app';

const TOPICS: { value: SupportTopic; label: string }[] = [
  { value: 'Technical', label: 'Something is broken' },
  { value: 'Application', label: 'About my application' },
  { value: 'Account', label: 'Account and sign-in' },
];

const MAX = 4000;

export default function SupportScreen() {
  const insets = useSafeAreaInsets();
  const account = useAccount();
  const dark = useIsDark();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<SupportTopic>('Technical');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const effectiveName = name || account?.name || '';
  const effectiveEmail = email || account?.email || '';
  const canSend = !!effectiveName.trim() && !!effectiveEmail.trim() && !!message.trim() && !busy;

  const submit = async () => {
    if (!canSend) return;
    setBusy(true);
    setError(null);
    try {
      await submitSupportRequest({
        name: effectiveName.trim(),
        email: effectiveEmail.trim(),
        topic,
        message: message.trim(),
      });
      setSent(true);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not send — check your connection.');
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <View className="flex-1 bg-white dark:bg-slate-950" style={{ paddingTop: insets.top }}>
        <BackHeader title="Help & Support" />
        <ScrollView className="flex-1" contentContainerClassName="px-5 pt-16 pb-6">
          <View className="items-center">
            <View className="mb-5 h-24 w-24 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/40">
              <CheckCircle size={52} color="#10b981" />
            </View>
            <Text className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">
              Message sent
            </Text>
            <Text className="mt-2 text-center text-sm leading-relaxed text-gray-500 dark:text-slate-400">
              A real person reads every message. We reply to {effectiveEmail.trim()}.
            </Text>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader title="Help & Support" />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView className="flex-1" contentContainerClassName="px-5 pb-10 pt-2">
          <View className="mb-5 flex-row items-center gap-3">
            <View className="h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/50">
              <LifeBuoy size={22} color="#2563eb" />
            </View>
            <Text className="flex-1 text-sm leading-relaxed text-gray-500 dark:text-slate-400">
              Tell us what you were trying to do and what happened instead. That is usually enough
              for us to fix it without a back-and-forth.
            </Text>
          </View>

          <Card>
            <View className="gap-4">
              <Field
                label="Your name"
                value={effectiveName}
                onChangeText={setName}
                autoCapitalize="words"
              />
              <Field
                label="Your email"
                value={effectiveEmail}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />

              <View className="gap-1.5">
                <Text className="text-xs font-bold tracking-wider text-gray-500 uppercase dark:text-slate-400">
                  What is this about?
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {TOPICS.map((t) => {
                    const active = topic === t.value;
                    return (
                      <Pressable
                        key={t.value}
                        onPress={() => setTopic(t.value)}
                        className={`rounded-full px-3.5 py-2 ${
                          active ? 'bg-blue-600' : 'bg-gray-100 dark:bg-slate-800'
                        }`}
                      >
                        <Text
                          className={`text-xs font-bold ${
                            active ? 'text-white' : 'text-gray-600 dark:text-slate-300'
                          }`}
                        >
                          {t.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View className="gap-1.5">
                <Text className="text-xs font-bold tracking-wider text-gray-500 uppercase dark:text-slate-400">
                  What happened?
                </Text>
                <TextInput
                  multiline
                  maxLength={MAX}
                  value={message}
                  onChangeText={setMessage}
                  placeholder="Please keep medical details out of this message."
                  placeholderTextColor={dark ? '#64748b' : '#9ca3af'}
                  className="min-h-36 rounded-xl bg-gray-100 px-4 py-3 text-sm text-gray-900 dark:bg-slate-800 dark:text-slate-100"
                  textAlignVertical="top"
                />
              </View>

              {error && (
                <Text className="text-center text-sm font-semibold text-red-500">{error}</Text>
              )}

              <Btn
                label={busy ? 'Sending…' : 'Send message'}
                onPress={() => void submit()}
                className={canSend ? '' : 'opacity-50'}
              />
            </View>
          </Card>

          <View className="mt-5 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
            <Text className="text-sm font-bold text-amber-900 dark:text-amber-300">
              Not for emergencies or medical questions
            </Text>
            <Text className="mt-1 text-sm leading-relaxed text-amber-800/90 dark:text-amber-200/80">
              If someone is hurt or in danger, call 911 or talk to a trusted adult right away.
              Health records belong on the Health Requirements page, where they are handled
              properly.
            </Text>
          </View>

          <View className="mt-5 items-center">
            <SectionLabel>Prefer your own email app?</SectionLabel>
            <Text className="text-sm font-bold text-gray-700 dark:text-slate-200" selectable>
              {SUPPORT_EMAIL}
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
