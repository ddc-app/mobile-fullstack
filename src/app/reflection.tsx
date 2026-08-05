import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Btn } from '@/components/ui';
import { completeApplication, hoursForShift, liveShiftById, useApplications } from '@/constants/program';

const MAX = 500;

export default function ReflectionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const { app: appParam } = useLocalSearchParams<{ app?: string }>();
  const apps = useApplications();
  const app = apps.find((a) => a.id === appParam) ?? apps.find((a) => a.checkedInAt && !a.completedAt);

  if (!app) {
    return (
      <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
        <BackHeader title="Post-Shift Reflection" />
        <View className="flex-1 px-5 py-4">
          <View className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
            <Text className="text-xs font-semibold text-gray-600 dark:text-slate-400">
              Check in to a shift first, then reflect on it here.
            </Text>
          </View>
        </View>
      </View>
    );
  }

  const s = liveShiftById(app.shiftId);
  const hours = hoursForShift(s);

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-canvas dark:bg-slate-950"
      style={{ paddingTop: insets.top }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <BackHeader title="Post-Shift Reflection" />
      <View className="flex-1 gap-4 px-5 py-4">
        <View className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
          <Text className="text-xs font-semibold text-gray-600 dark:text-slate-400">
            {s.title} · {s.date} · {hours} hrs
          </Text>
        </View>
        <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">
          What did you observe, learn, or find surprising today?
        </Text>
        <View className="flex-1">
          <TextInput
            value={text}
            onChangeText={(t) => setText(t.slice(0, MAX))}
            placeholder="Write your reflection here..."
            placeholderTextColor="#9ca3af"
            multiline
            textAlignVertical="top"
            className="min-h-[200px] flex-1 rounded-2xl border-[1.5px] border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-100"
          />
          <Text className="mt-1.5 text-right text-xs font-medium text-gray-400 dark:text-slate-500">
            {text.length}/{MAX}
          </Text>
        </View>
      </View>
      <View className="border-t border-gray-200 px-5 pt-3 dark:border-slate-700" style={{ paddingBottom: insets.bottom + 16 }}>
        <Btn
          label="Submit Reflection"
          onPress={() => {
            if (!text.trim()) return;
            completeApplication(app.id, text.trim(), hours);
            router.replace({ pathname: '/shift-complete', params: { app: app.id } });
          }}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
