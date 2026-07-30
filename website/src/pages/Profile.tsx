import { CheckCircle, Download, Share2, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Av, Btn, Card, PageTitle, ProgressBar, SectionLabel, Tag } from '../components/ui';
import { ACADEMY_MODULES, useAcademyProgress } from '../lib/academy';
import { loadResult } from '../lib/assessment';
import { STUDENT } from '../lib/data';
import { updateProfile } from '../lib/api';
import { liveShiftById, useApplications } from '../lib/program';
import { clearUser, useUser } from '../lib/user';

export function Profile() {
  const user = useUser();
  const { progress } = useAcademyProgress();
  const allModules = ACADEMY_MODULES.filter((m) => !m.assessment);
  const doneModules = allModules.filter((m) => progress[m.id]);
  const trackPct = Math.round((doneModules.length / allModules.length) * 100);
  const completed = useApplications().filter(
    (a) => a.studentName === user?.name && a.completedAt,
  );
  const verifiedHours = completed
    .filter((a) => a.hoursVerified)
    .reduce((s, a) => s + (a.hours ?? 0), 0);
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
          <Av initials={user?.initials ?? '…'} size="xl" />
          <h2 className="mt-4 text-xl font-extrabold text-gray-900 dark:text-slate-100">{user?.name ?? 'Loading…'}</h2>
          <p className="text-sm font-medium text-gray-500 dark:text-slate-400">
            {[user?.grade, user?.school].filter(Boolean).join(' · ') || user?.email}
          </p>
          <div className="mt-6 flex gap-8">
            {[
              { label: 'Hours', v: verifiedHours },
              { label: 'Shifts', v: completed.length },
              { label: 'Modules', v: doneModules.length },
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
              {completed.length === 0 && (
                <p className="text-sm text-gray-500 dark:text-slate-400">
                  Completed shifts will appear here.
                </p>
              )}
              {completed.map((a) => {
                const shift = liveShiftById(a.shiftId);
                return (
                  <div key={a.id} className="flex items-center gap-3 rounded-2xl bg-gray-50 dark:bg-slate-800/50 p-3">
                    <CheckCircle size={16} className={a.hoursVerified ? 'text-emerald-500' : 'text-amber-400'} />
                    <div className="flex-1">
                      <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{shift.title}</p>
                      <p className="text-xs text-gray-500 dark:text-slate-400">
                        {shift.practice} · {shift.date} · {a.hours}h{' '}
                        {a.hoursVerified ? 'verified' : 'pending'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
          <Card>
            <SectionLabel>Completed Modules</SectionLabel>
            <div className="flex flex-wrap gap-2">
              {doneModules.length === 0 && (
                <p className="text-sm text-gray-500 dark:text-slate-400">None yet.</p>
              )}
              {doneModules.map((m) => (
                <Tag key={m.id} label={m.title} tone="green" />
              ))}
            </div>
          </Card>
          <Card>
            <div className="mb-2 flex items-center justify-between">
              <SectionLabel>Healthcare Track Progress</SectionLabel>
              <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{trackPct}%</span>
            </div>
            <ProgressBar pct={trackPct} />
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
  const user = useUser();
  const [interests, setInterests] = useState<string[]>(['Emergency Medicine', 'Pediatrics']);
  const toggle = (c: string) =>
    setInterests((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]));

  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [school, setSchool] = useState('');
  const [grade, setGrade] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Populate the form once the user loads.
  useEffect(() => {
    if (!user) return;
    const [f = '', ...rest] = user.name.split(' ');
    setFirst(f);
    setLast(rest.join(' '));
    setSchool(user.school);
    setGrade(user.grade);
  }, [user]);

  const save = async () => {
    setError(null);
    setBusy(true);
    try {
      const gradeNum = parseInt(grade, 10);
      await updateProfile({
        full_name: `${first} ${last}`.trim(),
        school_name: school.trim() || undefined,
        grade_or_year: Number.isNaN(gradeNum) ? undefined : gradeNum,
      });
      clearUser(); // refetch the fresh identity everywhere
      navigate('/app/profile');
    } catch {
      setError('Could not save. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <PageTitle title="Edit Profile" />
      <Card className="flex flex-col gap-4 !p-8">
        <div className="flex flex-col items-center gap-2">
          <Av initials={user?.initials ?? '…'} size="xl" />
          <button type="button" className="cursor-pointer text-sm font-semibold text-blue-600 dark:text-blue-400">
            Change Photo
          </button>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">First Name</span>
            <input value={first} onChange={(e) => setFirst(e.target.value)} className="rounded-xl bg-gray-100 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">Last Name</span>
            <input value={last} onChange={(e) => setLast(e.target.value)} className="rounded-xl bg-gray-100 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500" />
          </label>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">School Name</span>
          <input value={school} onChange={(e) => setSchool(e.target.value)} className="rounded-xl bg-gray-100 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500" />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">Grade</span>
          <select
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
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
        {error && <p className="text-center text-sm font-semibold text-red-500">{error}</p>}
        <div className="mt-2 flex gap-3">
          <Btn label="Cancel" variant="secondary" onClick={() => navigate('/app/profile')} className="flex-1" />
          <Btn label={busy ? 'Saving…' : 'Save Changes'} onClick={busy ? undefined : save} className="flex-1" />
        </div>
      </Card>
    </div>
  );
}

export function Portfolio() {
  const user = useUser();
  const { progress } = useAcademyProgress();
  const modules = ACADEMY_MODULES.filter((m) => !m.assessment);
  const doneModules = modules.filter((m) => progress[m.id]);
  const academyPct = Math.round((doneModules.length / modules.length) * 100);
  const certified = user?.certified || (loadResult()?.passed ?? false);

  const completed = useApplications().filter(
    (a) => a.studentName === user?.name && a.completedAt,
  );
  const latestReflection = [...completed].reverse().find((a) => a.reflection);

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
          <Av initials={user?.initials ?? '…'} size="xl" />
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">{user?.name ?? 'Loading…'}</h2>
            <p className="text-sm font-medium text-gray-500 dark:text-slate-400">
              {[user?.grade, user?.school].filter(Boolean).join(' · ') || user?.email}
            </p>
            <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-gray-600 dark:text-slate-400">
              <Star size={12} className="fill-amber-400 text-amber-400" />
              {certified ? 'Shadow360 Ready · Certified' : `Readiness Academy · ${academyPct}% complete`}
            </p>
          </div>
        </div>
        <div className="mt-8 grid grid-cols-3 rounded-2xl bg-gray-50 dark:bg-slate-800/50 py-4 text-center">
          {[
            { label: 'Verified hours', v: completed.filter((a) => a.hoursVerified).reduce((s, a) => s + (a.hours ?? 0), 0) },
            { label: 'Shifts', v: completed.length },
            { label: 'Modules', v: `${doneModules.length}/${modules.length}` },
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
            {completed.length === 0 && (
              <p className="text-sm text-gray-500 dark:text-slate-400">
                Your completed shifts will appear here.
              </p>
            )}
            {completed.map((a) => {
              const s = liveShiftById(a.shiftId);
              return (
                <div key={a.id} className="flex items-start gap-3">
                  <CheckCircle
                    size={14}
                    className={`mt-0.5 ${a.hoursVerified ? 'text-emerald-500' : 'text-amber-400'}`}
                  />
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-slate-100">
                      {s.title}{' '}
                      <span className={`text-xs font-semibold ${a.hoursVerified ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                        · {a.hours}h {a.hoursVerified ? 'verified' : 'pending'}
                      </span>
                    </p>
                    <p className="text-xs text-gray-500 dark:text-slate-400">
                      {s.practice} · {s.location} · {s.date} · with {s.mentor}
                    </p>
                    {a.mentorFeedback && (
                      <p className="mt-0.5 text-xs text-gray-600 italic dark:text-slate-300">
                        "{a.mentorFeedback}" — {s.mentor}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="mt-8">
          <SectionLabel>Completed Modules</SectionLabel>
          <div className="flex flex-wrap gap-2">
            {doneModules.length === 0 && (
              <p className="text-sm text-gray-500 dark:text-slate-400">
                Finish Academy modules to show them here.
              </p>
            )}
            {doneModules.map((m) => (
              <Tag key={m.id} label={m.title} tone="green" />
            ))}
          </div>
        </div>
        <div className="mt-8">
          <SectionLabel>Reflection Highlight</SectionLabel>
          {latestReflection ? (
            <div className="rounded-2xl border-l-4 border-blue-600 bg-blue-50 dark:bg-blue-950/40 p-5">
              <p className="leading-relaxed text-gray-700 dark:text-slate-300 italic">
                {latestReflection.reflection}
              </p>
              <p className="mt-2 text-xs font-bold text-gray-400 dark:text-slate-500">
                {liveShiftById(latestReflection.shiftId).title} reflection
              </p>
            </div>
          ) : (
            <p className="text-sm text-gray-500 dark:text-slate-400">
              After your first shift, your reflection shows up here.
            </p>
          )}
        </div>
        <div className="mt-8">
          <div className="mb-2 flex items-center justify-between">
            <SectionLabel>Academy Progress</SectionLabel>
            <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{academyPct}%</span>
          </div>
          <ProgressBar pct={academyPct} />
        </div>
      </Card>
      <p className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400 dark:text-slate-500">
        <Download size={12} /> Downloads as a single-page PDF · <Share2 size={12} /> Share link
        coming soon
      </p>
    </div>
  );
}
