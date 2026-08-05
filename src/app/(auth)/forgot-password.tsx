import { useRouter } from 'expo-router';
import { Mail } from 'lucide-react-native';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Btn, Field } from '@/components/ui';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [sent, setSent] = useState(false);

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
          We sent a password reset link to your email address. It may take a couple of minutes to arrive.
        </Text>
        <View className="flex-1" />
        <View className="w-full gap-3">
          <Btn label="Back to Log In" onPress={() => router.back()} />
          <Btn label="Resend Email" variant="ghost" onPress={() => {}} />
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
        <Field label="Email" keyboardType="email-address" autoCapitalize="none" />
        <Btn label="Send Reset Link" onPress={() => setSent(true)} />
      </View>
    </View>
  );
}
