/**
 * Native mirror of website/src/components/BookingsCalendar.tsx — the full-page
 * month grid behind the schedule view. Data comes in as pre-filtered chips per
 * ISO day; the parent owns the data and the filter controls (passed in as
 * `header`). Colors follow the app-wide status language: approved green,
 * pending yellow, completed orange, missed red.
 */
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useMemo, useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Card } from '@/components/ui';
import { BUCKET_ORDER, type Bucket } from '@/components/my-calendar';
import { addMonths, firstOfMonth, formatMonth, isoOf, monthGrid } from '@/constants/dates';
import { useIsDark } from '@/constants/theme-store';

export interface CalendarChip {
  text: string;
  bucket: Bucket;
  /** Fuller "Status · Title" wording — no hover on a phone, so it rides as the
   *  chip's accessibility label instead of a tooltip. */
  tooltip: string;
}

export const CHIP_STYLE: Record<Bucket, string> = {
  approved: 'bg-emerald-500',
  pending: 'bg-amber-400',
  completed: 'bg-orange-400',
  missed: 'bg-red-400',
};
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function BookingsCalendar({
  entries,
  header,
}: {
  /** Chips per ISO day, already filtered by the parent. */
  entries: Record<string, CalendarChip[]>;
  /** Extra header controls (filter pills etc.), below the month pager. */
  header?: ReactNode;
}) {
  const dark = useIsDark();
  const [month, setMonth] = useState<Date>(() => firstOfMonth(new Date()));
  const cells = useMemo(() => monthGrid(month), [month]);
  const todayIso = isoOf(new Date());
  const chevron = dark ? '#94a3b8' : '#6b7280';

  return (
    <Card className="!p-0 overflow-hidden">
      <View className="gap-3 px-4 py-3">
        <View className="flex-row items-center gap-1">
          <Pressable
            onPress={() => setMonth((m) => addMonths(m, -1))}
            accessibilityLabel="Previous month"
            className="rounded-lg p-1.5 active:opacity-60"
          >
            <ChevronLeft size={18} color={chevron} />
          </Pressable>
          <Text className="flex-1 text-center text-base font-extrabold text-gray-900 dark:text-slate-100">
            {formatMonth(month)}
          </Text>
          <Pressable
            onPress={() => setMonth((m) => addMonths(m, 1))}
            accessibilityLabel="Next month"
            className="rounded-lg p-1.5 active:opacity-60"
          >
            <ChevronRight size={18} color={chevron} />
          </Pressable>
        </View>
        {header}
      </View>
      <View className="border-t border-gray-100 dark:border-slate-800" />

      <View className="flex-row flex-wrap">
        {WEEKDAYS.map((d) => (
          <View key={d} className="w-[14.28%] border-b border-gray-100 py-2 dark:border-slate-800">
            <Text className="text-center text-[10px] font-bold text-gray-400 uppercase dark:text-slate-500">
              {d}
            </Text>
          </View>
        ))}
        {cells.map((d, i) => {
          const iso = isoOf(d);
          const outside = d.getMonth() !== month.getMonth();
          const dayChips = entries[iso] ?? [];
          const isToday = iso === todayIso;
          return (
            <View
              key={iso}
              className={`min-h-[72px] w-[14.28%] border-gray-100 p-1 dark:border-slate-800 ${
                i % 7 !== 0 ? 'border-l' : ''
              } ${i >= 7 ? 'border-t' : ''} ${outside ? 'bg-gray-50/60 dark:bg-slate-800/30' : ''}`}
            >
              <View
                className={`h-6 w-6 items-center justify-center rounded-full ${
                  isToday ? 'bg-blue-600' : ''
                }`}
              >
                <Text
                  className={`text-[11px] font-semibold ${
                    isToday
                      ? 'text-white'
                      : outside
                        ? 'text-gray-300 dark:text-slate-600'
                        : 'text-gray-700 dark:text-slate-300'
                  }`}
                >
                  {d.getDate()}
                </Text>
              </View>
              <View className="mt-1 gap-1">
                {dayChips.map((c, j) => (
                  <View
                    key={j}
                    accessibilityLabel={c.tooltip}
                    className={`rounded-md px-1 py-0.5 ${CHIP_STYLE[c.bucket]}`}
                  >
                    <Text numberOfLines={1} className="text-[9px] font-semibold text-white">
                      {c.text}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          );
        })}
      </View>

      <View className="flex-row flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-gray-100 px-4 py-3 dark:border-slate-800">
        {BUCKET_ORDER.map((b) => (
          <View key={b} className="flex-row items-center gap-1.5">
            <View className={`h-2.5 w-2.5 rounded-full ${CHIP_STYLE[b]}`} />
            <Text className="text-xs font-medium text-gray-500 dark:text-slate-400">
              {b[0].toUpperCase() + b.slice(1)}
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );
}
