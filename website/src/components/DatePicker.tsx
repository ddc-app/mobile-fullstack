/**
 * The shadowing date picker: a month calendar over one shift's availability.
 *
 * The server decides what's bookable. A day it doesn't return is not offerable
 * at all (weekend, holiday, outside the offering's window, or inside the
 * booking lead time) and renders greyed; a day it returns with available:false
 * is a real day that filled up. This component never re-derives those rules —
 * if it did, the calendar and the apply gate could disagree.
 */
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { getShiftAvailability, type ApiDayAvailability } from '../lib/api';

const WEEKDAY_HEADS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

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

const firstOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
const lastOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth() + 1, 0);
const addMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, 1);

export function DatePicker({
  slug,
  value,
  onChange,
  className = '',
}: {
  slug: string;
  value: string | null;
  onChange: (iso: string | null) => void;
  className?: string;
}) {
  const [month, setMonth] = useState<Date | null>(null);
  const [days, setDays] = useState<Record<string, ApiDayAvailability>>({});
  const [bounds, setBounds] = useState<{ start: string | null; end: string | null }>({
    start: null,
    end: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Months already fetched — paging back to one shouldn't refetch or flicker.
  // A ref, NOT state, and deliberately so: as state it would be a dependency of
  // the fetch effect below, and writing to it there re-ran the effect, whose
  // cleanup then discarded the very response it was waiting for. Every paged-in
  // month rendered empty. A cache is not render state.
  const fetched = useRef<Set<string>>(new Set());

  // First load: ask for the month containing the soonest bookable day, so the
  // calendar opens where the student can actually click.
  useEffect(() => {
    let live = true;
    const today = new Date();
    const from = isoOf(firstOfMonth(today));
    const to = isoOf(lastOfMonth(addMonths(today, 1)));
    getShiftAvailability(slug, from, to)
      .then((res) => {
        if (!live) return;
        const map: Record<string, ApiDayAvailability> = {};
        res.days.forEach((d) => (map[d.date] = d));
        setDays(map);
        setBounds({ start: res.window_start, end: res.window_end });
        const opensOn = res.days[0]?.date ?? res.earliest_bookable;
        setMonth(firstOfMonth(parseIso(opensOn)));
        fetched.current = new Set([
          isoOf(firstOfMonth(today)),
          isoOf(firstOfMonth(addMonths(today, 1))),
        ]);
        setLoading(false);
      })
      .catch(() => {
        if (!live) return;
        setError("Couldn't load available dates. Refresh and try again.");
        setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [slug]);

  // Paging into an unfetched month pulls just that month.
  useEffect(() => {
    if (!month) return;
    const key = isoOf(month);
    if (fetched.current.has(key)) return;
    let live = true;
    fetched.current.add(key);
    getShiftAvailability(slug, key, isoOf(lastOfMonth(month)))
      .then((res) => {
        if (!live) return;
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
    return () => {
      live = false;
    };
  }, [month, slug]);

  // The grid: leading blanks so the 1st lands under its weekday, then the days.
  const cells = useMemo(() => {
    if (!month) return [];
    const lead = Array.from({ length: month.getDay() }, () => null);
    const count = lastOfMonth(month).getDate();
    const dates = Array.from(
      { length: count },
      (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1),
    );
    return [...lead, ...dates];
  }, [month]);

  if (loading) {
    return (
      <div className={`rounded-2xl border border-gray-200 p-6 text-center dark:border-slate-700 ${className}`}>
        <p className="text-sm font-semibold text-gray-500 dark:text-slate-400">Loading dates…</p>
      </div>
    );
  }
  if (error || !month) {
    return (
      <div className={`rounded-2xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950/30 ${className}`}>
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

  const monthLabel = month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const openThisMonth = cells.filter(
    (d): d is Date => d instanceof Date && days[isoOf(d)]?.available === true,
  ).length;

  return (
    <div className={`rounded-2xl border border-gray-200 p-4 dark:border-slate-700 ${className}`}>
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => canGoBack && setMonth(addMonths(month, -1))}
          disabled={!canGoBack}
          aria-label="Previous month"
          className="rounded-lg p-1.5 text-gray-500 enabled:cursor-pointer enabled:hover:bg-gray-100 disabled:opacity-30 dark:text-slate-400 dark:enabled:hover:bg-slate-800"
        >
          <ChevronLeft size={18} />
        </button>
        <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{monthLabel}</p>
        <button
          type="button"
          onClick={() => canGoForward && setMonth(addMonths(month, 1))}
          disabled={!canGoForward}
          aria-label="Next month"
          className="rounded-lg p-1.5 text-gray-500 enabled:cursor-pointer enabled:hover:bg-gray-100 disabled:opacity-30 dark:text-slate-400 dark:enabled:hover:bg-slate-800"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1">
        {WEEKDAY_HEADS.map((d, i) => (
          <span
            key={`${d}-${i}`}
            className="py-1 text-center text-xs font-bold text-gray-400 dark:text-slate-500"
          >
            {d}
          </span>
        ))}
        {cells.map((d, i) => {
          if (!d) return <span key={`blank-${i}`} />;
          const iso = isoOf(d);
          const entry = days[iso];
          const selectable = entry?.available === true;
          const selected = value === iso;
          const full = entry !== undefined && !entry.available;
          return (
            <button
              key={iso}
              type="button"
              disabled={!selectable}
              onClick={() => onChange(selected ? null : iso)}
              title={
                selectable
                  ? `${entry.spots_remaining} of ${entry.spots_total} spot${entry.spots_total > 1 ? 's' : ''} left`
                  : full
                    ? 'Fully booked'
                    : 'Not available'
              }
              className={`aspect-square rounded-lg text-sm font-semibold transition-colors ${
                selected
                  ? 'bg-blue-600 text-white'
                  : selectable
                    ? 'cursor-pointer bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-300 dark:hover:bg-blue-900/50'
                    : full
                      ? 'bg-gray-100 text-gray-400 line-through dark:bg-slate-800 dark:text-slate-600'
                      : 'text-gray-300 dark:text-slate-700'
              }`}
            >
              {d.getDate()}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-gray-100 pt-3 text-xs text-gray-500 dark:border-slate-800 dark:text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-blue-50 dark:bg-blue-950/40" /> Available
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-gray-100 dark:bg-slate-800" /> Full
        </span>
        <span className="ml-auto">
          {openThisMonth > 0
            ? `${openThisMonth} open in ${month.toLocaleDateString('en-US', { month: 'long' })}`
            : 'None open this month'}
        </span>
      </div>
    </div>
  );
}
