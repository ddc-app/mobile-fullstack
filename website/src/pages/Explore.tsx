import { CheckCircle, Lock } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { Btn, Card, PageTitle, SectionLabel, Tag } from '../components/ui';
import { OPPORTUNITIES } from '../lib/data';

export function Explore() {
  return (
    <div>
      <PageTitle
        title="Explore"
        sub="Shadowing opportunities matched to your interests and progress."
        right={
          <div className="flex gap-2">
            <select className="rounded-xl bg-gray-100 dark:bg-slate-800 px-3 py-2 text-xs font-semibold outline-none">
              <option>All Specialties</option>
              <option>Emergency</option>
              <option>Pediatrics</option>
              <option>Surgery</option>
              <option>Nursing</option>
            </select>
            <select className="rounded-xl bg-gray-100 dark:bg-slate-800 px-3 py-2 text-xs font-semibold outline-none">
              <option>Any Date</option>
              <option>This month</option>
              <option>Next month</option>
            </select>
          </div>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {OPPORTUNITIES.map((o) => (
          <div key={o.id} className="relative">
            <Link to={o.locked ? '#' : `/app/opportunity/${o.id}`}>
              <Card className={`h-full transition-shadow ${o.locked ? '' : 'hover:shadow-md'}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-bold text-gray-900 dark:text-slate-100">{o.title}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400">{o.org}</p>
                  </div>
                  <span className="rounded-full bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1 text-xs font-extrabold text-blue-600 dark:text-blue-400">
                    {o.match}%
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {o.tags.map((t) => (
                    <Tag key={t} label={t} />
                  ))}
                </div>
                <p className="mt-3 text-xs text-gray-400 dark:text-slate-500">
                  {o.date} · {o.time} · {o.spots} spot{o.spots > 1 ? 's' : ''}
                </p>
              </Card>
            </Link>
            {o.locked && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-white/85 dark:bg-slate-900/85 backdrop-blur-[2px]">
                <Lock size={20} className="text-gray-500 dark:text-slate-400" />
                <span className="text-xs font-bold text-gray-500 dark:text-slate-400">Complete Module 3 to unlock</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const SECTIONS = [
  {
    label: 'About',
    text: "Spend a 4-hour shift shadowing emergency medicine physicians and nurses at St. Mary's. You'll observe triage, patient assessment, and team communication in a real ED setting.",
  },
  {
    label: "What You'll Learn",
    text: 'Emergency triage protocols, patient communication techniques, how the ED team coordinates under pressure, and basic medical documentation.',
  },
  {
    label: 'Requirements',
    text: 'Must have completed Modules 1 and 2. Closed-toe shoes required. Arrive 10 minutes early for orientation.',
  },
];

export function OpportunityDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const opp = OPPORTUNITIES.find((o) => o.id === id) ?? OPPORTUNITIES[0];
  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-3xl bg-gradient-to-br from-blue-800 to-blue-500 p-8 text-white">
        <h1 className="text-2xl font-extrabold">{opp.title}</h1>
        <p className="mt-1 text-blue-100">{opp.org}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {[...opp.tags, '4 Hours'].map((t) => (
            <span key={t} className="rounded-full bg-white/25 px-2.5 py-1 text-xs font-semibold">
              {t}
            </span>
          ))}
        </div>
      </div>
      <Card className="mt-6 flex flex-col gap-6 !p-8">
        {SECTIONS.map((s) => (
          <div key={s.label}>
            <SectionLabel>{s.label}</SectionLabel>
            <p className="leading-relaxed text-gray-700 dark:text-slate-300">{s.text}</p>
          </div>
        ))}
        <div className="rounded-2xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 p-5">
          <p className="text-3xl leading-none text-gray-300 dark:text-slate-600">&ldquo;</p>
          <p className="-mt-2 leading-relaxed text-gray-600 dark:text-slate-400 italic">
            This was the most eye-opening experience of my high school career. I knew I wanted to be
            an ER physician after this shift.
          </p>
          <p className="mt-2 text-xs font-bold text-gray-400 dark:text-slate-500">— Maya T., Class of 2024</p>
        </div>
        <Btn label="Apply Now" onClick={() => navigate('/app/applied')} />
      </Card>
    </div>
  );
}

export function OpportunityApplied() {
  return (
    <div className="mx-auto max-w-xl">
      <Card className="flex flex-col items-center !p-10 text-center">
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/40">
          <CheckCircle size={52} className="text-emerald-500" />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold text-gray-900 dark:text-slate-100">Application Sent!</h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">You&apos;ll hear back within 48 hours.</p>
        <div className="mt-6 w-full overflow-hidden rounded-2xl border border-gray-200 dark:border-slate-700 text-left">
          {[
            { label: 'Opportunity', value: 'ER Shadow Shift' },
            { label: 'Location', value: "St. Mary's Medical Center" },
            { label: 'Date', value: 'July 15, 2026' },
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
        <p className="mt-5 text-sm leading-relaxed text-gray-500 dark:text-slate-400">
          Confirm attendance once approved. You&apos;ll receive a notification with next steps.
        </p>
        <div className="mt-8 flex w-full flex-col gap-3">
          <Btn label="Back to Explore" to="/app/explore" />
          <Btn label="Track in My Applications" variant="ghost" to="/app/applications" />
        </div>
      </Card>
    </div>
  );
}
