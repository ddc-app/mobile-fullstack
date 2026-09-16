import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, Btn, Field, SectionLabel } from '@/components/ui';
import { primeAccount, useAccount } from '@/constants/account-store';
import {
  LEVELS,
  SCHOOL_FIELD_LABEL,
  YEAR_FIELD_LABEL,
  YEAR_OPTIONS,
  type EducationLevel,
} from '@/constants/education';
import { ApiError, updateProfile } from '@/lib/api';
import { sanitizeName } from '@/lib/name-input';
import { stripEmojis } from '@/lib/strip-emoji';

export default function EditProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const account = useAccount();
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [school, setSchool] = useState('');
  const [level, setLevel] = useState<EducationLevel | ''>('');
  const [grade, setGrade] = useState<number | null>(null);
  const [gradeOpen, setGradeOpen] = useState(false);
  // Parent contact only exists for minors — same gate the website's EditProfile
  // applies, from the SERVER-computed `profile.is_minor`.
  const minor = account?.minor ?? false;
  const [parentName, setParentName] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Populate the form once the account loads.
  useEffect(() => {
    if (!account) return;
    const [f = '', ...rest] = account.name.split(' ');
    setFirst(f);
    setLast(rest.join(' '));
    setSchool(account.school);
    setLevel((account.educationLevel as EducationLevel) || '');
    setGrade(account.gradeOrYear);
    setParentName(account.parentName);
    setParentEmail(account.parentEmail);
  }, [account]);

  const chooseLevel = (next: EducationLevel) => {
    if (next !== level) setGrade(null); // a grade number isn't a college year
    setLevel(next);
    setGradeOpen(false);
  };

  const save = async () => {
    setError(null);
    if (level && !grade)
      return setError(level === 'high_school' ? 'Please select your grade.' : 'Please select your year.');
    setBusy(true);
    try {
      const me = await updateProfile({
        full_name: `${first} ${last}`.trim(),
        school_name: school.trim() || undefined,
        education_level: level || undefined,
        grade_or_year: grade ?? undefined,
        parent_name: minor && parentName.trim() ? parentName.trim() : undefined,
        parent_email: minor && parentEmail.trim() ? parentEmail.trim() : undefined,
      });
      primeAccount(me); // fresh identity everywhere, no refetch needed
      router.back();
    } catch (e) {
      setError(
        e instanceof ApiError ? e.message : 'Could not save. Check your connection and try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <View className="flex-1 bg-white dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader title="Edit Profile" />
      <ScrollView className="flex-1" contentContainerClassName="gap-4 px-5 py-4 pb-8">
        <View className="items-center gap-2">
          <Av size="xl" initials={account?.initials ?? '…'} />
          <Pressable>
            <Text className="text-sm font-semibold text-blue-600 dark:text-blue-400">Change Photo</Text>
          </Pressable>
        </View>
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
          <Pressable className="rounded-xl bg-gray-100 px-4 py-3 dark:bg-slate-800" onPress={() => setGradeOpen((o) => !o)}>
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
        {minor && (
          <View className="mt-2 gap-4 border-t border-gray-100 pt-4 dark:border-slate-800">
            <View>
              <SectionLabel className="mb-1">Parent / Guardian</SectionLabel>
              <Text className="text-xs text-gray-500 dark:text-slate-400">
                Where the consent packet is sent when a shift is approved.
              </Text>
            </View>
            <Field
              label="Name"
              value={parentName}
              onChangeText={(t) => setParentName(sanitizeName(t))}
              autoCapitalize="words"
            />
            <Field
              label="Email"
              value={parentEmail}
              onChangeText={(t) => setParentEmail(stripEmojis(t))}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
        )}
        {error && (
          <Text className="text-center text-sm font-semibold text-red-500">{error}</Text>
        )}
        <View className="mt-2 gap-3">
          <Btn
            label={busy ? 'Saving…' : 'Save Changes'}
            onPress={busy ? undefined : save}
            className={busy ? 'opacity-40' : ''}
          />
          <Btn label="Cancel" variant="secondary" onPress={() => router.back()} />
        </View>
      </ScrollView>
    </View>
  );
}
