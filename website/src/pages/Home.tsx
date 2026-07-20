import { Calendar, ChevronRight, Clock, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Card, ProgressBar, SectionLabel, Tag } from '../components/ui';
import { STUDENT } from '../lib/data';
import { SHIFTS, timeBlockById } from '../lib/shifts';

const PROGRESS = [
  { label: 'Emergency Medicine', pct: 72 },
  { label: 'Patient Communication', pct: 45 },
];

export function Home() {
  const upcoming = SHIFTS[0];
  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 dark:text-slate-100">
          Good morning, {STUDENT.name}{' '}
          <span className="animate-wave inline-block origin-[70%_70%]">👋</span>
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
          Here&apos;s where you left off.
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Hours', value: String(STUDENT.hours) },
              { label: 'Lessons', value: String(STUDENT.modules) },
              { label: 'Streak', value: `🔥 ${STUDENT.streak}` },
            ].map((s) => (
              <Card
                key={s.label}
                className="flex flex-col items-center gap-1 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <span className="font-display text-3xl font-extrabold text-blue-600 dark:text-blue-400">
                  {s.value}
                </span>
                <span className="text-xs font-medium text-gray-500 dark:text-slate-400">{s.label}</span>
              </Card>
            ))}
          </div>
          <Card>
            <SectionLabel>Your Progress</SectionLabel>
            <div className="flex flex-col gap-4">
              {PROGRESS.map((p) => (
                <div key={p.label}>
                  <div className="mb-1.5 flex justify-between">
                    <span className="text-sm font-medium text-gray-600 dark:text-slate-400">{p.label}</span>
                    <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{p.pct}%</span>
                  </div>
                  <ProgressBar pct={p.pct} />
                </div>
              ))}
            </div>
            <Link
              to="/app/learn"
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400"
            >
              Continue learning <ChevronRight size={14} />
            </Link>
          </Card>
        </div>
        <div className="flex flex-col gap-6">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <SectionLabel>Upcoming Opportunity</SectionLabel>
              <Link to="/app/schedule" className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                See all →
              </Link>
            </div>
            <Link to={`/app/opportunity/${upcoming.id}`}>
              <Card className="transition-shadow hover:shadow-md">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{upcoming.title}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400">
                      {upcoming.practice} · {upcoming.location}
                    </p>
                  </div>
                  <Tag label="Confirmed" tone="green" />
                </div>
                <div className="mt-3 flex gap-4 text-xs text-gray-400 dark:text-slate-500">
                  <span className="flex items-center gap-1">
                    <Calendar size={11} /> {upcoming.day} · {upcoming.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={11} /> {timeBlockById(upcoming.block).hours}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users size={11} /> {upcoming.spots} spot{upcoming.spots > 1 ? 's' : ''}
                  </span>
                </div>
              </Card>
            </Link>
          </div>
          <Card className="border-blue-100! bg-blue-50 dark:border-blue-900! dark:bg-blue-950/40">
            <p className="text-sm font-bold text-blue-700 dark:text-blue-300">💬 Ask your AI Advisor</p>
            <p className="mt-1 text-sm text-gray-600 dark:text-slate-400">
              Not sure if emergency medicine or pediatrics fits you better? Talk it through.
            </p>
            <Link
              to="/app/advisor"
              className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400"
            >
              Open advisor <ChevronRight size={14} />
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
