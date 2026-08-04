import { Calendar, Check, CheckCircle, ChevronDown, Circle, Clock, FileSignature, HeartPulse, MapPin, Users } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';

import { DatePicker } from '../components/DatePicker';
import { MyCalendar, ScheduleFab, useMyBookedDays } from '../components/MyCalendar';
import { Btn, Card, PageTitle, SectionLabel } from '../components/ui';
import { AGREEMENT_FORMS, useAgreementUploads } from '../lib/agreements';
import {
  APPLICATION_STATUS_LABEL,
  formatPickedDate,
  formatPickedDates,
  getMe,
  getShifts,
  getShiftDetail,
  shiftHasPassed,
  type ApiShift,
  type ApiShiftDetail,
} from '../lib/api';
import { TRACKS } from '../lib/data';
import { ALL_HEALTH_REQUIREMENTS, useHealthDocs } from '../lib/health';
import {
  DAYS,
  EXPERIENCES,
  STATIC_REQUIREMENTS,
  experienceById,
  type DayCode,
  type ExperienceId,
  type Shift,
  type TimeBlockId,
} from '../lib/shifts';
import { useUser } from '../lib/user';

/** Server-computed eligibility from GET /me — the authoritative gate. */
function useEligibility() {
  const [state, setState] = useState({ modulesDone: false, assessmentPassed: false, eligible: false });
  useEffect(() => {
    getMe()
      .then((me) =>
        setState({
          modulesDone: me.eligibility.modules_complete,
          assessmentPassed: me.eligibility.certified,
          eligible: me.eligibility.eligible,
        }),
      )
      .catch(() => {}); // not signed in — stays locked
  }, []);
  return state;
}

/** Map a backend shift onto the UI's Shift shape (spots = spots remaining). */
function toShift(s: ApiShift): Shift & {
  site: ApiShift['site'];
  availableFrom: string | null;
  availableUntil: string | null;
  spotsPerDay: boolean;
  nextDate: string | null;
  bookingOpenThrough: string | null;
} {
  return {
    id: s.id,
    title: s.title,
    practice: s.practice ?? '',
    location: s.location ?? '',
    mentor: s.mentor ?? '',
    mentorRole: s.mentor_role ?? '',
    experience: (s.experience ?? 'intro') as ExperienceId,
    day: (s.day ?? 'Mon') as DayCode,
    block: (s.block ?? 'morning') as TimeBlockId,
    date: s.date ?? 'TBD',
    spots: s.spots_remaining,
    about: s.about,
    site: s.site,
    availableFrom: s.available_from,
    availableUntil: s.available_until,
    // On a site shift `spots` is the per-day count, not the whole window.
    spotsPerDay: s.spots_are_per_day,
    nextDate: s.next_available_date,
    bookingOpenThrough: s.booking_open_through,
  };
}

/** "Aug 4, 2026 – Dec 31, 2027" */
export function formatWindow(from: string | null, until: string | null): string | null {
  const fmt = (iso: string) =>
    new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  if (from && until) return `${fmt(from)} – ${fmt(until)}`;
  if (from) return `From ${fmt(from)}`;
  if (until) return `Through ${fmt(until)}`;
  return null;
}

/** "Mon–Fri" when the days are a contiguous weekday run, else "Mon, Wed, Fri". */
export function formatDays(days: string[]): string {
  const order = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const sorted = [...days].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  if (sorted.length < 3) return sorted.join(', ');
  const idx = sorted.map((d) => order.indexOf(d));
  const contiguous = idx.every((n, i) => i === 0 || n === idx[i - 1] + 1);
  return contiguous ? `${sorted[0]}–${sorted[sorted.length - 1]}` : sorted.join(', ');
}

type UiShift = ReturnType<typeof toShift>;

function ShiftCard({ shift }: { shift: UiShift }) {
  const exp = experienceById(shift.experience);
  const site = shift.site;
  // Booking releases on a rolling basis, so show the date a student can
  // actually book through — the offering's own end is months further out and
  // would promise dates the calendar won't offer.
  const window = shift.bookingOpenThrough
    ? `Booking open through ${formatPickedDate(shift.bookingOpenThrough, { noWeekday: true })}`
    : formatWindow(shift.availableFrom, shift.availableUntil);
  return (
    <Link to={`/app/opportunity/${shift.id}`} className="block h-full">
      <Card className="flex h-full flex-col transition-shadow hover:shadow-md">
        <div className="flex items-start justify-between gap-2">
          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${exp.bg} ${exp.text}`}>
            {exp.duration}
          </span>
        </div>
        <p className="mt-3 font-bold text-gray-900 dark:text-slate-100">{shift.title}</p>
        {site && (
          <p className="mt-0.5 flex items-start gap-1.5 text-xs text-gray-500 dark:text-slate-400">
            <MapPin size={12} className="mt-0.5 shrink-0" />
            <span>
              {site.address}, {site.city}
            </span>
          </p>
        )}
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-3 text-xs text-gray-400 dark:text-slate-500">
          {site && (
            <span className="flex items-center gap-1">
              <Clock size={11} /> {formatDays(site.days)} · {site.opens_at}–{site.closes_at}
            </span>
          )}
          {window && (
            <span className="flex items-center gap-1">
              <Calendar size={11} /> {window}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Users size={11} /> {shift.spots} spot{shift.spots > 1 ? 's' : ''}
            {shift.spotsPerDay ? ' per day' : ''}
          </span>
        </div>
        {shift.spotsPerDay && (
          <p className="mt-2 text-xs font-bold text-blue-600 dark:text-blue-400">
            {shift.nextDate
              ? `Next open: ${formatPickedDate(shift.nextDate)}`
              : 'Fully booked'}
          </p>
        )}
      </Card>
    </Link>
  );
}

/**
 * Which onboarding tracks a shift speaks to, judged by the mentor's
 * credential. Unknown credentials return null = "matches any path filter" —
 * an attribution gap should never hide a shift from a student.
 */
const PATHS_OF_ROLE: Record<string, string[]> = {
  MD: ['doctor'],
  DO: ['doctor'],
  // A PA's day shows both medicine and team-based care; there's no PA track,
  // so surface these to both nearby paths rather than neither.
  PA: ['doctor', 'nurse'],
  NP: ['nurse'],
  RN: ['nurse'],
  NURSE: ['nurse'],
  MA: ['nurse'],
  TECHNICIAN: ['technician'],
  'LAB TECHNOLOGIST': ['technician'],
  IT: ['it', 'data'],
};

/** Union of the tracks a set of site roles speaks to. null = matches any
 * filter, so an unmapped role never hides anything from a student. Shared
 * with the Schedule calendar's path filter. */
export function pathsOfRoles(roles: string[]): string[] | null {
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

function pathsOf(shift: UiShift): string[] | null {
  return pathsOfRoles(shift.site?.roles ?? []);
}

/** A dropdown of checkboxes. Empty selection means "All". Shared with the
 * Schedule calendar's filters. */
export function FilterDropdown({
  label,
  options,
  selected,
  onToggle,
  onClear,
}: {
  label: string;
  options: { id: string; name: string }[];
  selected: string[];
  onToggle: (id: string) => void;
  onClear: () => void;
}) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const summary =
    selected.length === 0
      ? 'All'
      : selected.length <= 2
        ? selected.map((id) => options.find((o) => o.id === id)?.name ?? id).join(', ')
        : `${selected.length} selected`;

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
          selected.length > 0
            ? 'bg-blue-600 text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
        }`}
      >
        {label}: {summary}
        <ChevronDown size={13} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute left-0 z-20 mt-2 w-56 rounded-2xl border border-gray-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900">
          <button
            type="button"
            onClick={onClear}
            className={`mb-1 w-full cursor-pointer rounded-lg px-3 py-1.5 text-left text-xs font-bold ${
              selected.length === 0
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-gray-500 hover:bg-gray-50 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            All {label.toLowerCase()}
          </button>
          {options.map((o) => {
            const on = selected.includes(o.id);
            return (
              <label
                key={o.id}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-1.5 text-sm hover:bg-gray-50 dark:hover:bg-slate-800"
              >
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => onToggle(o.id)}
                  className="h-4 w-4 accent-blue-600"
                />
                <span className="text-gray-700 dark:text-slate-300">{o.name}</span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function Explore() {
  const { eligible } = useEligibility();
  const user = useUser();
  const navigate = useNavigate();
  const [openShifts, setOpenShifts] = useState<UiShift[]>([]);
  const booked = useMyBookedDays();
  const hasBookings = Object.keys(booked).length > 0;

  const [days, setDays] = useState<string[]>([]);
  const [types, setTypes] = useState<string[]>([]);
  // null = "not defaulted yet" — once the user loads, their onboarding tracks
  // become the starting Path selection. After that it's theirs to change.
  const [paths, setPaths] = useState<string[] | null>(null);
  useEffect(() => {
    if (paths === null && user) {
      setPaths(user.tracks.filter((t) => TRACKS.some((tr) => tr.id === t)));
    }
  }, [user, paths]);
  const pathSel = paths ?? [];

  const toggleIn = (set: (fn: (s: string[]) => string[]) => void) => (id: string) =>
    set((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  // Published shifts come from the backend (with live spots-remaining).
  useEffect(() => {
    getShifts()
      .then((list) => setOpenShifts(list.filter((s) => !s.is_full).map(toShift)))
      .catch(() => {});
  }, []);

  const filtersActive = days.length > 0 || types.length > 0 || pathSel.length > 0;
  const matches = openShifts.filter((s) => {
    if (days.length && !days.includes(s.day)) return false;
    if (types.length && !types.includes(s.experience)) return false;
    if (pathSel.length) {
      const p = pathsOf(s);
      if (p !== null && !p.some((x) => pathSel.includes(x))) return false;
    }
    return true;
  });
  // Nothing survives the combination: say so, but never show an empty page.
  const nothingMatched = filtersActive && matches.length === 0;
  const shown = nothingMatched ? openShifts : matches;

  return (
    <div>
      <PageTitle
        title="Explore"
        sub="Real shadowing shifts at partner practices. Use the filters to find what fits."
      />

      {!eligible && (
        <Card className="mb-6 flex items-center gap-3 border-amber-200! bg-amber-50/60! dark:border-amber-900/60! dark:bg-amber-950/20!">
          <span className="text-lg">🔓</span>
          <p className="flex-1 text-sm text-gray-700 dark:text-slate-300">
            You can browse shifts now, finish the{' '}
            <Link to="/app/learn" className="font-bold text-blue-600 underline dark:text-blue-400">
              Readiness Academy
            </Link>{' '}
            and pass the assessment to unlock applying.
          </p>
        </Card>
      )}

      {/* Experience tiers */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {EXPERIENCES.map((e) => (
          <Card key={e.id} className="!p-4">
            <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${e.bg} ${e.text}`}>{e.name}</span>
            <p className="mt-2.5 text-xs font-bold text-gray-900 dark:text-slate-100">{e.duration}</p>
            <p className="mt-1 text-xs leading-relaxed text-gray-500 dark:text-slate-400">{e.desc}</p>
          </Card>
        ))}
      </div>

      {/* Filters: multi-select dropdowns. Path defaults to onboarding tracks. */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <FilterDropdown
          label="Days"
          options={DAYS.map((d) => ({ id: d, name: d }))}
          selected={days}
          onToggle={toggleIn(setDays)}
          onClear={() => setDays([])}
        />
        <FilterDropdown
          label="Type"
          options={EXPERIENCES.map((e) => ({ id: e.id, name: e.name }))}
          selected={types}
          onToggle={toggleIn(setTypes)}
          onClear={() => setTypes([])}
        />
        <FilterDropdown
          label="Path"
          options={TRACKS.map((t) => ({ id: t.id, name: t.name }))}
          selected={pathSel}
          onToggle={(id) => setPaths((s) => {
            const cur = s ?? pathSel;
            return cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
          })}
          onClear={() => setPaths([])}
        />
        {pathSel.length > 0 && paths !== null && user && user.tracks.length > 0 && (
          <span className="text-xs font-medium text-gray-400 dark:text-slate-500">
            Path starts from your onboarding picks
          </span>
        )}
      </div>

      {nothingMatched && (
        <Card className="mb-5 border-amber-200! bg-amber-50/60! text-sm text-gray-700 dark:border-amber-900/60! dark:bg-amber-950/20! dark:text-slate-300">
          No shifts available.
        </Card>
      )}

      {/* On phones the schedule sits above the list; on wide screens it rides
          along as a sticky rail so it's in view the whole scroll. Hidden until
          the student has booked something — an empty month is just clutter. */}
      {hasBookings && (
        <div className="mb-5 lg:hidden">
          <SectionLabel>Your schedule</SectionLabel>
          <MyCalendar bookings={booked} onOpen={() => navigate('/app/schedule')} />
        </div>
      )}

      <div className="flex items-start gap-6">
        <div className="min-w-0 flex-1">
          <SectionLabel>All shifts</SectionLabel>
          <div className="grid gap-4 sm:grid-cols-2">
            {shown.map((s) => (
              <ShiftCard key={s.id} shift={s} />
            ))}
          </div>
        </div>
        {hasBookings && (
          <aside className="sticky top-6 hidden shrink-0 lg:block">
            <SectionLabel>Your schedule</SectionLabel>
            <MyCalendar bookings={booked} onOpen={() => navigate('/app/schedule')} />
          </aside>
        )}
      </div>
    </div>
  );
}

export function OpportunityDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [detail, setDetail] = useState<ApiShiftDetail | null>(null);
  const [loadError, setLoadError] = useState(false);
  // The days the student clicked (multi-select). Carried to the apply form as
  // ?dates= rather than router state so a refresh or a shared link keeps them.
  const [pickedDates, setPickedDates] = useState<string[]>([]);
  // Their existing bookings, one tap away behind the floating button — with
  // the days being picked ringed on it, a clash with another shift is visible
  // before they apply.
  const booked = useMyBookedDays();

  useEffect(() => {
    getShiftDetail(id ?? '')
      .then(setDetail)
      .catch(() => setLoadError(true));
    setPickedDates([]); // navigating to another shift must not carry dates over
  }, [id]);

  if (loadError) {
    return (
      <div className="mx-auto max-w-3xl">
        <Card className="!p-8 text-center">
          <p className="text-sm font-semibold text-gray-700 dark:text-slate-300">
            This shift isn't available anymore.
          </p>
          <Btn label="Back to Explore" variant="secondary" to="/app/explore" className="mt-4" />
        </Card>
      </div>
    );
  }
  if (!detail) {
    return (
      <div className="mx-auto max-w-3xl">
        <Card className="!p-8 text-center">
          <p className="text-sm font-semibold text-gray-500 dark:text-slate-400">Loading shift…</p>
        </Card>
      </div>
    );
  }

  const shift = toShift(detail);
  const exp = experienceById(shift.experience);
  const site = shift.site;
  const window = shift.bookingOpenThrough
    ? `Booking open through ${formatPickedDate(shift.bookingOpenThrough, { noWeekday: true })}`
    : formatWindow(shift.availableFrom, shift.availableUntil);
  const reqs = detail.requirements;

  const autoRequirements = [
    { label: 'Completed Shadow360 modules', done: reqs.modules_complete, to: '/app/learn' },
    { label: 'Passed readiness assessment', done: reqs.certified, to: '/app/module/m10' },
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-3xl bg-gradient-to-br from-blue-800 to-blue-500 p-8 text-white">
        <span className="rounded-full bg-white/25 px-2.5 py-1 text-xs font-bold">{exp.duration}</span>
        <h1 className="mt-3 text-2xl font-extrabold">{shift.title}</h1>
        <p className="mt-1 text-blue-100">{site ? site.name : shift.practice}</p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-blue-50">
          {site && (
            <span className="flex items-center gap-1.5">
              <MapPin size={14} /> {site.address}, {site.city}, {site.state}
              {site.postal_code ? ` ${site.postal_code}` : ''}
            </span>
          )}
          {site && (
            <span className="flex items-center gap-1.5">
              <Clock size={14} /> {formatDays(site.days)} · {site.opens_at}–{site.closes_at}
            </span>
          )}
          {window && (
            <span className="flex items-center gap-1.5">
              <Calendar size={14} /> {window}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <Users size={14} /> {shift.spots} spot{shift.spots > 1 ? 's' : ''}
            {shift.spotsPerDay ? ' per day' : ''}
          </span>
        </div>
      </div>

      <Card className="mt-6 flex flex-col gap-6 !p-8">
        <div>
          <SectionLabel>About this experience</SectionLabel>
          <p className="leading-relaxed text-gray-700 dark:text-slate-300">{shift.about}</p>
          <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">
            {exp.duration}. {exp.desc}
          </p>
        </div>

        {site && (
          <div>
            <SectionLabel>Where you'll be</SectionLabel>
            <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{site.name}</p>
            <p className="text-sm text-gray-700 dark:text-slate-300">
              {site.address}
              <br />
              {site.city}, {site.state}
              {site.postal_code ? ` ${site.postal_code}` : ''}
            </p>
            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-gray-500 dark:text-slate-400">Open</dt>
                <dd className="font-semibold text-gray-900 dark:text-slate-100">
                  {formatDays(site.days)} · {site.opens_at} – {site.closes_at}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500 dark:text-slate-400">Booking open</dt>
                <dd className="font-semibold text-gray-900 dark:text-slate-100">
                  {shift.bookingOpenThrough
                    ? `Through ${formatPickedDate(shift.bookingOpenThrough)}`
                    : (formatWindow(shift.availableFrom, shift.availableUntil) ??
                       'Dates to be confirmed')}
                </dd>
                {shift.availableUntil && (
                  <dd className="mt-0.5 text-xs text-gray-500 dark:text-slate-400">
                    This shift runs through{' '}
                    {formatPickedDate(shift.availableUntil, { noWeekday: true })}
                  </dd>
                )}
              </div>
              <div className="sm:col-span-2">
                <dt className="text-gray-500 dark:text-slate-400">You may shadow</dt>
                <dd className="font-semibold text-gray-900 dark:text-slate-100">
                  {site.roles.join(' · ')}
                </dd>
              </div>
            </dl>
          </div>
        )}

        {site && !detail.already_applied && !detail.at_shift_limit && !shiftHasPassed(detail) && (
          <div>
            <SectionLabel>Pick your dates</SectionLabel>
            <p className="mb-3 text-sm text-gray-600 dark:text-slate-400">
              Choose one or more days you'd like to shadow. {site.short_name} takes{' '}
              {detail.spots_total} student{detail.spots_total > 1 ? 's' : ''} per day — greyed-out
              days are weekends, holidays, or already taken.
            </p>
            {shift.bookingOpenThrough && (
              <p className="mb-3 text-sm text-gray-500 dark:text-slate-400">
                Dates open about three months ahead — right now you can book through{' '}
                <span className="font-semibold text-gray-700 dark:text-slate-300">
                  {formatPickedDate(shift.bookingOpenThrough)}
                </span>
                , and a new day opens every day after that.
              </p>
            )}
            <DatePicker slug={shift.id} value={pickedDates} onChange={setPickedDates} />
            {pickedDates.length > 0 && (
              <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-blue-700 dark:text-blue-300">
                <Calendar size={15} /> {formatPickedDates(pickedDates)} · {site.opens_at}–
                {site.closes_at}
              </p>
            )}
          </div>
        )}

        <div>
          <SectionLabel>Requirements</SectionLabel>
          <div className="flex flex-col gap-2.5">
            {autoRequirements.map((r) => (
              <div key={r.label} className="flex items-center gap-2.5 text-sm">
                {r.done ? (
                  <CheckCircle size={17} className="shrink-0 text-emerald-500" />
                ) : (
                  <Circle size={17} className="shrink-0 text-gray-300 dark:text-slate-600" />
                )}
                <span className={r.done ? 'text-gray-700 dark:text-slate-300' : 'text-gray-500 dark:text-slate-400'}>
                  {r.label}
                </span>
                {!r.done && (
                  <Link to={r.to} className="text-xs font-bold text-blue-600 underline dark:text-blue-400">
                    Finish this
                  </Link>
                )}
              </div>
            ))}
            {STATIC_REQUIREMENTS.map((r) => (
              <div key={r} className="flex items-center gap-2.5 text-sm text-gray-500 dark:text-slate-400">
                <Check size={17} className="shrink-0 text-gray-300 dark:text-slate-600" />
                {r}
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-gray-400 dark:text-slate-500">
            You'll confirm the remaining items during your application.
          </p>
        </div>

        {shiftHasPassed(detail) ? (
          /* Direct links and bookmarks still resolve past shifts — render the
             fact rather than an apply button that would 409. */
          <div className="rounded-2xl bg-gray-50 p-4 text-center dark:bg-slate-800/50">
            <p className="text-sm font-semibold text-gray-700 dark:text-slate-300">
              This shift has already taken place
            </p>
            {detail.already_applied ? (
              <>
                <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                  You applied to this one — see where it ended up in My Requests.
                </p>
                <Btn label="My Requests" variant="secondary" to="/app/applications" className="mt-3" />
              </>
            ) : (
              <>
                <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                  New shifts open all the time — keep an eye on Explore.
                </p>
                <Btn label="Back to Explore" variant="secondary" to="/app/explore" className="mt-3" />
              </>
            )}
          </div>
        ) : detail.already_applied ? (
          <div className="rounded-2xl bg-emerald-50 p-4 text-center dark:bg-emerald-950/30">
            <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              You've applied to this shift
              {detail.application_status
                ? ` — ${APPLICATION_STATUS_LABEL[detail.application_status] ?? detail.application_status}`
                : ''}
            </p>
            <Btn label="Track in My Requests" variant="secondary" to="/app/applications" className="mt-3" />
          </div>
        ) : detail.at_shift_limit ? (
          /* can_apply is false at the cap, so this must be checked FIRST or
             the student lands on a misleading "get certified" message. */
          <div className="rounded-2xl bg-amber-50 p-4 text-center dark:bg-amber-950/30">
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-200">
              You're holding the maximum of 10 upcoming shifts
            </p>
            <p className="mt-1 text-xs text-amber-700/80 dark:text-amber-300/80">
              A slot frees up whenever one of your shifts finishes (or is
              declined) — check My Requests to see where things stand.
            </p>
            <Btn label="Go to My Requests" variant="secondary" to="/app/applications" className="mt-3" />
          </div>
        ) : detail.can_apply ? (
          /* A site shift can't be applied to without dates — don't offer a
             button that would 422 at the gate. */
          site && pickedDates.length === 0 ? (
            <div className="rounded-2xl bg-blue-50 p-4 text-center dark:bg-blue-950/30">
              <p className="text-sm font-semibold text-blue-800 dark:text-blue-200">
                Pick at least one date above to continue
              </p>
              <p className="mt-1 text-xs text-blue-700/80 dark:text-blue-300/80">
                You'll confirm them on the next screen — nothing is booked yet.
              </p>
            </div>
          ) : (
            <Btn
              label={
                pickedDates.length === 0
                  ? 'Apply Now'
                  : pickedDates.length === 1
                    ? `Apply for ${formatPickedDate(pickedDates[0])}`
                    : `Apply for ${pickedDates.length} days`
              }
              onClick={() =>
                navigate(
                  `/app/apply/${shift.id}${pickedDates.length ? `?dates=${pickedDates.join(',')}` : ''}`,
                )
              }
            />
          )
        ) : detail.is_full ? (
          <div className="rounded-2xl bg-gray-50 p-4 text-center dark:bg-slate-800/50">
            <p className="text-sm font-semibold text-gray-700 dark:text-slate-300">
              {site ? 'Every date on this shift is taken' : 'This shift is full'}
            </p>
            <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
              New shifts open all the time — keep an eye on Explore.
            </p>
            <Btn label="Back to Explore" variant="secondary" to="/app/explore" className="mt-3" />
          </div>
        ) : reqs.eligible && reqs.missing_documents.length > 0 ? (
          <div className="rounded-2xl bg-amber-50 p-4 text-center dark:bg-amber-950/30">
            <p className="text-sm font-semibold text-gray-700 dark:text-slate-300">
              One more step: your required documents
            </p>
            <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
              Missing: {reqs.missing_documents.join(', ').replace(/_/g, ' ')}. Once they're in, you can apply.
            </p>
            <div className="mt-3 flex flex-col justify-center gap-2 sm:flex-row">
              {(!reqs.hipaa_signed || (reqs.parent_consent_required && !reqs.parent_consent_signed)) && (
                <Btn label="Sign Agreements" variant="secondary" to="/app/agreements" />
              )}
              {!reqs.vaccination_signed && (
                <Btn label="Upload Health Records" variant="secondary" to="/app/health" />
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-gray-50 p-4 text-center dark:bg-slate-800/50">
            <p className="text-sm font-semibold text-gray-700 dark:text-slate-300">
              Applying unlocks when you're certified
            </p>
            <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
              Complete the Academy modules and pass the readiness assessment, then come back to apply.
            </p>
            <Btn label="Go to the Academy" variant="secondary" to="/app/learn" className="mt-3" />
          </div>
        )}
      </Card>

      {/* Their schedule, floating bottom-right; picked days ring blue on it. */}
      <ScheduleFab bookings={booked} highlight={pickedDates} />
    </div>
  );
}

export function OpportunityApplied() {
  const { state } = useLocation() as {
    state: { title?: string; location?: string; date?: string } | null;
  };
  const healthDocs = useHealthDocs();
  const healthDone = ALL_HEALTH_REQUIREMENTS.filter((r) => healthDocs[r.id]).length;
  const healthTotal = ALL_HEALTH_REQUIREMENTS.length;
  const healthComplete = healthDone === healthTotal;
  const agreementUploads = useAgreementUploads();
  const agreementsDone = AGREEMENT_FORMS.filter((f) => agreementUploads[f.id]).length;
  const agreementsComplete = agreementsDone === AGREEMENT_FORMS.length;
  const rows = [
    { label: 'Opportunity', value: state?.title ?? 'Shadowing shift' },
    { label: 'Location', value: state?.location ?? 'Partner practice' },
    { label: 'Date', value: state?.date ?? 'To be confirmed' },
  ];
  return (
    <div className="mx-auto max-w-xl">
      <Card className="flex flex-col items-center !p-10 text-center">
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/40">
          <CheckCircle size={52} className="text-emerald-500" />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold text-gray-900 dark:text-slate-100">Application Sent!</h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">You&apos;ll hear back within 48 hours.</p>
        <div className="mt-6 w-full overflow-hidden rounded-2xl border border-gray-200 text-left dark:border-slate-700">
          {rows.map((r, i, a) => (
            <div
              key={r.label}
              className={`flex justify-between gap-4 px-4 py-3 ${i < a.length - 1 ? 'border-b border-gray-200 dark:border-slate-700' : ''}`}
            >
              <span className="shrink-0 text-sm text-gray-500 dark:text-slate-400">{r.label}</span>
              <span className="text-right text-sm font-bold text-gray-900 dark:text-slate-100">{r.value}</span>
            </div>
          ))}
        </div>
        <p className="mt-5 text-sm leading-relaxed text-gray-500 dark:text-slate-400">
          The practice will review your application and confirm your spot. You&apos;ll get next steps
          with your confirmation.
        </p>

        <Link
          to="/app/health"
          className={`mt-5 block w-full rounded-2xl border p-4 text-left transition-shadow hover:shadow-md ${
            healthComplete
              ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/20'
              : 'border-amber-200 bg-amber-50/60 dark:border-amber-900/60 dark:bg-amber-950/20'
          }`}
        >
          <p className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-slate-100">
            <HeartPulse
              size={16}
              className={healthComplete ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}
            />
            {healthComplete ? 'Health requirements complete' : 'Next step: health requirements'}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-gray-600 dark:text-slate-400">
            {healthComplete
              ? `All ${healthTotal} documents are in. You're clear for your first shift.`
              : `${healthDone} of ${healthTotal} documents uploaded. Your physical, titers, and vaccine records must be in before your first shift, tap to upload them.`}
          </p>
        </Link>

        <Link
          to="/app/agreements"
          className={`mt-3 block w-full rounded-2xl border p-4 text-left transition-shadow hover:shadow-md ${
            agreementsComplete
              ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/20'
              : 'border-amber-200 bg-amber-50/60 dark:border-amber-900/60 dark:bg-amber-950/20'
          }`}
        >
          <p className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-slate-100">
            <FileSignature
              size={16}
              className={agreementsComplete ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}
            />
            {agreementsComplete ? 'Agreements signed and uploaded' : 'Sign your agreements'}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-gray-600 dark:text-slate-400">
            {agreementsComplete
              ? 'Both signed forms are on file.'
              : `${agreementsDone} of ${AGREEMENT_FORMS.length} uploaded. Download the consent & liability waiver and the HIPAA agreement, sign them with your parent or guardian, and upload them back.`}
          </p>
        </Link>

        <div className="mt-6 flex w-full flex-col gap-3">
          <Btn label="Back to Explore" to="/app/explore" />
          <Btn label="Track in My Requests" variant="ghost" to="/app/applications" />
        </div>
      </Card>
    </div>
  );
}
