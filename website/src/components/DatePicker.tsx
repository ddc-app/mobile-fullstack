/**
 * The shadowing date picker: a compact, booking-site-style month calendar
 * over one shift's availability. Multi-select — every picked day is a day the
 * student attends, and each holds its own seat.
 *
 * The server decides what's bookable. A day it doesn't return is not offerable
 * at all (weekend, holiday, outside the offering's window, or inside the
 * booking lead time) and renders greyed; a day it returns with available:false
 * is a real day that filled up. This component never re-derives those rules —
 * if it did, the calendar and the apply gate could disagree.
 */
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { getShiftAvailability, type ApiDayAvailability } from '../lib/api';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

/** Local-time YYYY-MM-DD. toISOString() would shift the day in US timezones. */
export function isoOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
}

/** Parse YYYY-MM-DD as local midnight (bare `new Date(iso)` parses as UTC). */
export function parseIso(iso: string): Date {
  return new Date(`${iso}T00:00:00`);
}

/** Monday of the ISO week an ISO date falls in — the weekly-cap bucket. */
function mondayOf(iso: string): string {
  const d = parseIso(iso);
  return isoOf(new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)));
}

export const firstOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
export const lastOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth() + 1, 0);
export const addMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, 1);

const frame =
  'w-[300px] max-w-full rounded-xl border border-gray-200 bg-white shadow-sm ' +
  'dark:border-slate-700 dark:bg-slate-900';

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
  /** How many dates one application must name. Both undefined, or maxVisits
   *  <= 1, means single-select (radio-button behavior: clicking a new day
   *  REPLACES the current pick rather than toggling into an array). Above 1,
   *  multi-select (today's toggle behavior), capped at maxVisits. */
  minVisits?: number;
  maxVisits?: number;
  className?: string;
}) {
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
  // Months already fetched — paging back to one shouldn't refetch or flicker.
  // A ref, NOT state, and deliberately so: as state it would be a dependency of
  // the fetch effect below, and writing to it there re-ran the effect, whose
  // cleanup then discarded the very response it was waiting for. Every paged-in
  // month rendered empty. A cache is not render state.
  const fetched = useRef<Set<string>>(new Set());
  // Which shift the in-flight requests belong to. The ONLY thing that can
  // invalidate a response — see the fetch effect.
  const activeSlug = useRef(slug);

  // First load: ask for the month containing the soonest bookable day, so the
  // calendar opens where the student can actually click.
  useEffect(() => {
    activeSlug.current = slug;
    fetched.current = new Set();
    setDays({});
    setMonth(null);
    setError(null);
    setLoading(true);
    const today = new Date();
    const from = isoOf(firstOfMonth(today));
    const to = isoOf(lastOfMonth(addMonths(today, 1)));
    getShiftAvailability(slug, from, to)
      .then((res) => {
        if (activeSlug.current !== slug) return;
        const map: Record<string, ApiDayAvailability> = {};
        res.days.forEach((d) => (map[d.date] = d));
        setDays(map);
        setBounds({ start: res.window_start, end: res.window_end });
        setSlotsRemaining(res.slots_remaining);
        const opensOn = res.days[0]?.date ?? res.earliest_bookable;
        setMonth(firstOfMonth(parseIso(opensOn)));
        fetched.current.add(isoOf(firstOfMonth(today)));
        fetched.current.add(isoOf(firstOfMonth(addMonths(today, 1))));
        setLoading(false);
      })
      .catch(() => {
        if (activeSlug.current !== slug) return;
        setError("Couldn't load available dates. Refresh and try again.");
        setLoading(false);
      });
  }, [slug]);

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
          res.days.forEach((d) => (next[d.date] = d));
          return next;
        });
      })
      .catch(() => {
        // Let a failed month be retried when the student pages back to it.
        fetched.current.delete(key);
      });
  }, [month, slug]);

  // Always 6 weeks (42 cells), Sunday-first, the neighbours' days greyed out —
  // the fixed height keeps the card from jumping as months page.
  const cells = useMemo(() => {
    if (!month) return [];
    const start = new Date(month.getFullYear(), month.getMonth(), 1 - month.getDay());
    return Array.from(
      { length: 42 },
      (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i),
    );
  }, [month]);

  if (loading) {
    return (
      <div className={`${frame} p-6 text-center ${className}`}>
        <p className="text-sm font-semibold text-gray-500 dark:text-slate-400">Loading dates…</p>
      </div>
    );
  }
  if (error || !month) {
    return (
      <div className={`${frame} !border-red-200 !bg-red-50 p-6 text-center dark:!border-red-900 dark:!bg-red-950/30 ${className}`}>
        <p className="text-sm font-semibold text-red-600 dark:text-red-400">
          {error ?? 'No dates available.'}
        </p>
      </div>
    );
  }

  // Paging stops at the offering's window rather than running forever.
  const canGoBack = (() => {
    const prev = addMonths(month, -1);
    const floor = bounds.start ? parseIso(bounds.start) : new Date();
    return lastOfMonth(prev) >= firstOfMonth(floor) && lastOfMonth(prev) >= new Date();
  })();
  const canGoForward = !bounds.end || firstOfMonth(addMonths(month, 1)) <= parseIso(bounds.end);

  // Undefined/1 = radio-button behavior: one pick at a time, and clicking a
  // new day replaces it. Above 1 = the original toggle-into-an-array behavior,
  // capped at maxVisits below.
  const singleSelect = !maxVisits || maxVisits <= 1;

  const toggle = (iso: string) => {
    if (singleSelect) {
      onChange(value.includes(iso) ? [] : [iso]);
      return;
    }
    onChange(value.includes(iso) ? value.filter((v) => v !== iso) : [...value, iso].sort());
  };

  // In single-select mode the current pick is about to be REPLACED by
  // whatever the student clicks next, so it must not count against its own
  // week or the overall cap — otherwise the one day already selected blocks
  // every other day from ever being clickable.
  const consideredValue = singleSelect ? [] : value;

  const pagerBtn =
    'rounded-md p-1 text-gray-500 enabled:cursor-pointer enabled:hover:bg-gray-100 ' +
    'disabled:opacity-30 dark:text-slate-400 dark:enabled:hover:bg-slate-800';

  return (
    <div className={`${frame} ${className}`}>
      <div className="flex items-center justify-between py-2 pr-2 pl-4">
        <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">
          {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </p>
        <div className="flex">
          {/* Functional updates: two quick clicks both read the same `month`
              from the closure otherwise, and collapse into a single step. */}
          <button
            type="button"
            onClick={() => canGoBack && setMonth((m) => addMonths(m ?? month, -1))}
            disabled={!canGoBack}
            aria-label="Previous month"
            className={pagerBtn}
          >
            <ChevronUp size={16} />
          </button>
          <button
            type="button"
            onClick={() => canGoForward && setMonth((m) => addMonths(m ?? month, 1))}
            disabled={!canGoForward}
            aria-label="Next month"
            className={pagerBtn}
          >
            <ChevronDown size={16} />
          </button>
        </div>
      </div>
      <div className="border-t border-gray-100 dark:border-slate-800" />

      <div className="px-3 pt-1.5 pb-2.5">
        <div className="grid grid-cols-7">
          {WEEKDAYS.map((d) => (
            <span
              key={d}
              className="py-1 text-center text-[11px] font-semibold text-gray-500 dark:text-slate-400"
            >
              {d}
            </span>
          ))}
          {cells.map((d) => {
            const iso = isoOf(d);
            const outside = d.getMonth() !== month.getMonth();
            const entry = days[iso];
            const selected = !outside && value.includes(iso);
            const open = !outside && entry?.available === true;
            // The student's own limits: their filled weeks (counting existing
            // bookings AND the current selection) and the overall cap. A
            // selected day stays clickable so it can always be deselected.
            const pickedThisWeek = consideredValue.filter((v) => mondayOf(v) === mondayOf(iso)).length;
            const weekBlocked =
              open && !selected && entry.week_remaining - pickedThisWeek <= 0;
            const capBlocked =
              open && !selected && slotsRemaining !== null && consideredValue.length >= slotsRemaining;
            // Multi-select only: once the application's own visit cap is hit,
            // stop offering more days (a selected day stays clickable so it
            // can still be deselected).
            const visitCapBlocked =
              open && !selected && !singleSelect && !!maxVisits && value.length >= maxVisits;
            const selectable =
              open && (selected || (!weekBlocked && !capBlocked && !visitCapBlocked));
            const full = !outside && entry !== undefined && !entry.available;
            return (
              <button
                key={iso}
                type="button"
                disabled={!selectable}
                onClick={() => toggle(iso)}
                title={
                  selectable
                    ? `${entry.spots_remaining} of ${entry.spots_total} spot${entry.spots_total > 1 ? 's' : ''} left`
                    : weekBlocked
                      ? 'You can shadow at most 2 days per week'
                      : capBlocked
                        ? 'You can hold at most 10 upcoming shifts'
                        : visitCapBlocked
                          ? `You can pick at most ${maxVisits} dates for this application`
                          : full
                            ? 'Fully booked'
                            : undefined
                }
                className="flex h-9 items-center justify-center"
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-[13px] transition-colors ${
                    selected
                      ? 'bg-blue-600 font-semibold text-white'
                      : selectable
                        ? 'cursor-pointer font-medium text-gray-900 hover:bg-gray-100 dark:text-slate-100 dark:hover:bg-slate-800'
                        : full
                          ? 'text-gray-300 line-through dark:text-slate-600'
                          : 'text-gray-300 dark:text-slate-600'
                  }`}
                >
                  {d.getDate()}
                </span>
              </button>
            );
          })}
        </div>

        {slotsRemaining !== null && slotsRemaining <= 0 && (
          <p className="mt-1.5 border-t border-gray-100 pt-2 text-xs font-semibold text-amber-700 dark:border-slate-800 dark:text-amber-400">
            You're holding the maximum of 10 upcoming shifts — a slot frees up
            when one finishes.
          </p>
        )}
        {value.length > 0 && (
          <>
            <div className="mt-1.5 flex items-center justify-between border-t border-gray-100 pt-2 text-xs dark:border-slate-800">
              <span className="font-semibold text-blue-700 dark:text-blue-300">
                {!singleSelect && minVisits && maxVisits
                  ? `${value.length} of ${minVisits}-${maxVisits} visits selected`
                  : `${value.length} day${value.length > 1 ? 's' : ''} selected`}
              </span>
              <button
                type="button"
                onClick={() => onChange([])}
                className="cursor-pointer font-semibold text-gray-500 underline dark:text-slate-400"
              >
                Clear
              </button>
            </div>
            {!singleSelect && minVisits !== undefined && value.length < minVisits && (
              <p className="mt-1 text-xs font-semibold text-amber-700 dark:text-amber-400">
                Pick at least {minVisits} to continue
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
