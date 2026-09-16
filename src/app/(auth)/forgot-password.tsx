import { useRouter } from 'expo-router';
import { Mail } from 'lucide-react-native';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Btn, Field } from '@/components/ui';
import { forgotPassword } from '@/lib/api';
import { stripEmojis } from '@/lib/strip-emoji';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!email.trim() || busy) return;
    setBusy(true);
    try {
      await forgotPassword(email.trim());
    } catch {
      // Deliberately identical outcome — the form never reveals whether an
      // email is registered, and a network blip shouldn't either.
    } finally {
      setSent(true);
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <View
        className="flex-1 items-center bg-white px-5 pt-24 dark:bg-slate-950"
        style={{ paddingBottom: insets.bottom + 24 }}
      >
        <View className="mb-5 h-24 w-24 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-950/40">
          <Mail size={44} color="#2563eb" />
        </View>
        <Text className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">Check your email</Text>
        <Text className="mt-2 text-center text-sm leading-relaxed text-gray-500 dark:text-slate-400">
          If <Text className="font-semibold text-gray-900 dark:text-slate-100">{email.trim()}</Text> is
          registered, a reset link is on its way. It expires in 60 minutes.
        </Text>
        <View className="flex-1" />
        <View className="w-full gap-3">
          <Btn label="Back to Log In" onPress={() => router.back()} />
          <Btn label={busy ? 'Sending…' : 'Resend Email'} variant="ghost" onPress={submit} />
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader onBack={() => router.back()} />
      <View className="gap-4 px-5">
        <Text className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">Forgot Password</Text>
        <Text className="-mt-2 text-sm leading-relaxed text-gray-500 dark:text-slate-400">
          Enter the email you signed up with and we&apos;ll send you a reset link.
        </Text>
        <Field
          label="Email"
          value={email}
          onChangeText={(t) => setEmail(stripEmojis(t))}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <Btn
          label={busy ? 'Sending…' : 'Send Reset Link'}
          onPress={busy || !email.trim() ? undefined : submit}
          className={busy || !email.trim() ? 'opacity-40' : ''}
        />
      </View>
    </View>
  );
}
