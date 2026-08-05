import { useRouter } from 'expo-router';
import { Clock, HeartPulse, MapPin } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookingsCalendar, type CalendarChip } from '@/components/bookings-calendar';
import { bucketOf, type Bucket } from '@/components/my-calendar';
import { FilterSheet, toggleIn } from '@/components/filter-sheet';
import { MenuButton } from '@/components/sidebar';
import { BackToHomeButton, Card, PageTitle, SectionLabel, Tag } from '@/components/ui';
import { isoOf } from '@/constants/dates';
import { ALL_HEALTH_REQUIREMENTS, useHealthDocs } from '@/constants/health';
import {
  APPLICATION_STATUS_LABEL,
  liveShiftById,
  useApplications,
  type ShiftApplication,
} from '@/constants/program';
import { SHIFTS, timeBlockById } from '@/constants/shifts';
import { TRACKS } from '@/constants/tracks';

const dayNum = (date: string) => date.match(/\d+/)?.[0] ?? '–';

/**
 * Which onboarding tracks a shift speaks to, judged by the mentor's
 * credential. Mirrors the map in (tabs)/explore.tsx and the website's
 * PATHS_OF_ROLE. Unknown credentials return null = "matches any path filter".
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

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * The ISO days a booking occupies. Real bookings carry the days the student
 * picked; the demo store's shifts only have a display label ("Jul 28",
 * "Starts Aug 8 · 4 visits"), so we read the first month/day out of it rather
 * than leave a confirmed shift off the student's own calendar. A label far in
 * the past is next year's — the labels carry no year of their own.
 */
function isoDaysOf(app: ShiftApplication, dateLabel: string): string[] {
  if (app.requestedDates?.length) return app.requestedDates;
  const m = dateLabel.match(/([A-Z][a-z]{2})\s+(\d{1,2})/);
  if (!m) return [];
  const month = MONTHS.indexOf(m[1]);
  if (month < 0) return [];
  const now = new Date();
  const guess = new Date(now.getFullYear(), month, Number(m[2]));
  if (guess.getTime() < now.getTime() - 180 * 24 * 3600 * 1000) guess.setFullYear(now.getFullYear() + 1);
  return [isoOf(guess)];
}

export interface ScheduleEntry {
  bucket: Bucket;
  title: string;
  label: string;
  /** Career paths this shift speaks to; null = unknown, matches any filter. */
  paths: string[] | null;
  /** Site short name; null = unknown, matches any. */
  location: string | null;
}

/** Every booked day with enough context to filter by path and location. */
export function useScheduleEntries(): Record<string, ScheduleEntry[]> {
  const apps = useApplications();
  return useMemo(() => {
    const map: Record<string, ScheduleEntry[]> = {};
    for (const a of apps) {
      // The local shift-day flow finishes before the mentor verifies hours;
      // either one means the day is behind the student.
      const bucket = bucketOf(a.status, Boolean(a.hoursVerified || a.completedAt));
      if (bucket === null) continue;
      const s = liveShiftById(a.shiftId);
      const entry: ScheduleEntry = {
        bucket,
        title: s.title,
        label: bucket === 'completed' ? 'Completed' : (APPLICATION_STATUS_LABEL[a.status] ?? a.status),
        paths: PATHS_OF_ROLE[s.mentorRole.trim().toUpperCase()] ?? null,
        location: s.location ?? null,
      };
      for (const iso of isoDaysOf(a, s.date)) (map[iso] ??= []).push(entry);
    }
    return map;
  }, [apps]);
}

/** The student's own full-page calendar: shared grid + path/location filters. */
function BigScheduleCalendar() {
  const entries = useScheduleEntries();
  const [paths, setPaths] = useState<string[]>([]);
  const [locs, setLocs] = useState<string[]>([]);

  const locationOptions = useMemo(() => {
    // Every clinic location, so the dropdown is a real list even before the
    // student has booked anything; booked one-off locations join the list too.
    const names = new Set<string>(SHIFTS.map((sh) => sh.location));
    Object.values(entries).forEach((list) => list.forEach((e) => e.location && names.add(e.location)));
    return [...names].sort().map((n) => ({ id: n, name: n }));
  }, [entries]);

  const chips = useMemo(() => {
    // Unknown path/location always matches — an attribution gap must never
    // hide a real commitment.
    const matches = (e: ScheduleEntry) =>
      (paths.length === 0 || e.paths === null || e.paths.some((p) => paths.includes(p))) &&
      (locs.length === 0 || e.location === null || locs.includes(e.location));

    const out: Record<string, CalendarChip[]> = {};
    for (const [iso, list] of Object.entries(entries)) {
      const kept = list.filter(matches);
      if (kept.length)
        out[iso] = kept.map((e) => ({
          text: e.title,
          bucket: e.bucket,
          tooltip: `${e.label} · ${e.title}`,
        }));
    }
    return out;
  }, [entries, paths, locs]);

  return (
    <BookingsCalendar
      entries={chips}
      header={
        <View className="flex-row flex-wrap gap-2">
          <FilterSheet
            label="Path"
            options={TRACKS.map((t) => ({ id: t.id, name: t.name }))}
            selected={paths}
            onToggle={toggleIn(setPaths)}
            onClear={() => setPaths([])}
          />
          <FilterSheet
            label="Location"
            options={locationOptions}
            selected={locs}
            onToggle={toggleIn(setLocs)}
            onClear={() => setLocs([])}
          />
        </View>
      }
    />
  );
}

export default function ScheduleScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const apps = useApplications();
  // Only the actionable list stays below the calendar — pending, consent, and
  // past days are visible as chips above and listed in My Requests.
  const upcoming = apps.filter((a) => a.status === 'approved' && !a.completedAt);

  const healthDocs = useHealthDocs();
  const healthMissing =
    ALL_HEALTH_REQUIREMENTS.length - ALL_HEALTH_REQUIREMENTS.filter((r) => healthDocs[r.id]).length;

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <ScrollView className="flex-1" contentContainerClassName="gap-6 px-5 py-4">
        <PageTitle
          title="My Schedule"
          sub="Every day you've booked, at a glance."
          left={<View className="flex-row items-center gap-2"><BackToHomeButton /><MenuButton /></View>}
        />

        <BigScheduleCalendar />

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
                  <Text
                    className="font-bold text-blue-600 underline dark:text-blue-400"
                    onPress={() => router.push('/(tabs)/explore')}
                  >
                    Explore open shifts
                  </Text>{' '}
                  to apply.
                </Text>
              </Card>
            )}
            {upcoming.map((a) => {
              const s = liveShiftById(a.shiftId);
              return (
                <Card key={a.id} className="flex-row gap-4">
                  <View className="w-10 items-center">
                    <Text className="text-xs font-bold tracking-wide text-gray-400 uppercase dark:text-slate-500">
                      {s.day}
                    </Text>
                    <Text className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">
                      {dayNum(s.date)}
                    </Text>
                  </View>
                  <View className="flex-1 gap-1">
                    <View className="mb-0.5 flex-row items-start justify-between gap-2">
                      <Text className="flex-1 font-bold text-gray-900 dark:text-slate-100">{s.title}</Text>
                      <Tag label="Confirmed" tone="green" />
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
                    <Pressable
                      className="mt-2.5 self-start rounded-full bg-emerald-500 px-4 py-2 active:opacity-80"
                      onPress={() => router.push({ pathname: '/shift-check-in', params: { app: a.id } })}
                    >
                      <Text className="text-xs font-bold text-white">Check In</Text>
                    </Pressable>
                  </View>
                </Card>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
