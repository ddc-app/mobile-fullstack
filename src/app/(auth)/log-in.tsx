import { useRouter } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { BackHeader, Btn, Field } from '@/components/ui';
import { setLoggedIn } from '@/constants/auth-store';

export default function LogInScreen() {
  const router = useRouter();
  const [stayLoggedIn, setStayLoggedIn] = useState(true);

  const submit = () => {
    setLoggedIn(stayLoggedIn);
    router.replace('/(tabs)/home');
  };

  return (
    <View className="flex-1 bg-white dark:bg-slate-950">
      <BackHeader onBack={() => router.back()} />
      <View className="flex-1 justify-center gap-6 px-5">
        <View>
          <Text className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">Log In</Text>
          <Text className="mt-1 text-sm text-gray-500 dark:text-slate-400">Welcome back!</Text>
        </View>
        <View className="gap-4">
          <Field label="Email" keyboardType="email-address" autoCapitalize="none" />
          <Field label="Password" secureTextEntry />
          <Text
            className="-mt-1 text-right text-sm font-semibold text-blue-600 dark:text-blue-400"
            onPress={() => router.push('/forgot-password')}
          >
            Forgot password?
          </Text>
        </View>
        <Pressable className="flex-row items-center gap-2.5" onPress={() => setStayLoggedIn((v) => !v)}>
          <View
            className={`h-4 w-4 items-center justify-center rounded border-2 ${stayLoggedIn ? 'border-blue-600 bg-blue-600' : 'border-gray-300 dark:border-slate-600'}`}
          >
            {stayLoggedIn && <Check size={11} color="#ffffff" strokeWidth={3} />}
          </View>
          <Text className="text-sm text-gray-600 dark:text-slate-400">Stay logged in</Text>
        </Pressable>
        <Btn label="Log In" onPress={submit} />
        <Text className="text-center text-sm text-gray-500 dark:text-slate-400">
          No account?{' '}
          <Text className="font-semibold text-blue-600 dark:text-blue-400" onPress={() => router.push('/sign-up')}>
            Sign Up
          </Text>
        </Text>
      </View>
    </View>
  );
}
