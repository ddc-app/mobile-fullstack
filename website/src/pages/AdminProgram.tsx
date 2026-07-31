/**
 * Live admin surfaces: the mentor change-request approvals inbox and the
 * student applications desk. Both operate on the shared program stores, so
 * decisions here immediately affect the mentor portal and student Explore.
 */
import { Check, FileEdit, Inbox, X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Av, Card, PageTitle, SectionLabel, Tag, type TagTone } from '../components/ui';
import {
  ApiError,
  getAdminApplications,
  getConsentGaps,
  reviewApplication,
  type AdminApplication,
  type ConsentGap,
} from '../lib/api';
import { resolveChangeRequest, useChangeRequests, useLiveShifts } from '../lib/program';
import { timeBlockById } from '../lib/shifts';

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

const noteCls =
  'rounded-xl bg-gray-100 dark:bg-slate-800 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-slate-100';

// ─── Approvals inbox (mentor change requests) ────────────────────────────────

export function AdminApprovals() {
  const requests = useChangeRequests();
  const shifts = useLiveShifts();
  const [notes, setNotes] = useState<Record<string, string>>({});

  const pending = requests.filter((r) => r.status === 'pending');
  const resolved = requests.filter((r) => r.status !== 'pending');

  const describe = (id: string) => {
    const r = requests.find((x) => x.id === id);
    if (!r) return '';
    const target = shifts.find((s) => s.id === r.shiftId);
    if (r.type === 'cancel') return `Cancel "${target?.title ?? r.shiftTitle}"`;
    if (r.type === 'create') return `New shift: "${r.proposal.title ?? 'Untitled'}"`;
    return `Edit "${target?.title ?? r.shiftTitle}"`;
  };

  return (
    <div>
      <PageTitle
        title="Approvals"
        sub="Mentor-requested schedule changes. Approving applies the change immediately and students see it on Explore."
      />

      <SectionLabel>Pending ({pending.length})</SectionLabel>
      <div className="flex flex-col gap-3">
        {pending.length === 0 && (
          <Card className="flex items-center gap-3 text-sm text-gray-500 dark:text-slate-400">
            <Inbox size={16} /> Nothing waiting on you.
          </Card>
        )}
        {pending.map((r) => (
          <Card key={r.id} className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <FileEdit size={15} className="shrink-0 text-blue-600 dark:text-blue-400" />
                  <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{describe(r.id)}</p>
                </div>
                <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                  {r.mentorName} · sent {r.createdAt}
                </p>
                {r.note && <p className="mt-1.5 text-sm text-gray-600 italic dark:text-slate-300">"{r.note}"</p>}
                {r.type !== 'cancel' && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {r.proposal.title && <Tag label={`Title: ${r.proposal.title}`} tone="blue" />}
                    {r.proposal.day && <Tag label={`${r.proposal.day}`} tone="blue" />}
                    {r.proposal.block && <Tag label={timeBlockById(r.proposal.block).label} tone="blue" />}
                    {r.proposal.date && <Tag label={r.proposal.date} tone="blue" />}
                    {r.proposal.spots != null && <Tag label={`${r.proposal.spots} spots`} tone="blue" />}
                  </div>
                )}
              </div>
              <Tag label="Pending" tone="amber" />
            </div>
            <div className="flex flex-col gap-2 border-t border-gray-100 pt-3 sm:flex-row dark:border-slate-800">
              <input
                value={notes[r.id] ?? ''}
                onChange={(e) => setNotes((n) => ({ ...n, [r.id]: e.target.value }))}
                placeholder="Note to the mentor (optional)"
                className={`${noteCls} flex-1`}
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => resolveChangeRequest(r.id, true, notes[r.id])}
                  className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-600"
                >
                  <Check size={15} strokeWidth={3} /> Approve
                </button>
                <button
                  type="button"
                  onClick={() => resolveChangeRequest(r.id, false, notes[r.id])}
                  className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-gray-100 px-4 py-2 text-sm font-bold text-gray-600 hover:bg-gray-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  <X size={15} strokeWidth={3} /> Reject
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {resolved.length > 0 && (
        <>
          <div className="mt-8">
            <SectionLabel>History</SectionLabel>
          </div>
          <div className="flex flex-col gap-2">
            {resolved.map((r) => (
              <Card key={r.id} className="flex items-center justify-between gap-3 !p-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-gray-700 dark:text-slate-300">{describe(r.id)}</p>
                  <p className="text-xs text-gray-400 dark:text-slate-500">{r.mentorName}</p>
                </div>
                <Tag
                  label={r.status === 'approved' ? 'Approved' : 'Rejected'}
                  tone={r.status === 'approved' ? 'green' : 'red'}
                />
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Applications desk ───────────────────────────────────────────────────────

// A parked approval (minor without valid consent) must read differently from a
// confirmed one: the seat is held, but nobody should walk into a clinic on it.
const STATUS_TAG: Record<string, { label: string; tone: TagTone }> = {
  approved: { label: 'Approved', tone: 'green' },
  awaiting_consent: { label: 'Approved — awaiting parent consent', tone: 'amber' },
  declined: { label: 'Declined', tone: 'red' },
  canceled: { label: 'Canceled', tone: 'gray' },
};

export function AdminApplications() {
  const [serverApps, setServerApps] = useState<AdminApplication[]>([]);
  // null = not loaded (auth error or old backend) — hides the panel rather
  // than showing a falsely-reassuring empty list.
  const [gaps, setGaps] = useState<ConsentGap[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const refresh = () =>
    Promise.all([
      getAdminApplications().then((list) => {
        setServerApps(list);
        setError(null);
      }),
      getConsentGaps().then(setGaps).catch(() => {}),
    ]).catch((e) =>
      setError(
        e instanceof ApiError && e.status === 403
          ? 'Log in with the admin account to see live applications.'
          : 'Could not reach the backend.',
      ),
    );
  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const decide = async (app: AdminApplication, action: 'approve' | 'decline') => {
    setBusyId(app.id);
    setError(null);
    try {
      await reviewApplication(app.id, action);
      await refresh();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Action failed — try again.');
    } finally {
      setBusyId(null);
    }
  };

  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  const pending = serverApps.filter((a) => a.status === 'pending');
  const awaiting = serverApps.filter((a) => a.status === 'awaiting_consent');
  const decided = serverApps.filter(
    (a) => a.status !== 'pending' && a.status !== 'awaiting_consent',
  );

  const row = (a: AdminApplication, showActions: boolean) => (
    <Card key={a.id} className="flex flex-col gap-3">
      <div className="flex items-center gap-4">
        <Av initials={initialsOf(a.student.name)} color="bg-blue-600" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="font-bold text-gray-900 dark:text-slate-100">{a.student.name}</p>
            {/* The server gate only accepts certified students, so this is guaranteed. */}
            <Tag label="Certified" tone="green" />
          </div>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            {a.student.email}
            {a.student.school ? ` · ${a.student.school}` : ''}
          </p>
          <p className="mt-0.5 text-xs text-gray-400 dark:text-slate-500">
            {a.shift.title} · applied {fmtDate(a.applied_at)}
          </p>
        </div>
        {showActions ? (
          <div className="flex gap-2">
            <button
              type="button"
              disabled={busyId === a.id}
              onClick={() => decide(a, 'approve')}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-sm font-bold text-white hover:bg-emerald-600 disabled:opacity-50"
            >
              <Check size={14} strokeWidth={3} /> Approve
            </button>
            <button
              type="button"
              disabled={busyId === a.id}
              onClick={() => decide(a, 'decline')}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-gray-100 px-3.5 py-2 text-sm font-bold text-gray-600 hover:bg-gray-200 disabled:opacity-50 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <X size={14} strokeWidth={3} /> Decline
            </button>
          </div>
        ) : (
          <Tag
            label={STATUS_TAG[a.status]?.label ?? a.status}
            tone={STATUS_TAG[a.status]?.tone ?? 'gray'}
          />
        )}
      </div>
      {a.answers.length > 0 && (
        <details className="rounded-xl bg-gray-50 px-4 py-2.5 dark:bg-slate-800/50">
          <summary className="cursor-pointer text-xs font-bold tracking-wider text-gray-500 uppercase dark:text-slate-400">
            Their answers ({a.answers.length})
          </summary>
          <div className="mt-2 flex flex-col gap-2 pb-1">
            {a.answers.map((ans) => (
              <div key={ans.q}>
                <p className="text-xs font-bold text-gray-700 dark:text-slate-300">{ans.q}</p>
                <p className="text-sm text-gray-600 dark:text-slate-400">{ans.a}</p>
              </div>
            ))}
          </div>
        </details>
      )}
    </Card>
  );

  return (
    <div>
      <PageTitle
        title="Applications"
        sub="Live student applications from the database. Only certified, document-complete students can apply."
      />
      {error && (
        <Card className="mb-4 text-sm font-semibold text-red-600 dark:text-red-400">{error}</Card>
      )}
      <SectionLabel>Pending ({pending.length})</SectionLabel>
      <div className="flex flex-col gap-3">
        {pending.length === 0 && (
          <Card className="text-sm text-gray-500 dark:text-slate-400">No pending applications.</Card>
        )}
        {pending.map((a) => row(a, true))}
      </div>
      {awaiting.length > 0 && (
        <>
          <div className="mt-8">
            <SectionLabel>Approved — awaiting parent consent ({awaiting.length})</SectionLabel>
          </div>
          <p className="mb-3 text-xs text-gray-500 dark:text-slate-400">
            Seats are held for these students, but the placement isn't confirmed until a valid
            parent consent form is on file.
          </p>
          <div className="flex flex-col gap-2">{awaiting.map((a) => row(a, false))}</div>
        </>
      )}
      {decided.length > 0 && (
        <>
          <div className="mt-8">
            <SectionLabel>Decided</SectionLabel>
          </div>
          <div className="flex flex-col gap-2">{decided.map((a) => row(a, false))}</div>
        </>
      )}
      {gaps !== null && (
        <>
          <div className="mt-8">
            <SectionLabel>Consent gaps ({gaps.length})</SectionLabel>
          </div>
          <p className="mb-3 text-xs text-gray-500 dark:text-slate-400">
            Confirmed placements held by minors with no currently-valid parent consent on file.
            This list must be empty before anyone walks into a clinic.
          </p>
          {gaps.length === 0 ? (
            <Card className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              No gaps — every approved minor has a valid consent form on file.
            </Card>
          ) : (
            <div className="flex flex-col gap-2">
              {gaps.map((g) => (
                <Card key={g.application_id} className="flex items-center justify-between gap-3 !p-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-gray-900 dark:text-slate-100">
                      {g.student_name}
                      <span className="ml-2 font-normal text-gray-500 dark:text-slate-400">
                        {g.student_email}
                      </span>
                    </p>
                    <p className="text-xs text-gray-400 dark:text-slate-500">
                      {g.shift_title}
                      {g.shift_date ? ` · ${g.shift_date}` : ''}
                    </p>
                  </div>
                  <Tag label="No valid consent" tone="red" />
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
