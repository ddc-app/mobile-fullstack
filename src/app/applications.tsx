import { useRouter } from 'expo-router';
import { Calendar, ChevronRight } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MenuButton } from '@/components/sidebar';
import { BackToHomeButton, Card, PageTitle, Tag, statusTone } from '@/components/ui';
import { liveShiftById, useApplications } from '@/constants/program';

const STATUS_LABEL: Record<string, string> = {
  approved: 'Confirmed',
  pending: 'Pending',
  declined: 'Declined',
};

export default function ApplicationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const apps = useApplications();
  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <ScrollView className="flex-1" contentContainerClassName="gap-3 px-5 py-4">
        <PageTitle title="My Applications" sub="Track everything you've applied to." left={<View className="flex-row items-center gap-2"><BackToHomeButton /><MenuButton /></View>} />
        {apps.length === 0 && (
          <Card>
            <Text className="text-sm text-gray-500 dark:text-slate-400">
              You haven't applied to anything yet.{' '}
              <Text className="font-bold text-blue-600 underline dark:text-blue-400" onPress={() => router.push('/(tabs)/explore')}>
                Explore open shifts
              </Text>
            </Text>
          </Card>
        )}
        {apps.map((a) => {
          const shift = liveShiftById(a.shiftId);
          const label = a.completedAt ? 'Completed' : STATUS_LABEL[a.status];
          return (
            <Pressable key={a.id} onPress={() => router.push(`/opportunity/${shift.id}`)}>
              <Card className="gap-2.5">
                <View className="flex-row items-start justify-between gap-2">
                  <View className="flex-1">
                    <Text className="font-bold text-gray-900 dark:text-slate-100">{shift.title}</Text>
                    <Text className="text-xs text-gray-500 dark:text-slate-400">
                      {shift.practice} · {shift.location}
                    </Text>
                  </View>
                  <Tag label={label} tone={a.completedAt ? 'gray' : statusTone(label)} />
                </View>
                <View className="flex-row items-center gap-3">
                  <View className="flex-row items-center gap-1">
                    <Calendar size={11} color="#9ca3af" />
                    <Text className="text-xs text-gray-400 dark:text-slate-500">
                      {shift.day} · {shift.date}
                    </Text>
                  </View>
                  <Text className="text-xs text-gray-400 dark:text-slate-500">Applied {a.appliedAt}</Text>
                  <View className="flex-1" />
                  <ChevronRight size={14} color="#d1d5db" />
                </View>
              </Card>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
