/**
 * The shadowing date picker — native port of website/src/components/DatePicker.tsx.
 *
 * A compact month calendar over one shift's availability. Multi-select: every
 * picked day is a day the student attends, and each holds its own seat.
 *
 * The website asks the server what's bookable. The app has no backend yet, so
 * availability is generated locally by `shiftAvailability()` from the same
 * rules the server applies — weekdays only, nothing inside the 7-day booking
 * lead time, nothing past the 90-day rolling horizon, and a deterministic
 * scatter of fully-booked days so every UI state is reachable in the demo.
 * That generator is the single source of truth for this screen: the calendar
 * and the apply gate both read it, exactly as the web version never re-derives
 * the server's rules.
 */
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import {
  addMonths,
  firstOfMonth,
  formatMonth,
  isoOf,
  mondayOf,
  monthGrid,
  parseIso,
} from '@/constants/dates';
import { useIsDark } from '@/constants/theme-store';

const WEEKDAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

/** Student load caps — mirrored from the backend's rolling limits. */
export const WEEKLY_CAP = 2;
export const UPCOMING_CAP = 10;
/** Booking lead time: nothing sooner than a week out. */
export const LEAD_DAYS = 7;
/** Rolling booking horizon: dates open about three months ahead. */
export const HORIZON_DAYS = 90;

export const WEEK_CAP_MESSAGE = 'You can shadow at most 2 days per week';
export const SHIFT_CAP_MESSAGE = 'You can hold at most 10 upcoming shifts';
export const AT_CAP_BANNER =
  "You're holding the maximum of 10 upcoming shifts — a slot frees up when one finishes.";

export interface DayAvailability {
  date: string;
  available: boolean;
  spotsTotal: number;
  spotsRemaining: number;
}

export interface ShiftAvailability {
  days: Record<string, DayAvailability>;
  /** First and last offerable day, ISO — the pager's hard bounds. */
  windowStart: string;
  windowEnd: string;
}

/** Stable small hash, so "which days are full" never changes between renders. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function startOfToday(): Date {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

/**
 * Every offerable day for a shift, keyed by ISO date. A day that is missing
 * is not offerable at all (weekend, inside the lead time, past the horizon);
 * a day present with `available: false` is a real day that filled up.
 */
export function shiftAvailability(slug: string, spotsTotal = 2): ShiftAvailability {
  const today = startOfToday();
  const first = addDays(today, LEAD_DAYS);
  const last = addDays(today, HORIZON_DAYS);
  const days: Record<string, DayAvailability> = {};
  let windowStart: string | null = null;
  let windowEnd = isoOf(last);

  for (let d = first; d <= last; d = addDays(d, 1)) {
    const dow = d.getDay();
    if (dow === 0 || dow === 6) continue; // weekdays only
    const iso = isoOf(d);
    const n = hash(`${slug}:${iso}`);
    // Roughly one offered day in five is already taken.
    const taken = n % 5 === 0 ? spotsTotal : n % 3 === 0 ? 1 : 0;
    const spotsRemaining = Math.max(0, spotsTotal - taken);
    days[iso] = { date: iso, available: spotsRemaining > 0, spotsTotal, spotsRemaining };
    if (!windowStart) windowStart = iso;
    windowEnd = iso;
  }
  return { days, windowStart: windowStart ?? isoOf(first), windowEnd };
}

/** The soonest day a student could actually pick — where the calendar opens. */
export function earliestBookable(availability: ShiftAvailability): string | null {
  const open = Object.values(availability.days).find((d) => d.available);
  return open?.date ?? null;
}

export function DatePicker({
  slug,
  spotsTotal = 2,
  value,
  onChange,
  /** Upcoming shifts the student already holds, against the 10-at-a-time cap. */
  heldShifts = 0,
  className = '',
}: {
  slug: string;
  spotsTotal?: number;
  /** Selected days, ISO, kept sorted. */
  value: string[];
  onChange: (dates: string[]) => void;
  heldShifts?: number;
  className?: string;
}) {
  const dark = useIsDark();
  const availability = useMemo(() => shiftAvailability(slug, spotsTotal), [slug, spotsTotal]);
  const { days, windowStart, windowEnd } = availability;
  const slotsRemaining = Math.max(0, UPCOMING_CAP - heldShifts);

  // Open on the month holding the soonest bookable day, so the calendar lands
  // where the student can actually tap.
  const [month, setMonth] = useState(() =>
    firstOfMonth(parseIso(earliestBookable(availability) ?? windowStart)),
  );
  // Tapping a blocked day explains why — the native stand-in for the web
  // version's `title` tooltip, which has no touch equivalent.
  const [notice, setNotice] = useState<string | null>(null);

  const cells = useMemo(() => monthGrid(month), [month]);

  // Paging stops at the offering's window rather than running forever.
  const canGoBack = firstOfMonth(addMonths(month, -1)) >= firstOfMonth(parseIso(windowStart));
  const canGoForward = firstOfMonth(addMonths(month, 1)) <= firstOfMonth(parseIso(windowEnd));

  const page = (n: number) => {
    setNotice(null);
    setMonth((m) => addMonths(m, n));
  };

  const toggle = (iso: string) => {
    setNotice(null);
    onChange(value.includes(iso) ? value.filter((v) => v !== iso) : [...value, iso].sort());
  };

  const chevron = dark ? '#94a3b8' : '#6b7280';

  return (
    <View
      className={`rounded-xl border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-900 ${className}`}
    >
      <View className="flex-row items-center justify-between py-2 pr-2 pl-4">
        <Text className="text-sm font-semibold text-gray-900 dark:text-slate-100">
          {formatMonth(month)}
        </Text>
        <View className="flex-row">
          <Pressable
            onPress={() => canGoBack && page(-1)}
            disabled={!canGoBack}
            accessibilityLabel="Previous month"
            accessibilityState={{ disabled: !canGoBack }}
            className={`rounded-md p-1.5 active:opacity-70 ${canGoBack ? '' : 'opacity-30'}`}
          >
            <ChevronUp size={18} color={chevron} />
          </Pressable>
          <Pressable
            onPress={() => canGoForward && page(1)}
            disabled={!canGoForward}
            accessibilityLabel="Next month"
            accessibilityState={{ disabled: !canGoForward }}
            className={`rounded-md p-1.5 active:opacity-70 ${canGoForward ? '' : 'opacity-30'}`}
          >
            <ChevronDown size={18} color={chevron} />
          </Pressable>
        </View>
      </View>
      <View className="border-t border-gray-100 dark:border-slate-800" />

      <View className="px-2 pt-1.5 pb-2.5">
        <View className="flex-row flex-wrap">
          {WEEKDAY_LABELS.map((d) => (
            <View key={d} className="w-[14.28%] py-1">
              <Text className="text-center text-[11px] font-semibold text-gray-500 dark:text-slate-400">
                {d}
              </Text>
            </View>
          ))}
          {/* Always 42 cells (6 weeks), so the card's height never jumps. */}
          {cells.map((d) => {
            const iso = isoOf(d);
            const outside = d.getMonth() !== month.getMonth();
            const entry = days[iso];
            const selected = !outside && value.includes(iso);
            const open = !outside && entry?.available === true;
            const full = !outside && entry !== undefined && !entry.available;
            // The student's own limits. A selected day stays tappable so it
            // can always be deselected.
            const pickedThisWeek = value.filter((v) => mondayOf(v) === mondayOf(iso)).length;
            const weekBlocked = open && !selected && pickedThisWeek >= WEEKLY_CAP;
            const capBlocked = open && !selected && value.length >= slotsRemaining;
            const selectable = open && (selected || (!weekBlocked && !capBlocked));

            const reason = weekBlocked
              ? WEEK_CAP_MESSAGE
              : capBlocked
                ? SHIFT_CAP_MESSAGE
                : full
                  ? 'Fully booked'
                  : null;

            return (
              <Pressable
                key={iso}
                onPress={() => (selectable ? toggle(iso) : reason ? setNotice(reason) : undefined)}
                accessibilityRole="button"
                accessibilityLabel={iso}
                accessibilityState={{ selected, disabled: !selectable }}
                className="h-9 w-[14.28%] items-center justify-center"
              >
                <View
                  className={`h-8 w-8 items-center justify-center rounded-full ${
                    selected ? 'bg-blue-600' : ''
                  }`}
                >
                  <Text
                    className={`text-[13px] ${
                      selected
                        ? 'font-semibold text-white'
                        : selectable
                          ? 'font-medium text-gray-900 dark:text-slate-100'
                          : full
                            ? 'text-gray-300 line-through dark:text-slate-600'
                            : 'text-gray-300 dark:text-slate-600'
                    }`}
                    style={full && !selected ? { textDecorationLine: 'line-through' } : undefined}
                  >
                    {d.getDate()}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {notice && (
          <Text className="mt-1.5 border-t border-gray-100 pt-2 text-xs font-semibold text-gray-500 dark:border-slate-800 dark:text-slate-400">
            {notice}
          </Text>
        )}

        {slotsRemaining <= 0 && (
          <Text className="mt-1.5 border-t border-gray-100 pt-2 text-xs font-semibold text-amber-700 dark:border-slate-800 dark:text-amber-400">
            {AT_CAP_BANNER}
          </Text>
        )}

        {value.length > 0 && (
          <View className="mt-1.5 flex-row items-center justify-between border-t border-gray-100 pt-2 dark:border-slate-800">
            <Text className="text-xs font-semibold text-blue-700 dark:text-blue-300">
              {value.length} day{value.length > 1 ? 's' : ''} selected
            </Text>
            <Pressable onPress={() => onChange([])} className="active:opacity-70">
              <Text className="text-xs font-semibold text-gray-500 underline dark:text-slate-400">
                Clear
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}
