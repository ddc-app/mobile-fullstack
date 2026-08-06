/**
 * The shadowing date picker — native port of website/src/components/DatePicker.tsx.
 *
 * A compact month calendar over one shift's availability. Multi-select: every
 * picked day is a day the student attends, and each holds its own seat.
 *
 * The server decides what's bookable. A day it doesn't return is not offerable
 * at all (weekend, holiday, outside the offering's window, or inside the
 * booking lead time) and renders greyed; a day it returns with available:false
 * is a real day that filled up. This component never re-derives those rules —
 * if it did, the calendar and the apply gate could disagree.
 */
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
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
import { getShiftAvailability, type ApiDayAvailability } from '@/lib/api';

const WEEKDAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export const WEEK_CAP_MESSAGE = 'You can shadow at most 2 days per week';
export const SHIFT_CAP_MESSAGE = 'You can hold at most 10 upcoming shifts';
export const FULL_MESSAGE = 'Fully booked';
export const AT_CAP_BANNER =
  "You're holding the maximum of 10 upcoming shifts — a slot frees up when one finishes.";

const lastOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth() + 1, 0);

const frame = 'w-full rounded-xl border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-900';

export function DatePicker({
  slug,
  value,
  onChange,
  minVisits,
  maxVisits,
  className = '',
}: {
  slug: string;
  /** Selected days, ISO, kept sorted. */
  value: string[];
  onChange: (dates: string[]) => void;
  /**
   * How many dates one application on this shift must name. Both undefined
   * (or maxVisits <= 1) mean single-select: tapping a day REPLACES the
   * selection, radio-button style. maxVisits > 1 means multi-select capped
   * at that many picks, with minVisits driving the "pick at least N" hint.
   */
  minVisits?: number;
  maxVisits?: number;
  className?: string;
}) {
  const isMulti = (maxVisits ?? 1) > 1;
  const dark = useIsDark();
  const [month, setMonth] = useState<Date | null>(null);
  const [days, setDays] = useState<Record<string, ApiDayAvailability>>({});
  const [bounds, setBounds] = useState<{ start: string | null; end: string | null }>({
    start: null,
    end: null,
  });
  // The student's overall allowance (10-at-a-time cap minus days held).
  const [slotsRemaining, setSlotsRemaining] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Tapping a blocked day explains why — the native stand-in for the web
  // version's `title` tooltip, which has no touch equivalent. Tapping an open
  // day shows its seats left, same information the web tooltip carries.
  const [notice, setNotice] = useState<string | null>(null);
  // Bumped by the error card's tap-to-retry; re-runs the initial load.
  const [attempt, setAttempt] = useState(0);
  // Months already fetched — paging back to one shouldn't refetch or flicker.
  // A ref, NOT state, and deliberately so: as state it would be a dependency of
  // the fetch effect below, and writing to it there re-ran the effect, whose
  // cleanup then discarded the very response it was waiting for. Every paged-in
  // month rendered empty. A cache is not render state.
  const fetched = useRef<Set<string>>(new Set());
  // Which shift the in-flight requests belong to. The ONLY thing that can
  // invalidate a response — see the fetch effect.
  const activeSlug = useRef(slug);
  // Latest selection + callback, so the initial load can preselect the
  // student's existing requested days without depending on `value`.
  const valueRef = useRef(value);
  valueRef.current = value;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  // First load: ask for the month containing the soonest bookable day, so the
  // calendar opens where the student can actually tap.
  useEffect(() => {
    activeSlug.current = slug;
    fetched.current = new Set();
    setDays({});
    setMonth(null);
    setError(null);
    setNotice(null);
    setLoading(true);
    const today = new Date();
    const from = isoOf(firstOfMonth(today));
    const to = isoOf(lastOfMonth(addMonths(today, 1)));
    getShiftAvailability(slug, from, to)
      .then((res) => {
        if (activeSlug.current !== slug) return;
        const map: Record<string, ApiDayAvailability> = {};
        res.days.forEach((d) => {
          map[d.date] = d;
        });
        setDays(map);
        setBounds({ start: res.window_start, end: res.window_end });
        setSlotsRemaining(res.slots_remaining);
        const opensOn = res.days[0]?.date ?? res.earliest_bookable;
        setMonth(firstOfMonth(parseIso(opensOn)));
        fetched.current.add(isoOf(firstOfMonth(today)));
        fetched.current.add(isoOf(firstOfMonth(addMonths(today, 1))));
        // Days already requested on this shift come back as your_dates —
        // preselect them so the calendar shows where the student stands.
        if (res.your_dates.length > 0 && valueRef.current.length === 0) {
          onChangeRef.current([...res.your_dates].sort());
        }
        setLoading(false);
      })
      .catch(() => {
        if (activeSlug.current !== slug) return;
        setError("Couldn't load available dates. Refresh and try again.");
        setLoading(false);
      });
  }, [slug, attempt]);

  // Paging into an unfetched month pulls just that month.
  //
  // Deliberately NOT cancelled when `month` changes. Days merge by date, so a
  // response that lands after the student has paged on is still correct — and
  // discarding it left that month permanently blank, because `fetched` had
  // already marked it done. Page past October faster than its response comes
  // back and October was dead for the rest of the session. Only a change of
  // SHIFT can invalidate a response, which is what activeSlug guards.
  useEffect(() => {
    if (!month) return;
    const key = isoOf(month);
    if (fetched.current.has(key)) return;
    fetched.current.add(key);
    getShiftAvailability(slug, key, isoOf(lastOfMonth(month)))
      .then((res) => {
        if (activeSlug.current !== slug) return;
        setDays((prev) => {
          const next = { ...prev };
          res.days.forEach((d) => {
            next[d.date] = d;
          });
          return next;
        });
      })
      .catch(() => {
        // Let a failed month be retried when the student pages back to it.
        fetched.current.delete(key);
      });
  }, [month, slug]);

  // Always 42 cells (6 weeks), so the card's height never jumps.
  const cells = useMemo(() => (month ? monthGrid(month) : []), [month]);

  const chevron = dark ? '#94a3b8' : '#6b7280';

  if (loading) {
    return (
      <View className={`${frame} p-6 ${className}`}>
        <Text className="text-center text-sm font-semibold text-gray-500 dark:text-slate-400">
          Loading dates…
        </Text>
      </View>
    );
  }
  if (error || !month) {
    return (
      <Pressable
        onPress={() => setAttempt((n) => n + 1)}
        className={`w-full rounded-xl border border-red-200 bg-red-50 p-6 dark:border-red-900 dark:bg-red-950/30 ${className}`}
      >
        <Text className="text-center text-sm font-semibold text-red-600 dark:text-red-400">
          {error ?? 'No dates available.'}
        </Text>
      </Pressable>
    );
  }

  // Paging stops at the offering's window rather than running forever.
  const canGoBack = (() => {
    const prev = addMonths(month, -1);
    const floor = bounds.start ? parseIso(bounds.start) : new Date();
    return lastOfMonth(prev) >= firstOfMonth(floor) && lastOfMonth(prev) >= new Date();
  })();
  const canGoForward = !bounds.end || firstOfMonth(addMonths(month, 1)) <= parseIso(bounds.end);

  // Functional updates: two quick taps both read the same `month` from the
  // closure otherwise, and collapse into a single step.
  const page = (n: number) => {
    setNotice(null);
    setMonth((m) => (m ? addMonths(m, n) : m));
  };

  const toggle = (iso: string, entry: ApiDayAvailability) => {
    if (value.includes(iso)) {
      setNotice(null);
      onChange(value.filter((v) => v !== iso));
      return;
    }
    setNotice(
      `${entry.spots_remaining} of ${entry.spots_total} spot${entry.spots_total > 1 ? 's' : ''} left`,
    );
    // Single-select: a new tap REPLACES the pick rather than joining it —
    // radio-button behavior, no toggling into an array.
    onChange(isMulti ? [...value, iso].sort() : [iso]);
  };

  return (
    <View className={`${frame} ${className}`}>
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
          {cells.map((d) => {
            const iso = isoOf(d);
            const outside = d.getMonth() !== month.getMonth();
            const entry = days[iso];
            const selected = !outside && value.includes(iso);
            const open = !outside && entry?.available === true;
            const full = !outside && entry !== undefined && !entry.available;
            // The student's own limits: their filled weeks (counting existing
            // bookings AND the current selection) and the overall cap. A
            // selected day stays tappable so it can always be deselected.
            const pickedThisWeek = value.filter((v) => mondayOf(v) === mondayOf(iso)).length;
            const weekBlocked =
              open && !selected && entry != null && entry.week_remaining - pickedThisWeek <= 0;
            const capBlocked =
              open && !selected && slotsRemaining !== null && value.length >= slotsRemaining;
            // Multi-select shifts (longitudinal) stop offering new days once
            // this application has already named maxVisits — the picker
            // never lets a single application over-name what the server
            // would 422 on.
            const tierCapBlocked =
              open && !selected && isMulti && maxVisits !== undefined && value.length >= maxVisits;
            const selectable = open && (selected || (!weekBlocked && !capBlocked && !tierCapBlocked));

            const reason = weekBlocked
              ? WEEK_CAP_MESSAGE
              : capBlocked
                ? SHIFT_CAP_MESSAGE
                : tierCapBlocked
                  ? `You can pick at most ${maxVisits} visits for this shift`
                  : full
                    ? FULL_MESSAGE
                    : null;

            return (
              <Pressable
                key={iso}
                onPress={() =>
                  selectable && entry
                    ? toggle(iso, entry)
                    : reason
                      ? setNotice(reason)
                      : undefined
                }
                accessibilityRole="button"
                accessibilityLabel={iso}
                accessibilityHint={
                  entry && !outside
                    ? `${entry.spots_remaining} of ${entry.spots_total} spots left`
                    : undefined
                }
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

        {slotsRemaining !== null && slotsRemaining <= 0 && (
          <Text className="mt-1.5 border-t border-gray-100 pt-2 text-xs font-semibold text-amber-700 dark:border-slate-800 dark:text-amber-400">
            {AT_CAP_BANNER}
          </Text>
        )}

        {(value.length > 0 || (minVisits !== undefined && value.length < minVisits)) && (
          <View className="mt-1.5 border-t border-gray-100 pt-2 dark:border-slate-800">
            {value.length > 0 && (
              <View className="flex-row items-center justify-between">
                <Text className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                  {minVisits !== undefined && maxVisits !== undefined
                    ? `${value.length} of ${minVisits}-${maxVisits} visits selected`
                    : `${value.length} day${value.length > 1 ? 's' : ''} selected`}
                </Text>
                <Pressable
                  onPress={() => {
                    setNotice(null);
                    onChange([]);
                  }}
                  className="active:opacity-70"
                >
                  <Text className="text-xs font-semibold text-gray-500 underline dark:text-slate-400">
                    Clear
                  </Text>
                </Pressable>
              </View>
            )}
            {minVisits !== undefined && value.length < minVisits && (
              <Text
                className={`text-xs font-semibold text-amber-700 dark:text-amber-400 ${value.length > 0 ? 'mt-1' : ''}`}
              >
                Pick at least {minVisits} to continue
              </Text>
            )}
          </View>
        )}
      </View>
    </View>
  );
}
