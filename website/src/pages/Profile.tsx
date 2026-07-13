import { CheckCircle, Download, Share2, Star } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Av, Btn, Card, PageTitle, ProgressBar, SectionLabel, Tag } from '../components/ui';
import { EXPERIENCE, STUDENT } from '../lib/data';

export function Profile() {
  return (
    <div>
      <PageTitle
        title="Profile"
        right={
          <div className="flex gap-3">
            <Btn label="Edit Profile" variant="secondary" to="/app/profile/edit" />
            <Btn label="View Portfolio" to="/app/portfolio" />
          </div>
        }
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="flex flex-col items-center !p-8 text-center">
          <Av initials={STUDENT.initials} size="xl" />
          <h2 className="mt-4 text-xl font-extrabold text-gray-900 dark:text-slate-100">{STUDENT.name}</h2>
          <p className="text-sm font-medium text-gray-500 dark:text-slate-400">
            {STUDENT.grade} · {STUDENT.school}
          </p>
          <div className="mt-6 flex gap-8">
            {[
              { label: 'Hours', v: STUDENT.hours },
              { label: 'Shifts', v: STUDENT.shifts },
              { label: 'Modules', v: STUDENT.modules },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">{s.v}</p>
                <p className="text-xs font-medium text-gray-500 dark:text-slate-400">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {STUDENT.interests.map((b) => (
              <Tag key={b} label={b} tone="blue" />
            ))}
          </div>
        </Card>
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <SectionLabel>Experience</SectionLabel>
            <div className="flex flex-col gap-3">
              {EXPERIENCE.map((e) => (
                <div key={e.title} className="flex items-center gap-3 rounded-2xl bg-gray-50 dark:bg-slate-800/50 p-3">
                  <CheckCircle size={16} className="text-emerald-500" />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{e.title}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400">
                      {e.org} · {e.date} · {e.hours}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <SectionLabel>Completed Modules</SectionLabel>
            <div className="flex flex-wrap gap-2">
              {STUDENT.completedModules.map((m) => (
                <Tag key={m} label={m} tone="green" />
              ))}
            </div>
          </Card>
          <Card>
            <div className="mb-2 flex items-center justify-between">
              <SectionLabel>Healthcare Track Progress</SectionLabel>
              <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{STUDENT.trackPct}%</span>
            </div>
            <ProgressBar pct={STUDENT.trackPct} />
          </Card>
        </div>
      </div>
    </div>
  );
}

const GRADES = ['9th Grade', '10th Grade', '11th Grade', '12th Grade'];
const INTERESTS = [
  'Emergency Medicine',
  'Pediatrics',
  'Surgery',
  'Nursing',
  'Mental Health',
  'Research',
];

export function EditProfile() {
  const navigate = useNavigate();
  const [interests, setInterests] = useState<string[]>(['Emergency Medicine', 'Pediatrics']);
  const toggle = (c: string) =>
    setInterests((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]));

  return (
    <div className="mx-auto max-w-xl">
      <PageTitle title="Edit Profile" />
      <Card className="flex flex-col gap-4 !p-8">
        <div className="flex flex-col items-center gap-2">
          <Av initials={STUDENT.initials} size="xl" />
          <button type="button" className="cursor-pointer text-sm font-semibold text-blue-600 dark:text-blue-400">
            Change Photo
          </button>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">First Name</span>
            <input defaultValue="Ananeah" className="rounded-xl bg-gray-100 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">Last Name</span>
            <input defaultValue="Dhanamjay" className="rounded-xl bg-gray-100 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500" />
          </label>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">School Name</span>
          <input defaultValue={STUDENT.school} className="rounded-xl bg-gray-100 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500" />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">Grade</span>
          <select
            defaultValue={STUDENT.grade}
            className="rounded-xl bg-gray-100 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          >
            {GRADES.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
        <div>
          <p className="mb-2 text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">Interests</p>
          <div className="flex flex-wrap gap-2">
            {INTERESTS.map((c) => {
              const on = interests.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggle(c)}
                  className={`cursor-pointer rounded-full border-2 px-3.5 py-2 text-xs font-semibold transition-colors ${
                    on
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400'
                      : 'border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 text-gray-700 dark:text-slate-300 hover:border-gray-300 dark:hover:border-slate-500'
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-2 flex gap-3">
          <Btn label="Cancel" variant="secondary" onClick={() => navigate('/app/profile')} className="flex-1" />
          <Btn label="Save Changes" onClick={() => navigate('/app/profile')} className="flex-1" />
        </div>
      </Card>
    </div>
  );
}

export function Portfolio() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle
        title="Portfolio"
        sub="A shareable record of everything you've done."
        right={
          <div className="flex gap-3">
            <Btn label="Share" variant="secondary" className="!gap-2" />
            <Btn label="Download PDF" />
          </div>
        }
      />
      <Card className="!p-10">
        <div className="flex items-center gap-5">
          <Av initials={STUDENT.initials} size="xl" />
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">{STUDENT.name}</h2>
            <p className="text-sm font-medium text-gray-500 dark:text-slate-400">
              {STUDENT.grade} · {STUDENT.school}
            </p>
            <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-gray-600 dark:text-slate-400">
              <Star size={12} className="fill-amber-400 text-amber-400" /> Healthcare Track ·{' '}
              {STUDENT.trackPct}% complete
            </p>
          </div>
        </div>
        <div className="mt-8 grid grid-cols-3 rounded-2xl bg-gray-50 dark:bg-slate-800/50 py-4 text-center">
          {[
            { label: 'Hours', v: STUDENT.hours },
            { label: 'Shifts', v: STUDENT.shifts },
            { label: 'Modules', v: STUDENT.modules },
          ].map((s) => (
            <div key={s.label}>
              <p className="text-2xl font-extrabold text-blue-600 dark:text-blue-400">{s.v}</p>
              <p className="text-xs font-medium text-gray-500 dark:text-slate-400">{s.label}</p>
            </div>
          ))}
        </div>
        <div className="mt-8">
          <SectionLabel>Clinical Experience</SectionLabel>
          <div className="flex flex-col gap-3">
            {EXPERIENCE.map((e) => (
              <div key={e.title} className="flex items-center gap-3">
                <CheckCircle size={14} className="text-emerald-500" />
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{e.title}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">
                    {e.org} · {e.date} · {e.hours}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-8">
          <SectionLabel>Completed Modules</SectionLabel>
          <div className="flex flex-wrap gap-2">
            {STUDENT.completedModules.map((m) => (
              <Tag key={m} label={m} tone="green" />
            ))}
          </div>
        </div>
        <div className="mt-8">
          <SectionLabel>Reflection Highlight</SectionLabel>
          <div className="rounded-2xl border-l-4 border-blue-600 bg-blue-50 dark:bg-blue-950/40 p-5">
            <p className="leading-relaxed text-gray-700 dark:text-slate-300 italic">
              Watching the ED team coordinate a trauma response showed me how much communication
              matters in medicine. I want to be part of a team like that.
            </p>
            <p className="mt-2 text-xs font-bold text-gray-400 dark:text-slate-500">
              — ER Shadow Shift reflection, Jun 2026
            </p>
          </div>
        </div>
        <div className="mt-8">
          <div className="mb-2 flex items-center justify-between">
            <SectionLabel>Track Progress</SectionLabel>
            <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{STUDENT.trackPct}%</span>
          </div>
          <ProgressBar pct={STUDENT.trackPct} />
        </div>
      </Card>
      <p className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400 dark:text-slate-500">
        <Download size={12} /> Downloads as a single-page PDF · <Share2 size={12} /> Share link
        coming soon
      </p>
    </div>
  );
}
