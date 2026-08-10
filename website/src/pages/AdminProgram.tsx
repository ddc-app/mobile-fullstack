/**
 * Admin surfaces backed by the API: the student applications desk (with the
 * consent-gaps panel and the health-record review queue). The change-request
 * approvals inbox is a placeholder until that feature gets a backend.
 */
import { Calendar, Check, ExternalLink, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { Av, Card, PageTitle, SectionLabel, Tag, type TagTone } from '../components/ui';
import { BookingsCalendar, type CalendarChip } from '../components/BookingsCalendar';
import { bucketOf } from '../components/MyCalendar';
import { FilterDropdown } from './Explore';
import {
  ApiError,
  adminSendPacket,
  formatPickedDates,
  getAdminStudent,
  getAdminApplications,
  getAdminHealthQueue,
  getConsentGaps,
  reviewApplication,
  reviewHealthUpload,
  type AdminApplication,
  type AdminHealthUpload,
  type AdminStudentDetail,
  type ConsentGap,
} from '../lib/api';


const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

// ─── Approvals inbox (no backend yet — honest, not fake) ────────────────────

export function AdminApprovals() {
  return (
    <div>
      <PageTitle title="Approvals" sub="Mentor-requested schedule changes." />
      <Card className="!p-8 text-center">
        <p className="text-sm font-semibold text-gray-700 dark:text-slate-300">
          Mentor change requests aren&apos;t online yet.
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm text-gray-500 dark:text-slate-400">
          When mentors can propose schedule changes from their portal, they&apos;ll land here for
          your decision. Until then, shift edits go through Post a Slot or the database.
        </p>
      </Card>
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
  missed: { label: 'Missed', tone: 'red' },
};

/** The shift day is behind us — the only time a no-show can be recorded.
 * ISO strings compare correctly; the server enforces the same rule. */
function shiftDayPassed(a: AdminApplication): boolean {
  const dates = a.shift.requested_dates;
  if (!dates.length) return false;
  return dates[dates.length - 1] < new Date().toLocaleDateString('en-CA');
}

/** The student record behind a row: age, what they've already signed, and the
 *  packet state of every placement. This is the set of facts that decides
 *  whether a missing packet is a problem or correct — an adult with HIPAA on
 *  file owes nothing, a minor without a parent email cannot be sent one — and
 *  none of it appears on the application row itself. */
function StudentDetailPanel({ studentId, onClose }: { studentId: number; onClose: () => void }) {
  const [data, setData] = useState<AdminStudentDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setData(null);
    setError(null);
    getAdminStudent(studentId)
      .then(setData)
      .catch(() => setError('Could not load this student.'));
  }, [studentId]);

  const hasHipaa = !!data?.documents.some((d) => d.kind === 'hipaa');

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="font-display text-lg font-bold text-gray-900 dark:text-slate-100">
              {data?.name ?? 'Loading…'}
            </p>
            {data && (
              <p className="text-xs text-gray-500 dark:text-slate-400">
                {data.email}
                {data.school ? ` · ${data.school}` : ''}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        {error && <Card className="text-sm text-red-600">{error}</Card>}

        {data && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap gap-2">
              <Tag
                label={data.is_minor ? `Minor — age ${data.age ?? '?'}` : `Adult — age ${data.age ?? '?'}`}
                tone={data.is_minor ? 'amber' : 'blue'}
              />
              <Tag label={data.certified ? 'Certified' : 'Not certified'} tone={data.certified ? 'green' : 'gray'} />
              <Tag label={hasHipaa ? 'HIPAA on file' : 'No HIPAA'} tone={hasHipaa ? 'green' : 'gray'} />
            </div>

            {/* Why a packet can't be sent, when that's the reason. */}
            {data.is_minor && !data.parent_email && (
              <Card className="border-amber-300 text-sm text-amber-700 dark:text-amber-400">
                No parent contact on file — a consent packet cannot be sent until the student
                adds one.
              </Card>
            )}
            {data.is_minor && data.parent_email && (
              <div>
                <SectionLabel>Parent / guardian</SectionLabel>
                <p className="mt-1 text-sm text-gray-700 dark:text-slate-300">
                  {data.parent_name} · {data.parent_email}
                </p>
              </div>
            )}

            <div>
              <SectionLabel>Documents ({data.documents.length})</SectionLabel>
              <div className="mt-2 flex flex-col gap-1.5">
                {data.documents.length === 0 && (
                  <p className="text-sm text-gray-500 dark:text-slate-400">Nothing signed yet.</p>
                )}
                {data.documents.map((d, i) => (
                  <p key={i} className="text-sm text-gray-700 dark:text-slate-300">
                    <span className="font-semibold">{d.kind.replace('_', ' ')}</span>
                    {d.opportunity_id ? ' · this placement only' : ' · program-wide'}
                    {d.valid_until ? ` · expires ${d.valid_until}` : ''}
                  </p>
                ))}
              </div>
            </div>

            <div>
              <SectionLabel>Placements ({data.placements.length})</SectionLabel>
              <div className="mt-2 flex flex-col gap-2">
                {data.placements.map((pl) => (
                  <Card key={pl.id} className="!p-3">
                    <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                      {pl.shift_title}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500 dark:text-slate-400">
                      {pl.requested_dates.length
                        ? formatPickedDates(pl.requested_dates)
                        : 'no dates'}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Tag
                        label={STATUS_TAG[pl.status]?.label ?? pl.status}
                        tone={STATUS_TAG[pl.status]?.tone ?? 'gray'}
                      />
                      {pl.envelope ? (
                        <Tag
                          label={`Packet: ${pl.envelope.status.replace('_', ' ')}${
                            pl.envelope.signer_email ? ' (parent)' : ''
                          }`}
                          tone={pl.envelope.status === 'completed' ? 'green' : 'blue'}
                        />
                      ) : (
                        <Tag label="No packet" tone="gray" />
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminApplications() {
  const [serverApps, setServerApps] = useState<AdminApplication[]>([]);
  // null = not loaded (auth error or old backend) — hides the panel rather
  // than showing a falsely-reassuring empty list.
  const [gaps, setGaps] = useState<ConsentGap[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [openStudent, setOpenStudent] = useState<number | null>(null);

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

  const decide = async (app: AdminApplication, action: 'approve' | 'decline' | 'missed') => {
    // Declining a placement that already holds a seat is destructive and easy
    // to misclick on a long list — name the student and the shift, so the
    // confirmation is about THIS row rather than a generic "are you sure".
    if (action === 'decline' && app.status !== 'pending') {
      const when = app.shift.requested_dates.length
        ? ` on ${formatPickedDates(app.shift.requested_dates)}`
        : '';
      if (
        !window.confirm(
          `Decline ${app.student.name}'s placement — ${app.shift.title}${when}?\n\n` +
            'This frees the seat. They can apply again, but the dates may be taken by then.',
        )
      ) {
        return;
      }
    }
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

  const sendPacket = async (app: AdminApplication) => {
    setBusyId(app.id);
    setError(null);
    try {
      await adminSendPacket(app.id);
      await refresh();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not send the packet.');
    } finally {
      setBusyId(null);
    }
  };

  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  // One search across every group. Finding a named student was the last thing
  // that still needed the API — the desk groups by status, so a student whose
  // row sits under "decided" is otherwise a scroll-and-squint job.
  const needle = search.trim().toLowerCase();
  const matches = (a: AdminApplication) =>
    !needle ||
    a.student.name.toLowerCase().includes(needle) ||
    a.student.email.toLowerCase().includes(needle) ||
    a.shift.title.toLowerCase().includes(needle);

  const visible = serverApps.filter(matches);
  const pending = visible.filter((a) => a.status === 'pending');
  const awaiting = visible.filter((a) => a.status === 'awaiting_consent');
  const decided = visible.filter(
    (a) => a.status !== 'pending' && a.status !== 'awaiting_consent',
  );

  const row = (a: AdminApplication, showActions: boolean) => (
    <Card key={a.id} className="flex flex-col gap-3">
      <div className="flex items-center gap-4">
        <Av initials={initialsOf(a.student.name)} color="bg-blue-600" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOpenStudent(a.student.id)}
              className="cursor-pointer font-bold text-gray-900 hover:text-blue-600 hover:underline dark:text-slate-100 dark:hover:text-blue-400"
            >
              {a.student.name}
            </button>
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
          {/* What the reviewer is actually approving: specific days at a
              specific site, not just "this offering". */}
          {a.shift.requested_dates.length > 0 && (
            <p className="mt-1 flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400">
              <Calendar size={12} /> {formatPickedDates(a.shift.requested_dates)}
            </p>
          )}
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
          <div className="flex items-center gap-2">
            {/* Packet state belongs on APPROVED rows too, not just parked ones.
                `awaiting_consent` is a minors-only status — an adult's packet
                (student + practice, HIPAA) rides alongside a normal approval,
                so gating this on awaiting_consent hid both the status and the
                send button for every adult, leaving no way to send theirs
                without the API. */}
            {(a.status === 'awaiting_consent' || a.status === 'approved') && (
              <>
                {/* "Not sent" is only alarming for a parked minor, where the
                    packet is definitely owed. An approved adult who already has
                    HIPAA on file owes nothing, and the row can't tell the
                    difference — so it stays quiet rather than crying wolf. */}
                {(a.consent_packet || a.status === 'awaiting_consent') && (
                  <Tag
                    label={
                      a.consent_packet
                        ? `Packet: ${a.consent_packet.replace('_', ' ')}`
                        : 'Packet not sent'
                    }
                    tone={
                      a.consent_packet === 'completed'
                        ? 'green'
                        : a.consent_packet === 'declined' || a.consent_packet === 'expired'
                          ? 'red'
                          : a.consent_packet
                            ? 'blue'
                            : 'amber'
                    }
                  />
                )}
                {(!a.consent_packet ||
                  ['declined', 'voided', 'expired'].includes(a.consent_packet)) && (
                  <button
                    type="button"
                    disabled={busyId === a.id}
                    onClick={() => sendPacket(a)}
                    className="cursor-pointer rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-600 hover:bg-blue-100 disabled:opacity-50 dark:bg-blue-950/40 dark:text-blue-400 dark:hover:bg-blue-950/60"
                  >
                    {busyId === a.id ? 'Sending…' : 'Send packet'}
                  </button>
                )}
              </>
            )}
            {/* A held seat can still be given up: consent fell through, the
                student withdrew, a date clashed. The endpoint frees the seat
                from any non-declined state, so the only rows without this are
                the ones already terminal. */}
            {(a.status === 'approved' || a.status === 'awaiting_consent') && (
              <button
                type="button"
                disabled={busyId === a.id}
                onClick={() => decide(a, 'decline')}
                className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-gray-100 px-3.5 py-2 text-xs font-bold text-gray-600 hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-red-950/40 dark:hover:text-red-400"
              >
                <X size={13} strokeWidth={3} /> Decline
              </button>
            )}
            {/* No-show, recordable only once the day has passed. */}
            {(a.status === 'approved' || a.status === 'awaiting_consent') &&
              shiftDayPassed(a) && (
                <button
                  type="button"
                  disabled={busyId === a.id}
                  onClick={() => decide(a, 'missed')}
                  className="cursor-pointer rounded-xl bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100 disabled:opacity-50 dark:bg-red-950/40 dark:text-red-400 dark:hover:bg-red-950/60"
                >
                  Mark missed
                </button>
              )}
            <Tag
              label={STATUS_TAG[a.status]?.label ?? a.status}
              tone={STATUS_TAG[a.status]?.tone ?? 'gray'}
            />
          </div>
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
      {openStudent !== null && (
        <StudentDetailPanel studentId={openStudent} onClose={() => setOpenStudent(null)} />
      )}
      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by student name, email, or shift…"
        className="mb-4 w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-400 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
      />
      {needle && visible.length === 0 && (
        <Card className="mb-4 text-sm text-gray-500 dark:text-slate-400">
          No applications match &ldquo;{search}&rdquo;.
        </Card>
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
      <AdminHealthQueue />
    </div>
  );
}


// ─── Health record review queue ─────────────────────────────────────────────
// The file itself is never proxied through our API: the reviewer opens it in
// Google Drive under their own Workspace login. Accepting is a judgement about
// a document a human has actually read.

export function AdminHealthQueue() {
  const [rows, setRows] = useState<AdminHealthUpload[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  // The record being rejected, and the reason. The server 422s on an empty
  // note, so the button stays disabled until there is one.
  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [note, setNote] = useState('');

  const refresh = () =>
    getAdminHealthQueue(true)
      .then((list) => {
        setRows(list);
        setError(null);
      })
      .catch((e) => {
        setRows(null);
        setError(
          e instanceof ApiError && e.status === 403
            ? 'Log in with the admin account to review health records.'
            : e instanceof ApiError
              ? e.message
              : 'Could not reach the backend.',
        );
      });

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const decide = async (row: AdminHealthUpload, accept: boolean, reason?: string) => {
    setBusyId(row.id);
    setError(null);
    try {
      await reviewHealthUpload(row.id, accept, reason);
      setRejectingId(null);
      setNote('');
      await refresh();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'The review could not be saved.');
    } finally {
      setBusyId(null);
    }
  };

  const fmtWhen = (iso: string) =>
    new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const fmtSize = (bytes: number) =>
    bytes >= 1024 * 1024
      ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.max(1, Math.round(bytes / 1024))} KB`;

  return (
    <>
      <div className="mt-8">
        <SectionLabel>Health records awaiting review{rows ? ` (${rows.length})` : ''}</SectionLabel>
      </div>
      <p className="mb-3 text-xs leading-relaxed text-gray-500 dark:text-slate-400">
        Open each document in Google Drive — you sign in with your own Workspace account and the
        file never passes through this site. A student is only cleared once every record here is
        accepted.
      </p>
      {error && (
        <Card className="mb-3 text-sm font-semibold text-red-600 dark:text-red-400">{error}</Card>
      )}
      {rows && rows.length === 0 && (
        <Card className="text-sm text-gray-500 dark:text-slate-400">
          Nothing waiting — every uploaded record has been reviewed.
        </Card>
      )}
      <div className="flex flex-col gap-2">
        {(rows ?? []).map((r) => (
          <Card key={r.id} className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <Av initials={initialsOf(r.student_name || '?')} color="bg-teal-600" size="sm" />
              <div className="min-w-0 flex-1">
                <p className="font-bold text-gray-900 dark:text-slate-100">
                  {r.student_name || `Student #${r.student_id}`}
                  <span className="ml-2 text-sm font-normal text-gray-500 dark:text-slate-400">
                    {r.requirement_name}
                  </span>
                </p>
                <p className="text-xs text-gray-400 dark:text-slate-500">
                  {r.file_name} · {fmtSize(r.size_bytes)} · uploaded {fmtWhen(r.uploaded_at)}
                </p>
              </div>
              <a
                href={r.view_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-600 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-400 dark:hover:bg-blue-950/60"
              >
                <ExternalLink size={13} /> Open in Google Drive
              </a>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={busyId === r.id}
                  onClick={() => decide(r, true)}
                  className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-sm font-bold text-white hover:bg-emerald-600 disabled:opacity-50"
                >
                  <Check size={14} strokeWidth={3} /> Accept
                </button>
                <button
                  type="button"
                  disabled={busyId === r.id}
                  onClick={() => {
                    setRejectingId(rejectingId === r.id ? null : r.id);
                    setNote('');
                  }}
                  className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-gray-100 px-3.5 py-2 text-sm font-bold text-gray-600 hover:bg-gray-200 disabled:opacity-50 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  <X size={14} strokeWidth={3} /> Reject
                </button>
              </div>
            </div>
            {rejectingId === r.id && (
              <div className="rounded-xl bg-gray-50 p-3 dark:bg-slate-800/50">
                <label
                  htmlFor={`reject-note-${r.id}`}
                  className="text-xs font-bold text-gray-700 dark:text-slate-300"
                >
                  Why is it rejected? The student sees this, and it's the only thing telling them
                  what to redo.
                </label>
                <textarea
                  id={`reject-note-${r.id}`}
                  rows={2}
                  maxLength={1000}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. The titer is qualitative — we need numerical values."
                  className="mt-2 w-full rounded-xl border border-gray-200 bg-white p-2.5 text-sm text-gray-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    disabled={busyId === r.id || !note.trim()}
                    onClick={() => decide(r, false, note.trim())}
                    className="cursor-pointer rounded-xl bg-red-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {busyId === r.id ? 'Saving…' : 'Send rejection'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRejectingId(null);
                      setNote('');
                    }}
                    className="cursor-pointer rounded-xl bg-gray-100 px-3.5 py-2 text-xs font-bold text-gray-600 hover:bg-gray-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>
    </>
  );
}

// ─── Admin schedule: every student's booked days, on one calendar ────────────

const STATUS_OPTIONS = [
  { id: 'pending', name: 'Pending' },
  { id: 'approved', name: 'Approved' },
  { id: 'completed', name: 'Completed' },
  { id: 'missed', name: 'Missed' },
];

export function AdminSchedule() {
  const [apps, setApps] = useState<AdminApplication[]>([]);
  const [locs, setLocs] = useState<string[]>([]);
  const [statuses, setStatuses] = useState<string[]>([]);

  useEffect(() => {
    getAdminApplications().then(setApps).catch(() => {});
  }, []);

  const locationOptions = useMemo(() => {
    const names = new Set<string>();
    apps.forEach((a) => a.shift.location && names.add(a.shift.location));
    return [...names].sort().map((n) => ({ id: n, name: n }));
  }, [apps]);

  const toggleIn = (set: (fn: (s: string[]) => string[]) => void) => (id: string) =>
    set((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const chips = useMemo(() => {
    const out: Record<string, CalendarChip[]> = {};
    for (const a of apps) {
      // The admin payload has no hours-verified flag, so "completed" can't be
      // derived here — verified placements show as approved. Declined and
      // canceled aren't on anyone's schedule.
      const bucket = bucketOf(a.status, false);
      if (bucket === null) continue;
      if (statuses.length && !statuses.includes(bucket)) continue;
      if (locs.length && a.shift.location && !locs.includes(a.shift.location)) continue;
      for (const iso of a.shift.requested_dates) {
        (out[iso] ??= []).push({
          text: `${a.student.name} — ${a.shift.title}`,
          bucket,
          tooltip: `${STATUS_TAG[a.status]?.label ?? a.status} · ${a.student.name} · ${a.shift.title}`,
        });
      }
    }
    return out;
  }, [apps, statuses, locs]);

  return (
    <div>
      <PageTitle
        title="Schedule"
        sub="Every booked shadowing day across all students. Hover a chip for details."
      />
      <BookingsCalendar
        entries={chips}
        header={
          <div className="flex flex-wrap gap-2">
            <FilterDropdown
              label="Status"
              options={STATUS_OPTIONS.filter((o) => o.id !== 'completed')}
              selected={statuses}
              onToggle={toggleIn(setStatuses)}
              onClear={() => setStatuses([])}
            />
            <FilterDropdown
              label="Location"
              options={locationOptions}
              selected={locs}
              onToggle={toggleIn(setLocs)}
              onClear={() => setLocs([])}
            />
          </div>
        }
      />
    </div>
  );
}
