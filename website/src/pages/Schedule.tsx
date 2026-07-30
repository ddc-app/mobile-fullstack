import { Award, Calendar, CheckCircle, ChevronRight, Clock, HeartPulse, Mail, MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

import { Av, Btn, Card, PageTitle, SectionLabel, Tag, statusTone } from '../components/ui';
import { getMyApplications, submitReflection, type MyApplication } from '../lib/api';
import { useUser } from '../lib/user';
import { ALL_HEALTH_REQUIREMENTS, useHealthDocs } from '../lib/health';
import {
  checkInApplication,
  completeApplication,
  hoursForShift,
  liveShiftById,
  useApplications,
  type ShiftApplication,
} from '../lib/program';
import { timeBlockById } from '../lib/shifts';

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

function useMyApps() {
  const user = useUser();
  // Overlay the backend's status (by shift) so a real approval/decline flows
  // into the Schedule and shift-day screens, whichever browser it was made in.
  const [serverStatus, setServerStatus] = useState<Record<string, string>>({});
  useEffect(() => {
    getMyApplications()
      .then((list) => {
        const byShift: Record<string, string> = {};
        for (const a of list) byShift[a.shift.id] = a.status;
        setServerStatus(byShift);
      })
      .catch(() => {});
  }, []);

  return useApplications()
    .filter((a) => a.studentName === user?.name)
    .map((a) => {
      const remote = serverStatus[a.shiftId];
      return remote === 'pending' || remote === 'approved' || remote === 'declined'
        ? { ...a, status: remote as ShiftApplication['status'] }
        : a;
    });
}

/** Resolve the application a shift-day screen operates on: ?app= param, else a sensible fallback. */
function useTargetApp(fallback: (apps: ShiftApplication[]) => ShiftApplication | undefined) {
  const [params] = useSearchParams();
  const apps = useMyApps();
  const fromParam = apps.find((a) => a.id === params.get('app'));
  return fromParam ?? fallback(apps);
}

// ─── Schedule ────────────────────────────────────────────────────────────────

export function Schedule() {
  const navigate = useNavigate();
  const apps = useMyApps();
  const upcoming = apps.filter((a) => a.status === 'approved' && !a.completedAt);
  const pending = apps.filter((a) => a.status === 'pending');
  const past = apps.filter((a) => a.completedAt);

  const healthDocs = useHealthDocs();
  const healthDone = ALL_HEALTH_REQUIREMENTS.filter((r) => healthDocs[r.id]).length;
  const healthMissing = ALL_HEALTH_REQUIREMENTS.length - healthDone;

  const shiftCard = (a: ShiftApplication, opts: { canCheckIn?: boolean; done?: boolean }) => {
    const s = liveShiftById(a.shiftId);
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
            <Clock size={11} /> {s.date} · {timeBlockById(s.block).hours} · with {s.mentor}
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
    <div className="mx-auto max-w-3xl">
      <PageTitle title="My Schedule" sub="Your upcoming shadowing shifts." />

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

        {pending.length > 0 && (
          <div>
            <SectionLabel>Awaiting approval</SectionLabel>
            <div className="flex flex-col gap-4">{pending.map((a) => shiftCard(a, {}))}</div>
          </div>
        )}

        {past.length > 0 && (
          <div>
            <SectionLabel>Completed</SectionLabel>
            <div className="flex flex-col gap-4">{past.map((a) => shiftCard(a, { done: true }))}</div>
          </div>
        )}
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
  const s = liveShiftById(app.shiftId);
  return (
    <div className="mx-auto max-w-xl">
      <Card className="!p-10">
        <div className="rounded-2xl bg-blue-50 p-4 dark:bg-blue-950/40">
          <p className="text-sm font-bold text-blue-600 dark:text-blue-400">{s.title}</p>
          <p className="mt-1 text-xs text-gray-600 dark:text-slate-400">
            {s.practice} · {s.location}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-400 dark:text-slate-500">
            <Clock size={11} /> {timeBlockById(s.block).hours} · {s.day}, {s.date}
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
            checkInApplication(app.id);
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
  const s = liveShiftById(app.shiftId);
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
            completeApplication(app.id, reflection, hours);
            // Best-effort mirror to the backend: match the server application
            // by shift slug (works once it's approved server-side).
            getMyApplications()
              .then((list) => {
                const match = list.find((sa) => sa.shift.id === app.shiftId);
                if (match) return submitReflection(match.id, reflection);
              })
              .catch(() => {});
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
  const s = liveShiftById(app.shiftId);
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
  const s = liveShiftById(app?.shiftId);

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

// ─── My Applications ─────────────────────────────────────────────────────────

const APP_STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  approved: 'Approved',
  declined: 'Declined',
};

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
  const localApps = useMyApps();
  // The backend's records are the truth: they carry the real status, and they
  // exist even in a fresh browser where the local demo store is empty.
  const [serverApps, setServerApps] = useState<MyApplication[]>([]);
  useEffect(() => {
    getMyApplications()
      .then(setServerApps)
      .catch(() => {});
  }, []);

  const serverByShift = new Map(serverApps.map((a) => [a.shift.id, a]));
  const localShiftIds = new Set(localApps.map((a) => a.shiftId));

  const rows: ApplicationRow[] = [
    // Local rows (rich demo data), with the server's status when it has one.
    ...localApps.map((a): ApplicationRow => {
      const s = liveShiftById(a.shiftId);
      const remote = serverByShift.get(a.shiftId)?.status;
      const status = remote && APP_STATUS_LABEL[remote] ? remote : a.status;
      return {
        key: a.id,
        shiftId: a.shiftId,
        title: s.title,
        subtitle: `${s.practice} · ${s.location}`,
        day: s.day,
        date: s.date,
        appliedAt: a.appliedAt,
        label: a.completedAt ? 'Completed' : APP_STATUS_LABEL[status],
      };
    }),
    // Server-only rows (e.g. applications made from another browser).
    ...serverApps
      .filter((a) => !localShiftIds.has(a.shift.id))
      .map(
        (a): ApplicationRow => ({
          key: `srv-${a.id}`,
          shiftId: a.shift.id,
          title: a.shift.title,
          subtitle: a.shift.location ?? '',
          day: a.shift.day ?? '',
          date: a.shift.date ?? '',
          appliedAt: new Date(a.applied_at).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
          }),
          label: APP_STATUS_LABEL[a.status] ?? a.status,
        }),
      ),
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title="My Applications" sub="Track everything you've applied to." />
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
                      <Calendar size={12} className="text-gray-400 dark:text-slate-500" /> {r.day} ·{' '}
                      {r.date}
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
