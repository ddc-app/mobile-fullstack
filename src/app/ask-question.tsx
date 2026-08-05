import { useLocalSearchParams, useRouter } from 'expo-router';
import { CheckCircle } from 'lucide-react-native';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, Btn } from '@/components/ui';
import { MENTORS, type MentorId } from '@/constants/mentors';

const MAX = 300;

export default function AskQuestionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { mentor: mentorParam } = useLocalSearchParams<{ mentor?: string }>();
  const mentor = MENTORS[(mentorParam as MentorId) in MENTORS ? (mentorParam as MentorId) : 'ps'];
  const [text, setText] = useState('');
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <View
        className="flex-1 items-center bg-white px-5 pt-24 dark:bg-slate-950"
        style={{ paddingBottom: insets.bottom + 24 }}
      >
        <View className="mb-5 h-24 w-24 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/40">
          <CheckCircle size={52} color="#10b981" />
        </View>
        <Text className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">Question Sent!</Text>
        <Text className="mt-2 text-center text-sm leading-relaxed text-gray-500 dark:text-slate-400">
          {mentor.name} usually replies within 2 days. You&apos;ll get a notification when they answer.
        </Text>
        <View className="flex-1" />
        <Btn label="Done" onPress={() => router.back()} className="w-full" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white dark:bg-slate-950"
      style={{ paddingTop: insets.top }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <BackHeader title="Ask a Question" />
      <View className="flex-1 gap-4 px-5 py-4">
        <View className="flex-row items-center gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
          <Av size="md" initials={mentor.initials} color={mentor.solid} />
          <View>
            <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">{mentor.name}</Text>
            <Text className={`text-xs font-semibold ${mentor.text}`}>{mentor.role}</Text>
          </View>
        </View>
        <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">What would you like to ask?</Text>
        <View className="flex-1">
          <TextInput
            value={text}
            onChangeText={(t) => setText(t.slice(0, MAX))}
            placeholder="e.g. What's a typical day like in your role?"
            placeholderTextColor="#9ca3af"
            multiline
            textAlignVertical="top"
            className="min-h-[160px] flex-1 rounded-2xl border-[1.5px] border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-100"
          />
          <Text className="mt-1.5 text-right text-xs font-medium text-gray-400 dark:text-slate-500">
            {text.length}/{MAX}
          </Text>
        </View>
        <Text className="text-xs leading-relaxed text-gray-500 dark:text-slate-400">
          Keep it specific, mentors give the best answers to focused questions.
        </Text>
      </View>
      <View
        className="border-t border-gray-200 px-5 pt-3 dark:border-slate-700"
        style={{ paddingBottom: insets.bottom + 16 }}
      >
        <Btn label="Send Question" onPress={() => text.trim() && setSent(true)} />
      </View>
    </KeyboardAvoidingView>
  );
}
