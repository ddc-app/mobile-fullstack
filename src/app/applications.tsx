import { useRouter } from 'expo-router';
import { Calendar, ChevronRight } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MenuButton } from '@/components/sidebar';
import { BackToHomeButton, Card, PageTitle, Tag, statusTone } from '@/components/ui';
import { formatPickedDates } from '@/constants/dates';
import {
  APPLICATION_STATUS_LABEL,
  PACKET_STATUS_LABEL,
  liveShiftById,
  refreshApplications,
  useApplications,
  useApplicationsLoad,
} from '@/constants/program';

export default function ApplicationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const apps = useApplications();
  const load = useApplicationsLoad();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    refreshApplications().finally(() => setRefreshing(false));
  };

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-3 px-5 py-4"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <PageTitle title="My Requests" sub="Track everything you've applied to." left={<View className="flex-row items-center gap-2"><BackToHomeButton /><MenuButton /></View>} />
        {load === 'loading' && (
          <Card>
            <Text className="text-sm text-gray-500 dark:text-slate-400">Loading…</Text>
          </Card>
        )}
        {load === 'error' && (
          <Pressable onPress={onRefresh}>
            <Card>
              <Text className="text-sm text-gray-500 dark:text-slate-400">
                Could not load your requests. Pull to refresh.
              </Text>
              <Text className="mt-1 text-sm font-bold text-blue-600 underline dark:text-blue-400">
                Try again
              </Text>
            </Card>
          </Pressable>
        )}
        {load === 'ready' && apps.length === 0 && (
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
          // Completed = the mentor verified the hours (or the local shift-day
          // flow finished); it outranks the raw approved status. Missed comes
          // from the server and stays missed.
          const label =
            a.status === 'missed'
              ? 'Missed'
              : a.hoursVerified || a.completedAt
                ? 'Completed'
                : (APPLICATION_STATUS_LABEL[a.status] ?? a.status);
          // The parent signs from their own inbox; this line says where that
          // stands so the wait doesn't read as silence.
          const packetNote =
            a.status === 'awaiting_consent' ? (PACKET_STATUS_LABEL[a.consentPacket ?? ''] ?? null) : null;
          // The days the student picked, when there are any — a site offering's
          // `date` label is the whole booking window, not their shadowing days.
          const dateLine = a.requestedDates?.length
            ? formatPickedDates(a.requestedDates)
            : [shift.day, shift.date].filter(Boolean).join(' · ');
          const subtitle = shift.site
            ? `${shift.site.name} · ${shift.site.city}, ${shift.site.state}`
            : [shift.practice, shift.location].filter(Boolean).join(' · ');
          return (
            <Pressable key={a.id} onPress={() => router.push(`/opportunity/${shift.id}`)}>
              <Card className="gap-2.5">
                <View className="flex-row items-start justify-between gap-2">
                  <View className="flex-1">
                    <Text className="font-bold text-gray-900 dark:text-slate-100">{shift.title}</Text>
                    {subtitle ? (
                      <Text className="text-xs text-gray-500 dark:text-slate-400">{subtitle}</Text>
                    ) : null}
                  </View>
                  <View className="items-end">
                    <Tag label={label} tone={statusTone(label)} />
                    {packetNote && (
                      <Text className="mt-1 max-w-40 text-right text-xs text-gray-400 dark:text-slate-500">
                        {packetNote}
                      </Text>
                    )}
                  </View>
                </View>
                <View className="flex-row items-center gap-3">
                  <View className="flex-1 flex-row items-center gap-1">
                    <Calendar size={11} color="#9ca3af" />
                    <Text className="flex-1 text-xs text-gray-400 dark:text-slate-500">{dateLine}</Text>
                  </View>
                  <Text className="text-xs text-gray-400 dark:text-slate-500">Applied {a.appliedAt}</Text>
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
