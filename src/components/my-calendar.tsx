/**
 * Native mirror of website/src/components/MyCalendar.tsx — the compact month
 * calendar with one colored bubble on every day the student has booked.
 * Yellow = pending review, green = approved (including approved-awaiting-
 * consent: the seat is held), orange = completed (hours verified), red = missed.
 *
 * Read-only. The web version rides as a sticky rail and pops out of a floating
 * button; neither has a native equivalent yet, so this exports the calendar and
 * the bucket vocabulary the full-page grid shares.
 */
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { addMonths, firstOfMonth, formatMonth, isoOf, monthGrid, parseIso } from '@/constants/dates';
import { useIsDark } from '@/constants/theme-store';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

/** approved | pending | completed | missed — awaiting_consent folds into
 * approved; declined/canceled days don't appear (they're not on the
 * schedule). Completed = hours verified. */
export type Bucket = 'pending' | 'approved' | 'completed' | 'missed';

export interface BookedDay {
  bucket: Bucket;
  title: string;
  /** Student-facing status wording, shown in the day list under the grid. */
  label: string;
}

const BUBBLE: Record<Bucket, string> = {
  approved: 'bg-emerald-500',
  pending: 'bg-amber-400',
  completed: 'bg-orange-400',
  missed: 'bg-red-400',
};
// A day with several bookings shows one bubble: the one that most matters.
const PRIORITY: Bucket[] = ['approved', 'pending', 'completed', 'missed'];

export const BUCKET_ORDER = PRIORITY;

/** The one bucket a day's bookings collapse to, or null when nothing shows. */
export function topBucket(entries: { bucket: Bucket }[]): Bucket | null {
  return PRIORITY.find((b) => entries.some((e) => e.bucket === b)) ?? null;
}

export function bucketOf(status: string, hoursVerified: boolean): Bucket | null {
  if (status === 'missed') return 'missed';
  if (status === 'approved' || status === 'awaiting_consent')
    return hoursVerified ? 'completed' : 'approved';
  if (status === 'declined' || status === 'canceled') return null;
  return 'pending';
}

export function MyCalendar({
  bookings,
  highlight = [],
  className = '',
  onOpen,
}: {
  bookings: Record<string, BookedDay[]>;
  /** Days being picked right now (blue ring), e.g. a date picker's selection. */
  highlight?: string[];
  className?: string;
  /** When set, tapping the calendar body opens the full Schedule view; the
   *  month pagers keep working (they swallow the press). */
  onOpen?: () => void;
}) {
  const dark = useIsDark();
  const [month, setMonth] = useState<Date>(() => firstOfMonth(new Date()));
  // Once the student pages, stay where they put it — don't yank the view when
  // bookings change underneath.
  const touched = useRef(false);

  // Open on the first month with an upcoming booking, else today's.
  useEffect(() => {
    if (touched.current) return;
    const today = isoOf(new Date());
    const upcoming = Object.keys(bookings)
      .filter((d) => d >= today)
      .sort()[0];
    if (upcoming) setMonth(firstOfMonth(parseIso(upcoming)));
  }, [bookings]);

  const cells = useMemo(() => monthGrid(month), [month]);
  const pageBy = (n: number) => () => {
    touched.current = true;
    setMonth((m) => addMonths(m, n));
  };
  const chevron = dark ? '#94a3b8' : '#6b7280';

  return (
    <Pressable
      onPress={onOpen}
      disabled={!onOpen}
      className={`w-full rounded-xl border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-900 ${className}`}
    >
      <View className="flex-row items-center justify-between py-2 pr-2 pl-4">
        <Text className="text-sm font-semibold text-gray-900 dark:text-slate-100">
          {formatMonth(month)}
        </Text>
        <View className="flex-row">
          <Pressable onPress={pageBy(-1)} className="rounded-md p-1 active:opacity-60">
            <ChevronUp size={16} color={chevron} />
          </Pressable>
          <Pressable onPress={pageBy(1)} className="rounded-md p-1 active:opacity-60">
            <ChevronDown size={16} color={chevron} />
          </Pressable>
        </View>
      </View>
      <View className="border-t border-gray-100 dark:border-slate-800" />

      <View className="px-3 pt-1.5 pb-2.5">
        <View className="flex-row flex-wrap">
          {WEEKDAYS.map((d) => (
            <View key={d} className="w-[14.28%] py-1">
              <Text className="text-center text-[11px] font-semibold text-gray-500 dark:text-slate-400">
                {d}
              </Text>
            </View>
          ))}
          {cells.map((d) => {
            const iso = isoOf(d);
            const outside = d.getMonth() !== month.getMonth();
            const entries = outside ? undefined : bookings[iso];
            const ringed = !outside && highlight.includes(iso);
            const bucket = entries ? topBucket(entries) : null;
            return (
              <View key={iso} className="h-9 w-[14.28%] items-center justify-center">
                <View
                  className={`h-8 w-8 items-center justify-center rounded-full ${
                    bucket ? BUBBLE[bucket] : ''
                  } ${ringed ? 'border-2 border-blue-600' : ''}`}
                >
                  <Text
                    className={`text-[13px] ${
                      bucket
                        ? 'font-semibold text-white'
                        : ringed
                          ? 'font-semibold text-blue-700 dark:text-blue-300'
                          : outside
                            ? 'text-gray-300 dark:text-slate-600'
                            : 'text-gray-700 dark:text-slate-300'
                    }`}
                  >
                    {d.getDate()}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {onOpen ? (
          <Text className="mt-1 text-center text-[11px] font-semibold text-blue-600 dark:text-blue-400">
            Open full schedule →
          </Text>
        ) : null}
        <View className="mt-1.5 flex-row flex-wrap items-center gap-x-3 gap-y-1 border-t border-gray-100 pt-2 dark:border-slate-800">
          {PRIORITY.map((b) => (
            <View key={b} className="flex-row items-center gap-1">
              <View className={`h-2.5 w-2.5 rounded-full ${BUBBLE[b]}`} />
              <Text className="text-[11px] font-medium text-gray-500 dark:text-slate-400">
                {b[0].toUpperCase() + b.slice(1)}
              </Text>
            </View>
          ))}
          {highlight.length > 0 && (
            <View className="flex-row items-center gap-1">
              <View className="h-2.5 w-2.5 rounded-full border-2 border-blue-600" />
              <Text className="text-[11px] font-medium text-gray-500 dark:text-slate-400">
                Picking now
              </Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}
