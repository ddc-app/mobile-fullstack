import { ChevronRight, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { Av, Btn, Card, PageTitle, SectionLabel, Tag, statusTone } from '../components/ui';
import {
  ApiError,
  adminPostShift,
  getAdminApplications,
  getMentors,
  getPipeline,
  getShifts,
  type ApiShift,
  type MentorRecord,
  type PipelineStudent,
} from '../lib/api';
import { QUESTIONS } from '../lib/data';
import { useChangeRequests } from '../lib/program';
import {
  DAYS,
  EXPERIENCES,
  TIME_BLOCKS,
  timeBlockById,
  type DayCode,
  type ExperienceId,
  type TimeBlockId,
} from '../lib/shifts';

export function AdminDashboard() {
  const requests = useChangeRequests();

  // Live numbers from the backend. No local fallback — the store only holds
  // demo seeds now, and a demo count on a real dashboard is a lie.
  const [serverPending, setServerPending] = useState<number | null>(null);
  const [serverShifts, setServerShifts] = useState<ApiShift[] | null>(null);
  useEffect(() => {
    getAdminApplications()
      .then((list) => setServerPending(list.filter((a) => a.status === 'pending').length))
      .catch(() => {});
    getShifts()
      .then(setServerShifts)
      .catch(() => {});
  }, []);

  const pendingApps = serverPending ?? 0;
  const pendingRequests = requests.filter((r) => r.status === 'pending').length;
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
      title: `${pendingRequests} mentor request${pendingRequests === 1 ? '' : 's'} waiting`,
      sub: 'Schedule changes proposed by mentors',
      to: '/admin/approvals',
    },
    {
      title: 'Student questions',
      sub: 'Unanswered questions from students',
      to: '/admin/questions',
    },
  ];

  return (
    <div>
      <PageTitle
        title="Dashboard"
        sub="Digestive Disease Care · Program admin"
        right={<Btn label="+ Post Slot" to="/admin/post-slot" />}
      />
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Pending applications', v: pendingApps },
          { label: 'Open shifts', v: openShifts.length },
          { label: 'Mentor requests', v: pendingRequests },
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

const SLOT_LOCATIONS = [
  'Lake Success, NY',
  'New Hyde Park, NY',
  'Jericho, NY',
  'Massapequa, NY',
  'Babylon, NY',
  'Forest Hills, NY',
  'Mineola, NY',
  'Riverhead, NY',
];

/** Title fragments per time block: "Full Day with MD", "Morning with NP", … */
const BLOCK_TITLE: Record<TimeBlockId, string> = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  full: 'Full Day',
};

/** "Aug 21" from an ISO date, for the display label alongside shift_date. */
const dateLabel = (iso: string) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

export function PostSlot() {
  const navigate = useNavigate();
  // Shift names follow the convention "<block> with <credential>" — the admin
  // picks the pieces, never types a title.
  const [mentors, setMentors] = useState<MentorRecord[] | null>(null);
  const [mentorId, setMentorId] = useState<number | null>(null);
  const [location, setLocation] = useState(SLOT_LOCATIONS[0]);
  const [experience, setExperience] = useState<ExperienceId>('intro');
  const [day, setDay] = useState<DayCode>('Mon');
  const [block, setBlock] = useState<TimeBlockId>('morning');
  const [dateISO, setDateISO] = useState('');
  const [spots, setSpots] = useState('2');
  const [about, setAbout] = useState('');

  const [publishError, setPublishError] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    getMentors()
      .then((list) => {
        const active = list.filter((m) => m.active);
        setMentors(active);
        setMentorId((id) => id ?? active[0]?.id ?? null);
      })
      .catch((e) =>
        setPublishError(
          e instanceof ApiError && e.status === 403
            ? 'Log in with the admin account to load the mentor roster.'
            : 'Could not load the mentor roster — is the backend running?',
        ),
      );
  }, []);

  const mentor = mentors?.find((m) => m.id === mentorId) ?? null;
  const title = mentor ? `${BLOCK_TITLE[block]} with ${mentor.role_title}` : '';
  // A mentor with a fixed site (lab, ASC) gets their address as an option.
  const locations = mentor?.default_location
    ? [mentor.default_location, ...SLOT_LOCATIONS]
    : SLOT_LOCATIONS;

  const publish = async () => {
    if (!mentor || publishing) return;
    setPublishError(null);
    setPublishing(true);
    try {
      // The real shift — lands in the database and on students' Explore.
      await adminPostShift({
        title,
        about: about || 'Details to follow.',
        experience,
        day,
        block,
        date: dateISO ? dateLabel(dateISO) : 'TBD',
        shift_date: dateISO || undefined,
        spots: Number(spots) || 1,
        practice: 'Digestive Disease Care',
        location,
        mentor: mentor.full_name,
        mentor_role: mentor.role_title,
        mentor_id: mentor.id,
      });
      navigate('/admin');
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
      <PageTitle title="Post a Slot" sub="Publish a new shadowing shift. It appears on students' Explore immediately." />
      <Card className="flex flex-col gap-4 !p-8">
        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">Mentor</span>
            <select
              value={mentorId ?? ''}
              onChange={(e) => setMentorId(Number(e.target.value))}
              disabled={!mentors}
              className={postSlotInput}
            >
              {!mentors && <option value="">Loading roster…</option>}
              {mentors?.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.full_name} · {m.role_title}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">Location</span>
            <select value={location} onChange={(e) => setLocation(e.target.value)} className={postSlotInput}>
              {locations.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">Experience</span>
            <select value={experience} onChange={(e) => setExperience(e.target.value as ExperienceId)} className={postSlotInput}>
              {EXPERIENCES.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">Day</span>
            <select value={day} onChange={(e) => setDay(e.target.value as DayCode)} className={postSlotInput}>
              {DAYS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">Time</span>
            <select value={block} onChange={(e) => setBlock(e.target.value as TimeBlockId)} className={postSlotInput}>
              {TIME_BLOCKS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">Spots</span>
            <input value={spots} onChange={(e) => setSpots(e.target.value)} inputMode="numeric" className={postSlotInput} />
          </label>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">Date</span>
          <input
            type="date"
            value={dateISO}
            onChange={(e) => setDateISO(e.target.value)}
            className={postSlotInput}
          />
          <span className="text-xs text-gray-400 dark:text-slate-500">
            Leave empty for TBD. Past-dated shifts are hidden from students automatically.
          </span>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">Description</span>
          <textarea
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            rows={3}
            placeholder="What will students observe on this shift?"
            className={`resize-none ${postSlotInput}`}
          />
        </label>
        <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 dark:border-blue-900/60 dark:bg-blue-950/30">
          <p className="text-xs font-bold tracking-wider text-blue-600 uppercase dark:text-blue-400">
            Will be published as
          </p>
          <p className="mt-0.5 text-sm font-bold text-gray-900 dark:text-slate-100">
            {title || '—'}
            {mentor ? ` · ${mentor.full_name}` : ''}
          </p>
        </div>
        {publishError && (
          <p className="text-sm font-semibold text-red-600 dark:text-red-400">{publishError}</p>
        )}
        <div className="mt-2 flex gap-3">
          <Btn label="Cancel" variant="secondary" to="/admin" className="flex-1" />
          <Btn label={publishing ? 'Publishing…' : 'Publish'} onClick={publish} className="flex-1" />
        </div>
      </Card>
    </div>
  );
}

export function Questions() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title="Student Questions" sub="Questions from students in your pipeline." />
      <Card className="!p-0">
        {QUESTIONS.map((q, i) => (
          <Link
            key={q.id}
            to={`/admin/questions/${q.id}`}
            className={`flex items-center gap-4 px-5 py-4 hover:bg-gray-50 dark:hover:bg-slate-800 ${
              i < QUESTIONS.length - 1 ? 'border-b border-gray-100 dark:border-slate-800' : ''
            }`}
          >
            <Av initials={q.initials} color={q.color} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{q.name}</p>
              <p className="truncate text-xs text-gray-500 dark:text-slate-400">{q.preview}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1.5">
              <span className="text-xs font-medium text-gray-400 dark:text-slate-500">{q.time}</span>
              <Tag label={q.status} tone={statusTone(q.status)} />
            </div>
          </Link>
        ))}
      </Card>
    </div>
  );
}

export function QuestionThread() {
  const { id } = useParams();
  const thread = QUESTIONS.find((q) => q.id === id) ?? QUESTIONS[0];
  const [replies, setReplies] = useState<string[]>([...thread.replies]);
  const [input, setInput] = useState('');

  const send = () => {
    if (!input.trim()) return;
    setReplies((r) => [...r, input.trim()]);
    setInput('');
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title="Question" />
      <Card className="!p-8">
        <div className="flex items-center gap-3 rounded-2xl border border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/50 p-3">
          <Av initials={thread.initials} color={thread.color} />
          <div className="flex-1">
            <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{thread.name}</p>
            <p className="text-xs text-gray-500 dark:text-slate-400">{thread.grade}</p>
          </div>
          <Tag label={replies.length ? 'Replied' : 'New'} tone={replies.length ? 'gray' : 'blue'} />
        </div>
        <div className="mt-6">
          <SectionLabel>Asked {thread.time}</SectionLabel>
          <div className="inline-block max-w-[85%] rounded-[18px_18px_18px_4px] bg-gray-100 dark:bg-slate-800 px-4 py-3 text-sm leading-relaxed text-gray-900 dark:text-slate-100">
            {thread.preview}
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-3">
          {replies.map((r, i) => (
            <div key={i} className="flex justify-end">
              <div className="max-w-[85%] rounded-[18px_18px_4px_18px] bg-blue-600 px-4 py-3 text-sm leading-relaxed text-white">
                {r}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex items-center gap-2 border-t border-gray-200 dark:border-slate-700 pt-4">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="Write a reply..."
            className="flex-1 rounded-full bg-gray-100 dark:bg-slate-800 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="button"
            onClick={send}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-blue-600 hover:bg-blue-700"
          >
            <Send size={15} className="text-white" />
          </button>
        </div>
      </Card>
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
