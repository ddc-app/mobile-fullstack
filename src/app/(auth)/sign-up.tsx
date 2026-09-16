import { useRouter } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Btn, Field } from '@/components/ui';
import { ageFrom, clearAccount, isRealDate, toISODate } from '@/constants/account-store';
import { setLoggedIn } from '@/constants/auth-store';
import {
  guessLevel,
  LEVELS,
  SCHOOL_FIELD_LABEL,
  YEAR_FIELD_LABEL,
  YEAR_OPTIONS,
  type EducationLevel,
} from '@/constants/education';
import { ApiError, setPersistSession, signup } from '@/lib/api';
import { sanitizeName } from '@/lib/name-input';
import { stripEmojis } from '@/lib/strip-emoji';

export default function SignUpScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [agreed, setAgreed] = useState(false);
  const [level, setLevel] = useState<EducationLevel | ''>('');
  const [grade, setGrade] = useState<number | null>(null);
  const [gradeOpen, setGradeOpen] = useState(false);
  // Once the student picks a level themselves, their choice is never
  // overridden — the date of birth only fills the likely default.
  const levelTouched = useRef(false);
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [school, setSchool] = useState('');
  // No date picker without a new dependency — three short numeric fields, which
  // are also the friendlier phone input for a birth year far in the past.
  const [dobY, setDobY] = useState('');
  const [dobM, setDobM] = useState('');
  const [dobD, setDobD] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Preselect the likely level from the date of birth (a complete, real one).
  useEffect(() => {
    if (levelTouched.current || !isRealDate(dobY, dobM, dobD)) return;
    setLevel(guessLevel(ageFrom(toISODate(dobY, dobM, dobD))));
  }, [dobY, dobM, dobD]);

  const chooseLevel = (next: EducationLevel) => {
    levelTouched.current = true;
    if (next !== level) setGrade(null); // the year choices change with the level
    setLevel(next);
    setGradeOpen(false);
  };

  const submit = async () => {
    setError(null);
    if (password !== confirm) return setError('Passwords do not match.');
    if (password.length < 8) return setError('Password must be at least 8 characters.');
    if (!isRealDate(dobY, dobM, dobD)) return setError('Please enter your date of birth.');
    const dob = toISODate(dobY, dobM, dobD);
    if (ageFrom(dob) < 13)
      return setError('You must be at least 13 years old to create a shadow360 account.');
    if (!level) return setError('Please select whether you are in high school or college.');
    if (!grade)
      return setError(level === 'high_school' ? 'Please select your grade.' : 'Please select your year.');
    if (!agreed) return setError('Please agree to the Terms to continue.');

    setBusy(true);
    try {
      // No "stay logged in" box here — a fresh signup session always persists
      // (and this resets the flag if a previous login unchecked it).
      setPersistSession(true);
      // signup() stores the returned tokens; onboarding writes to /me next.
      await signup({
        email: email.trim(),
        password,
        full_name: `${first} ${last}`.trim(),
        school_name: school.trim(),
        education_level: level as EducationLevel,
        grade_or_year: grade,
        dob,
      });
      clearAccount(); // fresh identity for the new account
      setLoggedIn(true);
      router.replace('/onboarding/step-1');
    } catch (e) {
      setError(
        e instanceof ApiError ? e.message : 'Something went wrong. Check your connection and try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-white dark:bg-slate-950"
      contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 32 }}
    >
      <BackHeader onBack={() => router.back()} />
      <View className="gap-4 px-5">
        <Text className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">Sign Up</Text>
        <Field
          label="First Name"
          value={first}
          onChangeText={(t) => setFirst(sanitizeName(t))}
          autoCapitalize="words"
        />
        <Field
          label="Last Name"
          value={last}
          onChangeText={(t) => setLast(sanitizeName(t))}
          autoCapitalize="words"
        />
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
        <Field
          label="Confirm Password"
          value={confirm}
          onChangeText={(t) => setConfirm(stripEmojis(t))}
          secureTextEntry
          autoCapitalize="none"
        />
        <View className="gap-1.5">
          <Text className="text-xs font-bold tracking-wider text-gray-500 uppercase dark:text-slate-400">
            Date of Birth
          </Text>
          <View className="flex-row gap-3">
            <View className="flex-[1.3]">
              <Field
                label="Year"
                placeholder="YYYY"
                value={dobY}
                onChangeText={(t) => setDobY(t.replace(/\D/g, '').slice(0, 4))}
                keyboardType="number-pad"
                maxLength={4}
              />
            </View>
            <View className="flex-1">
              <Field
                label="Month"
                placeholder="MM"
                value={dobM}
                onChangeText={(t) => setDobM(t.replace(/\D/g, '').slice(0, 2))}
                keyboardType="number-pad"
                maxLength={2}
              />
            </View>
            <View className="flex-1">
              <Field
                label="Day"
                placeholder="DD"
                value={dobD}
                onChangeText={(t) => setDobD(t.replace(/\D/g, '').slice(0, 2))}
                keyboardType="number-pad"
                maxLength={2}
              />
            </View>
          </View>
          <Text className="text-xs text-gray-400 dark:text-slate-500">
            Used to check whether a parent or guardian consent form is needed.
          </Text>
        </View>

        <View className="gap-1.5">
          <Text className="text-xs font-bold tracking-wider text-gray-500 uppercase dark:text-slate-400">I am a</Text>
          <View className="flex-row gap-2">
            {LEVELS.map((opt) => (
              <Pressable
                key={opt.value}
                className={`flex-1 items-center rounded-xl border-2 px-3 py-3 ${
                  level === opt.value
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40'
                    : 'border-transparent bg-gray-100 dark:bg-slate-800'
                }`}
                onPress={() => chooseLevel(opt.value)}
              >
                <Text
                  className={`text-center text-sm font-semibold ${
                    level === opt.value
                      ? 'text-blue-700 dark:text-blue-300'
                      : 'text-gray-600 dark:text-slate-400'
                  }`}
                >
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Field
          label={level ? SCHOOL_FIELD_LABEL[level] : 'School Name'}
          value={school}
          onChangeText={(t) => setSchool(stripEmojis(t))}
        />

        <View className="gap-1.5">
          <Text className="text-xs font-bold tracking-wider text-gray-500 uppercase dark:text-slate-400">
            {level ? YEAR_FIELD_LABEL[level] : 'Grade'}
          </Text>
          <Pressable
            className="rounded-xl bg-gray-100 px-4 py-3 dark:bg-slate-800"
            onPress={() => setGradeOpen((o) => !o)}
          >
            <Text className={`text-sm ${grade ? 'text-gray-900 dark:text-slate-100' : 'text-gray-400 dark:text-slate-500'}`}>
              {YEAR_OPTIONS[level || 'high_school'].find((o) => o.value === grade)?.label ??
                (level === 'undergraduate' ? 'Select year' : 'Select grade')}
            </Text>
          </Pressable>
          {gradeOpen && (
            <View className="overflow-hidden rounded-xl border border-gray-200 dark:border-slate-700">
              {YEAR_OPTIONS[level || 'high_school'].map((o, i, all) => (
                <Pressable
                  key={o.value}
                  className={`px-4 py-3 ${i < all.length - 1 ? 'border-b border-gray-200 dark:border-slate-700' : ''}`}
                  onPress={() => {
                    setGrade(o.value);
                    setGradeOpen(false);
                  }}
                >
                  <Text className="text-sm text-gray-900 dark:text-slate-100">{o.label}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>
        <Pressable className="flex-row items-start gap-2.5" onPress={() => setAgreed((a) => !a)}>
          <View
            className={`mt-0.5 h-4 w-4 items-center justify-center rounded border-2 ${agreed ? 'border-blue-600 bg-blue-600' : 'border-gray-300 dark:border-slate-600'}`}
          >
            {agreed && <Check size={12} color="#ffffff" strokeWidth={3} />}
          </View>
          <Text className="flex-1 text-sm text-gray-600 dark:text-slate-400">
            I agree to the <Text className="font-semibold text-blue-600 dark:text-blue-400">Terms of Service</Text> and{' '}
            <Text className="font-semibold text-blue-600 dark:text-blue-400">Privacy Policy</Text>
          </Text>
        </Pressable>
        {error && <Text className="text-sm font-semibold text-red-600 dark:text-red-400">{error}</Text>}
        <Btn
          label={busy ? 'Creating account…' : 'Create Account'}
          onPress={busy ? undefined : submit}
          className={busy ? 'opacity-40' : ''}
        />
        <Text className="text-center text-sm text-gray-500 dark:text-slate-400">
          Already have an account?{' '}
          <Text className="font-semibold text-blue-600 dark:text-blue-400" onPress={() => router.push('/log-in')}>
            Log In
          </Text>
        </Text>
      </View>
    </ScrollView>
  );
}
