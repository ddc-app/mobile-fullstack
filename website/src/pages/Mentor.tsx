/**
 * The mentor portal, on real data: the logged-in mentor's own shifts,
 * applicants (with their application answers), hours sign-off, and Q&A inbox.
 * Nothing here is seeded or hardcoded — every row is theirs, from the API.
 */
import { Award, Calendar, CalendarDays, Check, Inbox, MessageCircle, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { BookingsCalendar, type CalendarChip } from '../components/BookingsCalendar';
import { bucketOf } from '../components/MyCalendar';
import { Av, Btn, Card, PageTitle, SectionLabel, Tag } from '../components/ui';
import {
  APPLICATION_STATUS_LABEL,
  ApiError,
  answerQuestion,
  formatPickedDates,
  getMentorApplicants,
  getMentorInbox,
  getMentorMe,
  getMentorShifts,
  verifyApplicationHours,
  type MentorApplicant,
  type MentorMe,
  type MentorShift,
  type Question,
} from '../lib/api';
import { timeBlockById, type TimeBlockId } from '../lib/shifts';
import { useUser } from '../lib/user';

const initialsOf = (name: string) =>
  name
    .replace(/^Dr\.?\s+/i, '')
    .split(/[\s,]+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase() || 'M';

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

const STATUS_TONE: Record<string, 'green' | 'amber' | 'red' | 'gray'> = {
  approved: 'green',
  awaiting_consent: 'amber',
  pending: 'amber',
  declined: 'red',
  canceled: 'gray',
};

function useMentorData() {
  const [shifts, setShifts] = useState<MentorShift[] | null>(null);
  const [applicants, setApplicants] = useState<MentorApplicant[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    Promise.all([getMentorShifts(), getMentorApplicants()])
      .then(([s, a]) => {
        setShifts(s);
        setApplicants(a);
      })
      .catch((e) =>
        setError(
          e instanceof ApiError && e.status === 403
            ? 'This page needs a mentor login.'
            : 'Could not reach the backend.',
        ),
      );
  }, []);
  return { shifts, applicants, error, setApplicants };
}

const Err = ({ msg }: { msg: string }) => (
  <Card className="text-sm font-semibold text-red-600 dark:text-red-400">{msg}</Card>
);
const Loading = () => (
  <Card className="text-sm text-gray-500 dark:text-slate-400">Loading…</Card>
);

// ─── My Shifts (dashboard) ───────────────────────────────────────────────────

export function MentorShifts() {
  const user = useUser();
  const { shifts, applicants, error } = useMentorData();

  if (error) return <Err msg={error} />;
  if (!shifts || !applicants) return <Loading />;

  const pending = applicants.filter((a) => a.status === 'pending').length;
  const hosted = applicants.filter((a) => a.hours_verified).length;

  return (
    <div>
      <PageTitle
        title={`Welcome back, ${user?.name ?? 'Mentor'}`}
        sub="Your shifts and the students on them."
      />
      <div className="grid grid-cols-3 gap-4">
        {[
          { icon: CalendarDays, label: 'Your shifts', v: shifts.length },
          { icon: Users, label: 'Pending applicants', v: pending },
          { icon: Award, label: 'Students hosted', v: hosted },
        ].map(({ icon: Icon, label, v }) => (
          <Card key={label} className="flex flex-col items-center gap-1">
            <Icon size={16} className="text-teal-600 dark:text-teal-400" />
            <span className="text-3xl font-extrabold text-teal-700 dark:text-teal-400">{v}</span>
            <span className="text-xs font-medium text-gray-500 dark:text-slate-400">{label}</span>
          </Card>
        ))}
      </div>

      <div className="mt-8">
        <SectionLabel>Your shifts</SectionLabel>
        {shifts.length === 0 ? (
          <Card className="text-sm text-gray-500 dark:text-slate-400">
            No shifts are assigned to you yet. The program admin posts shifts and picks the
            mentor — yours will appear here.
          </Card>
        ) : (
          <div className="flex flex-col gap-3">
            {shifts.map((s) => (
              <Card key={s.slug} className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-bold text-gray-900 dark:text-slate-100">{s.title}</p>
                    {s.status !== 'published' && <Tag label="Draft" tone="gray" />}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-slate-400">
                    {[
                      s.day,
                      s.date,
                      s.block ? timeBlockById(s.block as TimeBlockId).hours : null,
                      s.location,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-bold text-teal-700 dark:text-teal-400">
                  {s.seats_held}/{s.spots_total}
                  <span className="ml-1 text-xs font-medium text-gray-400 dark:text-slate-500">
                    filled
                  </span>
                </span>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Applicants ──────────────────────────────────────────────────────────────

function ApplicantCard({ a }: { a: MentorApplicant }) {
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center gap-4">
        <Av initials={initialsOf(a.student_name)} color="bg-teal-600" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="font-bold text-gray-900 dark:text-slate-100">{a.student_name}</p>
            {a.certified && <Tag label="Certified" tone="green" />}
          </div>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            {[a.student_grade ? `Grade ${a.student_grade}` : null, a.student_school]
              .filter(Boolean)
              .join(' · ')}
          </p>
          <p className="mt-0.5 text-xs text-gray-400 dark:text-slate-500">
            {a.shift_title} · applied {fmtDate(a.applied_at)}
          </p>
          {a.requested_dates.length > 0 && (
            <p className="mt-1 flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400">
              <Calendar size={12} /> Wants {formatPickedDates(a.requested_dates)}
            </p>
          )}
        </div>
        <Tag
          label={APPLICATION_STATUS_LABEL[a.status] ?? a.status}
          tone={STATUS_TONE[a.status] ?? 'gray'}
        />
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
}

export function MentorApplicants() {
  const { applicants, error } = useMentorData();
  if (error) return <Err msg={error} />;
  if (!applicants) return <Loading />;

  const pending = applicants.filter((a) => a.status === 'pending');
  const rest = applicants.filter((a) => a.status !== 'pending');

  return (
    <div>
      <PageTitle
        title="Applicants"
        sub="Students who applied to your shifts. The program admin makes the final call on approvals."
      />
      <SectionLabel>Awaiting the admin&apos;s decision ({pending.length})</SectionLabel>
      <div className="flex flex-col gap-3">
        {pending.length === 0 && (
          <Card className="flex items-center gap-3 text-sm text-gray-500 dark:text-slate-400">
            <Inbox size={16} /> No pending applications right now.
          </Card>
        )}
        {pending.map((a) => (
          <ApplicantCard key={a.application_id} a={a} />
        ))}
      </div>
      {rest.length > 0 && (
        <>
          <div className="mt-8">
            <SectionLabel>Decided</SectionLabel>
          </div>
          <div className="flex flex-col gap-3">
            {rest.map((a) => (
              <ApplicantCard key={a.application_id} a={a} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── My Students (roster + hours sign-off) ───────────────────────────────────

export function MentorStudents() {
  const { applicants, error, setApplicants } = useMentorData();
  const [hoursDraft, setHoursDraft] = useState<Record<number, string>>({});
  const [busyId, setBusyId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  if (error) return <Err msg={error} />;
  if (!applicants) return <Loading />;

  const roster = applicants.filter(
    (a) => a.status === 'approved' || a.status === 'awaiting_consent',
  );

  const verify = async (a: MentorApplicant) => {
    const hours = Number(hoursDraft[a.application_id] ?? '4');
    if (!hours || hours <= 0) return;
    setBusyId(a.application_id);
    setActionError(null);
    try {
      const updated = await verifyApplicationHours(a.application_id, hours);
      setApplicants((list) =>
        (list ?? []).map((x) => (x.application_id === updated.application_id ? updated : x)),
      );
    } catch (e) {
      setActionError(e instanceof ApiError ? e.message : 'Could not verify — try again.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <PageTitle
        title="My Students"
        sub="Everyone holding a seat on your shifts. Sign off hours after the shift happens."
      />
      {actionError && (
        <Card className="mb-4 text-sm font-semibold text-red-600 dark:text-red-400">
          {actionError}
        </Card>
      )}
      {roster.length === 0 ? (
        <Card className="text-sm text-gray-500 dark:text-slate-400">
          No students on your shifts yet — approved applicants appear here.
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {roster.map((a) => (
            <Card key={a.application_id} className="flex flex-col gap-3">
              <div className="flex items-center gap-4">
                <Av initials={initialsOf(a.student_name)} color="bg-teal-600" />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-gray-900 dark:text-slate-100">{a.student_name}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">
                    {a.shift_title}
                    {a.requested_dates.length
                      ? ` · ${formatPickedDates(a.requested_dates)}`
                      : a.shift_date
                        ? ` · ${a.shift_date}`
                        : ''}
                  </p>
                </div>
                {a.hours_verified ? (
                  <Tag label={`${a.hours_earned}h verified`} tone="green" />
                ) : a.status === 'awaiting_consent' ? (
                  <Tag label="Awaiting parent consent" tone="amber" />
                ) : (
                  <div className="flex items-center gap-2">
                    <input
                      value={hoursDraft[a.application_id] ?? '4'}
                      onChange={(e) =>
                        setHoursDraft((d) => ({ ...d, [a.application_id]: e.target.value }))
                      }
                      inputMode="decimal"
                      aria-label="Hours"
                      className="w-14 rounded-lg bg-gray-100 px-2 py-1.5 text-center text-sm font-bold outline-none focus:ring-2 focus:ring-teal-500 dark:bg-slate-800"
                    />
                    <button
                      type="button"
                      disabled={busyId === a.application_id}
                      onClick={() => verify(a)}
                      className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-50"
                    >
                      <Check size={14} strokeWidth={3} /> Verify hours
                    </button>
                  </div>
                )}
              </div>
              {a.reflection && (
                <div className="rounded-xl bg-gray-50 px-4 py-3 dark:bg-slate-800/50">
                  <p className="text-xs font-bold tracking-wider text-gray-500 uppercase dark:text-slate-400">
                    Their reflection
                  </p>
                  <p className="mt-1 text-sm text-gray-600 italic dark:text-slate-400">
                    “{a.reflection}”
                  </p>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Requests (no backend yet — honest, not fake) ────────────────────────────

export function MentorRequests() {
  return (
    <div>
      <PageTitle title="Requests" sub="Propose schedule changes for your shifts." />
      <Card className="!p-8 text-center">
        <p className="text-sm font-semibold text-gray-700 dark:text-slate-300">
          Schedule change requests aren&apos;t online yet.
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm text-gray-500 dark:text-slate-400">
          For now, email the program admin to move or cancel a shift — this page will handle it
          once the feature ships.
        </p>
      </Card>
    </div>
  );
}

// ─── Questions inbox ─────────────────────────────────────────────────────────

export function MentorQuestions() {
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    getMentorInbox()
      .then(setQuestions)
      .catch((e) =>
        setError(
          e instanceof ApiError && e.status === 403
            ? 'This page needs a mentor login.'
            : 'Could not reach the backend.',
        ),
      );
  }, []);

  const send = async (q: Question) => {
    const text = (drafts[q.id] ?? '').trim();
    if (!text) return;
    setBusyId(q.id);
    try {
      const updated = await answerQuestion(q.id, text);
      setQuestions((list) =>
        (list ?? []).map((x) =>
          x.id === q.id
            ? { ...updated, student_name: q.student_name, student_school: q.student_school }
            : x,
        ),
      );
    } catch {
      // leave the draft; the mentor can retry
    } finally {
      setBusyId(null);
    }
  };

  if (error) return <Err msg={error} />;
  if (!questions) return <Loading />;

  const open = questions.filter((q) => !q.answered_at);
  const answered = questions.filter((q) => q.answered_at);

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle
        title="Questions"
        sub="Students in the program can ask you about your work. Short, honest answers land best."
      />
      <SectionLabel>Waiting on you ({open.length})</SectionLabel>
      <div className="flex flex-col gap-3">
        {open.length === 0 && (
          <Card className="flex items-center gap-3 text-sm text-gray-500 dark:text-slate-400">
            <MessageCircle size={16} /> Nothing waiting — new questions land here.
          </Card>
        )}
        {open.map((q) => (
          <Card key={q.id} className="flex flex-col gap-3">
            <div>
              <p className="text-sm font-bold text-gray-900 dark:text-slate-100">
                {q.student_name}
                <span className="ml-2 text-xs font-medium text-gray-400 dark:text-slate-500">
                  {q.student_school ?? ''} · {fmtDate(q.asked_at)}
                </span>
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-gray-700 dark:text-slate-300">
                {q.text}
              </p>
            </div>
            <div className="flex flex-col gap-2 border-t border-gray-100 pt-3 sm:flex-row dark:border-slate-800">
              <input
                value={drafts[q.id] ?? ''}
                onChange={(e) => setDrafts((d) => ({ ...d, [q.id]: e.target.value }))}
                onKeyDown={(e) => e.key === 'Enter' && send(q)}
                placeholder="Write your answer…"
                className="flex-1 rounded-xl bg-gray-100 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-500 dark:bg-slate-800"
              />
              <Btn label={busyId === q.id ? 'Sending…' : 'Answer'} onClick={() => send(q)} />
            </div>
          </Card>
        ))}
      </div>
      {answered.length > 0 && (
        <>
          <div className="mt-8">
            <SectionLabel>Answered</SectionLabel>
          </div>
          <div className="flex flex-col gap-2">
            {answered.map((q) => (
              <Card key={q.id} className="!p-4">
                <p className="text-sm font-semibold text-gray-700 dark:text-slate-300">{q.text}</p>
                <p className="mt-1 text-xs text-gray-400 dark:text-slate-500">
                  {q.student_name} · asked {fmtDate(q.asked_at)}
                </p>
                <p className="mt-2 rounded-xl bg-teal-50 px-3 py-2 text-sm text-teal-900 dark:bg-teal-950/30 dark:text-teal-200">
                  {q.answer}
                </p>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── My Profile ──────────────────────────────────────────────────────────────

export function MentorMyProfile() {
  const [me, setMe] = useState<MentorMe | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    getMentorMe()
      .then(setMe)
      .catch((e) =>
        setError(
          e instanceof ApiError && e.status === 403
            ? 'This page needs a mentor login.'
            : 'Could not reach the backend.',
        ),
      );
  }, []);

  if (error) return <Err msg={error} />;
  if (!me) return <Loading />;

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title="My Profile" />
      <Card className="!p-8">
        <div className="flex items-center gap-4">
          <Av initials={initialsOf(me.full_name)} size="xl" color="bg-teal-600" />
          <div>
            <p className="text-lg font-extrabold text-gray-900 dark:text-slate-100">
              {me.full_name}
            </p>
            <p className="text-sm font-semibold text-teal-700 dark:text-teal-400">{me.role_title}</p>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              {[me.default_practice ?? 'Digestive Disease Care', me.default_location]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-2 text-sm">
          <div className="flex justify-between border-b border-gray-100 py-2 dark:border-slate-800">
            <span className="text-gray-500 dark:text-slate-400">Login email</span>
            <span className="font-semibold text-gray-900 dark:text-slate-100">{me.email}</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-gray-500 dark:text-slate-400">Directory listing</span>
            <span className="font-semibold text-gray-900 dark:text-slate-100">
              Visible to students (no email shown)
            </span>
          </div>
        </div>
        <p className="mt-4 rounded-xl bg-gray-50 px-4 py-3 text-xs leading-relaxed text-gray-500 dark:bg-slate-800/50 dark:text-slate-400">
          To change your password, log out and use “Forgot password” with your login email. Profile
          details (role, site) are managed by the program admin.
        </p>
      </Card>
    </div>
  );
}


// ─── Mentor schedule: their students' booked days ────────────────────────────

export function MentorSchedule() {
  const [applicants, setApplicants] = useState<MentorApplicant[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    getMentorApplicants()
      .then(setApplicants)
      .finally(() => setLoaded(true));
  }, []);

  // Scope is the server's: /mentor/applicants only returns applications on
  // shifts linked to THIS mentor, so the calendar can't leak anyone else's.
  const chips = useMemo(() => {
    const out: Record<string, CalendarChip[]> = {};
    for (const a of applicants) {
      const bucket = bucketOf(a.status, a.hours_verified);
      if (bucket === null) continue;
      for (const iso of a.requested_dates) {
        (out[iso] ??= []).push({
          text: a.student_name,
          bucket,
          tooltip: `${APPLICATION_STATUS_LABEL[a.status] ?? a.status} · ${a.student_name} · ${a.shift_title}`,
        });
      }
    }
    return out;
  }, [applicants]);

  return (
    <div>
      <PageTitle
        title="Schedule"
        sub="The days students are booked on your shifts. Hover a chip for details."
      />
      {loaded && Object.keys(chips).length === 0 && (
        <Card className="mb-4 text-sm text-gray-500 dark:text-slate-400">
          No student days on your calendar yet — they appear as students apply
          to shifts you host.
        </Card>
      )}
      <BookingsCalendar entries={chips} />
    </div>
  );
}
