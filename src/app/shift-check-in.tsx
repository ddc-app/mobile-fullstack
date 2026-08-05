import { useLocalSearchParams, useRouter } from 'expo-router';
import { CheckCircle, Clock } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader } from '@/components/ui';
import { checkInApplication, liveShiftById, useApplications } from '@/constants/program';
import { timeBlockById } from '@/constants/shifts';

export default function ShiftCheckInScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { app: appParam } = useLocalSearchParams<{ app?: string }>();
  const apps = useApplications();
  const app = apps.find((a) => a.id === appParam) ?? apps.find((a) => a.status === 'approved' && !a.completedAt);

  if (!app) {
    return (
      <View className="flex-1 bg-white dark:bg-slate-950" style={{ paddingTop: insets.top }}>
        <BackHeader />
        <View className="flex-1 px-5">
          <View className="mb-8 rounded-2xl bg-blue-50 p-4 dark:bg-blue-950/40">
            <Text className="text-sm text-gray-600 dark:text-slate-400">
              No confirmed shift to check in to. Apply to a shift on Explore first.
            </Text>
          </View>
        </View>
      </View>
    );
  }

  const s = liveShiftById(app.shiftId);
  return (
    <View className="flex-1 bg-white dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader />
      <View className="flex-1 px-5">
        <View className="mb-8 rounded-2xl bg-blue-50 p-4 dark:bg-blue-950/40">
          <Text className="text-sm font-bold text-blue-600 dark:text-blue-400">{s.title}</Text>
          <Text className="mt-1 text-xs text-gray-600 dark:text-slate-400">
            {s.practice} · {s.location}
          </Text>
          <View className="mt-0.5 flex-row items-center gap-1">
            <Clock size={11} color="#9ca3af" />
            <Text className="text-xs text-gray-400 dark:text-slate-500">
              {timeBlockById(s.block).hours} · {s.day}, {s.date}
            </Text>
          </View>
        </View>
        <View className="flex-1 items-center justify-center gap-4">
          <View className="h-28 w-28 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/40">
            <CheckCircle size={60} color="#10b981" />
          </View>
          <Text className="text-xl font-extrabold text-gray-900 dark:text-slate-100">Ready to check in?</Text>
          <Text className="text-center text-sm text-gray-500 dark:text-slate-400">
            Make sure you&apos;re physically at the facility before confirming.
          </Text>
        </View>
        <Pressable
          onPress={() => {
            checkInApplication(app.id);
            router.push({ pathname: '/reflection', params: { app: app.id } });
          }}
          className="items-center rounded-2xl bg-emerald-500 py-4 active:opacity-80"
          style={{ marginBottom: insets.bottom + 40 }}
        >
          <Text className="text-base font-bold text-white">Check In</Text>
        </Pressable>
      </View>
    </View>
  );
}
