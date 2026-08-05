import { useRouter } from 'expo-router';
import { Calendar, Clock, Sparkles, Users } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FilterSheet, toggleIn } from '@/components/filter-sheet';
import { MyCalendar } from '@/components/my-calendar';
import { MenuButton } from '@/components/sidebar';
import { useScheduleEntries } from '@/app/schedule';
import { BackToHomeButton, Card, PageTitle, SectionLabel } from '@/components/ui';
import { TRACKS } from '@/constants/tracks';
import { useEligibility } from '@/hooks/use-eligibility';
import { useLiveShifts, type LiveShift } from '@/constants/program';
import { DAYS, EXPERIENCES, experienceById, timeBlockById } from '@/constants/shifts';

/**
 * Which onboarding tracks a shift speaks to, judged by the mentor's
 * credential. Mirrors website/src/pages/Explore.tsx's PATHS_OF_ROLE. Unknown
 * credentials return null = "matches any path filter".
 */
const PATHS_OF_ROLE: Record<string, string[]> = {
  MD: ['doctor'],
  DO: ['doctor'],
  GASTROENTEROLOGIST: ['doctor'],
  PA: ['doctor', 'nurse'],
  NP: ['nurse'],
  RN: ['nurse'],
  'NURSE PRACTITIONER': ['nurse'],
  'ASC NURSE': ['nurse'],
  'PATHOLOGY LAB SUPERVISOR': ['technician'],
  'MEDICAL LABORATORY SCIENTIST': ['technician'],
  IT: ['it', 'data'],
};

function pathsOf(shift: LiveShift): string[] | null {
  return PATHS_OF_ROLE[shift.mentorRole.trim().toUpperCase()] ?? null;
}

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
  const router = useRouter();
  const { eligible } = useEligibility();
  const booked = useScheduleEntries();

  const [days, setDays] = useState<string[]>([]);
  const [types, setTypes] = useState<string[]>([]);
  const [paths, setPaths] = useState<string[]>([]);
  const [locs, setLocs] = useState<string[]>([]);

  const openShifts = useLiveShifts().filter((s) => s.status === 'open');
  const filtersActive = days.length > 0 || types.length > 0 || paths.length > 0 || locs.length > 0;
  const matches = openShifts.filter((s) => {
    if (days.length && !days.includes(s.day)) return false;
    if (types.length && !types.includes(s.experience)) return false;
    if (locs.length && !locs.includes(s.location)) return false;
    if (paths.length) {
      const p = pathsOf(s);
      if (p !== null && !p.some((x) => paths.includes(x))) return false;
    }
    return true;
  });
  const nothingMatched = filtersActive && matches.length === 0;
  const shown = nothingMatched ? openShifts : matches;

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950">
      <View
        className="border-b border-gray-100 bg-white px-5 pb-4 dark:border-slate-800 dark:bg-slate-900"
        style={{ paddingTop: insets.top + 12 }}
      >
        <PageTitle
          title="Explore"
          sub="Real shadowing shifts at partner practices. Use the filters to find what fits."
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

        {/* Experience tiers */}
        <View className="gap-3">
          {EXPERIENCES.map((e) => (
            <Card key={e.id} className="!p-4">
              <Text className={`self-start rounded-full px-2.5 py-1 text-xs font-bold ${e.bg} ${e.text}`}>
                {e.name}
              </Text>
              <Text className="mt-2.5 text-xs font-bold text-gray-900 dark:text-slate-100">{e.duration}</Text>
              <Text className="mt-1 text-xs leading-relaxed text-gray-500 dark:text-slate-400">{e.desc}</Text>
            </Card>
          ))}
        </View>

        {/* Filters */}
        <View className="flex-row flex-wrap items-center gap-2">
          <FilterSheet
            label="Days"
            options={DAYS.map((d) => ({ id: d, name: d }))}
            selected={days}
            onToggle={toggleIn(setDays)}
            onClear={() => setDays([])}
          />
          <FilterSheet
            label="Type"
            options={EXPERIENCES.map((e) => ({ id: e.id, name: e.name }))}
            selected={types}
            onToggle={toggleIn(setTypes)}
            onClear={() => setTypes([])}
          />
          <FilterSheet
            label="Path"
            options={TRACKS.map((t) => ({ id: t.id, name: t.name }))}
            selected={paths}
            onToggle={toggleIn(setPaths)}
            onClear={() => setPaths([])}
          />
          <FilterSheet
            label="Location"
            options={[...new Set(openShifts.map((s) => s.location))]
              .sort()
              .map((l) => ({ id: l, name: l }))}
            selected={locs}
            onToggle={toggleIn(setLocs)}
            onClear={() => setLocs([])}
          />
        </View>

        {nothingMatched && (
          <Card className="border-amber-200! bg-amber-50/60! dark:border-amber-900/60! dark:bg-amber-950/20!">
            <Text className="text-sm text-gray-700 dark:text-slate-300">No shifts available.</Text>
          </Card>
        )}

        {/* The student's own schedule, hidden until they've booked something —
            an empty month is just clutter. Tapping opens the full Schedule. */}
        {Object.keys(booked).length > 0 && (
          <View>
            <SectionLabel>Your schedule</SectionLabel>
            <MyCalendar bookings={booked} onOpen={() => router.push('/schedule')} />
          </View>
        )}

        <View>
          <SectionLabel>All shifts</SectionLabel>
          <View className="gap-3">
            {shown.map((s) => (
              <ShiftCard key={s.id} shift={s} />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
