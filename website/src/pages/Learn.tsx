import { Check, CheckCircle, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Btn, Card, PageTitle, SectionLabel, Tag, type TagTone } from '../components/ui';
import { LESSONS, TRACKS, trackById, type TrackId } from '../lib/data';

const badgeTone: Record<string, TagTone> = {
  New: 'blue',
  'In Progress': 'amber',
  Locked: 'gray',
};

export function Learn() {
  const [active, setActive] = useState<TrackId | 'all'>('all');
  const lessons = active === 'all' ? LESSONS : LESSONS.filter((l) => l.track === active);
  return (
    <div>
      <PageTitle
        title="Learn"
        sub="Five career paths. Short modules that unlock real opportunities."
        right={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActive('all')}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold ${
                active === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-600'
              }`}
            >
              All Paths
            </button>
            {TRACKS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActive(t.id)}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-transform hover:-translate-y-0.5 ${
                    active === t.id ? `${t.solid} text-white` : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-600'
                  }`}
                >
                  <Icon size={13} />
                  {t.name}
                </button>
              );
            })}
          </div>
        }
      />
      {active !== 'all' && (
        <p className="-mt-3 mb-5 text-sm text-gray-500 dark:text-slate-400">{trackById(active).desc}</p>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {lessons.map((l) => {
          const track = trackById(l.track);
          const locked = l.badge === 'Locked';
          const Icon = track.icon;
          return (
            <Link
              key={l.id}
              to={locked ? '#' : `/app/lesson/${l.id}`}
              className={locked ? 'cursor-not-allowed' : ''}
            >
              <Card className={`h-full transition-shadow ${locked ? 'opacity-60' : 'hover:shadow-md'}`}>
                <div className="flex items-start justify-between">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${track.bg} ${track.text}`}>
                    <Icon size={20} />
                  </span>
                  <Tag label={l.badge} tone={badgeTone[l.badge]} />
                </div>
                <p className="mt-4 font-bold text-gray-900 dark:text-slate-100">{l.title}</p>
                <p className="mt-0.5 text-xs text-gray-500 dark:text-slate-400">
                  {track.name} · {l.sub}
                </p>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function Lesson() {
  const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title="Intro to Emergency Care" sub="Doctor · Module 1 · 10 min read" />
      <Card className="flex flex-col gap-5 !p-8">
        <p className="leading-relaxed text-gray-700 dark:text-slate-300">
          Emergency medicine is one of the most dynamic fields in healthcare. Providers must make
          rapid, high-stakes decisions while maintaining composure under pressure.
        </p>
        <div className="flex h-44 items-center justify-center rounded-2xl bg-gray-100 dark:bg-slate-800 text-xs font-medium text-gray-400 dark:text-slate-500">
          Emergency Room Overview
        </div>
        <p className="leading-relaxed text-gray-700 dark:text-slate-300">
          The emergency department (ED) serves as the frontline for acute care. From trauma patients
          to sudden illness, the ED handles cases requiring immediate attention.
        </p>
        <div className="rounded-2xl border-l-4 border-blue-600 bg-blue-50 dark:bg-blue-950/40 p-5">
          <p className="mb-1 text-xs font-bold text-blue-600 dark:text-blue-400">KEY INSIGHT</p>
          <p className="leading-relaxed text-gray-700 dark:text-slate-300">
            About 1 in 5 Americans visits an ED each year. The average visit lasts 2.5 hours.
          </p>
        </div>
        <p className="leading-relaxed text-gray-700 dark:text-slate-300">
          Roles include emergency physicians, nurses, paramedics, PAs, and support staff. Each plays
          a critical part in patient outcomes. As a shadowing student, you&apos;ll observe how the
          team communicates and prioritizes patients in real time.
        </p>
        <Btn label="Mark as Complete" onClick={() => navigate('/app/quiz/doc-1')} />
      </Card>
    </div>
  );
}

const ANSWERS = [
  'Sorting patients by severity of condition',
  'Cleaning and sterilizing equipment',
  'Scheduling follow-up appointments',
  'Documenting patient medical history',
];

export function Quiz() {
  const navigate = useNavigate();
  const [sel, setSel] = useState<number | null>(null);
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-extrabold text-gray-900 dark:text-slate-100">Emergency Care — Module 1</h1>
        <Tag label="1 of 10" tone="blue" />
      </div>
      <Card className="!p-8">
        <h2 className="text-lg leading-snug font-extrabold text-gray-900 dark:text-slate-100">
          What does &ldquo;triage&rdquo; mean in an emergency department?
        </h2>
        <div className="mt-6 flex flex-col gap-3">
          {ANSWERS.map((a, i) => (
            <button
              key={a}
              type="button"
              onClick={() => setSel(i)}
              className={`cursor-pointer rounded-2xl border-2 p-4 text-left text-sm font-semibold transition-colors ${
                sel === i
                  ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400'
                  : 'border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 text-gray-700 dark:text-slate-300 hover:border-gray-300 dark:hover:border-slate-500'
              }`}
            >
              {a}
            </button>
          ))}
        </div>
        <Btn label="Submit Answer" onClick={() => navigate('/app/quiz-results')} className="mt-6 w-full" />
      </Card>
    </div>
  );
}

const REVIEW = [
  { q: 'What does "triage" mean in an emergency department?', yours: 'Sorting patients by severity of condition', correct: true },
  { q: 'Which vital sign is measured with a sphygmomanometer?', yours: 'Blood pressure', correct: true },
  { q: 'What does "Code Blue" typically indicate in a hospital?', yours: 'A fire in the building', right: 'A patient in cardiac or respiratory arrest', correct: false },
  { q: 'Who typically performs the initial patient assessment in the ED?', yours: 'The triage nurse', correct: true },
];

export function QuizResults() {
  const [reviewing, setReviewing] = useState(false);
  return (
    <div className="mx-auto max-w-2xl">
      {!reviewing ? (
        <Card className="flex flex-col items-center !p-10 text-center">
          <span className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/40">
            <CheckCircle size={52} className="text-emerald-500" />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold text-gray-900 dark:text-slate-100">You Passed!</h1>
          <p className="mt-2 text-5xl font-extrabold text-blue-600 dark:text-blue-400">90%</p>
          <p className="mt-1 text-sm font-medium text-gray-500 dark:text-slate-400">9 out of 10 correct</p>
          <div className="mt-6 w-full rounded-2xl bg-blue-50 dark:bg-blue-950/40 p-4 text-left">
            <p className="text-sm font-bold text-blue-600 dark:text-blue-400">🏆 Achievement Unlocked</p>
            <p className="mt-1 text-sm text-gray-700 dark:text-slate-300">Doctor Track — Module 1 Complete</p>
          </div>
          <div className="mt-8 flex w-full flex-col gap-3">
            <Btn label="Continue Learning" to="/app/learn" />
            <Btn label="Review Answers" variant="ghost" onClick={() => setReviewing(true)} />
          </div>
        </Card>
      ) : (
        <div>
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-xl font-extrabold text-gray-900 dark:text-slate-100">Answer Review</h1>
            <Tag label="9/10 correct" tone="green" />
          </div>
          <div className="flex flex-col gap-4">
            {REVIEW.map((r, i) => (
              <Card key={i}>
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                      r.correct ? 'bg-emerald-50 dark:bg-emerald-950/40' : 'bg-red-50 dark:bg-red-950/40'
                    }`}
                  >
                    {r.correct ? (
                      <Check size={14} className="text-emerald-500" strokeWidth={3} />
                    ) : (
                      <X size={14} className="text-red-500" strokeWidth={3} />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-slate-100">
                      Q{i + 1}. {r.q}
                    </p>
                    <div className="mt-2">
                      <SectionLabel>Your answer</SectionLabel>
                      <p className={`-mt-1 text-sm font-semibold ${r.correct ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                        {r.yours}
                      </p>
                    </div>
                    {!r.correct && r.right && (
                      <div className="mt-2">
                        <SectionLabel>Correct answer</SectionLabel>
                        <p className="-mt-1 text-sm font-semibold text-emerald-600 dark:text-emerald-400">{r.right}</p>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
          <div className="mt-6">
            <Btn label="Continue Learning" to="/app/learn" className="w-full" />
          </div>
        </div>
      )}
    </div>
  );
}
