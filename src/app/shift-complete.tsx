import { useLocalSearchParams, useRouter } from 'expo-router';
import { Award, CheckCircle } from 'lucide-react-native';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, Btn } from '@/components/ui';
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

export default function ShiftCompleteScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { app: appParam } = useLocalSearchParams<{ app?: string }>();
  const apps = useApplications();
  const app = apps.find((a) => a.id === appParam) ?? [...apps].reverse().find((a) => a.completedAt);

  if (!app) {
    return (
      <View className="flex-1 bg-white px-5 dark:bg-slate-950" style={{ paddingTop: insets.top + 48 }}>
        <Text className="text-center text-sm text-gray-500 dark:text-slate-400">No completed shift yet.</Text>
      </View>
    );
  }

  const s = liveShiftById(app.shiftId);
  const rows = [
    { label: 'Shift', value: s.title },
    { label: 'Hours logged', value: `${app.hours} hrs · pending verification` },
    { label: 'Supervisor', value: s.mentor },
  ];

  return (
    <ScrollView
      className="flex-1 bg-white dark:bg-slate-950"
      contentContainerStyle={{
        paddingTop: insets.top + 48,
        paddingBottom: insets.bottom + 24,
        paddingHorizontal: 20,
        flexGrow: 1,
      }}
    >
      <View className="mb-6 items-center">
        <View className="mb-5 h-24 w-24 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/40">
          <CheckCircle size={52} color="#10b981" />
        </View>
        <Text className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">Shift Complete!</Text>
        <Text className="mt-2 text-center text-sm leading-relaxed text-gray-500 dark:text-slate-400">
          Your reflection was submitted. {app.hours} hours were logged and will appear in your portfolio once your
          mentor verifies them.
        </Text>
      </View>
      <View className="mb-4 overflow-hidden rounded-2xl border border-gray-200 dark:border-slate-700">
        {rows.map((r, i) => (
          <View
            key={r.label}
            className={`flex-row justify-between gap-3 px-4 py-3 ${i < rows.length - 1 ? 'border-b border-gray-200 dark:border-slate-700' : ''}`}
          >
            <Text className="text-sm text-gray-500 dark:text-slate-400">{r.label}</Text>
            <Text className="flex-1 text-right text-sm font-bold text-gray-900 dark:text-slate-100">{r.value}</Text>
          </View>
        ))}
      </View>
      <View className="rounded-2xl bg-blue-50 p-4 dark:bg-blue-950/40">
        <View className="mb-2 flex-row items-center gap-2">
          <View className="h-8 w-8 items-center justify-center rounded-[10px] bg-white dark:bg-slate-900">
            <Award size={18} color="#2563eb" />
          </View>
          <Text className="text-sm font-bold text-blue-700 dark:text-blue-300">Make it count</Text>
        </View>
        <Text className="text-sm leading-relaxed text-gray-700 dark:text-slate-300">
          You worked with <Text className="font-bold">{s.mentor}</Text> today. Students who request a letter of
          recommendation right after a shift are far more likely to get one.
        </Text>
        <View className="mt-3 flex-row items-center gap-2.5 rounded-xl bg-white p-2.5 dark:bg-slate-900">
          <Av size="sm" initials={initialsOf(s.mentor)} />
          <View>
            <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">{s.mentor}</Text>
            <Text className="text-xs text-gray-500 dark:text-slate-400">{s.mentorRole} · Shift Supervisor</Text>
          </View>
        </View>
      </View>
      <View className="min-h-4 flex-1" />
      <View className="gap-3">
        <Btn label="Request Letter of Recommendation" onPress={() => router.push({ pathname: '/request-letter', params: { app: app.id } })} />
        <Btn label="Back to Home" variant="ghost" onPress={() => router.dismissTo('/(tabs)/home')} />
      </View>
    </ScrollView>
  );
}
