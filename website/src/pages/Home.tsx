import { BadgeCheck, Calendar, ChevronRight, Clock, Users } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { resendVerification } from '../lib/api';

import { Card, ProgressBar, SectionLabel, Tag } from '../components/ui';
import { ACADEMY_MODULES, useAcademyProgress } from '../lib/academy';
import { loadResult } from '../lib/assessment';
import { useMyApps } from '../lib/myApps';
import { timeBlockById, type TimeBlockId } from '../lib/shifts';
import { useUser } from '../lib/user';

export function Home() {
  const [resent, setResent] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const user = useUser();
  const { progress } = useAcademyProgress();
  const modules = ACADEMY_MODULES.filter((m) => !m.assessment);
  const modulesDone = modules.filter((m) => progress[m.id]).length;
  // Server verdict first; localStorage cache as a fallback while /me loads.
  const certified = user?.certified || (loadResult()?.passed ?? false);

  const myApps = useMyApps();
  const verifiedHours = myApps.reduce((sum, a) => sum + (a.completedAt ? (a.hours ?? 0) : 0), 0);
  const upcomingApp = myApps.find((a) => a.status === 'approved' && !a.completedAt);
  const upcoming = upcomingApp?.shift ?? null;

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 dark:text-slate-100">
          Good morning, {user?.name.split(' ')[0] ?? 'there'}{' '}
          <span className="animate-wave inline-block origin-[70%_70%]">👋</span>
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
          Here&apos;s where you left off.
        </p>
      </div>
      {user && user.role === 'student' && !user.emailVerified && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-900/60 dark:bg-amber-950/20">
          <p className="text-sm text-gray-700 dark:text-slate-300">
            <span className="font-bold">Verify your email to unlock applying.</span> We sent a link
            to {user.email} — learning and the assessment work without it, but shift applications
            need a verified address.
          </p>
          <button
            type="button"
            onClick={() => {
              setResent('sending');
              resendVerification()
                .then(() => setResent('sent'))
                .catch(() => setResent('failed'));
            }}
            disabled={resent === 'sending' || resent === 'sent'}
            className="mt-2 cursor-pointer text-sm font-bold text-blue-600 hover:underline disabled:cursor-default disabled:opacity-60 dark:text-blue-400"
          >
            {resent === 'sent'
              ? 'Sent — check your inbox ✓'
              : resent === 'sending'
                ? 'Sending…'
                : resent === 'failed'
                  ? "Couldn't send — tap to retry"
                  : 'Resend the email'}
          </button>
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Modules', value: `${modulesDone}/${modules.length}` },
              {
                label: 'Upcoming shifts',
                value: String(myApps.filter((a) => a.status === 'approved' && !a.completedAt).length),
              },
              { label: 'Shadowing hours', value: `${verifiedHours}h` },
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
            <div className="flex items-center justify-between">
              <SectionLabel>Readiness Academy</SectionLabel>
              {certified && (
                <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <BadgeCheck size={14} /> Shadow360 Ready
                </span>
              )}
            </div>
            <div className="mb-1.5 flex justify-between">
              <span className="text-sm font-medium text-gray-600 dark:text-slate-400">
                {modulesDone === modules.length
                  ? certified
                    ? 'Academy complete. You are certified!'
                    : 'Modules done, pass the assessment to get certified'
                  : `${modules.length - modulesDone} module${modules.length - modulesDone === 1 ? '' : 's'} to go`}
              </span>
              <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                {Math.round((modulesDone / modules.length) * 100)}%
              </span>
            </div>
            <ProgressBar pct={(modulesDone / modules.length) * 100} />
            <Link
              to={certified ? '/app/explore' : modulesDone === modules.length ? '/app/module/m10' : '/app/learn'}
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400"
            >
              {certified
                ? 'Explore shadowing shifts'
                : modulesDone === modules.length
                  ? 'Take the readiness assessment'
                  : 'Continue learning'}{' '}
              <ChevronRight size={14} />
            </Link>
          </Card>
        </div>
        <div className="flex flex-col gap-6">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <SectionLabel>Upcoming Shift</SectionLabel>
              <Link to="/app/schedule" className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                See all →
              </Link>
            </div>
            {upcoming ? (
              <Link to={`/app/opportunity/${upcomingApp?.shiftId}`}>
                <Card className="transition-shadow hover:shadow-md">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{upcoming.title}</p>
                      <p className="text-xs text-gray-500 dark:text-slate-400">
                        {[upcoming.practice, upcoming.location].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    <Tag label="Confirmed" tone="green" />
                  </div>
                  <div className="mt-3 flex gap-4 text-xs text-gray-400 dark:text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar size={11} /> {upcoming.day} · {upcoming.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={11} /> {timeBlockById(upcoming.block as TimeBlockId).hours}
                    </span>
                    {upcoming.mentor && (
                      <span className="flex items-center gap-1">
                        <Users size={11} /> with {upcoming.mentor}
                      </span>
                    )}
                  </div>
                </Card>
              </Link>
            ) : (
              <Card className="text-sm text-gray-500 dark:text-slate-400">
                Nothing scheduled yet.{' '}
                <Link to="/app/explore" className="font-bold text-blue-600 underline dark:text-blue-400">
                  Explore open shifts
                </Link>
              </Card>
            )}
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
