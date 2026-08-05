import { useRouter } from 'expo-router';
import { Clock, HeartPulse, MapPin } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MenuButton } from '@/components/sidebar';
import { BackToHomeButton, Card, PageTitle, SectionLabel, Tag } from '@/components/ui';
import { ALL_HEALTH_REQUIREMENTS, useHealthDocs } from '@/constants/health';
import { liveShiftById, useApplications, type ShiftApplication } from '@/constants/program';
import { timeBlockById } from '@/constants/shifts';

const dayNum = (date: string) => date.match(/\d+/)?.[0] ?? '–';

export default function ScheduleScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const apps = useApplications();
  const upcoming = apps.filter((a) => a.status === 'approved' && !a.completedAt);
  const pending = apps.filter((a) => a.status === 'pending');
  const past = apps.filter((a) => a.completedAt);

  const healthDocs = useHealthDocs();
  const healthMissing = ALL_HEALTH_REQUIREMENTS.length - ALL_HEALTH_REQUIREMENTS.filter((r) => healthDocs[r.id]).length;

  const shiftCard = (a: ShiftApplication, opts: { canCheckIn?: boolean; done?: boolean }) => {
    const s = liveShiftById(a.shiftId);
    return (
      <Card key={a.id} className="flex-row gap-4">
        <View className="w-10 items-center">
          <Text className="text-xs font-bold tracking-wide text-gray-400 uppercase dark:text-slate-500">{s.day}</Text>
          <Text className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">{dayNum(s.date)}</Text>
        </View>
        <View className="flex-1 gap-1">
          <View className="mb-0.5 flex-row items-start justify-between gap-2">
            <Text className="flex-1 font-bold text-gray-900 dark:text-slate-100">{s.title}</Text>
            {opts.done ? (
              <Tag
                label={a.hoursVerified ? `${a.hours}h verified` : `${a.hours}h pending review`}
                tone={a.hoursVerified ? 'green' : 'amber'}
              />
            ) : (
              <Tag label={a.status === 'approved' ? 'Confirmed' : 'Pending'} tone={a.status === 'approved' ? 'green' : 'amber'} />
            )}
          </View>
          <View className="flex-row items-center gap-1">
            <MapPin size={11} color="#9ca3af" />
            <Text className="flex-1 text-xs text-gray-400 dark:text-slate-500">
              {s.practice} · {s.location}
            </Text>
          </View>
          <View className="flex-row items-center gap-1">
            <Clock size={11} color="#9ca3af" />
            <Text className="flex-1 text-xs text-gray-400 dark:text-slate-500">
              {s.date} · {timeBlockById(s.block).hours} · with {s.mentor}
            </Text>
          </View>
          {opts.canCheckIn && (
            <Pressable
              className="mt-2.5 self-start rounded-full bg-emerald-500 px-4 py-2 active:opacity-80"
              onPress={() => router.push({ pathname: '/shift-check-in', params: { app: a.id } })}
            >
              <Text className="text-xs font-bold text-white">Check In</Text>
            </Pressable>
          )}
        </View>
      </Card>
    );
  };

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <ScrollView className="flex-1" contentContainerClassName="gap-6 px-5 py-4">
        <PageTitle title="My Schedule" sub="Your upcoming shadowing shifts." left={<View className="flex-row items-center gap-2"><BackToHomeButton /><MenuButton /></View>} />

        {apps.length > 0 && healthMissing > 0 && (
          <Pressable
            className="flex-row items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/60 p-3.5 dark:border-amber-900/60 dark:bg-amber-950/20"
            onPress={() => router.push('/health')}
          >
            <HeartPulse size={18} color="#d97706" />
            <Text className="flex-1 text-sm text-gray-700 dark:text-slate-300">
              <Text className="font-bold">
                {healthMissing} health document{healthMissing === 1 ? '' : 's'} still needed
              </Text>{' '}
              before your first shift. Tap to upload your physical, titers, and vaccine records.
            </Text>
          </Pressable>
        )}

        <View>
          <SectionLabel>Upcoming</SectionLabel>
          <View className="gap-3">
            {upcoming.length === 0 && (
              <Card>
                <Text className="text-sm text-gray-500 dark:text-slate-400">
                  Nothing scheduled yet.{' '}
                  <Text className="font-bold text-blue-600 underline dark:text-blue-400" onPress={() => router.push('/(tabs)/explore')}>
                    Explore open shifts
                  </Text>{' '}
                  to apply.
                </Text>
              </Card>
            )}
            {upcoming.map((a) => shiftCard(a, { canCheckIn: true }))}
          </View>
        </View>

        {pending.length > 0 && (
          <View>
            <SectionLabel>Awaiting approval</SectionLabel>
            <View className="gap-3">{pending.map((a) => shiftCard(a, {}))}</View>
          </View>
        )}

        {past.length > 0 && (
          <View>
            <SectionLabel>Completed</SectionLabel>
            <View className="gap-3">{past.map((a) => shiftCard(a, { done: true }))}</View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
