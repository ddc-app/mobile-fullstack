import { Award, Calendar, CheckCircle, ChevronLeft, ChevronRight, Clock, HeartPulse, Mail, MapPin } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

import { Av, Btn, Card, PageTitle, SectionLabel, Tag, statusTone } from '../components/ui';
import {
  APPLICATION_STATUS_LABEL,
  formatPickedDates,
  getMyApplications,
  getShifts,
  submitReflection,
} from '../lib/api';
import { addMonths, firstOfMonth, isoOf } from '../components/DatePicker';
import { bucketOf, type Bucket } from '../components/MyCalendar';
import { TRACKS } from '../lib/data';
import { FilterDropdown, pathsOfRoles } from './Explore';
import { useMyApps, type MyAppRow } from '../lib/myApps';
import { ALL_HEALTH_REQUIREMENTS, useHealthDocs } from '../lib/health';
import { checkInFromRow, completeApplication, hoursForShift } from '../lib/program';
import { timeBlockById, type TimeBlockId } from '../lib/shifts';

const initialsOf = (name: string) =>
  name
    .replace(/^Dr\.\s*/, '')
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

const dayNum = (date: string) => date.match(/\d+/)?.[0] ?? '–';

/** Resolve the application a shift-day screen operates on: ?app= param, else a sensible fallback. */
function useTargetApp(fallback: (apps: MyAppRow[]) => MyAppRow | undefined) {
  const [params] = useSearchParams();
  const apps = useMyApps();
  const fromParam = apps.find((a) => a.id === params.get('app'));
  return fromParam ?? fallback(apps);
}

// ─── Schedule ────────────────────────────────────────────────────────────────

interface ScheduleEntry {
  bucket: Bucket;
  title: string;
  label: string;
  /** Career paths this shift speaks to; null = unknown, matches any filter. */
  paths: string[] | null;
  /** Site short name ("DDC East Setauket"); null = unknown, matches any. */
  location: string | null;
}

/** Every booked day with enough context to filter by path. Path comes from
 * the shift's site roles via the open-shifts list; a shift no longer listed
 * (e.g. its window ended) gets null and is never hidden by a filter. */
function useScheduleEntries(): Record<string, ScheduleEntry[]> {
  const [byDay, setByDay] = useState<Record<string, ScheduleEntry[]>>({});
  useEffect(() => {
    Promise.allSettled([getMyApplications(), getShifts()]).then(([apps, shifts]) => {
      if (apps.status !== 'fulfilled') return;
      const bySlug = new Map(
        (shifts.status === 'fulfilled' ? shifts.value : []).map((sh) => [sh.id, sh]),
      );
      const map: Record<string, ScheduleEntry[]> = {};
      for (const a of apps.value) {
        const bucket = bucketOf(a.status, a.hours_verified != null);
        if (bucket === null) continue;
        const site = bySlug.get(a.shift.id)?.site;
        const entry: ScheduleEntry = {
          bucket,
          title: a.shift.title,
          label:
            bucket === 'completed'
              ? 'Completed'
              : (APPLICATION_STATUS_LABEL[a.status] ?? a.status),
          paths: site ? pathsOfRoles(site.roles) : null,
          location: site?.short_name ?? a.shift.location,
        };
        for (const iso of a.shift.requested_dates) (map[iso] ??= []).push(entry);
      }
      setByDay(map);
    });
  }, []);
  return byDay;
}

const CHIP: Record<Bucket, string> = {
  approved: 'bg-emerald-500 text-white',
  pending: 'bg-amber-400 text-white',
  completed: 'bg-orange-400 text-white',
  missed: 'bg-red-400 text-white',
};
const BIG_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** The full-page month view: big cells, shift chips, and a path filter. */
function BigScheduleCalendar() {
  const entries = useScheduleEntries();
  const [month, setMonth] = useState<Date>(() => firstOfMonth(new Date()));
  const [paths, setPaths] = useState<string[]>([]);
  const [locs, setLocs] = useState<string[]>([]);

  // Location options come from the student's own bookings — no point offering
  // sites they've never booked.
  const locationOptions = useMemo(() => {
    const names = new Set<string>();
    Object.values(entries).forEach((list) =>
      list.forEach((e) => e.location && names.add(e.location)),
    );
    return [...names].sort().map((n) => ({ id: n, name: n }));
  }, [entries]);

  const toggleIn = (set: (fn: (s: string[]) => string[]) => void) => (id: string) =>
    set((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const cells = useMemo(() => {
    const start = new Date(month.getFullYear(), month.getMonth(), 1 - month.getDay());
    return Array.from(
      { length: 42 },
      (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i),
    );
  }, [month]);

  const todayIso = isoOf(new Date());
  // Unknown path/location always matches — an attribution gap must never
  // hide a real commitment.
  const matches = (e: ScheduleEntry) =>
    (paths.length === 0 || e.paths === null || e.paths.some((p) => paths.includes(p))) &&
    (locs.length === 0 || e.location === null || locs.includes(e.location));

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
        <div className="flex flex-wrap gap-2">
          <FilterDropdown
            label="Path"
            options={TRACKS.map((t) => ({ id: t.id, name: t.name }))}
            selected={paths}
            onToggle={toggleIn(setPaths)}
            onClear={() => setPaths([])}
          />
          <FilterDropdown
            label="Location"
            options={locationOptions}
            selected={locs}
            onToggle={toggleIn(setLocs)}
            onClear={() => setLocs([])}
          />
        </div>
      </div>
      <div className="border-t border-gray-100 dark:border-slate-800" />

      <div className="grid grid-cols-7">
        {BIG_WEEKDAYS.map((d) => (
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
          const dayEntries = (entries[iso] ?? []).filter(matches);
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
                {dayEntries.map((e, j) => (
                  <span
                    key={j}
                    title={`${e.label} · ${e.title}`}
                    className={`truncate rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${CHIP[e.bucket]}`}
                  >
                    {e.title}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-gray-100 px-5 py-3 text-xs font-medium text-gray-500 dark:border-slate-800 dark:text-slate-400">
        {(Object.keys(CHIP) as Bucket[]).map((b) => (
          <span key={b} className="flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-full ${CHIP[b].split(' ')[0]}`} />
            {b[0].toUpperCase() + b.slice(1)}
          </span>
        ))}
      </div>
    </Card>
  );
}


export function Schedule() {
  const navigate = useNavigate();
  const apps = useMyApps();
  // Only the actionable list stays below the calendar — everything else
  // (pending / consent / past) is visible as chips above and listed in
  // My Requests.
  const upcoming = apps.filter((a) => a.status === 'approved' && !a.completedAt);

  const healthDocs = useHealthDocs();
  const healthDone = ALL_HEALTH_REQUIREMENTS.filter((r) => healthDocs[r.id]).length;
  const healthMissing = ALL_HEALTH_REQUIREMENTS.length - healthDone;

  const shiftCard = (a: MyAppRow, opts: { canCheckIn?: boolean; done?: boolean }) => {
    const s = a.shift;
    return (
      <Card key={a.id} className="flex gap-5">
        <div className="flex w-12 flex-col items-center">
          <span className="text-xs font-bold tracking-wide text-gray-400 uppercase dark:text-slate-500">
            {s.day}
          </span>
          <span className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">
            {dayNum(s.date)}
          </span>
        </div>
        <div className="flex-1">
          <div className="flex items-start justify-between gap-3">
            <p className="font-bold text-gray-900 dark:text-slate-100">{s.title}</p>
            {opts.done ? (
              <Tag
                label={a.hoursVerified ? `${a.hours}h verified` : `${a.hours}h pending review`}
                tone={a.hoursVerified ? 'green' : 'amber'}
              />
            ) : a.status === 'awaiting_consent' ? (
              <Tag label="Waiting on parent consent" tone="amber" />
            ) : (
              <Tag
                label={a.status === 'approved' ? 'Confirmed' : 'Pending'}
                tone={statusTone(a.status === 'approved' ? 'Confirmed' : 'Pending')}
              />
            )}
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-400 dark:text-slate-500">
            <MapPin size={11} /> {s.practice} · {s.location}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-400 dark:text-slate-500">
            <Clock size={11} /> {s.date} · {timeBlockById(s.block as TimeBlockId).hours}
            {s.mentor ? ` · with ${s.mentor}` : ''}
          </p>
          {opts.canCheckIn && (
            <button
              type="button"
              onClick={() => navigate(`/app/check-in?app=${a.id}`)}
              className="mt-3 cursor-pointer rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600"
            >
              Check In
            </button>
          )}
        </div>
      </Card>
    );
  };

  return (
    <div className="mx-auto max-w-5xl">
      <PageTitle title="My Schedule" sub="Every day you've booked, at a glance." />

      <div className="mb-8">
        <BigScheduleCalendar />
      </div>

      {apps.length > 0 && healthMissing > 0 && (
        <Link
          to="/app/health"
          className="mb-6 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 transition-shadow hover:shadow-md dark:border-amber-900/60 dark:bg-amber-950/20"
        >
          <HeartPulse size={18} className="shrink-0 text-amber-600 dark:text-amber-400" />
          <p className="text-sm text-gray-700 dark:text-slate-300">
            <span className="font-bold">
              {healthMissing} health document{healthMissing === 1 ? '' : 's'} still needed
            </span>{' '}
            before your first shift. Tap to upload your physical, titers, and vaccine records.
          </p>
        </Link>
      )}

      <div className="flex flex-col gap-8">
        <div>
          <SectionLabel>Upcoming</SectionLabel>
          <div className="flex flex-col gap-4">
            {upcoming.length === 0 && (
              <Card className="text-sm text-gray-500 dark:text-slate-400">
                Nothing scheduled yet.{' '}
                <Link to="/app/explore" className="font-bold text-blue-600 underline dark:text-blue-400">
                  Explore open shifts
                </Link>{' '}
                to apply.
              </Card>
            )}
            {upcoming.map((a) => shiftCard(a, { canCheckIn: true }))}
          </div>
        </div>

      </div>
    </div>
  );
}

// ─── Shift day: check-in → reflection → complete ─────────────────────────────

export function ShiftCheckIn() {
  const navigate = useNavigate();
  const app = useTargetApp((apps) => apps.find((a) => a.status === 'approved' && !a.completedAt));
  if (!app) {
    return (
      <div className="mx-auto max-w-xl">
        <Card className="!p-8 text-center text-sm text-gray-500 dark:text-slate-400">
          No confirmed shift to check in to.{' '}
          <Link to="/app/explore" className="font-bold text-blue-600 underline dark:text-blue-400">
            Find a shift
          </Link>
        </Card>
      </div>
    );
  }
  const s = app.shift;
  return (
    <div className="mx-auto max-w-xl">
      <Card className="!p-10">
        <div className="rounded-2xl bg-blue-50 p-4 dark:bg-blue-950/40">
          <p className="text-sm font-bold text-blue-600 dark:text-blue-400">{s.title}</p>
          <p className="mt-1 text-xs text-gray-600 dark:text-slate-400">
            {[s.practice, s.location].filter(Boolean).join(' · ')}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-400 dark:text-slate-500">
            <Clock size={11} /> {timeBlockById(s.block as TimeBlockId).hours} · {s.day}, {s.date}
          </p>
        </div>
        <div className="mt-10 flex flex-col items-center gap-4 text-center">
          <span className="flex h-28 w-28 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/40">
            <CheckCircle size={60} className="text-emerald-500" />
          </span>
          <h1 className="text-xl font-extrabold text-gray-900 dark:text-slate-100">Ready to check in?</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Make sure you&apos;re physically at the facility before confirming.
          </p>
        </div>
        <Btn
          label="Check In"
          variant="success"
          onClick={() => {
            checkInFromRow(app);
            navigate(`/app/reflection?app=${app.id}`);
          }}
          className="mt-10 w-full !py-4"
        />
      </Card>
    </div>
  );
}

const MAX = 500;

export function Reflection() {
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const app = useTargetApp((apps) => apps.find((a) => a.checkedInAt && !a.completedAt));
  if (!app) {
    return (
      <div className="mx-auto max-w-xl">
        <Card className="!p-8 text-center text-sm text-gray-500 dark:text-slate-400">
          Check in to a shift first, then reflect on it here.
        </Card>
      </div>
    );
  }
  const s = app.shift;
  const hours = hoursForShift(s);
  return (
    <div className="mx-auto max-w-xl">
      <PageTitle title="Post-Shift Reflection" />
      <Card className="!p-8">
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
          <p className="text-xs font-semibold text-gray-600 dark:text-slate-400">
            {s.title} · {s.date} · {hours} hrs
          </p>
        </div>
        <p className="mt-5 text-sm font-bold text-gray-900 dark:text-slate-100">
          What did you observe, learn, or find surprising today?
        </p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX))}
          placeholder="Write your reflection here..."
          rows={8}
          className="mt-2 w-full resize-none rounded-2xl border-2 border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800/50"
        />
        <p className="mt-1 text-right text-xs font-medium text-gray-400 dark:text-slate-500">
          {text.length}/{MAX}
        </p>
        <Btn
          label="Submit Reflection"
          onClick={() => {
            if (!text.trim()) return;
            const reflection = text.trim();
            // Local: powers the shift-complete/portfolio screens (no backend
            // for hours). Server: the durable reflection record.
            completeApplication(app.id, reflection, hours);
            if (app.serverAppId) submitReflection(app.serverAppId, reflection).catch(() => {});
            navigate(`/app/shift-complete?app=${app.id}`);
          }}
          className="mt-5 w-full"
        />
      </Card>
    </div>
  );
}

export function ShiftComplete() {
  const app = useTargetApp((apps) => [...apps].reverse().find((a) => a.completedAt));
  if (!app) {
    return (
      <div className="mx-auto max-w-xl">
        <Card className="!p-8 text-center text-sm text-gray-500 dark:text-slate-400">
          No completed shift yet.
        </Card>
      </div>
    );
  }
  const s = app.shift;
  return (
    <div className="mx-auto max-w-xl">
      <Card className="flex flex-col items-center !p-10 text-center">
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/40">
          <CheckCircle size={52} className="text-emerald-500" />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold text-gray-900 dark:text-slate-100">Shift Complete!</h1>
        <p className="mt-2 text-sm leading-relaxed text-gray-500 dark:text-slate-400">
          Your reflection was submitted. {app.hours} hours were logged and will appear in your
          portfolio once your mentor verifies them.
        </p>
        <div className="mt-6 w-full overflow-hidden rounded-2xl border border-gray-200 text-left dark:border-slate-700">
          {[
            { label: 'Shift', value: s.title },
            { label: 'Hours logged', value: `${app.hours} hrs · pending verification` },
            { label: 'Supervisor', value: s.mentor },
          ].map((r, i, a) => (
            <div
              key={r.label}
              className={`flex justify-between gap-4 px-4 py-3 ${i < a.length - 1 ? 'border-b border-gray-200 dark:border-slate-700' : ''}`}
            >
              <span className="shrink-0 text-sm text-gray-500 dark:text-slate-400">{r.label}</span>
              <span className="text-right text-sm font-bold text-gray-900 dark:text-slate-100">{r.value}</span>
            </div>
          ))}
        </div>
        <div className="mt-5 w-full rounded-2xl bg-blue-50 p-5 text-left dark:bg-blue-950/40">
          <p className="flex items-center gap-2 text-sm font-bold text-blue-700 dark:text-blue-300">
            <Award size={16} /> Make it count
          </p>
          <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-slate-400">
            You worked with <span className="font-bold">{s.mentor}</span> today. Students who
            request a letter of recommendation right after a shift are far more likely to get one.
          </p>
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-white p-3 dark:bg-slate-900">
            <Av initials={initialsOf(s.mentor)} size="sm" />
            <div>
              <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{s.mentor}</p>
              <p className="text-xs text-gray-500 dark:text-slate-400">{s.mentorRole} · Shift Supervisor</p>
            </div>
          </div>
        </div>
        <div className="mt-8 flex w-full flex-col gap-3">
          <Btn label="Request Letter of Recommendation" to={`/app/request-letter?app=${app.id}`} />
          <Btn label="Back to Home" variant="ghost" to="/app" />
        </div>
      </Card>
    </div>
  );
}

// ─── Letter of recommendation ────────────────────────────────────────────────

const LOR_MAX = 300;

export function RequestLetter() {
  const navigate = useNavigate();
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);
  const app = useTargetApp((apps) => [...apps].reverse().find((a) => a.completedAt));

  if (!app) {
    return (
      <div className="mx-auto max-w-xl">
        <Card className="!p-8 text-center text-sm text-gray-500 dark:text-slate-400">
          Complete a shift first — letters come from the mentor you shadowed.
        </Card>
      </div>
    );
  }
  const s = app.shift;

  if (sent) {
    return (
      <div className="mx-auto max-w-xl">
        <Card className="flex flex-col items-center !p-10 text-center">
          <span className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-950/40">
            <Mail size={44} className="text-blue-600 dark:text-blue-400" />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold text-gray-900 dark:text-slate-100">Request Sent!</h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-500 dark:text-slate-400">
            {s.mentor} has been notified. Once your letter is written, it will appear in your
            portfolio and you&apos;ll get a notification.
          </p>
          <Btn label="Done" onClick={() => navigate('/app')} className="mt-8 w-full" />
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <PageTitle title="Request a Letter" sub="Letters of recommendation live in your portfolio." />
      <Card className="!p-8">
        <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
          <Av initials={initialsOf(s.mentor)} />
          <div>
            <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{s.mentor}</p>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              {s.mentorRole} · {s.practice}
            </p>
          </div>
        </div>
        <div className="mt-3 rounded-xl bg-blue-50 p-3 dark:bg-blue-950/40">
          <p className="text-xs font-semibold text-blue-700 dark:text-blue-300">
            {s.title} · {s.date}
            {app?.hours ? ` · ${app.hours} hrs` : ''}
          </p>
        </div>
        <p className="mt-5 text-sm font-bold text-gray-900 dark:text-slate-100">Add a note (optional)</p>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value.slice(0, LOR_MAX))}
          placeholder="Remind them what you worked on together, or what the letter is for (college apps, a program, a scholarship)..."
          rows={5}
          className="mt-2 w-full resize-none rounded-2xl border-2 border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800/50"
        />
        <p className="mt-1 text-right text-xs font-medium text-gray-400 dark:text-slate-500">
          {note.length}/{LOR_MAX}
        </p>
        <p className="mt-2 rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs leading-relaxed text-gray-600 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-400">
          💡 Your reflection from this shift is shared with the request, so your supervisor can
          write a specific, detailed letter.
        </p>
        <Btn label="Send Request" onClick={() => setSent(true)} className="mt-5 w-full" />
      </Card>
    </div>
  );
}

// ─── My Requests ─────────────────────────────────────────────────────────

interface ApplicationRow {
  key: string;
  shiftId: string;
  title: string;
  subtitle: string;
  day: string;
  date: string;
  appliedAt: string;
  label: string;
}

export function Applications() {
  // Server-first rows (with shift-day overlay and legacy locals) — see myApps.
  const rows: ApplicationRow[] = useMyApps().map((a) => ({
    key: a.id,
    shiftId: a.shiftId,
    title: a.shift.title,
    subtitle: [a.shift.practice, a.shift.location].filter(Boolean).join(' · '),
    day: a.shift.day,
    // The days the student picked, when there are any — a site offering's
    // `date` label is the whole 17-month window, not their shadowing days.
    date: a.shift.requestedDates.length ? formatPickedDates(a.shift.requestedDates) : a.shift.date,
    appliedAt: a.appliedAt,
    // Completed = the mentor verified their hours (or the local shift-day flow
    // finished); it outranks the raw approved status. Missed comes from the
    // server and stays missed.
    label:
      a.status === 'missed'
        ? 'Missed'
        : a.hoursVerified || a.completedAt
          ? 'Completed'
          : (APPLICATION_STATUS_LABEL[a.status] ?? a.status),
  }));

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title="My Requests" sub="Track everything you've applied to." />
      {rows.length === 0 ? (
        <Card className="text-sm text-gray-500 dark:text-slate-400">
          You haven&apos;t applied to anything yet.{' '}
          <Link to="/app/explore" className="font-bold text-blue-600 underline dark:text-blue-400">
            Explore open shifts
          </Link>
        </Card>
      ) : (
        <Card className="!p-0">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-xs font-extrabold tracking-widest text-gray-400 uppercase dark:border-slate-700 dark:text-slate-500">
                <th className="px-5 py-4">Opportunity</th>
                <th className="hidden px-5 py-4 sm:table-cell">Shift date</th>
                <th className="hidden px-5 py-4 md:table-cell">Applied</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-2 py-4" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr
                  key={r.key}
                  className={`${i < rows.length - 1 ? 'border-b border-gray-100 dark:border-slate-800' : ''} hover:bg-gray-50 dark:hover:bg-slate-800`}
                >
                  <td className="px-5 py-4">
                    <Link to={`/app/opportunity/${r.shiftId}`}>
                      <p className="font-bold text-gray-900 dark:text-slate-100">{r.title}</p>
                      <p className="text-xs text-gray-500 dark:text-slate-400">{r.subtitle}</p>
                    </Link>
                  </td>
                  <td className="hidden px-5 py-4 text-gray-500 sm:table-cell dark:text-slate-400">
                    <span className="flex items-center gap-1.5">
                      {/* Site shifts carry no weekday of their own — the picked
                          date already spells it out ("Tue, Sep 15, 2026"). */}
                      <Calendar size={12} className="text-gray-400 dark:text-slate-500" />{' '}
                      {[r.day, r.date].filter(Boolean).join(' · ')}
                    </span>
                  </td>
                  <td className="hidden px-5 py-4 text-gray-500 md:table-cell dark:text-slate-400">
                    {r.appliedAt}
                  </td>
                  <td className="px-5 py-4">
                    <Tag label={r.label} tone={statusTone(r.label)} />
                  </td>
                  <td className="px-2 py-4">
                    <ChevronRight size={14} className="text-gray-300 dark:text-slate-600" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
