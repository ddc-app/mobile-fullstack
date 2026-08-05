import { useRouter } from 'expo-router';
import { Calendar, ChevronDown, Clock, Sparkles, Users } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MenuButton } from '@/components/sidebar';
import { ScheduleFab } from '@/components/schedule-fab';
import { useScheduleEntries } from '@/app/schedule';
import { BackToHomeButton, Card, PageTitle, SectionLabel } from '@/components/ui';
import { useEligibility } from '@/hooks/use-eligibility';
import { useLiveShifts, type LiveShift } from '@/constants/program';
import { EXPERIENCES, experienceById, timeBlockById, type ExperienceId } from '@/constants/shifts';

function ShiftCard({ shift, recommended }: { shift: LiveShift; recommended?: boolean }) {
  const router = useRouter();
  const exp = experienceById(shift.experience);
  const block = timeBlockById(shift.block);
  return (
    <Pressable onPress={() => router.push(`/opportunity/${shift.id}`)}>
      <Card>
        <View className="flex-row items-start justify-between gap-2">
          <Text className={`rounded-full px-2.5 py-1 text-xs font-bold ${exp.bg} ${exp.text}`}>
            {exp.name}
          </Text>
          {recommended && (
            <View className="flex-row items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 dark:bg-blue-950/40">
              <Sparkles size={11} color="#2563eb" />
              <Text className="text-xs font-bold text-blue-600 dark:text-blue-400">Fits your hours</Text>
            </View>
          )}
        </View>
        <Text className="mt-3 font-bold text-gray-900 dark:text-slate-100">{shift.title}</Text>
        <Text className="text-xs text-gray-500 dark:text-slate-400">
          {shift.practice} · {shift.location}
        </Text>
        <Text className="mt-1.5 text-xs text-gray-500 dark:text-slate-400">
          with <Text className="font-semibold text-gray-700 dark:text-slate-300">{shift.mentor}</Text>, {shift.mentorRole}
        </Text>
        <View className="mt-3 flex-row flex-wrap gap-x-4 gap-y-1">
          <View className="flex-row items-center gap-1">
            <Calendar size={11} color="#9ca3af" />
            <Text className="text-xs text-gray-400 dark:text-slate-500">
              {shift.day} · {shift.date}
            </Text>
          </View>
          <View className="flex-row items-center gap-1">
            <Clock size={11} color="#9ca3af" />
            <Text className="text-xs text-gray-400 dark:text-slate-500">{block.hours}</Text>
          </View>
          <View className="flex-row items-center gap-1">
            <Users size={11} color="#9ca3af" />
            <Text className="text-xs text-gray-400 dark:text-slate-500">
              {shift.spots} spot{shift.spots > 1 ? 's' : ''}
            </Text>
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const { eligible } = useEligibility();
  const booked = useScheduleEntries();

  // One tier open at a time; null = just the three boxes, nothing below.
  const [tier, setTier] = useState<ExperienceId | null>(null);

  const openShifts = useLiveShifts().filter((s) => s.status === 'open');
  const shown = tier === null ? [] : openShifts.filter((s) => s.experience === tier);
  const tierName = tier ? (EXPERIENCES.find((e) => e.id === tier)?.name ?? tier) : '';

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950">
      <View
        className="border-b border-gray-100 bg-white px-5 pb-4 dark:border-slate-800 dark:bg-slate-900"
        style={{ paddingTop: insets.top + 12 }}
      >
        <PageTitle
          title="Explore"
          sub="Real shadowing shifts at partner practices. Pick a session type to see what's open."
          left={<View className="flex-row items-center gap-2"><BackToHomeButton /><MenuButton /></View>}
        />
      </View>

      <ScrollView className="flex-1" contentContainerClassName="gap-5 px-5 py-4">
        {!eligible && (
          <Card className="flex-row items-center gap-3 border-amber-200! bg-amber-50/60! dark:border-amber-900/60! dark:bg-amber-950/20!">
            <Text className="text-lg">🔓</Text>
            <Text className="flex-1 text-sm text-gray-700 dark:text-slate-300">
              You can browse shifts now, finish the{' '}
              <Text className="font-bold text-blue-600 underline dark:text-blue-400">Readiness Academy</Text> and
              pass the assessment to unlock applying.
            </Text>
          </Card>
        )}

        {/* Experience tiers: single-select buttons. Tap one and its shifts
            open below; tap it again to close. */}
        <View className="gap-4">
          {EXPERIENCES.map((e) => {
            const active = tier === e.id;
            return (
              <View key={e.id} className="relative">
                {/* The "you are here" bubble: a soft halo in the tier's own
                    color, sitting behind the active box. */}
                <View
                  pointerEvents="none"
                  className={`absolute -inset-2 rounded-3xl ${e.bg} ${active ? 'opacity-100' : 'opacity-0'}`}
                />
                <Pressable
                  onPress={() => setTier((t) => (t === e.id ? null : e.id))}
                  className={`rounded-2xl border bg-white p-4 shadow-sm dark:bg-slate-900 ${
                    active ? 'border-2 border-blue-600' : 'border-gray-100 dark:border-slate-800'
                  }`}
                >
                  <View className="flex-row items-center justify-between">
                    <Text className={`rounded-full px-2.5 py-1 text-xs font-bold ${e.bg} ${e.text}`}>
                      {e.name}
                    </Text>
                    <View style={{ transform: [{ rotate: active ? '180deg' : '0deg' }] }}>
                      <ChevronDown size={15} color="#9ca3af" />
                    </View>
                  </View>
                  <Text className="mt-2.5 text-xs font-bold text-gray-900 dark:text-slate-100">{e.duration}</Text>
                  <Text className="mt-1 text-xs leading-relaxed text-gray-500 dark:text-slate-400">{e.desc}</Text>
                  <Text className={`mt-2 text-xs font-bold ${active ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400 dark:text-slate-500'}`}>
                    {active ? 'Hide shifts' : 'View shifts'}
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </View>

        {tier !== null && (
          <View>
            <SectionLabel>{tierName} shifts</SectionLabel>
            {shown.length === 0 ? (
              <Card>
                <Text className="text-sm text-gray-500 dark:text-slate-400">
                  No {tierName.toLowerCase()} shifts are open right now — check back soon, new ones
                  post all the time.
                </Text>
              </Card>
            ) : (
              <View className="gap-3">
                {shown.map((s) => (
                  <ShiftCard key={s.id} shift={s} />
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* The schedule toggle floats over everything — one tap away whether or
          not a tier is open. */}
      <ScheduleFab bookings={booked} />
    </View>
  );
}
