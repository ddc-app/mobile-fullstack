/**
 * Live admin surfaces: the mentor change-request approvals inbox and the
 * student applications desk. Both operate on the shared program stores, so
 * decisions here immediately affect the mentor portal and student Explore.
 */
import { Check, FileEdit, Inbox, X } from 'lucide-react';
import { useState } from 'react';

import { Av, Card, PageTitle, SectionLabel, Tag } from '../components/ui';
import {
  resolveChangeRequest,
  setApplicationStatus,
  useApplications,
  useChangeRequests,
  useLiveShifts,
} from '../lib/program';
import { timeBlockById } from '../lib/shifts';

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

export function AdminApplications() {
  const applications = useApplications();
  const shifts = useLiveShifts();

  const pending = applications.filter((a) => a.status === 'pending');
  const decided = applications.filter((a) => a.status !== 'pending');

  const row = (a: (typeof applications)[number], showActions: boolean) => {
    const shift = shifts.find((s) => s.id === a.shiftId);
    return (
      <Card key={a.id} className="flex flex-col gap-3">
        <div className="flex items-center gap-4">
          <Av initials={a.initials} color={a.color} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="font-bold text-gray-900 dark:text-slate-100">{a.studentName}</p>
              {a.certified ? (
                <Tag label="Certified" tone="green" />
              ) : (
                <Tag label="Not certified" tone="red" />
              )}
            </div>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              {a.grade} · {a.school}
            </p>
            <p className="mt-0.5 text-xs text-gray-400 dark:text-slate-500">
              {shift?.title ?? a.shiftId} · applied {a.appliedAt}
            </p>
          </div>
          {showActions ? (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setApplicationStatus(a.id, 'approved')}
                className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-sm font-bold text-white hover:bg-emerald-600"
              >
                <Check size={14} strokeWidth={3} /> Approve
              </button>
              <button
                type="button"
                onClick={() => setApplicationStatus(a.id, 'declined')}
                className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-gray-100 px-3.5 py-2 text-sm font-bold text-gray-600 hover:bg-gray-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <X size={14} strokeWidth={3} /> Decline
              </button>
            </div>
          ) : (
            <Tag
              label={a.status[0].toUpperCase() + a.status.slice(1)}
              tone={a.status === 'approved' ? 'green' : 'red'}
            />
          )}
        </div>
        {a.answers && a.answers.length > 0 && (
          <details className="rounded-xl bg-gray-50 dark:bg-slate-800/50" open={showActions}>
            <summary className="cursor-pointer px-4 py-2.5 text-xs font-bold tracking-wider text-gray-500 uppercase select-none dark:text-slate-400">
              Application answers ({a.answers.length})
            </summary>
            <div className="flex flex-col gap-3 px-4 pb-4">
              {a.answers.map((ans) => (
                <div key={ans.q}>
                  <p className="text-xs font-bold text-gray-500 dark:text-slate-400">{ans.q}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-gray-700 dark:text-slate-300">
                    {ans.a}
                  </p>
                </div>
              ))}
            </div>
          </details>
        )}
      </Card>
    );
  };

  return (
    <div>
      <PageTitle
        title="Applications"
        sub="Student applications across all shifts. Check certification before approving."
      />
      <SectionLabel>Pending ({pending.length})</SectionLabel>
      <div className="flex flex-col gap-3">
        {pending.length === 0 && (
          <Card className="text-sm text-gray-500 dark:text-slate-400">No pending applications.</Card>
        )}
        {pending.map((a) => row(a, true))}
      </div>
      {decided.length > 0 && (
        <>
          <div className="mt-8">
            <SectionLabel>Decided</SectionLabel>
          </div>
          <div className="flex flex-col gap-2">{decided.map((a) => row(a, false))}</div>
        </>
      )}
    </div>
  );
}
