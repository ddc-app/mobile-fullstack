/**
 * The full-page month grid behind every "schedule" view — student, admin, and
 * mentor. Data comes in as pre-filtered chips per ISO day; the parent owns
 * fetching and filter controls (passed in as `header`). Colors follow the
 * app-wide status language: approved green, pending yellow, completed orange,
 * missed red.
 */
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';

import { addMonths, firstOfMonth, isoOf } from './DatePicker';
import { type Bucket } from './MyCalendar';
import { Card } from './ui';

export interface CalendarChip {
  text: string;
  bucket: Bucket;
  tooltip: string;
}

export const CHIP_STYLE: Record<Bucket, string> = {
  approved: 'bg-emerald-500 text-white',
  pending: 'bg-amber-400 text-white',
  completed: 'bg-orange-400 text-white',
  missed: 'bg-red-400 text-white',
};
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function BookingsCalendar({
  entries,
  header,
}: {
  /** Chips per ISO day, already filtered by the parent. */
  entries: Record<string, CalendarChip[]>;
  /** Extra header controls (filter dropdowns etc.), right of the pager. */
  header?: ReactNode;
}) {
  const [month, setMonth] = useState<Date>(() => firstOfMonth(new Date()));

  const cells = useMemo(() => {
    const start = new Date(month.getFullYear(), month.getMonth(), 1 - month.getDay());
    return Array.from(
      { length: 42 },
      (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i),
    );
  }, [month]);
  const todayIso = isoOf(new Date());

  return (
    <Card className="!p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMonth((m) => addMonths(m, -1))}
            aria-label="Previous month"
            className="cursor-pointer rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <ChevronLeft size={18} />
          </button>
          <p className="min-w-36 text-center text-base font-extrabold text-gray-900 dark:text-slate-100">
            {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </p>
          <button
            type="button"
            onClick={() => setMonth((m) => addMonths(m, 1))}
            aria-label="Next month"
            className="cursor-pointer rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <ChevronRight size={18} />
          </button>
        </div>
        {header}
      </div>
      <div className="border-t border-gray-100 dark:border-slate-800" />

      <div className="grid grid-cols-7">
        {WEEKDAYS.map((d) => (
          <span
            key={d}
            className="border-b border-gray-100 py-2 text-center text-xs font-bold text-gray-400 uppercase dark:border-slate-800 dark:text-slate-500"
          >
            {d}
          </span>
        ))}
        {cells.map((d, i) => {
          const iso = isoOf(d);
          const outside = d.getMonth() !== month.getMonth();
          const dayChips = entries[iso] ?? [];
          const isToday = iso === todayIso;
          return (
            <div
              key={iso}
              className={`min-h-24 border-gray-100 p-1.5 dark:border-slate-800 ${
                i % 7 !== 0 ? 'border-l' : ''
              } ${i >= 7 ? 'border-t' : ''} ${outside ? 'bg-gray-50/60 dark:bg-slate-800/30' : ''}`}
            >
              <span
                className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                  isToday
                    ? 'bg-blue-600 text-white'
                    : outside
                      ? 'text-gray-300 dark:text-slate-600'
                      : 'text-gray-700 dark:text-slate-300'
                }`}
              >
                {d.getDate()}
              </span>
              <div className="mt-1 flex flex-col gap-1">
                {dayChips.map((c, j) => (
                  <span
                    key={j}
                    title={c.tooltip}
                    className={`truncate rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${CHIP_STYLE[c.bucket]}`}
                  >
                    {c.text}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-gray-100 px-5 py-3 text-xs font-medium text-gray-500 dark:border-slate-800 dark:text-slate-400">
        {(Object.keys(CHIP_STYLE) as Bucket[]).map((b) => (
          <span key={b} className="flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-full ${CHIP_STYLE[b].split(' ')[0]}`} />
            {b[0].toUpperCase() + b.slice(1)}
          </span>
        ))}
      </div>
    </Card>
  );
}
