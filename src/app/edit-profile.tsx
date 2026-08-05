import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, Btn, Field } from '@/components/ui';
import { STUDENT } from '@/constants/program';

const GRADES = ['9th Grade', '10th Grade', '11th Grade', '12th Grade'];

export default function EditProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [grade, setGrade] = useState(STUDENT.grade);
  const [gradeOpen, setGradeOpen] = useState(false);
  const [first, ...rest] = STUDENT.name.split(' ');

  return (
    <View className="flex-1 bg-white dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader title="Edit Profile" />
      <ScrollView className="flex-1" contentContainerClassName="gap-4 px-5 py-4 pb-8">
        <View className="items-center gap-2">
          <Av size="xl" initials={STUDENT.initials} />
          <Pressable>
            <Text className="text-sm font-semibold text-blue-600 dark:text-blue-400">Change Photo</Text>
          </Pressable>
        </View>
        <Field label="First Name" defaultValue={first} />
        <Field label="Last Name" defaultValue={rest.join(' ')} />
        <Field label="School Name" defaultValue={STUDENT.school} />
        <View className="gap-1.5">
          <Text className="text-xs font-bold tracking-wider text-gray-500 uppercase dark:text-slate-400">Grade</Text>
          <Pressable className="rounded-xl bg-gray-100 px-4 py-3 dark:bg-slate-800" onPress={() => setGradeOpen((o) => !o)}>
            <Text className="text-sm text-gray-900 dark:text-slate-100">{grade}</Text>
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
        <View className="mt-2 gap-3">
          <Btn label="Save Changes" onPress={() => router.back()} />
          <Btn label="Cancel" variant="secondary" onPress={() => router.back()} />
        </View>
      </ScrollView>
    </View>
  );
}
