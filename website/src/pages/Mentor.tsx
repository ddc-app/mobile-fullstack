import { BadgeCheck, CalendarDays, Check, FileEdit, Send, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { Av, Btn, Card, PageTitle, SectionLabel, Tag } from '../components/ui';
import { QUESTIONS } from '../lib/data';
import {
  CURRENT_MENTOR,
  submitChangeRequest,
  useApplications,
  useChangeRequests,
  useLiveShifts,
  verifyHours,
  type ChangeRequestType,
} from '../lib/program';
import { DAYS, TIME_BLOCKS, experienceById, timeBlockById, type DayCode, type TimeBlockId } from '../lib/shifts';
import { createStore } from '../lib/store';

const inputCls =
  'rounded-xl bg-gray-100 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-500 text-gray-900 dark:text-slate-100';
const labelCls = 'text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase';

function useMyShifts() {
  return useLiveShifts().filter((s) => s.mentorId === CURRENT_MENTOR.id);
}

// ─── My Shifts (dashboard) ───────────────────────────────────────────────────

export function MentorShifts() {
  const myShifts = useMyShifts();
  const applications = useApplications();
  const requests = useChangeRequests().filter((r) => r.mentorId === CURRENT_MENTOR.id);

  const stats = [
    { icon: CalendarDays, label: 'Open shifts', value: myShifts.filter((s) => s.status === 'open').length },
    {
      icon: Users,
      label: 'Approved students',
      value: applications.filter((a) => myShifts.some((s) => s.id === a.shiftId) && a.status === 'approved').length,
    },
    { icon: FileEdit, label: 'Pending requests', value: requests.filter((r) => r.status === 'pending').length },
  ];

  const needsVerification = applications.filter(
    (a) => a.completedAt && !a.hoursVerified && myShifts.some((s) => s.id === a.shiftId),
  ).length;

  return (
    <div>
      <PageTitle
        title={`Welcome back, ${CURRENT_MENTOR.name}`}
        sub="Your shifts, your students, and anything waiting on you."
      />
      <div className="mb-6 grid grid-cols-3 gap-4">
        {stats.map(({ icon: Icon, label, value }) => (
          <Card key={label} className="flex flex-col items-center gap-1 text-center">
            <Icon size={18} className="text-teal-600 dark:text-teal-400" />
            <span className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">{value}</span>
            <span className="text-xs font-medium text-gray-500 dark:text-slate-400">{label}</span>
          </Card>
        ))}
      </div>

      {needsVerification > 0 && (
        <Link to="/mentor/students" className="mb-6 block">
          <Card className="flex items-center gap-3 border-amber-200! bg-amber-50/60! transition-shadow hover:shadow-md dark:border-amber-900/60! dark:bg-amber-950/20!">
            <BadgeCheck size={18} className="shrink-0 text-amber-600 dark:text-amber-400" />
            <p className="text-sm text-gray-700 dark:text-slate-300">
              <span className="font-bold">
                {needsVerification} student{needsVerification === 1 ? '' : 's'}
              </span>{' '}
              finished a shift and need their hours verified.
            </p>
          </Card>
        </Link>
      )}

      <SectionLabel>Your shifts</SectionLabel>
      <div className="flex flex-col gap-3">
        {myShifts.map((s) => {
          const exp = experienceById(s.experience);
          const shiftApps = applications.filter((a) => a.shiftId === s.id);
          const roster = {
            approved: shiftApps.filter((a) => a.status === 'approved').length,
            pending: shiftApps.filter((a) => a.status === 'pending').length,
          };
          return (
            <Card key={s.id} className="flex flex-col gap-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${exp.bg} ${exp.text}`}>
                    {exp.name}
                  </span>
                  <p className="mt-2 font-bold text-gray-900 dark:text-slate-100">{s.title}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">
                    {s.day} · {s.date} · {timeBlockById(s.block).hours} · {s.location}
                  </p>
                </div>
                <Tag label={s.status === 'open' ? 'Open' : 'Closed'} tone={s.status === 'open' ? 'green' : 'gray'} />
              </div>
              <div className="flex items-center justify-between border-t border-gray-100 pt-2.5 dark:border-slate-800">
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  {roster.approved} approved · {roster.pending} pending · {s.spots} spot{s.spots > 1 ? 's' : ''}
                </p>
                <div className="flex gap-2">
                  <Link
                    to={`/mentor/requests?shift=${s.id}&type=edit`}
                    className="text-xs font-bold text-teal-700 underline decoration-2 underline-offset-2 dark:text-teal-400"
                  >
                    Request edit
                  </Link>
                  <Link
                    to={`/mentor/requests?shift=${s.id}&type=cancel`}
                    className="text-xs font-bold text-red-500 underline decoration-2 underline-offset-2"
                  >
                    Request cancel
                  </Link>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

// ─── Students (verify hours + feedback) ──────────────────────────────────────

export function MentorStudents() {
  const myShifts = useMyShifts();
  const completed = useApplications().filter(
    (a) => a.completedAt && myShifts.some((s) => s.id === a.shiftId),
  );
  const toVerify = completed.filter((a) => !a.hoursVerified);
  const verified = completed.filter((a) => a.hoursVerified);

  const [hoursDraft, setHoursDraft] = useState<Record<string, string>>({});
  const [feedbackDraft, setFeedbackDraft] = useState<Record<string, string>>({});

  return (
    <div>
      <PageTitle
        title="My Students"
        sub="Confirm each completed shift: verify the hours and leave a short note. Both land on the student's portfolio."
      />

      <SectionLabel>Needs verification ({toVerify.length})</SectionLabel>
      <div className="flex flex-col gap-3">
        {toVerify.length === 0 && (
          <Card className="text-sm text-gray-500 dark:text-slate-400">
            All caught up, nothing to verify.
          </Card>
        )}
        {toVerify.map((a) => {
          const shift = myShifts.find((s) => s.id === a.shiftId);
          return (
            <Card key={a.id} className="flex flex-col gap-3">
              <div className="flex items-center gap-4">
                <Av initials={a.initials} color={a.color} />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-gray-900 dark:text-slate-100">{a.studentName}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">
                    {shift?.title} · {shift?.date}
                  </p>
                </div>
                <Tag label={`${a.hours ?? 0}h claimed`} tone="amber" />
              </div>
              {a.reflection && (
                <div className="rounded-xl bg-gray-50 p-3 dark:bg-slate-800/50">
                  <p className="text-xs font-bold tracking-wider text-gray-400 uppercase dark:text-slate-500">
                    Their reflection
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-gray-600 italic dark:text-slate-300">
                    "{a.reflection}"
                  </p>
                </div>
              )}
              <div className="flex flex-col gap-2 border-t border-gray-100 pt-3 sm:flex-row dark:border-slate-800">
                <input
                  value={hoursDraft[a.id] ?? String(a.hours ?? '')}
                  onChange={(e) => setHoursDraft((d) => ({ ...d, [a.id]: e.target.value }))}
                  inputMode="numeric"
                  aria-label="Hours"
                  className={`${inputCls} w-20 text-center`}
                />
                <input
                  value={feedbackDraft[a.id] ?? ''}
                  onChange={(e) => setFeedbackDraft((d) => ({ ...d, [a.id]: e.target.value }))}
                  placeholder="One line of feedback, e.g. Engaged, asked great questions"
                  className={`${inputCls} flex-1`}
                />
                <button
                  type="button"
                  onClick={() =>
                    verifyHours(
                      a.id,
                      Number(hoursDraft[a.id] ?? a.hours) || a.hours || 0,
                      (feedbackDraft[a.id] ?? '').trim(),
                    )
                  }
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-600"
                >
                  <BadgeCheck size={15} /> Verify
                </button>
              </div>
            </Card>
          );
        })}
      </div>

      {verified.length > 0 && (
        <>
          <div className="mt-8">
            <SectionLabel>Verified</SectionLabel>
          </div>
          <div className="flex flex-col gap-2">
            {verified.map((a) => {
              const shift = myShifts.find((s) => s.id === a.shiftId);
              return (
                <Card key={a.id} className="flex items-center gap-4 !p-4">
                  <Av initials={a.initials} color={a.color} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{a.studentName}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400">
                      {shift?.title}
                      {a.mentorFeedback ? ` · "${a.mentorFeedback}"` : ''}
                    </p>
                  </div>
                  <Tag label={`${a.hours}h verified`} tone="green" />
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Applicants ──────────────────────────────────────────────────────────────

export function MentorApplicants() {
  const myShifts = useMyShifts();
  const applications = useApplications().filter((a) => myShifts.some((s) => s.id === a.shiftId));

  return (
    <div>
      <PageTitle
        title="Applicants"
        sub="Students who applied to your shifts. The program admin makes the final call on approvals."
      />
      <div className="flex flex-col gap-3">
        {applications.length === 0 && (
          <Card className="text-sm text-gray-500 dark:text-slate-400">No applications yet.</Card>
        )}
        {applications.map((a) => {
          const shift = myShifts.find((s) => s.id === a.shiftId);
          return (
            <Card key={a.id} className="flex flex-col gap-3">
              <div className="flex items-center gap-4">
                <Av initials={a.initials} color={a.color} />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-gray-900 dark:text-slate-100">{a.studentName}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">
                    {a.grade} · {a.school}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-400 dark:text-slate-500">
                    {shift?.title} · applied {a.appliedAt}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <Tag
                    label={a.status[0].toUpperCase() + a.status.slice(1)}
                    tone={a.status === 'approved' ? 'green' : a.status === 'pending' ? 'amber' : 'red'}
                  />
                  {a.certified && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      <Check size={12} strokeWidth={3} /> Certified
                    </span>
                  )}
                </div>
              </div>
              {a.answers && a.answers.length > 0 && (
                <details className="rounded-xl bg-gray-50 dark:bg-slate-800/50">
                  <summary className="cursor-pointer px-4 py-2.5 text-xs font-bold tracking-wider text-gray-500 uppercase select-none dark:text-slate-400">
                    Their answers ({a.answers.length})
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
        })}
      </div>
    </div>
  );
}

// ─── Requests ────────────────────────────────────────────────────────────────

export function MentorRequests() {
  const [params] = useSearchParams();
  const myShifts = useMyShifts();
  const myRequests = useChangeRequests().filter((r) => r.mentorId === CURRENT_MENTOR.id);

  const [type, setType] = useState<ChangeRequestType>(
    (params.get('type') as ChangeRequestType) ?? 'edit',
  );
  const [shiftId, setShiftId] = useState(params.get('shift') ?? myShifts[0]?.id ?? '');
  const selected = myShifts.find((s) => s.id === shiftId);

  const [title, setTitle] = useState('');
  const [day, setDay] = useState<DayCode>('Mon');
  const [block, setBlock] = useState<TimeBlockId>('morning');
  const [date, setDate] = useState('');
  const [spots, setSpots] = useState('1');
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);

  const submit = () => {
    const proposal: Record<string, unknown> = {};
    if (type !== 'cancel') {
      if (title) proposal.title = title;
      proposal.day = day;
      proposal.block = block;
      if (date) proposal.date = date;
      proposal.spots = Number(spots) || 1;
    }
    submitChangeRequest({
      type,
      shiftId: type === 'create' ? undefined : shiftId,
      shiftTitle: type === 'create' ? title || 'New shift' : selected?.title,
      proposal,
      note,
    });
    setSent(true);
    setNote('');
    setTitle('');
    window.scrollTo({ top: 0 });
  };

  return (
    <div>
      <PageTitle
        title="Requests"
        sub="Propose schedule changes here. The program admin reviews and applies them, and affected students are notified."
      />

      {sent && (
        <Card className="mb-5 flex items-center gap-3 border-emerald-200! bg-emerald-50/60! dark:border-emerald-900/60! dark:bg-emerald-950/20!">
          <Check size={18} className="text-emerald-600" strokeWidth={3} />
          <p className="text-sm text-gray-700 dark:text-slate-300">
            Request sent. You can track it below, we'll notify you when the admin responds.
          </p>
        </Card>
      )}

      <Card className="mb-8 flex flex-col gap-4">
        <SectionLabel>New request</SectionLabel>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className={labelCls}>Request type</span>
            <select value={type} onChange={(e) => setType(e.target.value as ChangeRequestType)} className={inputCls}>
              <option value="edit">Edit one of my shifts</option>
              <option value="cancel">Cancel one of my shifts</option>
              <option value="create">Propose a new shift</option>
            </select>
          </label>
          {type !== 'create' && (
            <label className="flex flex-col gap-1.5">
              <span className={labelCls}>Which shift</span>
              <select value={shiftId} onChange={(e) => setShiftId(e.target.value)} className={inputCls}>
                {myShifts.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} ({s.day} · {s.date})
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        {type !== 'cancel' && (
          <>
            <label className="flex flex-col gap-1.5">
              <span className={labelCls}>{type === 'create' ? 'Shift title' : 'New title (optional)'}</span>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={type === 'create' ? 'e.g. Endoscopy Morning Observation' : selected?.title}
                className={inputCls}
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-4">
              <label className="flex flex-col gap-1.5">
                <span className={labelCls}>Day</span>
                <select value={day} onChange={(e) => setDay(e.target.value as DayCode)} className={inputCls}>
                  {DAYS.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className={labelCls}>Time block</span>
                <select value={block} onChange={(e) => setBlock(e.target.value as TimeBlockId)} className={inputCls}>
                  {TIME_BLOCKS.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className={labelCls}>Date</span>
                <input value={date} onChange={(e) => setDate(e.target.value)} placeholder="e.g. Aug 21" className={inputCls} />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className={labelCls}>Spots</span>
                <input value={spots} onChange={(e) => setSpots(e.target.value)} inputMode="numeric" className={inputCls} />
              </label>
            </div>
          </>
        )}

        <label className="flex flex-col gap-1.5">
          <span className={labelCls}>Note for the admin</span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder={
              type === 'cancel'
                ? 'e.g. I have a conflict that morning, can we cancel or move it?'
                : 'Anything the admin should know'
            }
            className={`${inputCls} resize-none`}
          />
        </label>
        <Btn label="Submit request" onClick={submit} />
      </Card>

      <SectionLabel>Your requests</SectionLabel>
      <div className="flex flex-col gap-3">
        {myRequests.length === 0 && (
          <Card className="text-sm text-gray-500 dark:text-slate-400">Nothing requested yet.</Card>
        )}
        {myRequests.map((r) => (
          <Card key={r.id} className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-bold text-gray-900 capitalize dark:text-slate-100">
                {r.type} · {r.shiftTitle ?? 'New shift'}
              </p>
              {r.note && <p className="mt-0.5 text-sm text-gray-500 dark:text-slate-400">"{r.note}"</p>}
              {r.adminNote && (
                <p className="mt-1 text-xs text-gray-400 dark:text-slate-500">Admin: {r.adminNote}</p>
              )}
              <p className="mt-1 text-xs text-gray-400 dark:text-slate-500">Sent {r.createdAt}</p>
            </div>
            <Tag
              label={r.status[0].toUpperCase() + r.status.slice(1)}
              tone={r.status === 'approved' ? 'green' : r.status === 'pending' ? 'amber' : 'red'}
            />
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── Questions ───────────────────────────────────────────────────────────────

export function MentorQuestions() {
  const [replies, setReplies] = useState<Record<string, string[]>>({});
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const send = (id: string) => {
    const text = (drafts[id] ?? '').trim();
    if (!text) return;
    setReplies((r) => ({ ...r, [id]: [...(r[id] ?? []), text] }));
    setDrafts((d) => ({ ...d, [id]: '' }));
  };

  return (
    <div>
      <PageTitle title="Student Questions" sub="Questions students sent to you. A short reply goes a long way." />
      <div className="flex flex-col gap-3">
        {QUESTIONS.map((q) => {
          const all = [...q.replies, ...(replies[q.id] ?? [])];
          return (
            <Card key={q.id}>
              <div className="flex items-center gap-3">
                <Av initials={q.initials} color={q.color} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{q.name}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">{q.grade}</p>
                </div>
                <Tag label={all.length > 0 ? 'Replied' : 'New'} tone={all.length > 0 ? 'green' : 'blue'} />
              </div>
              <p className="mt-3 text-sm text-gray-700 dark:text-slate-300">{q.preview}</p>
              {all.map((r, i) => (
                <div key={i} className="mt-2 rounded-xl bg-teal-50 p-3 text-sm text-gray-700 dark:bg-teal-950/30 dark:text-slate-300">
                  {r}
                </div>
              ))}
              <div className="mt-3 flex gap-2">
                <input
                  value={drafts[q.id] ?? ''}
                  onChange={(e) => setDrafts((d) => ({ ...d, [q.id]: e.target.value }))}
                  onKeyDown={(e) => e.key === 'Enter' && send(q.id)}
                  placeholder="Write a reply"
                  className={`${inputCls} flex-1`}
                />
                <button
                  type="button"
                  onClick={() => send(q.id)}
                  aria-label="Send reply"
                  className="cursor-pointer rounded-xl bg-teal-600 px-4 text-white hover:bg-teal-700"
                >
                  <Send size={16} />
                </button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

// ─── Profile ─────────────────────────────────────────────────────────────────

const mentorProfileStore = createStore('shadow360-mentor-profile', () => ({
  bio: 'Gastroenterologist at Digestive Disease Care. I love showing students what GI medicine actually looks like day to day.',
  tags: 'Gastroenterology, Endoscopy, Patient Care',
}));

export function MentorMyProfile() {
  const saved = mentorProfileStore.use();
  const [bio, setBio] = useState(saved.bio);
  const [tags, setTags] = useState(saved.tags);
  const [savedFlash, setSavedFlash] = useState(false);

  const tagList = useMemo(
    () => tags.split(',').map((t) => t.trim()).filter(Boolean),
    [tags],
  );

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title="My Profile" sub="This is the mentor card students see when they browse mentors." />
      <Card className="flex flex-col gap-5">
        <div className="flex items-center gap-4">
          <Av initials="PM" size="lg" color="bg-teal-600" />
          <div>
            <p className="text-lg font-extrabold text-gray-900 dark:text-slate-100">{CURRENT_MENTOR.name}</p>
            <p className="text-sm font-semibold text-teal-700 dark:text-teal-400">{CURRENT_MENTOR.role}</p>
            <p className="text-xs text-gray-500 dark:text-slate-400">{CURRENT_MENTOR.practice}</p>
          </div>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className={labelCls}>Bio</span>
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={4} className={`${inputCls} resize-none`} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelCls}>Specialty tags (comma separated)</span>
          <input value={tags} onChange={(e) => setTags(e.target.value)} className={inputCls} />
        </label>
        <div className="flex flex-wrap gap-2">
          {tagList.map((t) => (
            <Tag key={t} label={t} tone="blue" />
          ))}
        </div>
        <Btn
          label={savedFlash ? 'Saved!' : 'Save profile'}
          onClick={() => {
            mentorProfileStore.set(() => ({ bio, tags }));
            setSavedFlash(true);
            setTimeout(() => setSavedFlash(false), 1500);
          }}
        />
      </Card>
    </div>
  );
}
