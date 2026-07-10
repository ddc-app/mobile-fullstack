import { Award, Calendar, CheckCircle, ChevronRight, Clock, Mail, MapPin } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Av, Btn, Card, PageTitle, SectionLabel, Tag, statusTone } from '../components/ui';
import { APPLICATIONS } from '../lib/data';

const SCHEDULE = [
  {
    month: 'July 2026',
    shifts: [
      {
        day: '15',
        weekday: 'WED',
        title: 'ER Shadow Shift',
        org: "St. Mary's Medical Center",
        time: '9:00 AM – 1:00 PM',
        status: 'Confirmed',
        canCheckIn: true,
      },
      {
        day: '24',
        weekday: 'FRI',
        title: 'Pediatrics Observation',
        org: "Children's Hospital",
        time: '1:00 PM – 4:00 PM',
        status: 'Pending',
        canCheckIn: false,
      },
    ],
  },
  {
    month: 'August 2026',
    shifts: [
      {
        day: '02',
        weekday: 'SUN',
        title: 'Surgery Suite Tour',
        org: 'University Hospital',
        time: '10:00 AM – 12:00 PM',
        status: 'Waitlisted',
        canCheckIn: false,
      },
    ],
  },
];

export function Schedule() {
  const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title="My Schedule" sub="Your upcoming shadowing shifts." />
      <div className="flex flex-col gap-8">
        {SCHEDULE.map((group) => (
          <div key={group.month}>
            <SectionLabel>{group.month}</SectionLabel>
            <div className="flex flex-col gap-4">
              {group.shifts.map((s) => (
                <Card key={s.title} className="flex gap-5">
                  <div className="flex w-12 flex-col items-center">
                    <span className="text-xs font-bold tracking-wide text-gray-400 dark:text-slate-500">{s.weekday}</span>
                    <span className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">{s.day}</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-bold text-gray-900 dark:text-slate-100">{s.title}</p>
                      <Tag label={s.status} tone={statusTone(s.status)} />
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-400 dark:text-slate-500">
                      <MapPin size={11} /> {s.org}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-400 dark:text-slate-500">
                      <Clock size={11} /> {s.time}
                    </p>
                    {s.canCheckIn && (
                      <button
                        type="button"
                        onClick={() => navigate('/app/check-in')}
                        className="mt-3 cursor-pointer rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600"
                      >
                        Check In
                      </button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ShiftCheckIn() {
  const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-xl">
      <Card className="!p-10">
        <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/40 p-4">
          <p className="text-sm font-bold text-blue-600 dark:text-blue-400">ER Shadow Shift</p>
          <p className="mt-1 text-xs text-gray-600 dark:text-slate-400">St. Mary&apos;s Medical Center</p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-400 dark:text-slate-500">
            <Clock size={11} /> 9:00 AM – 1:00 PM · July 15, 2026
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
        <Btn label="Check In" variant="success" onClick={() => navigate('/app/reflection')} className="mt-10 w-full !py-4" />
      </Card>
    </div>
  );
}

const MAX = 500;

export function Reflection() {
  const navigate = useNavigate();
  const [text, setText] = useState('');
  return (
    <div className="mx-auto max-w-xl">
      <PageTitle title="Post-Shift Reflection" />
      <Card className="!p-8">
        <div className="rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 p-3">
          <p className="text-xs font-semibold text-gray-600 dark:text-slate-400">
            ER Shadow Shift · July 15, 2026 · 4 hrs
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
          className="mt-2 w-full resize-none rounded-2xl border-2 border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 px-4 py-3 text-sm outline-none focus:border-blue-500"
        />
        <p className="mt-1 text-right text-xs font-medium text-gray-400 dark:text-slate-500">
          {text.length}/{MAX}
        </p>
        <Btn label="Submit Reflection" onClick={() => navigate('/app/shift-complete')} className="mt-5 w-full" />
      </Card>
    </div>
  );
}

export function ShiftComplete() {
  return (
    <div className="mx-auto max-w-xl">
      <Card className="flex flex-col items-center !p-10 text-center">
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/40">
          <CheckCircle size={52} className="text-emerald-500" />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold text-gray-900 dark:text-slate-100">Shift Complete!</h1>
        <p className="mt-2 text-sm leading-relaxed text-gray-500 dark:text-slate-400">
          Your reflection was submitted and 4 hours were added to your portfolio.
        </p>
        <div className="mt-6 w-full overflow-hidden rounded-2xl border border-gray-200 dark:border-slate-700 text-left">
          {[
            { label: 'Shift', value: 'ER Shadow Shift' },
            { label: 'Hours logged', value: '4 hrs' },
            { label: 'Supervisor', value: 'Dr. Priya Sharma' },
          ].map((r, i, a) => (
            <div
              key={r.label}
              className={`flex justify-between px-4 py-3 ${i < a.length - 1 ? 'border-b border-gray-200 dark:border-slate-700' : ''}`}
            >
              <span className="text-sm text-gray-500 dark:text-slate-400">{r.label}</span>
              <span className="text-sm font-bold text-gray-900 dark:text-slate-100">{r.value}</span>
            </div>
          ))}
        </div>
        <div className="mt-5 w-full rounded-2xl bg-blue-50 dark:bg-blue-950/40 p-5 text-left">
          <p className="flex items-center gap-2 text-sm font-bold text-blue-700 dark:text-blue-300">
            <Award size={16} /> Make it count
          </p>
          <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-slate-400">
            You worked with <span className="font-bold">Dr. Priya Sharma</span> today. Students who
            request a letter of recommendation right after a shift are far more likely to get one.
          </p>
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-white dark:bg-slate-900 p-3">
            <Av initials="PS" size="sm" />
            <div>
              <p className="text-sm font-bold text-gray-900 dark:text-slate-100">Dr. Priya Sharma</p>
              <p className="text-xs text-gray-500 dark:text-slate-400">Emergency Physician · Shift Supervisor</p>
            </div>
          </div>
        </div>
        <div className="mt-8 flex w-full flex-col gap-3">
          <Btn label="Request Letter of Recommendation" to="/app/request-letter" />
          <Btn label="Back to Home" variant="ghost" to="/app" />
        </div>
      </Card>
    </div>
  );
}

const LOR_MAX = 300;

export function RequestLetter() {
  const navigate = useNavigate();
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="mx-auto max-w-xl">
        <Card className="flex flex-col items-center !p-10 text-center">
          <span className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-950/40">
            <Mail size={44} className="text-blue-600 dark:text-blue-400" />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold text-gray-900 dark:text-slate-100">Request Sent!</h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-500 dark:text-slate-400">
            Dr. Priya Sharma has been notified. Once she writes your letter, it will appear in your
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
        <div className="flex items-center gap-3 rounded-2xl border border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/50 p-3">
          <Av initials="PS" />
          <div>
            <p className="text-sm font-bold text-gray-900 dark:text-slate-100">Dr. Priya Sharma</p>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Emergency Physician · St. Mary&apos;s Medical Center
            </p>
          </div>
        </div>
        <div className="mt-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 p-3">
          <p className="text-xs font-semibold text-blue-700 dark:text-blue-300">
            ER Shadow Shift · July 15, 2026 · 4 hrs
          </p>
        </div>
        <p className="mt-5 text-sm font-bold text-gray-900 dark:text-slate-100">Add a note (optional)</p>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value.slice(0, LOR_MAX))}
          placeholder="Remind them what you worked on together, or what the letter is for (college apps, a program, a scholarship)..."
          rows={5}
          className="mt-2 w-full resize-none rounded-2xl border-2 border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 px-4 py-3 text-sm outline-none focus:border-blue-500"
        />
        <p className="mt-1 text-right text-xs font-medium text-gray-400 dark:text-slate-500">
          {note.length}/{LOR_MAX}
        </p>
        <p className="mt-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 p-3 text-xs leading-relaxed text-gray-600 dark:text-slate-400">
          💡 Your reflection from this shift is shared with the request, so your supervisor can
          write a specific, detailed letter.
        </p>
        <Btn label="Send Request" onClick={() => setSent(true)} className="mt-5 w-full" />
      </Card>
    </div>
  );
}

export function Applications() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title="My Applications" sub="Track everything you've applied to." />
      <Card className="!p-0">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-slate-700 text-xs font-extrabold tracking-widest text-gray-400 dark:text-slate-500 uppercase">
              <th className="px-5 py-4">Opportunity</th>
              <th className="hidden px-5 py-4 sm:table-cell">Shift date</th>
              <th className="hidden px-5 py-4 md:table-cell">Applied</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-2 py-4" />
            </tr>
          </thead>
          <tbody>
            {APPLICATIONS.map((a, i) => (
              <tr
                key={a.title}
                className={`${i < APPLICATIONS.length - 1 ? 'border-b border-gray-100 dark:border-slate-800' : ''} hover:bg-gray-50 dark:hover:bg-slate-800`}
              >
                <td className="px-5 py-4">
                  <p className="font-bold text-gray-900 dark:text-slate-100">{a.title}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">{a.org}</p>
                </td>
                <td className="hidden px-5 py-4 text-gray-500 dark:text-slate-400 sm:table-cell">
                  <span className="flex items-center gap-1.5">
                    <Calendar size={12} className="text-gray-400 dark:text-slate-500" /> {a.date}
                  </span>
                </td>
                <td className="hidden px-5 py-4 text-gray-500 dark:text-slate-400 md:table-cell">{a.applied}</td>
                <td className="px-5 py-4">
                  <Tag label={a.status} tone={statusTone(a.status)} />
                </td>
                <td className="px-2 py-4">
                  <ChevronRight size={14} className="text-gray-300 dark:text-slate-600" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
