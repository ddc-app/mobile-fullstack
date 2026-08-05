import { useRouter } from 'expo-router';
import { Check, ChevronDown, Clock, HeartPulse, MapPin } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookingsCalendar, type CalendarChip } from '@/components/bookings-calendar';
import { bucketOf, type Bucket } from '@/components/my-calendar';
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
import { timeBlockById } from '@/constants/shifts';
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

interface ScheduleEntry {
  bucket: Bucket;
  title: string;
  label: string;
  /** Career paths this shift speaks to; null = unknown, matches any filter. */
  paths: string[] | null;
  /** Site short name; null = unknown, matches any. */
  location: string | null;
}

/** Every booked day with enough context to filter by path and location. */
function useScheduleEntries(): Record<string, ScheduleEntry[]> {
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

/** Bottom-sheet version of the web's hover dropdown, same as Explore's:
 *  a pill trigger, a checkbox list. Empty selection means "All". */
function FilterSheet({
  label,
  options,
  selected,
  onToggle,
  onClear,
}: {
  label: string;
  options: { id: string; name: string }[];
  selected: string[];
  onToggle: (id: string) => void;
  onClear: () => void;
}) {
  const [open, setOpen] = useState(false);
  const summary =
    selected.length === 0
      ? 'All'
      : selected.length <= 2
        ? selected.map((id) => options.find((o) => o.id === id)?.name ?? id).join(', ')
        : `${selected.length} selected`;

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        className={`flex-row items-center gap-1.5 rounded-full px-4 py-2 ${selected.length > 0 ? 'bg-blue-600' : 'bg-gray-100 dark:bg-slate-800'}`}
      >
        <Text className={`text-xs font-bold ${selected.length > 0 ? 'text-white' : 'text-gray-700 dark:text-slate-300'}`}>
          {label}: {summary}
        </Text>
        <ChevronDown size={13} color={selected.length > 0 ? '#ffffff' : '#374151'} />
      </Pressable>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable className="flex-1 justify-end bg-black/40" onPress={() => setOpen(false)}>
          <Pressable className="rounded-t-3xl bg-white p-4 pb-8 dark:bg-slate-900" onPress={(e) => e.stopPropagation()}>
            <View className="mb-2 flex-row items-center justify-between">
              <Text className="text-sm font-extrabold text-gray-900 dark:text-slate-100">{label}</Text>
              <Pressable onPress={onClear}>
                <Text className="text-xs font-bold text-blue-600 dark:text-blue-400">
                  All {label.toLowerCase()}
                </Text>
              </Pressable>
            </View>
            {options.length === 0 && (
              <Text className="px-2 py-2.5 text-sm text-gray-500 dark:text-slate-400">
                Nothing booked yet.
              </Text>
            )}
            {options.map((o) => {
              const on = selected.includes(o.id);
              return (
                <Pressable
                  key={o.id}
                  onPress={() => onToggle(o.id)}
                  className="flex-row items-center gap-3 rounded-xl px-2 py-2.5 active:bg-gray-50 dark:active:bg-slate-800"
                >
                  <View
                    className={`h-5 w-5 items-center justify-center rounded-md border-2 ${on ? 'border-blue-600 bg-blue-600' : 'border-gray-300 dark:border-slate-600'}`}
                  >
                    {on && <Check size={13} color="#ffffff" />}
                  </View>
                  <Text className="text-sm text-gray-700 dark:text-slate-300">{o.name}</Text>
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

/** The student's own full-page calendar: shared grid + path/location filters. */
function BigScheduleCalendar() {
  const entries = useScheduleEntries();
  const [paths, setPaths] = useState<string[]>([]);
  const [locs, setLocs] = useState<string[]>([]);

  // Location options come from the student's own bookings — no point offering
  // sites they've never booked.
  const locationOptions = useMemo(() => {
    const names = new Set<string>();
    Object.values(entries).forEach((list) => list.forEach((e) => e.location && names.add(e.location)));
    return [...names].sort().map((n) => ({ id: n, name: n }));
  }, [entries]);

  const toggleIn = (set: (fn: (s: string[]) => string[]) => void) => (id: string) =>
    set((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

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
