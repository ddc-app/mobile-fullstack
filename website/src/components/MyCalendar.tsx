/**
 * The student's own schedule: a compact month calendar with a colored bubble
 * on every day they've booked. Yellow = pending review, green = approved
 * (including approved-awaiting-consent — the seat is held), orange =
 * completed (hours verified), red = missed the shift.
 *
 * Read-only. It rides as a sticky rail on the Explore list, and on a shift's
 * page it lives behind the floating ScheduleFab button — `highlight` rings the
 * days being picked right now, so a clash with an existing booking is visible
 * before the student applies.
 */
import { CalendarDays, ChevronDown, ChevronUp, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';

import { APPLICATION_STATUS_LABEL, getMyApplications } from '../lib/api';
import { addMonths, firstOfMonth, isoOf, parseIso } from './DatePicker';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

/** approved | pending | completed | missed — awaiting_consent folds into
 * approved; declined/canceled days don't appear (they're not on the
 * schedule). Completed = hours verified. */
export type Bucket = 'pending' | 'approved' | 'completed' | 'missed';

export interface BookedDay {
  bucket: Bucket;
  title: string;
  label: string; // student-facing status wording for the tooltip
}

const BUBBLE: Record<Bucket, string> = {
  approved: 'bg-emerald-500 text-white',
  pending: 'bg-amber-400 text-white',
  completed: 'bg-orange-400 text-white',
  missed: 'bg-red-400 text-white',
};
const DOT: Record<Bucket, string> = {
  approved: 'bg-emerald-500',
  pending: 'bg-amber-400',
  completed: 'bg-orange-400',
  missed: 'bg-red-400',
};
// A day with several bookings shows one bubble: the one that most matters.
const PRIORITY: Bucket[] = ['approved', 'pending', 'completed', 'missed'];

export function bucketOf(status: string, hoursVerified: boolean): Bucket | null {
  if (status === 'missed') return 'missed';
  if (status === 'approved' || status === 'awaiting_consent')
    return hoursVerified ? 'completed' : 'approved';
  if (status === 'declined' || status === 'canceled') return null;
  return 'pending';
}

/** Every day the student has booked, keyed by ISO date. Canceled rows are
 * gone from their schedule and legacy one-offs carry no ISO date — both skip. */
export function useMyBookedDays(): Record<string, BookedDay[]> {
  const [days, setDays] = useState<Record<string, BookedDay[]>>({});
  useEffect(() => {
    getMyApplications()
      .then((apps) => {
        const map: Record<string, BookedDay[]> = {};
        for (const a of apps) {
          const bucket = bucketOf(a.status, a.hours_verified != null);
          if (bucket === null) continue;
          for (const iso of a.shift.requested_dates) {
            (map[iso] ??= []).push({
              bucket,
              title: a.shift.title,
              label:
                bucket === 'completed'
                  ? 'Completed'
                  : (APPLICATION_STATUS_LABEL[a.status] ?? a.status),
            });
          }
        }
        setDays(map);
      })
      .catch(() => {}); // not a student (or offline): the calendar stays empty
  }, []);
  return days;
}

export function MyCalendar({
  bookings,
  highlight = [],
  className = '',
  onOpen,
}: {
  bookings: Record<string, BookedDay[]>;
  /** Days being picked right now (blue ring), e.g. the DatePicker selection. */
  highlight?: string[];
  className?: string;
  /** When set, clicking the calendar body opens the full Schedule view; the
   *  month pagers keep working (they stop propagation). */
  onOpen?: () => void;
}) {
  const [month, setMonth] = useState<Date>(() => firstOfMonth(new Date()));
  // Once the student pages, stay where they put it — don't yank the view when
  // the bookings request lands late.
  const touched = useRef(false);

  // Open on the first month with an upcoming booking, else today's.
  useEffect(() => {
    if (touched.current) return;
    const today = isoOf(new Date());
    const upcoming = Object.keys(bookings).filter((d) => d >= today).sort()[0];
    if (upcoming) setMonth(firstOfMonth(parseIso(upcoming)));
  }, [bookings]);

  const cells = useMemo(() => {
    const start = new Date(month.getFullYear(), month.getMonth(), 1 - month.getDay());
    return Array.from(
      { length: 42 },
      (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i),
    );
  }, [month]);

  const pagerBtn =
    'rounded-md p-1 text-gray-500 cursor-pointer hover:bg-gray-100 ' +
    'dark:text-slate-400 dark:hover:bg-slate-800';

  return (
    <div
      onClick={onOpen}
      className={`w-[300px] max-w-full rounded-xl border border-gray-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900 ${
        onOpen ? 'cursor-pointer transition-shadow hover:shadow-md' : ''
      } ${className}`}
      title={onOpen ? 'Open your full schedule' : undefined}
    >
      <div className="flex items-center justify-between py-2 pr-2 pl-4">
        <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">
          {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </p>
        <div className="flex">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation(); // page, don't navigate
              touched.current = true;
              setMonth((m) => addMonths(m, -1));
            }}
            aria-label="Previous month"
            className={pagerBtn}
          >
            <ChevronUp size={16} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              touched.current = true;
              setMonth((m) => addMonths(m, 1));
            }}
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
            const entries = outside ? undefined : bookings[iso];
            const ringed = !outside && highlight.includes(iso);
            const bucket = entries
              ? PRIORITY.find((b) => entries.some((e) => e.bucket === b))!
              : null;
            return (
              <span
                key={iso}
                title={entries?.map((e) => `${e.label} · ${e.title}`).join('\n')}
                className="flex h-9 items-center justify-center"
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-[13px] ${
                    bucket
                      ? `${BUBBLE[bucket]} font-semibold ${ringed ? 'ring-2 ring-blue-600 ring-offset-1 dark:ring-offset-slate-900' : ''}`
                      : ringed
                        ? 'font-semibold text-blue-700 ring-2 ring-blue-600 ring-inset dark:text-blue-300'
                        : outside
                          ? 'text-gray-300 dark:text-slate-600'
                          : 'text-gray-700 dark:text-slate-300'
                  }`}
                >
                  {d.getDate()}
                </span>
              </span>
            );
          })}
        </div>

        {onOpen && (
          <p className="mt-1 text-center text-[11px] font-semibold text-blue-600 dark:text-blue-400">
            Open full schedule →
          </p>
        )}
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-gray-100 pt-2 text-[11px] font-medium text-gray-500 dark:border-slate-800 dark:text-slate-400">
          {(['approved', 'pending', 'completed', 'missed'] as const).map((b) => (
            <span key={b} className="flex items-center gap-1">
              <span className={`h-2.5 w-2.5 rounded-full ${DOT[b]}`} />
              {b[0].toUpperCase() + b.slice(1)}
            </span>
          ))}
          {highlight.length > 0 && (
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full ring-2 ring-blue-600 ring-inset" />
              Picking now
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * The schedule as a floating button: a round calendar icon pinned to the
 * bottom-right of the page; clicking it pops the calendar up over the content.
 * Used on the shift detail page so the picker keeps the room, and the
 * student's own schedule is one tap away while they choose dates.
 *
 * Rendered through a portal to <body>: the app layout's page-enter animation
 * leaves a transform on the content wrapper, and a transformed ancestor
 * becomes the containing block for position:fixed — inside it, the "floating"
 * button would sit at the bottom of the PAGE and scroll away with it.
 */
export function ScheduleFab({
  bookings,
  highlight = [],
}: {
  bookings: Record<string, BookedDay[]>;
  highlight?: string[];
}) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  return createPortal(
    <div ref={boxRef}>
      {open && (
        <div className="fixed right-5 bottom-24 z-40">
          <MyCalendar
            bookings={bookings}
            highlight={highlight}
            className="!shadow-xl"
            onOpen={() => {
              setOpen(false);
              navigate('/app/schedule');
            }}
          />
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close your schedule' : 'Your schedule'}
        title="Your schedule"
        className="fixed right-5 bottom-6 z-40 flex h-13 w-13 cursor-pointer items-center justify-center rounded-full bg-blue-600 text-white shadow-lg transition-all hover:-translate-y-px hover:bg-blue-700"
      >
        {open ? <X size={22} /> : <CalendarDays size={22} />}
      </button>
    </div>,
    document.body,
  );
}
