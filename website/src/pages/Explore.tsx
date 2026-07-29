import { Calendar, Check, CheckCircle, Circle, Clock, FileSignature, HeartPulse, MapPin, Sparkles, Users } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';

import { Btn, Card, PageTitle, SectionLabel } from '../components/ui';
import { ACADEMY_MODULES, useAcademyProgress } from '../lib/academy';
import { loadResult } from '../lib/assessment';
import { AGREEMENT_FORMS, useAgreementUploads } from '../lib/agreements';
import { ALL_HEALTH_REQUIREMENTS, useHealthDocs } from '../lib/health';
import { demoCertify, liveShiftById, useLiveShifts } from '../lib/program';
import {
  DAYS,
  EXPERIENCES,
  STATIC_REQUIREMENTS,
  TIME_BLOCKS,
  experienceById,
  matchesPrefs,
  timeBlockById,
  useShiftPrefs,
  type ExperienceId,
  type Shift,
} from '../lib/shifts';

function useEligibility() {
  const { progress } = useAcademyProgress();
  const modules = ACADEMY_MODULES.filter((m) => !m.assessment);
  const modulesDone = modules.every((m) => progress[m.id]);
  const assessmentPassed = loadResult()?.passed ?? false;
  return { modulesDone, assessmentPassed, eligible: modulesDone && assessmentPassed };
}

function ShiftCard({ shift, recommended }: { shift: Shift; recommended?: boolean }) {
  const exp = experienceById(shift.experience);
  const block = timeBlockById(shift.block);
  return (
    <Link to={`/app/opportunity/${shift.id}`} className="block h-full">
      <Card className="flex h-full flex-col transition-shadow hover:shadow-md">
        <div className="flex items-start justify-between gap-2">
          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${exp.bg} ${exp.text}`}>{exp.name}</span>
          {recommended && (
            <span className="flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
              <Sparkles size={11} /> Fits your hours
            </span>
          )}
        </div>
        <p className="mt-3 font-bold text-gray-900 dark:text-slate-100">{shift.title}</p>
        <p className="text-xs text-gray-500 dark:text-slate-400">
          {shift.practice} · {shift.location}
        </p>
        <p className="mt-1.5 text-xs text-gray-500 dark:text-slate-400">
          with <span className="font-semibold text-gray-700 dark:text-slate-300">{shift.mentor}</span>, {shift.mentorRole}
        </p>
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-3 text-xs text-gray-400 dark:text-slate-500">
          <span className="flex items-center gap-1">
            <Calendar size={11} /> {shift.day} · {shift.date}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={11} /> {block.hours}
          </span>
          <span className="flex items-center gap-1">
            <Users size={11} /> {shift.spots} spot{shift.spots > 1 ? 's' : ''}
          </span>
        </div>
      </Card>
    </Link>
  );
}

export function Explore() {
  const { prefs, toggleDay, toggleBlock } = useShiftPrefs();
  const [tierFilter, setTierFilter] = useState<ExperienceId | 'all'>('all');
  const { eligible } = useEligibility();
  const openShifts = useLiveShifts().filter((s) => s.status === 'open');

  const hasPrefs = prefs.days.length > 0 || prefs.blocks.length > 0;
  const filtered =
    tierFilter === 'all' ? openShifts : openShifts.filter((s) => s.experience === tierFilter);
  const recommended = filtered.filter((s) => matchesPrefs(s, prefs));
  const others = filtered.filter((s) => !recommended.includes(s));

  return (
    <div>
      <PageTitle
        title="Explore"
        sub="Real shadowing shifts at partner practices. Set your availability and we'll surface what fits."
      />

      {!eligible && (
        <Card className="mb-6 flex items-center gap-3 border-amber-200! bg-amber-50/60! dark:border-amber-900/60! dark:bg-amber-950/20!">
          <span className="text-lg">🔓</span>
          <p className="flex-1 text-sm text-gray-700 dark:text-slate-300">
            You can browse shifts now, finish the{' '}
            <Link to="/app/learn" className="font-bold text-blue-600 underline dark:text-blue-400">
              Readiness Academy
            </Link>{' '}
            and pass the assessment to unlock applying.
          </p>
          <button
            type="button"
            onClick={demoCertify}
            className="shrink-0 cursor-pointer rounded-xl border border-amber-300 px-3 py-1.5 text-xs font-bold text-amber-700 hover:bg-amber-100 dark:border-amber-800 dark:text-amber-400 dark:hover:bg-amber-950/40"
          >
            Demo: certify me
          </button>
        </Card>
      )}

      {/* Experience tiers */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {EXPERIENCES.map((e) => (
          <Card key={e.id} className="!p-4">
            <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${e.bg} ${e.text}`}>{e.name}</span>
            <p className="mt-2.5 text-xs font-bold text-gray-900 dark:text-slate-100">{e.duration}</p>
            <p className="mt-1 text-xs leading-relaxed text-gray-500 dark:text-slate-400">{e.desc}</p>
          </Card>
        ))}
      </div>

      {/* Availability picker */}
      <Card className="mb-8">
        <SectionLabel>Your availability</SectionLabel>
        <p className="-mt-1 mb-3 text-sm text-gray-500 dark:text-slate-400">
          Pick the days and times you're free, we'll recommend shifts that fit.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {DAYS.map((d) => {
            const on = prefs.days.includes(d);
            return (
              <button
                key={d}
                type="button"
                onClick={() => toggleDay(d)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  on
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {d}
              </button>
            );
          })}
          <span className="mx-1 hidden h-5 w-px bg-gray-200 sm:block dark:bg-slate-700" />
          {TIME_BLOCKS.map((b) => {
            const on = prefs.blocks.includes(b.id);
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => toggleBlock(b.id)}
                title={b.hours}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  on
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {b.label}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Tier filter */}
      <div className="mb-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTierFilter('all')}
          className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold ${
            tierFilter === 'all'
              ? 'bg-gray-900 text-white dark:bg-white dark:text-slate-900'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
          }`}
        >
          All experiences
        </button>
        {EXPERIENCES.map((e) => (
          <button
            key={e.id}
            type="button"
            onClick={() => setTierFilter(e.id)}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold ${
              tierFilter === e.id
                ? `${e.solid} text-white`
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            {e.name}
          </button>
        ))}
      </div>

      {/* Recommended */}
      {hasPrefs && (
        <div className="mb-8">
          <SectionLabel>Recommended for you</SectionLabel>
          {recommended.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {recommended.map((s) => (
                <ShiftCard key={s.id} shift={s} recommended />
              ))}
            </div>
          ) : (
            <Card className="text-sm text-gray-500 dark:text-slate-400">
              Nothing matches those hours yet, new shifts are added all the time. The full list is below.
            </Card>
          )}
        </div>
      )}

      {/* All / other shifts */}
      <SectionLabel>{hasPrefs ? 'Other shifts' : 'All shifts'}</SectionLabel>
      {!hasPrefs && (
        <p className="-mt-1 mb-3 text-sm text-gray-500 dark:text-slate-400">
          Tip: set your availability above to see recommendations first.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {others.map((s) => (
          <ShiftCard key={s.id} shift={s} />
        ))}
      </div>
    </div>
  );
}

export function OpportunityDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  useLiveShifts(); // re-render when the live shift data changes
  const shift = liveShiftById(id);
  const exp = experienceById(shift.experience);
  const block = timeBlockById(shift.block);
  const { modulesDone, assessmentPassed, eligible } = useEligibility();

  const autoRequirements = [
    { label: 'Completed Shadow360 modules', done: modulesDone, to: '/app/learn' },
    { label: 'Passed readiness assessment', done: assessmentPassed, to: '/app/module/m10' },
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-3xl bg-gradient-to-br from-blue-800 to-blue-500 p-8 text-white">
        <span className="rounded-full bg-white/25 px-2.5 py-1 text-xs font-bold">{exp.name} Experience</span>
        <h1 className="mt-3 text-2xl font-extrabold">{shift.title}</h1>
        <p className="mt-1 text-blue-100">
          {shift.practice} · {shift.location}
        </p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-blue-50">
          <span className="flex items-center gap-1.5">
            <Calendar size={14} /> {shift.day} · {shift.date}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock size={14} /> {block.hours}
          </span>
          <span className="flex items-center gap-1.5">
            <Users size={14} /> {shift.spots} spot{shift.spots > 1 ? 's' : ''}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin size={14} /> {shift.location}
          </span>
        </div>
      </div>

      <Card className="mt-6 flex flex-col gap-6 !p-8">
        <div>
          <SectionLabel>About this experience</SectionLabel>
          <p className="leading-relaxed text-gray-700 dark:text-slate-300">{shift.about}</p>
          <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">
            {exp.duration}. {exp.desc}
          </p>
        </div>

        <div>
          <SectionLabel>Your mentor</SectionLabel>
          <p className="text-sm text-gray-700 dark:text-slate-300">
            <span className="font-bold">{shift.mentor}</span> · {shift.mentorRole}
          </p>
        </div>

        <div>
          <SectionLabel>Requirements</SectionLabel>
          <div className="flex flex-col gap-2.5">
            {autoRequirements.map((r) => (
              <div key={r.label} className="flex items-center gap-2.5 text-sm">
                {r.done ? (
                  <CheckCircle size={17} className="shrink-0 text-emerald-500" />
                ) : (
                  <Circle size={17} className="shrink-0 text-gray-300 dark:text-slate-600" />
                )}
                <span className={r.done ? 'text-gray-700 dark:text-slate-300' : 'text-gray-500 dark:text-slate-400'}>
                  {r.label}
                </span>
                {!r.done && (
                  <Link to={r.to} className="text-xs font-bold text-blue-600 underline dark:text-blue-400">
                    Finish this
                  </Link>
                )}
              </div>
            ))}
            {STATIC_REQUIREMENTS.map((r) => (
              <div key={r} className="flex items-center gap-2.5 text-sm text-gray-500 dark:text-slate-400">
                <Check size={17} className="shrink-0 text-gray-300 dark:text-slate-600" />
                {r}
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-gray-400 dark:text-slate-500">
            You'll confirm the remaining items during your application.
          </p>
        </div>

        {eligible ? (
          <Btn label="Apply Now" onClick={() => navigate(`/app/apply/${shift.id}`)} />
        ) : (
          <div className="rounded-2xl bg-gray-50 p-4 text-center dark:bg-slate-800/50">
            <p className="text-sm font-semibold text-gray-700 dark:text-slate-300">
              Applying unlocks when you're certified
            </p>
            <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
              Complete the Academy modules and pass the readiness assessment, then come back to apply.
            </p>
            <Btn label="Go to the Academy" variant="secondary" to="/app/learn" className="mt-3" />
            <button
              type="button"
              onClick={demoCertify}
              className="mt-3 cursor-pointer text-xs font-bold text-gray-400 underline hover:text-gray-600 dark:text-slate-500 dark:hover:text-slate-300"
            >
              Demo: skip ahead, certify me instantly
            </button>
          </div>
        )}
      </Card>
    </div>
  );
}

export function OpportunityApplied() {
  const { state } = useLocation() as {
    state: { title?: string; location?: string; date?: string } | null;
  };
  const healthDocs = useHealthDocs();
  const healthDone = ALL_HEALTH_REQUIREMENTS.filter((r) => healthDocs[r.id]).length;
  const healthTotal = ALL_HEALTH_REQUIREMENTS.length;
  const healthComplete = healthDone === healthTotal;
  const agreementUploads = useAgreementUploads();
  const agreementsDone = AGREEMENT_FORMS.filter((f) => agreementUploads[f.id]).length;
  const agreementsComplete = agreementsDone === AGREEMENT_FORMS.length;
  const rows = [
    { label: 'Opportunity', value: state?.title ?? 'Shadowing shift' },
    { label: 'Location', value: state?.location ?? 'Partner practice' },
    { label: 'Date', value: state?.date ?? 'To be confirmed' },
  ];
  return (
    <div className="mx-auto max-w-xl">
      <Card className="flex flex-col items-center !p-10 text-center">
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/40">
          <CheckCircle size={52} className="text-emerald-500" />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold text-gray-900 dark:text-slate-100">Application Sent!</h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">You&apos;ll hear back within 48 hours.</p>
        <div className="mt-6 w-full overflow-hidden rounded-2xl border border-gray-200 text-left dark:border-slate-700">
          {rows.map((r, i, a) => (
            <div
              key={r.label}
              className={`flex justify-between gap-4 px-4 py-3 ${i < a.length - 1 ? 'border-b border-gray-200 dark:border-slate-700' : ''}`}
            >
              <span className="shrink-0 text-sm text-gray-500 dark:text-slate-400">{r.label}</span>
              <span className="text-right text-sm font-bold text-gray-900 dark:text-slate-100">{r.value}</span>
            </div>
          ))}
        </div>
        <p className="mt-5 text-sm leading-relaxed text-gray-500 dark:text-slate-400">
          The practice will review your application and confirm your spot. You&apos;ll get next steps
          with your confirmation.
        </p>

        <Link
          to="/app/health"
          className={`mt-5 block w-full rounded-2xl border p-4 text-left transition-shadow hover:shadow-md ${
            healthComplete
              ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/20'
              : 'border-amber-200 bg-amber-50/60 dark:border-amber-900/60 dark:bg-amber-950/20'
          }`}
        >
          <p className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-slate-100">
            <HeartPulse
              size={16}
              className={healthComplete ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}
            />
            {healthComplete ? 'Health requirements complete' : 'Next step: health requirements'}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-gray-600 dark:text-slate-400">
            {healthComplete
              ? `All ${healthTotal} documents are in. You're clear for your first shift.`
              : `${healthDone} of ${healthTotal} documents uploaded. Your physical, titers, and vaccine records must be in before your first shift, tap to upload them.`}
          </p>
        </Link>

        <Link
          to="/app/agreements"
          className={`mt-3 block w-full rounded-2xl border p-4 text-left transition-shadow hover:shadow-md ${
            agreementsComplete
              ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/20'
              : 'border-amber-200 bg-amber-50/60 dark:border-amber-900/60 dark:bg-amber-950/20'
          }`}
        >
          <p className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-slate-100">
            <FileSignature
              size={16}
              className={agreementsComplete ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}
            />
            {agreementsComplete ? 'Agreements signed and uploaded' : 'Sign your agreements'}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-gray-600 dark:text-slate-400">
            {agreementsComplete
              ? 'Both signed forms are on file.'
              : `${agreementsDone} of ${AGREEMENT_FORMS.length} uploaded. Download the consent & liability waiver and the HIPAA agreement, sign them with your parent or guardian, and upload them back.`}
          </p>
        </Link>

        <div className="mt-6 flex w-full flex-col gap-3">
          <Btn label="Back to Explore" to="/app/explore" />
          <Btn label="Track in My Applications" variant="ghost" to="/app/applications" />
        </div>
      </Card>
    </div>
  );
}
