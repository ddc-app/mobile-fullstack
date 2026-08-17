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
import { formatPickedDates, isoOf, parseIso } from '@/constants/dates';
import { ALL_HEALTH_REQUIREMENTS, useHealthDocs } from '@/constants/health';
import {
  APPLICATION_STATUS_LABEL,
  liveShiftById,
  refreshApplications,
  useApplications,
  useApplicationsLoad,
  useLiveShifts,
  type ShiftApplication,
} from '@/constants/program';
import { timeBlockById } from '@/constants/shifts';
import { TRACKS } from '@/constants/tracks';

/**
 * Which onboarding tracks a shift speaks to, judged by a role or credential.
 * Mirrors the website's PATHS_OF_ROLE. Unknown credentials return null =
 * "matches any path filter" — an attribution gap must never hide a shift.
 */
const PATHS_OF_ROLE: Record<string, string[]> = {
  MD: ['doctor'],
  DO: ['doctor'],
  GASTROENTEROLOGIST: ['doctor'],
  PA: ['doctor', 'nurse'],
  NP: ['nurse'],
  RN: ['nurse'],
  NURSE: ['nurse'],
  MA: ['nurse'],
  'NURSE PRACTITIONER': ['nurse'],
  'ASC NURSE': ['nurse'],
  TECHNICIAN: ['technician'],
  'LAB TECHNOLOGIST': ['technician'],
  'PATHOLOGY LAB SUPERVISOR': ['technician'],
  'MEDICAL LABORATORY SCIENTIST': ['technician'],
  IT: ['it', 'data'],
};

/** Union of the tracks a set of site roles speaks to. null = matches any
 * filter, so an unmapped role never hides anything from a student. */
function pathsOfRoles(roles: string[]): string[] | null {
  if (roles.length === 0) return null;
  const tracks = new Set<string>();
  let mapped = false;
  for (const r of roles) {
    const hit = PATHS_OF_ROLE[r.trim().toUpperCase()];
    if (hit) {
      mapped = true;
      hit.forEach((t) => tracks.add(t));
    }
  }
  return mapped ? [...tracks] : null;
}

/**
 * The ISO days a booking occupies: the days the student picked. A legacy
 * one-off carries no picked days; its shift's real ISO date (shift_date on
 * the open list) fills in when the server knows one — the display `date`
 * label is free text, never parsed.
 */
function isoDaysOf(app: ShiftApplication, shiftDate: string | null): string[] {
  if (app.requestedDates?.length) return app.requestedDates;
  return shiftDate ? [shiftDate] : [];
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
  // Subscribes to (and kicks off) the open-shift list, which enriches rows
  // with site roles/short names via liveShiftById.
  useLiveShifts();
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
        paths: s.site
          ? pathsOfRoles(s.site.roles)
          : (PATHS_OF_ROLE[s.mentorRole.trim().toUpperCase()] ?? null),
        location: s.site?.short_name ?? (s.location || null),
      };
      for (const iso of isoDaysOf(a, s.shiftDate)) (map[iso] ??= []).push(entry);
    }
    return map;
  }, [apps]);
}

/** The student's own full-page calendar: shared grid + path/location filters. */
function BigScheduleCalendar() {
  const entries = useScheduleEntries();
  const shifts = useLiveShifts();
  const [paths, setPaths] = useState<string[]>([]);
  const [locs, setLocs] = useState<string[]>([]);

  const locationOptions = useMemo(() => {
    // Every published location, so the dropdown is a real list even before
    // the student has booked anything; booked one-off locations join too.
    const names = new Set<string>();
    shifts.forEach((sh) => {
      const name = sh.site?.short_name ?? sh.location;
      if (name) names.add(name);
    });
    Object.values(entries).forEach((list) => list.forEach((e) => e.location && names.add(e.location)));
    return [...names].sort().map((n) => ({ id: n, name: n }));
  }, [entries, shifts]);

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
  const load = useApplicationsLoad();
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
              before your first shift. Tap to upload your physical exam and immunization records.
            </Text>
          </Pressable>
        )}

        <View>
          <SectionLabel>Upcoming</SectionLabel>
          <View className="gap-3">
            {load === 'loading' && (
              <Card>
                <Text className="text-sm text-gray-500 dark:text-slate-400">Loading…</Text>
              </Card>
            )}
            {load === 'error' && (
              <Card>
                <Text className="text-sm text-gray-500 dark:text-slate-400">
                  Could not load your schedule.{' '}
                  <Text
                    className="font-bold text-blue-600 underline dark:text-blue-400"
                    onPress={() => void refreshApplications()}
                  >
                    Try again
                  </Text>
                  .
                </Text>
              </Card>
            )}
            {load === 'ready' && upcoming.length === 0 && (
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
              // The student's own picked days are the schedule. Lead with the
              // next one still ahead; a one-off without picked days falls
              // back to the shift's display label.
              const today = isoOf(new Date());
              const picked = a.requestedDates ?? [];
              const nextIso = picked.find((d) => d >= today) ?? picked[picked.length - 1];
              const dayLabel = nextIso
                ? parseIso(nextIso).toLocaleDateString('en-US', { weekday: 'short' })
                : s.day;
              const dayNumber = nextIso ? String(parseIso(nextIso).getDate()) : (s.date.match(/\d+/)?.[0] ?? '–');
              const hours = s.site
                ? `${s.site.opens_at}–${s.site.closes_at}`
                : timeBlockById(s.block).hours;
              const dateLine = picked.length ? formatPickedDates(picked) : s.date;
              return (
                <Card key={a.id} className="flex-row gap-4">
                  <View className="w-10 items-center">
                    <Text className="text-xs font-bold tracking-wide text-gray-400 uppercase dark:text-slate-500">
                      {dayLabel}
                    </Text>
                    <Text className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">
                      {dayNumber}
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
                        {s.site
                          ? `${s.site.name} · ${s.site.city}, ${s.site.state}`
                          : [s.practice, s.location].filter(Boolean).join(' · ')}
                      </Text>
                    </View>
                    <View className="flex-row items-center gap-1">
                      <Clock size={11} color="#9ca3af" />
                      <Text className="flex-1 text-xs text-gray-400 dark:text-slate-500">
                        {dateLine} · {hours}
                        {s.mentor ? ` · with ${s.mentor}` : ''}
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
