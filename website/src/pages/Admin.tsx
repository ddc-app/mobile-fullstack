import { ChevronRight, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { Av, Btn, Card, PageTitle, SectionLabel, Tag } from '../components/ui';
import {
  ApiError,
  adminPostShift,
  answerQuestion,
  getAdminApplications,
  getAdminQuestions,
  getPipeline,
  getShifts,
  getSites,
  type ApiShift,
  type ApiSite,
  adminDeleteShift,
  adminDeleteShiftDay,
  formatPickedDate,
  type PipelineStudent,
  type Question,
} from '../lib/api';
import {
  EXPERIENCES,
  timeBlockById,
  type ExperienceId,
  type TimeBlockId,
} from '../lib/shifts';

export function AdminDashboard() {
  // Live numbers from the backend. No local fallback — a demo count on a
  // real dashboard is a lie.
  const [serverPending, setServerPending] = useState<number | null>(null);
  const [serverShifts, setServerShifts] = useState<ApiShift[] | null>(null);
  const [openQuestions, setOpenQuestions] = useState<number>(0);
  useEffect(() => {
    getAdminApplications()
      .then((list) => setServerPending(list.filter((a) => a.status === 'pending').length))
      .catch(() => {});
    getShifts()
      .then(setServerShifts)
      .catch(() => {});
    getAdminQuestions()
      .then((list) => setOpenQuestions(list.filter((q) => !q.answered_at).length))
      .catch(() => {});
  }, []);

  const pendingApps = serverPending ?? 0;
  const openShifts = (serverShifts ?? [])
    .filter((s) => !s.is_full)
    .map((s) => ({
      id: s.id,
      title: s.title,
      day: s.day ?? '',
      date: s.date ?? '',
      block: (s.block ?? 'morning') as TimeBlockId,
      mentor: s.mentor ?? '',
      spots: s.spots_remaining,
    }));

  const actions = [
    {
      title: `${pendingApps} application${pendingApps === 1 ? '' : 's'} to review`,
      sub: 'Approve or decline student applications',
      to: '/admin/applications',
    },
    {
      title: `${openQuestions} student question${openQuestions === 1 ? '' : 's'} unanswered`,
      sub: 'Asked to mentors — step in if one goes stale',
      to: '/admin/questions',
    },
  ];

  return (
    <div>
      <PageTitle
        title="Dashboard"
        sub="Digestive Disease Care · Program admin"
        right={<Btn label="Edit Slots" to="/admin/slots" />}
      />
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Pending applications', v: pendingApps },
          { label: 'Open shifts', v: openShifts.length },
          { label: 'Open questions', v: openQuestions },
        ].map((s) => (
          <Card key={s.label} className="flex flex-col items-center gap-1">
            <span className="text-3xl font-extrabold text-blue-600 dark:text-blue-400">{s.v}</span>
            <span className="text-xs font-medium text-gray-500 dark:text-slate-400">{s.label}</span>
          </Card>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="!p-0">
          <p className="border-b border-gray-200 dark:border-slate-700 px-5 py-4 text-sm font-bold text-gray-900 dark:text-slate-100">
            Action Needed
          </p>
          {actions.map((r, i) => (
            <Link
              key={r.title}
              to={r.to}
              className={`flex items-center gap-3 px-5 py-4 hover:bg-gray-50 dark:hover:bg-slate-800 ${
                i < actions.length - 1 ? 'border-b border-gray-100 dark:border-slate-800' : ''
              }`}
            >
              <div className="flex-1">
                <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{r.title}</p>
                <p className="text-xs text-gray-500 dark:text-slate-400">{r.sub}</p>
              </div>
              <ChevronRight size={16} className="text-gray-300 dark:text-slate-600" />
            </Link>
          ))}
        </Card>
        <Card className="!p-0">
          <p className="border-b border-gray-200 dark:border-slate-700 px-5 py-4 text-sm font-bold text-gray-900 dark:text-slate-100">
            Upcoming Shifts
          </p>
          {openShifts.slice(0, 4).map((s, i, arr) => (
            <div
              key={s.id}
              className={`flex items-center justify-between px-5 py-4 ${
                i < arr.length - 1 ? 'border-b border-gray-100 dark:border-slate-800' : ''
              }`}
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-gray-900 dark:text-slate-100">{s.title}</p>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  {s.day} · {s.date} · {timeBlockById(s.block).label} · {s.mentor}
                </p>
              </div>
              <span className="text-xs font-semibold text-gray-400 dark:text-slate-500">
                {s.spots} spot{s.spots > 1 ? 's' : ''}
              </span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

const postSlotInput =
  'rounded-xl bg-gray-100 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-slate-100';
const postSlotLabel =
  'text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase';

/** Session length as students read it — mirrors the backend's derived title. */
const SESSION_LABEL: Record<ExperienceId, string> = {
  intro: 'Half day',
  standard: 'Full day',
  longitudinal: 'Longitudinal placement',
};

export function EditSlots() {
  // The live catalog, for the delete list below the form.
  const [live, setLive] = useState<ApiShift[] | null>(null);
  const [confirmSlug, setConfirmSlug] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState<string | null>(null);
  const [deleteNote, setDeleteNote] = useState<string | null>(null);
  // Day-level deletion: which row's date input is open, and its value.
  const [dayFor, setDayFor] = useState<string | null>(null);
  const [dayValue, setDayValue] = useState('');

  const refreshLive = () => {
    getShifts()
      .then(setLive)
      .catch(() => setLive([]));
  };
  useEffect(refreshLive, []);

  const removeSlot = async (slug: string) => {
    setDeleteBusy(slug);
    setDeleteNote(null);
    try {
      const res = await adminDeleteShift(slug);
      setDeleteNote(
        res.canceled_bookings > 0
          ? `Slot deleted. ${res.canceled_bookings} open request${res.canceled_bookings === 1 ? ' was' : 's were'} canceled — those students now see "Canceled" in My Requests.`
          : 'Slot deleted. No open requests were affected.',
      );
      refreshLive();
    } catch (e) {
      setDeleteNote(e instanceof ApiError ? e.message : 'Delete failed — try again.');
    } finally {
      setDeleteBusy(null);
      setConfirmSlug(null);
    }
  };

  const removeDay = async (slug: string) => {
    if (!dayValue) return;
    setDeleteBusy(slug);
    setDeleteNote(null);
    try {
      const res = await adminDeleteShiftDay(slug, dayValue);
      setDeleteNote(
        `${formatPickedDate(res.date)} removed from this slot.` +
          (res.canceled_bookings > 0
            ? ` ${res.canceled_bookings} booking${res.canceled_bookings === 1 ? ' that' : 's that'} included that day ${res.canceled_bookings === 1 ? 'was' : 'were'} canceled — those students now see "Canceled" in My Requests.`
            : ' No bookings were affected.'),
      );
      setDayFor(null);
      setDayValue('');
      refreshLive();
    } catch (e) {
      setDeleteNote(e instanceof ApiError ? e.message : 'Delete failed — try again.');
    } finally {
      setDeleteBusy(null);
    }
  };
  // Shifts are named for their place: "<session> at <site>". The admin picks
  // the site and the window; the title, address, and hours come from the site.
  const [sites, setSites] = useState<ApiSite[] | null>(null);
  const [siteId, setSiteId] = useState<string>('');
  const [experience, setExperience] = useState<ExperienceId>('intro');
  const [from, setFrom] = useState('');
  const [until, setUntil] = useState('');
  const [spots, setSpots] = useState('2');
  const [about, setAbout] = useState('');

  const [publishError, setPublishError] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    getSites()
      .then((list) => {
        setSites(list);
        setSiteId((id) => id || list[0]?.id || '');
      })
      .catch((e) =>
        setPublishError(
          e instanceof ApiError && e.status === 403
            ? 'Log in with the admin account to load the sites.'
            : 'Could not load sites — is the backend running?',
        ),
      );
  }, []);

  const site = sites?.find((s) => s.id === siteId) ?? null;
  const title = site ? `${SESSION_LABEL[experience]} at ${site.short_name}` : '';

  const publish = async () => {
    if (!site || publishing) return;
    if (from && until && until < from) {
      setPublishError('The end date is before the start date.');
      return;
    }
    setPublishError(null);
    setPublishing(true);
    try {
      await adminPostShift({
        site_id: site.id,
        experience,
        available_from: from || undefined,
        available_until: until || undefined,
        spots: Number(spots) || 1,
        about: about || undefined,
      });
      refreshLive();
    } catch (e) {
      setPublishError(
        e instanceof ApiError ? e.message : 'Could not publish — is the backend running?',
      );
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle
        title="Edit Slots"
        sub="Add shadowing offerings and retire ones that shouldn't run. Changes hit students' Explore immediately."
      />

      <SectionLabel>Add a slot</SectionLabel>
      <Card className="flex flex-col gap-4 !p-8">
        <label className="flex flex-col gap-1.5">
          <span className={postSlotLabel}>Site</span>
          <select
            value={siteId}
            onChange={(e) => setSiteId(e.target.value)}
            disabled={!sites}
            className={postSlotInput}
          >
            {!sites && <option value="">Loading sites…</option>}
            {sites?.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>

        {site && (
          <div className="rounded-xl bg-gray-50 px-4 py-3 text-xs text-gray-600 dark:bg-slate-800/50 dark:text-slate-400">
            {site.address}, {site.city}, {site.state}
            {site.postal_code ? ` ${site.postal_code}` : ''}
            <br />
            Open {site.days.join(', ')} · {site.opens_at} – {site.closes_at} · Roles:{' '}
            {site.roles.join(', ')}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className={postSlotLabel}>Session</span>
            <select
              value={experience}
              onChange={(e) => setExperience(e.target.value as ExperienceId)}
              className={postSlotInput}
            >
              {EXPERIENCES.map((e) => (
                <option key={e.id} value={e.id}>
                  {SESSION_LABEL[e.id]} · {e.duration}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={postSlotLabel}>Spots per date</span>
            <input
              value={spots}
              onChange={(e) => setSpots(e.target.value)}
              inputMode="numeric"
              className={postSlotInput}
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className={postSlotLabel}>Available from</span>
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={postSlotInput} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={postSlotLabel}>Available until</span>
            <input type="date" value={until} onChange={(e) => setUntil(e.target.value)} className={postSlotInput} />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className={postSlotLabel}>Description (optional)</span>
          <textarea
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            rows={3}
            placeholder={site?.focus ?? 'What will students observe here?'}
            className={`resize-none ${postSlotInput}`}
          />
          <span className="text-xs text-gray-400 dark:text-slate-500">
            Leave blank to use the site's own description.
          </span>
        </label>

        <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 dark:border-blue-900/60 dark:bg-blue-950/30">
          <p className="text-xs font-bold tracking-wider text-blue-600 uppercase dark:text-blue-400">
            Will be published as
          </p>
          <p className="mt-0.5 text-sm font-bold text-gray-900 dark:text-slate-100">{title || '—'}</p>
        </div>

        {publishError && (
          <p className="text-sm font-semibold text-red-600 dark:text-red-400">{publishError}</p>
        )}
        <div className="mt-2 flex gap-3">
          <Btn label="Back to Dashboard" variant="secondary" to="/admin" className="flex-1" />
          <Btn label={publishing ? 'Publishing…' : 'Publish'} onClick={publish} className="flex-1" />
        </div>
      </Card>

      <div className="mt-10">
        <SectionLabel>Live slots ({live?.length ?? '…'})</SectionLabel>
        {deleteNote && (
          <Card className="mb-3 border-amber-200! bg-amber-50/60! text-sm text-gray-700 dark:border-amber-900/60! dark:bg-amber-950/20! dark:text-slate-300">
            {deleteNote}
          </Card>
        )}
        <div className="flex flex-col gap-3">
          {live !== null && live.length === 0 && (
            <Card className="text-sm text-gray-500 dark:text-slate-400">
              No live slots — publish one above.
            </Card>
          )}
          {live?.map((s) => (
            <Card key={s.id} className="flex flex-wrap items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-bold text-gray-900 dark:text-slate-100">{s.title}</p>
                <p className="mt-0.5 text-xs text-gray-500 dark:text-slate-400">
                  {s.site ? `${s.site.address}, ${s.site.city}` : (s.location ?? '')}
                  {' · '}
                  {s.spots_total} spot{s.spots_total > 1 ? 's' : ''}
                  {s.spots_are_per_day ? ' per day' : ''}
                  {s.available_until ? ` · runs through ${formatPickedDate(s.available_until, { noWeekday: true })}` : ''}
                </p>
              </div>
              {confirmSlug === s.id ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-red-600 dark:text-red-400">
                    Deletes EVERY day and cancels every open request — sure?
                  </span>
                  <button
                    type="button"
                    disabled={deleteBusy === s.id}
                    onClick={() => removeSlot(s.id)}
                    className="cursor-pointer rounded-xl bg-red-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-600 disabled:opacity-50"
                  >
                    {deleteBusy === s.id ? 'Deleting…' : 'Yes, delete it all'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmSlug(null)}
                    className="cursor-pointer rounded-xl bg-gray-100 px-3.5 py-2 text-xs font-bold text-gray-600 hover:bg-gray-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    Keep it
                  </button>
                </div>
              ) : dayFor === s.id ? (
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={dayValue}
                    onChange={(e) => setDayValue(e.target.value)}
                    className="rounded-xl border-2 border-gray-200 bg-gray-50 px-2.5 py-1.5 text-xs font-semibold text-gray-700 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200"
                  />
                  <button
                    type="button"
                    disabled={!dayValue || deleteBusy === s.id}
                    onClick={() => removeDay(s.id)}
                    className="cursor-pointer rounded-xl bg-red-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-600 disabled:opacity-50"
                  >
                    {deleteBusy === s.id ? 'Removing…' : 'Delete this day'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDayFor(null);
                      setDayValue('');
                    }}
                    className="cursor-pointer rounded-xl bg-gray-100 px-3.5 py-2 text-xs font-bold text-gray-600 hover:bg-gray-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    Never mind
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDayFor(s.id);
                      setConfirmSlug(null);
                    }}
                    className="cursor-pointer rounded-xl bg-gray-100 px-3.5 py-2 text-xs font-bold text-gray-600 hover:bg-gray-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    Delete a day…
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmSlug(s.id);
                      setDayFor(null);
                    }}
                    className="cursor-pointer rounded-xl bg-red-50 px-3.5 py-2 text-xs font-bold text-red-600 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-400 dark:hover:bg-red-950/60"
                  >
                    Delete slot
                  </button>
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Questions() {
  // Real student->mentor questions (admin oversight; admins may answer too —
  // e.g. program-level questions or a slow mentor).
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    getAdminQuestions()
      .then(setQuestions)
      .catch((e) =>
        setError(
          e instanceof ApiError && e.status === 403
            ? 'Log in with the admin account to see questions.'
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
      setQuestions((list) => (list ?? []).map((x) => (x.id === q.id ? updated : x)));
    } catch {
      // keep the draft for retry
    } finally {
      setBusyId(null);
    }
  };

  if (error) {
    return (
      <div className="mx-auto max-w-3xl">
        <Card className="text-sm font-semibold text-red-600 dark:text-red-400">{error}</Card>
      </div>
    );
  }
  if (!questions) {
    return (
      <div className="mx-auto max-w-3xl">
        <Card className="text-sm text-gray-500 dark:text-slate-400">Loading…</Card>
      </div>
    );
  }

  const open = questions.filter((q) => !q.answered_at);
  const answered = questions.filter((q) => q.answered_at);
  const fmt = (iso: string) =>
    new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle
        title="Student Questions"
        sub="Questions students asked mentors. Mentors answer their own; step in when one goes stale."
      />
      <SectionLabel>Unanswered ({open.length})</SectionLabel>
      <div className="flex flex-col gap-3">
        {open.length === 0 && (
          <Card className="text-sm text-gray-500 dark:text-slate-400">
            Nothing unanswered right now.
          </Card>
        )}
        {open.map((q) => (
          <Card key={q.id} className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-bold text-gray-900 dark:text-slate-100">
                  {q.student_name}
                  <span className="ml-2 text-xs font-medium text-gray-400 dark:text-slate-500">
                    → {q.mentor_name ?? 'the program'} · {fmt(q.asked_at)}
                  </span>
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-gray-700 dark:text-slate-300">
                  {q.text}
                </p>
              </div>
              <Tag label="New" tone="blue" />
            </div>
            <div className="flex flex-col gap-2 border-t border-gray-100 pt-3 sm:flex-row dark:border-slate-800">
              <input
                value={drafts[q.id] ?? ''}
                onChange={(e) => setDrafts((d) => ({ ...d, [q.id]: e.target.value }))}
                onKeyDown={(e) => e.key === 'Enter' && send(q)}
                placeholder="Answer as the program (optional — the mentor can too)"
                className="flex-1 rounded-xl bg-gray-100 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800"
              />
              <button
                type="button"
                disabled={busyId === q.id}
                onClick={() => send(q)}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <Send size={14} /> {busyId === q.id ? 'Sending…' : 'Answer'}
              </button>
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
                  {q.student_name} → {q.mentor_name ?? 'the program'} · answered by {q.answered_by}
                </p>
                <p className="mt-2 rounded-xl bg-gray-50 px-3 py-2 text-sm text-gray-700 dark:bg-slate-800/50 dark:text-slate-300">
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

const pipelineInitials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

export function Pipeline() {
  const [students, setStudents] = useState<PipelineStudent[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'certified' | 'eligible'>('all');

  useEffect(() => {
    getPipeline()
      .then((list) =>
        // Most-progressed students first.
        setStudents([...list].sort((a, b) => b.total_hours - a.total_hours || Number(b.certified) - Number(a.certified) || b.modules_completed - a.modules_completed)),
      )
      .catch((e) =>
        setError(
          e instanceof ApiError && e.status === 403
            ? 'Log in with the admin account to see the pipeline.'
            : 'Could not reach the backend.',
        ),
      );
  }, []);

  const rows = students.filter((s) =>
    filter === 'all' ? true : filter === 'certified' ? s.certified : s.eligible,
  );
  const filters = [
    { id: 'all', label: 'All students' },
    { id: 'certified', label: 'Certified' },
    { id: 'eligible', label: 'Eligible' },
  ] as const;

  return (
    <div className="mx-auto max-w-4xl">
      <PageTitle
        title="Talent Pipeline"
        sub="Every registered student, live from the database: progress, certification, and verified hours."
        right={
          <div className="flex gap-2">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold ${
                  filter === f.id ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-600'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        }
      />
      {error && (
        <Card className="mb-4 text-sm font-semibold text-red-600 dark:text-red-400">{error}</Card>
      )}
      <Card className="!p-0">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-slate-700 text-xs font-extrabold tracking-widest text-gray-400 dark:text-slate-500 uppercase">
              <th className="px-5 py-4">Student</th>
              <th className="hidden px-5 py-4 sm:table-cell">School</th>
              <th className="px-5 py-4">Modules</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Hours</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && !error && (
              <tr>
                <td colSpan={5} className="px-5 py-6 text-sm text-gray-500 dark:text-slate-400">
                  No students yet.
                </td>
              </tr>
            )}
            {rows.map((s, i) => (
              <tr
                key={s.id}
                className={`${i < rows.length - 1 ? 'border-b border-gray-100 dark:border-slate-800' : ''} hover:bg-gray-50 dark:hover:bg-slate-800`}
              >
                <td className="px-5 py-3.5">
                  <span className="flex items-center gap-3">
                    <Av initials={pipelineInitials(s.name)} color="bg-blue-600" size="sm" />
                    <span className="min-w-0">
                      <span className="block font-bold text-gray-900 dark:text-slate-100">{s.name}</span>
                      <span className="block truncate text-xs text-gray-400 dark:text-slate-500">{s.email}</span>
                    </span>
                  </span>
                </td>
                <td className="hidden px-5 py-3.5 text-gray-500 sm:table-cell dark:text-slate-400">
                  {s.school ?? '—'}
                </td>
                <td className="px-5 py-3.5 font-semibold text-gray-700 dark:text-slate-300">
                  {s.modules_completed}/9
                </td>
                <td className="px-5 py-3.5">
                  {s.eligible ? (
                    <Tag label="Eligible" tone="green" />
                  ) : s.certified ? (
                    <Tag label="Certified" tone="blue" />
                  ) : (
                    <Tag label="In progress" tone="amber" />
                  )}
                </td>
                <td className="px-5 py-3.5 font-bold text-blue-600 dark:text-blue-400">{s.total_hours}h</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
