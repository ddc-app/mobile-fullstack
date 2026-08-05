import { useLocalSearchParams, useRouter } from 'expo-router';
import { Mail } from 'lucide-react-native';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, Btn } from '@/components/ui';
import { liveShiftById, useApplications } from '@/constants/program';

const initialsOf = (name: string) =>
  name
    .replace(/^Dr\.\s*/, '')
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

const MAX = 300;

export default function RequestLetterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);
  const { app: appParam } = useLocalSearchParams<{ app?: string }>();
  const apps = useApplications();
  const app = apps.find((a) => a.id === appParam) ?? [...apps].reverse().find((a) => a.completedAt);
  const shift = liveShiftById(app?.shiftId);

  if (sent) {
    return (
      <View
        className="flex-1 items-center bg-white px-5 pt-24 dark:bg-slate-950"
        style={{ paddingBottom: insets.bottom + 24 }}
      >
        <View className="mb-5 h-24 w-24 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-950/40">
          <Mail size={44} color="#2563eb" />
        </View>
        <Text className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">Request Sent!</Text>
        <Text className="mt-2 text-center text-sm leading-relaxed text-gray-500 dark:text-slate-400">
          {shift.mentor} has been notified. Once your letter is written, it will appear in your portfolio and
          you&apos;ll get a notification.
        </Text>
        <View className="flex-1" />
        <Btn label="Done" onPress={() => router.dismissTo('/(tabs)/home')} className="w-full" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white dark:bg-slate-950"
      style={{ paddingTop: insets.top }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <BackHeader title="Request a Letter" />
      <View className="flex-1 gap-4 px-5 py-4">
        <View className="flex-row items-center gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
          <Av initials={initialsOf(shift.mentor)} />
          <View className="flex-1">
            <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">{shift.mentor}</Text>
            <Text className="text-xs text-gray-500 dark:text-slate-400">
              {shift.mentorRole} · {shift.practice}
            </Text>
          </View>
        </View>
        <View className="rounded-xl bg-blue-50 p-3 dark:bg-blue-950/40">
          <Text className="text-xs font-semibold text-blue-700 dark:text-blue-300">
            {shift.title} · {shift.date}
            {app?.hours ? ` · ${app.hours} hrs` : ''}
          </Text>
        </View>
        <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">Add a note (optional)</Text>
        <View>
          <TextInput
            value={note}
            onChangeText={(t) => setNote(t.slice(0, MAX))}
            placeholder="Remind them what you worked on together, or what the letter is for (college apps, a program, a scholarship)..."
            placeholderTextColor="#9ca3af"
            multiline
            textAlignVertical="top"
            className="min-h-[140px] rounded-2xl border-[1.5px] border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-100"
          />
          <Text className="mt-1.5 text-right text-xs font-medium text-gray-400 dark:text-slate-500">
            {note.length}/{MAX}
          </Text>
        </View>
        <View className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
          <Text className="text-xs leading-relaxed text-gray-600 dark:text-slate-400">
            💡 Your reflection from this shift is shared with the request, so your supervisor can write a specific,
            detailed letter.
          </Text>
        </View>
      </View>
      <View className="border-t border-gray-200 px-5 pt-3 dark:border-slate-700" style={{ paddingBottom: insets.bottom + 16 }}>
        <Btn label="Send Request" onPress={() => setSent(true)} />
      </View>
    </KeyboardAvoidingView>
  );
}
