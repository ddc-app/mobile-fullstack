import { Check, ChevronRight, Send } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { Av, Btn, Card, Field, PageTitle, SectionLabel, Tag, statusTone } from '../components/ui';
import { PIPELINE, QUESTIONS } from '../lib/data';

const ACTIONS = [
  { title: 'Maya Thompson applied', sub: 'ER Shadow Shift · Review required', to: '/admin/applicants/mt' },
  { title: 'Shift confirmation pending', sub: 'James Wu · Jul 15', to: '/admin/applicants/mt' },
  { title: 'Reflection submitted', sub: 'Priya Patel · needs review', to: '/admin/applicants/mt' },
];

const SHIFTS = [
  { title: 'ER Shadow Shift', info: 'Jul 15 · 9 AM · 2 students' },
  { title: 'Pediatrics Observation', info: 'Jul 18 · 1 PM · 1 student' },
  { title: 'Surgery Tour', info: 'Jul 22 · 10 AM · 3 students' },
];

export function AdminDashboard() {
  const [confirmed, setConfirmed] = useState<string[]>([]);
  return (
    <div>
      <PageTitle
        title="Dashboard"
        sub="St. Mary's Medical Center · Partner admin"
        right={<Btn label="+ Post Slot" to="/admin/post-slot" />}
      />
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Applicants', v: '24' },
          { label: 'Open Slots', v: '6' },
          { label: 'This Week', v: '3' },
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
          {ACTIONS.map((r, i) => (
            <Link
              key={r.title}
              to={r.to}
              className={`flex items-center gap-3 px-5 py-4 hover:bg-gray-50 dark:hover:bg-slate-800 ${
                i < ACTIONS.length - 1 ? 'border-b border-gray-100 dark:border-slate-800' : ''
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
          {SHIFTS.map((r, i) => {
            const done = confirmed.includes(r.title);
            return (
              <div
                key={r.title}
                className={`flex items-center justify-between px-5 py-4 ${
                  i < SHIFTS.length - 1 ? 'border-b border-gray-100 dark:border-slate-800' : ''
                }`}
              >
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{r.title}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">{r.info}</p>
                </div>
                <button
                  type="button"
                  disabled={done}
                  onClick={() => setConfirmed((c) => [...c, r.title])}
                  className={`flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                    done ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400' : 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40'
                  }`}
                >
                  {done && <Check size={12} strokeWidth={3} />}
                  {done ? 'Confirmed' : 'Confirm'}
                </button>
              </div>
            );
          })}
        </Card>
      </div>
    </div>
  );
}

export function PostSlot() {
  const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title="Post a Slot" sub="Publish a new shadowing opportunity for students." />
      <Card className="flex flex-col gap-4 !p-8">
        <Field label="Opportunity Title" />
        <div className="grid grid-cols-3 gap-4">
          <Field label="Date" type="date" />
          <Field label="Start Time" type="time" />
          <Field label="End Time" type="time" />
        </div>
        <div className="grid grid-cols-3 gap-4">
          <Field label="Max Students" type="number" placeholder="e.g. 3" />
          {['Specialty', 'Location'].map((f) => (
            <label key={f} className="flex flex-col gap-1.5">
              <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">{f}</span>
              <select className="rounded-xl bg-gray-100 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500">
                <option>Select {f}</option>
              </select>
            </label>
          ))}
        </div>
        {['Description', 'Student Requirements'].map((f) => (
          <label key={f} className="flex flex-col gap-1.5">
            <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">{f}</span>
            <textarea
              rows={3}
              placeholder={f}
              className="resize-none rounded-xl bg-gray-100 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />
          </label>
        ))}
        <div className="mt-2 flex gap-3">
          <Btn label="Save as Draft" variant="secondary" className="flex-1" />
          <Btn label="Publish" onClick={() => navigate('/admin')} className="flex-1" />
        </div>
      </Card>
    </div>
  );
}

const REVIEW_SECTIONS = [
  {
    label: 'Personal Statement',
    text: "I've always been drawn to emergency medicine because of its fast-paced environment and the direct impact it has on patients' lives. This shadowing experience will help me understand what that path looks like.",
  },
  {
    label: 'Relevant Experience',
    text: 'Volunteered at a local hospital for 6 months. Completed CPR certification. Participated in health science club for 2 years.',
  },
  {
    label: 'Why This Opportunity',
    text: "St. Mary's has an excellent reputation for student mentorship and I'm eager to learn from the emergency team specifically.",
  },
];

export function ApplicantReview() {
  const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title="Applicant Review" sub="ER Shadow Shift · Jul 15" />
      <Card className="!p-8">
        <div className="flex items-center gap-4 rounded-2xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 p-4">
          <Av initials="MT" color="bg-amber-500" size="lg" />
          <div className="flex-1">
            <p className="font-bold text-gray-900 dark:text-slate-100">Maya Thompson</p>
            <p className="text-xs font-medium text-gray-500 dark:text-slate-400">10th Grade · Westside High</p>
          </div>
          <Tag label="Score: 87" tone="blue" />
        </div>
        <div className="mt-6 flex flex-col gap-6">
          {REVIEW_SECTIONS.map((s) => (
            <div key={s.label}>
              <SectionLabel>{s.label}</SectionLabel>
              <p className="leading-relaxed text-gray-700 dark:text-slate-300">{s.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 flex gap-3">
          <Btn label="Decline" variant="danger" onClick={() => navigate('/admin')} className="flex-1" />
          <Btn label="Approve" onClick={() => navigate('/admin')} className="flex-1" />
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

export function Pipeline() {
  const [year, setYear] = useState('All');
  const years = ['All', '2026', '2027', '2028'];
  const rows = PIPELINE.filter((s) => year === 'All' || String(s.year) === year);
  return (
    <div className="mx-auto max-w-4xl">
      <PageTitle
        title="Talent Pipeline"
        sub="Students building toward healthcare careers in your community."
        right={
          <div className="flex gap-2">
            {years.map((y) => (
              <button
                key={y}
                type="button"
                onClick={() => setYear(y)}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold ${
                  year === y ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-600'
                }`}
              >
                {y === 'All' ? 'All years' : `'${y.slice(2)}`}
              </button>
            ))}
          </div>
        }
      />
      <Card className="!p-0">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-slate-700 text-xs font-extrabold tracking-widest text-gray-400 dark:text-slate-500 uppercase">
              <th className="px-5 py-4">Student</th>
              <th className="px-5 py-4">Class</th>
              <th className="px-5 py-4">Hours</th>
              <th className="hidden px-5 py-4 sm:table-cell">Interests</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s, i) => (
              <tr
                key={s.name}
                className={`${i < rows.length - 1 ? 'border-b border-gray-100 dark:border-slate-800' : ''} hover:bg-gray-50 dark:hover:bg-slate-800`}
              >
                <td className="px-5 py-3.5">
                  <span className="flex items-center gap-3">
                    <Av initials={s.initials} color={s.color} size="sm" />
                    <span className="font-bold text-gray-900 dark:text-slate-100">{s.name}</span>
                  </span>
                </td>
                <td className="px-5 py-3.5 font-semibold text-gray-400 dark:text-slate-500">&rsquo;{String(s.year).slice(2)}</td>
                <td className="px-5 py-3.5 font-bold text-blue-600 dark:text-blue-400">{s.hours}h</td>
                <td className="hidden px-5 py-3.5 sm:table-cell">
                  <span className="flex flex-wrap gap-1.5">
                    {s.tags.map((t) => (
                      <Tag key={t} label={t} />
                    ))}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
