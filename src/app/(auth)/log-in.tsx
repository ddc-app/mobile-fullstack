import { useRouter } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { BackHeader, Btn, Field } from '@/components/ui';
import { clearAccount } from '@/constants/account-store';
import { setLoggedIn } from '@/constants/auth-store';
import { ApiError, getMe, login, setPersistSession } from '@/lib/api';
import { stripEmojis } from '@/lib/strip-emoji';

export default function LogInScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [stayLoggedIn, setStayLoggedIn] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError(null);
    setBusy(true);
    try {
      // Before login, so an unchecked box keeps this session's tokens off disk.
      setPersistSession(stayLoggedIn);
      await login(email.trim(), password);
      clearAccount(); // drop any previous account's cached identity
      // Route by the server's onboarding state: a student who bailed out of
      // the questionnaire resumes it instead of landing on a half-set-up Home.
      const me = await getMe();
      setLoggedIn(stayLoggedIn);
      // Admins and mentors land on their own portals; students route by
      // onboarding state.
      if (me.user.role === 'admin') router.replace('/admin');
      else if (me.user.role === 'mentor') router.replace('/mentor-portal');
      else router.replace(me.onboarding.completed ? '/(tabs)/home' : '/onboarding/step-1');
    } catch (e) {
      // 401 = wrong credentials; 422 = the email wasn't even email-shaped.
      // Same remedy for the user either way — say it plainly.
      setError(
        e instanceof ApiError
          ? e.status === 401 || e.status === 422
            ? 'Incorrect email or password.'
            : e.message
          : 'Something went wrong. Check your connection and try again.',
      );
    } finally {
      setBusy(false);
    }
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
          <Field
            label="Email"
            value={email}
            onChangeText={(t) => setEmail(stripEmojis(t))}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Field
            label="Password"
            value={password}
            onChangeText={(t) => setPassword(stripEmojis(t))}
            secureTextEntry
            autoCapitalize="none"
          />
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
        {error && <Text className="text-sm font-semibold text-red-600 dark:text-red-400">{error}</Text>}
        <Btn
          label={busy ? 'Logging in…' : 'Log In'}
          onPress={busy ? undefined : submit}
          className={busy ? 'opacity-40' : ''}
        />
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
