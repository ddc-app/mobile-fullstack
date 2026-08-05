import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, Btn, Field, SectionLabel } from '@/components/ui';
import { primeAccount, useAccount } from '@/constants/account-store';
import { ApiError, updateProfile } from '@/lib/api';

const GRADES = ['9th Grade', '10th Grade', '11th Grade', '12th Grade'];

export default function EditProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const account = useAccount();
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [school, setSchool] = useState('');
  const [grade, setGrade] = useState('');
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
    setGrade(account.grade);
    setParentName(account.parentName);
    setParentEmail(account.parentEmail);
  }, [account]);

  const save = async () => {
    setError(null);
    setBusy(true);
    try {
      const gradeNum = parseInt(grade, 10); // '11th Grade' -> 11
      const me = await updateProfile({
        full_name: `${first} ${last}`.trim(),
        school_name: school.trim() || undefined,
        grade_or_year: Number.isNaN(gradeNum) ? undefined : gradeNum,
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
        <Field label="First Name" value={first} onChangeText={setFirst} />
        <Field label="Last Name" value={last} onChangeText={setLast} />
        <Field label="School Name" value={school} onChangeText={setSchool} />
        <View className="gap-1.5">
          <Text className="text-xs font-bold tracking-wider text-gray-500 uppercase dark:text-slate-400">Grade</Text>
          <Pressable className="rounded-xl bg-gray-100 px-4 py-3 dark:bg-slate-800" onPress={() => setGradeOpen((o) => !o)}>
            <Text className={`text-sm ${grade ? 'text-gray-900 dark:text-slate-100' : 'text-gray-400 dark:text-slate-500'}`}>
              {grade || 'Select grade'}
            </Text>
          </Pressable>
          {gradeOpen && (
            <View className="overflow-hidden rounded-xl border border-gray-200 dark:border-slate-700">
              {GRADES.map((g, i) => (
                <Pressable
                  key={g}
                  className={`px-4 py-3 ${i < GRADES.length - 1 ? 'border-b border-gray-200 dark:border-slate-700' : ''}`}
                  onPress={() => {
                    setGrade(g);
                    setGradeOpen(false);
                  }}
                >
                  <Text className="text-sm text-gray-900 dark:text-slate-100">{g}</Text>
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
            <Field label="Name" value={parentName} onChangeText={setParentName} />
            <Field
              label="Email"
              value={parentEmail}
              onChangeText={setParentEmail}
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
