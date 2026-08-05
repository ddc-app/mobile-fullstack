import { useRouter } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Btn, Field } from '@/components/ui';

const GRADES = ['9th Grade', '10th Grade', '11th Grade', '12th Grade'];

export default function SignUpScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [agreed, setAgreed] = useState(false);
  const [grade, setGrade] = useState<string | null>(null);
  const [gradeOpen, setGradeOpen] = useState(false);

  return (
    <ScrollView className="flex-1 bg-white dark:bg-slate-950" contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 32 }}>
      <BackHeader onBack={() => router.back()} />
      <View className="gap-4 px-5">
        <Text className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">Sign Up</Text>
        {['First Name', 'Last Name', 'Email', 'Password', 'Confirm Password', 'School Name'].map((l) => (
          <Field key={l} label={l} secureTextEntry={l.includes('Password')} />
        ))}
        <View className="gap-1.5">
          <Text className="text-xs font-bold tracking-wider text-gray-500 uppercase dark:text-slate-400">Grade</Text>
          <Pressable
            className="rounded-xl bg-gray-100 px-4 py-3 dark:bg-slate-800"
            onPress={() => setGradeOpen((o) => !o)}
          >
            <Text className={`text-sm ${grade ? 'text-gray-900 dark:text-slate-100' : 'text-gray-400 dark:text-slate-500'}`}>
              {grade ?? 'Select grade'}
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
        <Btn label="Create Account" onPress={() => router.push('/onboarding/step-1')} />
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
