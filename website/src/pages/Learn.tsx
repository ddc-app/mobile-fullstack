import { BookOpen, Check, CheckCircle, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Btn, Card, PageTitle, SectionLabel, Tag, type TagTone } from '../components/ui';
import { LESSONS } from '../lib/data';

const toneMap: Record<string, { tag: TagTone; icon: string }> = {
  blue: { tag: 'blue', icon: 'bg-blue-50 text-blue-600' },
  amber: { tag: 'amber', icon: 'bg-orange-50 text-amber-500' },
  gray: { tag: 'gray', icon: 'bg-gray-100 text-gray-400' },
};

export function Learn() {
  const filters = ['All', 'Beginner', 'Intermediate', 'Advanced'];
  const [active, setActive] = useState('All');
  return (
    <div>
      <PageTitle
        title="Learn"
        sub="Short modules that unlock real shadowing opportunities."
        right={
          <div className="flex gap-2">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setActive(f)}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold ${
                  active === f ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {LESSONS.map((l) => {
          const t = toneMap[l.tone];
          const locked = l.badge === 'Locked';
          return (
            <Link key={l.id} to={locked ? '#' : `/app/lesson/${l.id}`} className={locked ? 'cursor-not-allowed' : ''}>
              <Card className={`h-full transition-shadow ${locked ? 'opacity-60' : 'hover:shadow-md'}`}>
                <div className="flex items-start justify-between">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${t.icon}`}>
                    <BookOpen size={20} />
                  </span>
                  <Tag label={l.badge} tone={t.tag} />
                </div>
                <p className="mt-4 font-bold text-gray-900">{l.title}</p>
                <p className="mt-0.5 text-xs text-gray-500">{l.sub}</p>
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
      <PageTitle title="Intro to Emergency Care" sub="Module 1 · 10 min read" />
      <Card className="flex flex-col gap-5 !p-8">
        <p className="leading-relaxed text-gray-700">
          Emergency medicine is one of the most dynamic fields in healthcare. Providers must make
          rapid, high-stakes decisions while maintaining composure under pressure.
        </p>
        <div className="flex h-44 items-center justify-center rounded-2xl bg-gray-100 text-xs font-medium text-gray-400">
          Emergency Room Overview
        </div>
        <p className="leading-relaxed text-gray-700">
          The emergency department (ED) serves as the frontline for acute care. From trauma patients
          to sudden illness, the ED handles cases requiring immediate attention.
        </p>
        <div className="rounded-2xl border-l-4 border-blue-600 bg-blue-50 p-5">
          <p className="mb-1 text-xs font-bold text-blue-600">KEY INSIGHT</p>
          <p className="leading-relaxed text-gray-700">
            About 1 in 5 Americans visits an ED each year. The average visit lasts 2.5 hours.
          </p>
        </div>
        <p className="leading-relaxed text-gray-700">
          Roles include emergency physicians, nurses, paramedics, PAs, and support staff. Each plays
          a critical part in patient outcomes. As a shadowing student, you&apos;ll observe how the
          team communicates and prioritizes patients in real time.
        </p>
        <Btn label="Mark as Complete" onClick={() => navigate('/app/quiz/module-1')} />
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
        <h1 className="text-xl font-extrabold text-gray-900">Emergency Care — Module 1</h1>
        <Tag label="1 of 10" tone="blue" />
      </div>
      <Card className="!p-8">
        <h2 className="text-lg leading-snug font-extrabold text-gray-900">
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
                  ? 'border-blue-600 bg-blue-50 text-blue-600'
                  : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-gray-300'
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
          <span className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50">
            <CheckCircle size={52} className="text-emerald-500" />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold text-gray-900">You Passed!</h1>
          <p className="mt-2 text-5xl font-extrabold text-blue-600">90%</p>
          <p className="mt-1 text-sm font-medium text-gray-500">9 out of 10 correct</p>
          <div className="mt-6 w-full rounded-2xl bg-blue-50 p-4 text-left">
            <p className="text-sm font-bold text-blue-600">🏆 Achievement Unlocked</p>
            <p className="mt-1 text-sm text-gray-700">Emergency Medicine — Module 1 Complete</p>
          </div>
          <div className="mt-8 flex w-full flex-col gap-3">
            <Btn label="Continue Learning" to="/app/learn" />
            <Btn label="Review Answers" variant="ghost" onClick={() => setReviewing(true)} />
          </div>
        </Card>
      ) : (
        <div>
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-xl font-extrabold text-gray-900">Answer Review</h1>
            <Tag label="9/10 correct" tone="green" />
          </div>
          <div className="flex flex-col gap-4">
            {REVIEW.map((r, i) => (
              <Card key={i}>
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                      r.correct ? 'bg-emerald-50' : 'bg-red-50'
                    }`}
                  >
                    {r.correct ? (
                      <Check size={14} className="text-emerald-500" strokeWidth={3} />
                    ) : (
                      <X size={14} className="text-red-500" strokeWidth={3} />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-gray-900">
                      Q{i + 1}. {r.q}
                    </p>
                    <div className="mt-2">
                      <SectionLabel>Your answer</SectionLabel>
                      <p className={`-mt-1 text-sm font-semibold ${r.correct ? 'text-emerald-600' : 'text-red-600'}`}>
                        {r.yours}
                      </p>
                    </div>
                    {!r.correct && r.right && (
                      <div className="mt-2">
                        <SectionLabel>Correct answer</SectionLabel>
                        <p className="-mt-1 text-sm font-semibold text-emerald-600">{r.right}</p>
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
