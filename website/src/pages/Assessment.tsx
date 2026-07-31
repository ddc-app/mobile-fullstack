import { Award, Check, ChevronLeft, ChevronRight, Clock, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Btn, Card, SectionLabel } from '../components/ui';
import { ACADEMY_MODULES } from '../lib/academy';
import {
  ApiError,
  saveAttemptAnswers,
  startAttempt,
  submitAttempt,
  type Attempt,
  type SubmitResult,
} from '../lib/api';
import { PASS_PCT, saveResult } from '../lib/assessment';

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Donut chart: correct (emerald) vs missed (red), with the score in the middle. */
function ScoreDonut({ pct }: { pct: number }) {
  const r = 54;
  const c = 2 * Math.PI * r;
  const correctLen = (pct / 100) * c;
  return (
    <svg viewBox="0 0 140 140" className="h-44 w-44">
      <circle cx="70" cy="70" r={r} fill="none" strokeWidth="16" className="stroke-red-200 dark:stroke-red-950" />
      <circle
        cx="70"
        cy="70"
        r={r}
        fill="none"
        strokeWidth="16"
        strokeLinecap={pct > 0 && pct < 100 ? 'round' : 'butt'}
        strokeDasharray={`${correctLen} ${c - correctLen}`}
        transform="rotate(-90 70 70)"
        className="stroke-emerald-500"
      />
      <text
        x="70"
        y="66"
        textAnchor="middle"
        className="fill-gray-900 font-sans text-2xl font-extrabold dark:fill-slate-100"
      >
        {pct}%
      </text>
      <text x="70" y="86" textAnchor="middle" className="fill-gray-400 font-sans text-[10px] font-bold tracking-widest uppercase dark:fill-slate-500">
        Score
      </text>
    </svg>
  );
}

/**
 * The exam is server-driven: the backend draws the 50 questions (without the
 * answer key), stamps the 60-minute deadline, stores autosaved answers so the
 * attempt survives a refresh, and scores on submit. This page is the UI shell
 * around that attempt.
 */
export function Assessment() {
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [qi, setQi] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [showAllReview, setShowAllReview] = useState(false);
  const submittedRef = useRef(false);

  // Start (or resume) the server attempt.
  useEffect(() => {
    let active = true;
    startAttempt()
      .then((a) => {
        if (!active) return;
        setAttempt(a);
        setAnswers(a.questions.map((q) => q.selected_index));
        setSecondsLeft(a.seconds_remaining);
      })
      .catch((e) => {
        if (!active) return;
        // Show the server's reason (e.g. 503 when the question bank can't
        // cover a full draw) instead of blaming the connection.
        setLoadError(
          e instanceof ApiError
            ? e.status === 401
              ? 'Please log in to take the assessment.'
              : e.message
            : 'Could not reach the backend. Is it running on :8000?',
        );
      });
    return () => {
      active = false;
    };
  }, []);

  const answeredCount = answers.filter((a) => a !== null).length;

  const submit = async () => {
    if (submittedRef.current || !attempt) return;
    submittedRef.current = true;
    setSubmitting(true);
    try {
      // Flush every answer first — the server scores what IT has saved.
      await saveAttemptAnswers(
        attempt.id,
        attempt.questions.map((q, i) => ({ question_id: q.question_id, selected_index: answers[i] })),
      ).catch(() => {}); // past-deadline autosave is rejected; submit still scores saved answers
      const r = await submitAttempt(attempt.id);
      // Cache for the display pages (Home/Profile/Explore read this). The
      // server's certificate is the source of truth; `certified` is sticky.
      saveResult({
        pct: r.score_pct,
        correct: r.correct,
        total: r.total,
        passed: r.certified || r.passed,
        date: new Date().toISOString(),
        perModule: r.per_module,
      });
      setResult(r);
    } catch {
      submittedRef.current = false;
      setLoadError('Submitting failed. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };
  const submitRef = useRef(submit);
  submitRef.current = submit;

  // Countdown from the server-stamped deadline; auto-submit at zero.
  useEffect(() => {
    if (result || !attempt) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(id);
          submitRef.current();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [result, attempt]);

  const pick = (idx: number) => {
    if (!attempt) return;
    setAnswers((a) => {
      const next = [...a];
      next[qi] = idx;
      return next;
    });
    // Autosave in the background so the attempt survives a refresh.
    saveAttemptAnswers(attempt.id, [
      { question_id: attempt.questions[qi].question_id, selected_index: idx },
    ]).catch(() => {});
  };

  // ── Loading / error ───────────────────────────────────────────────────────
  if (loadError && !result) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card className="!p-8 text-center">
          <p className="text-sm font-semibold text-red-600 dark:text-red-400">{loadError}</p>
          <div className="mt-5 flex flex-col gap-2.5">
            <Btn label="Try again" onClick={() => navigate(0)} />
            <Btn label="Back to Academy" variant="ghost" to="/app/learn" />
          </div>
        </Card>
      </div>
    );
  }
  if (!attempt) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card className="!p-8 text-center">
          <p className="text-sm font-semibold text-gray-500 dark:text-slate-400">Preparing your exam…</p>
        </Card>
      </div>
    );
  }

  // ── Results ───────────────────────────────────────────────────────────────
  if (result) {
    const missed = result.review.map((q, i) => ({ q, i })).filter(({ q }) => !q.is_correct);
    const review = showAllReview ? result.review.map((q, i) => ({ q, i })) : missed;
    return (
      <div className="mx-auto max-w-2xl">
        <Card className="flex flex-col items-center !p-8 text-center">
          <span
            className={`flex h-16 w-16 items-center justify-center rounded-full ${
              result.passed ? 'bg-emerald-50 dark:bg-emerald-950/40' : 'bg-amber-50 dark:bg-amber-950/40'
            }`}
          >
            <Award size={30} className={result.passed ? 'text-emerald-500' : 'text-amber-500'} />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold text-gray-900 dark:text-slate-100">
            {result.passed ? 'You passed!' : 'Not this time'}
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
            {result.passed
              ? 'You met the Shadow360 readiness standard. Your certificate and badge are on the way.'
              : `You need ${PASS_PCT}% to pass. Review the modules below and try again, you can retake it anytime.`}
          </p>
          {result.certificate && (
            <p className="mt-2 text-xs font-bold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
              Certificate {result.certificate.serial}
            </p>
          )}

          <div className="mt-4 flex flex-col items-center gap-2 sm:flex-row sm:gap-8">
            <ScoreDonut pct={result.score_pct} />
            <div className="flex gap-6 sm:flex-col sm:gap-3 sm:text-left">
              <div>
                <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">{result.correct}</p>
                <p className="text-xs font-semibold text-gray-500 dark:text-slate-400">Correct</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-red-500">{result.total - result.correct}</p>
                <p className="text-xs font-semibold text-gray-500 dark:text-slate-400">Missed</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">{PASS_PCT}%</p>
                <p className="text-xs font-semibold text-gray-500 dark:text-slate-400">Needed to pass</p>
              </div>
            </div>
          </div>
        </Card>

        <Card className="mt-6">
          <SectionLabel>Performance by module</SectionLabel>
          <div className="flex flex-col gap-3.5">
            {ACADEMY_MODULES.filter((m) => result.per_module[m.id]).map((m) => {
              const pm = result.per_module[m.id];
              const pct = Math.round((pm.correct / pm.total) * 100);
              return (
                <div key={m.id}>
                  <div className="mb-1 flex items-center justify-between gap-3">
                    <span className="truncate text-sm font-semibold text-gray-700 dark:text-slate-300">{m.title}</span>
                    <span className={`shrink-0 text-sm font-bold ${m.text}`}>
                      {pm.correct}/{pm.total}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-slate-700">
                    <div className={`h-2 rounded-full ${m.solid}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <div className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <SectionLabel>{showAllReview ? 'All questions' : `Missed questions (${missed.length})`}</SectionLabel>
            <button
              type="button"
              onClick={() => setShowAllReview((v) => !v)}
              className="cursor-pointer text-sm font-semibold text-blue-600 dark:text-blue-400"
            >
              {showAllReview ? 'Show missed only' : 'Show all'}
            </button>
          </div>
          {review.length === 0 ? (
            <Card className="text-center text-sm font-semibold text-emerald-600 dark:text-emerald-400">
              Perfect score, nothing to review! 🎉
            </Card>
          ) : (
            <div className="flex flex-col gap-3">
              {review.map(({ q, i }) => (
                <Card key={q.question_id}>
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                        q.is_correct ? 'bg-emerald-50 dark:bg-emerald-950/40' : 'bg-red-50 dark:bg-red-950/40'
                      }`}
                    >
                      {q.is_correct ? (
                        <Check size={14} className="text-emerald-500" strokeWidth={3} />
                      ) : (
                        <X size={14} className="text-red-500" strokeWidth={3} />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-900 dark:text-slate-100">
                        Q{i + 1}. {q.prompt}
                      </p>
                      <p className="mt-1.5 text-sm">
                        <span className="font-semibold text-gray-400 dark:text-slate-500">Your answer: </span>
                        <span className={q.is_correct ? 'font-semibold text-emerald-600 dark:text-emerald-400' : 'font-semibold text-red-600 dark:text-red-400'}>
                          {q.your_index === null ? 'Not answered' : q.options[q.your_index]}
                        </span>
                      </p>
                      {!q.is_correct && (
                        <p className="mt-0.5 text-sm">
                          <span className="font-semibold text-gray-400 dark:text-slate-500">Correct: </span>
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">{q.options[q.correct_index]}</span>
                        </p>
                      )}
                      {q.explanation && (
                        <p className="mt-1.5 text-xs leading-relaxed text-gray-500 dark:text-slate-400">{q.explanation}</p>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 flex flex-col gap-3">
          <Btn
            label="Retake the assessment"
            variant={result.passed ? 'secondary' : 'primary'}
            onClick={() => navigate(0)}
          />
          <Btn label="Back to Academy" variant="ghost" to="/app/learn" />
        </div>
      </div>
    );
  }

  // ── Exam ──────────────────────────────────────────────────────────────────
  const q = attempt.questions[qi];
  const total = attempt.questions.length;
  const lowTime = secondsLeft < 5 * 60;
  const isLast = qi === total - 1;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold tracking-widest text-emerald-600 uppercase dark:text-emerald-400">
            Readiness Assessment
          </p>
          <p className="mt-0.5 text-sm font-semibold text-gray-500 dark:text-slate-400">
            Question {qi + 1} of {total} · {answeredCount} answered
          </p>
        </div>
        <span
          className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold tabular-nums ${
            lowTime
              ? 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400'
              : 'bg-gray-100 text-gray-700 dark:bg-slate-800 dark:text-slate-300'
          }`}
        >
          <Clock size={15} /> {formatTime(secondsLeft)}
        </span>
      </div>

      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-slate-700">
        <div
          className="h-1.5 rounded-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${((qi + 1) / total) * 100}%` }}
        />
      </div>

      <Card className="mt-6 !p-7">
        {q.situation && (
          <div className="mb-4 rounded-xl bg-emerald-50 p-3.5 dark:bg-emerald-950/40">
            <p className="text-xs font-extrabold tracking-widest text-emerald-600 uppercase dark:text-emerald-400">Scenario</p>
            <p className="mt-1 text-sm leading-relaxed text-gray-700 dark:text-slate-300">{q.situation}</p>
          </div>
        )}
        <h2 className="text-lg leading-snug font-extrabold text-gray-900 dark:text-slate-100">{q.prompt}</h2>
        <div className="mt-5 flex flex-col gap-3">
          {q.options.map((opt, idx) => {
            const selected = answers[qi] === idx;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => pick(idx)}
                className={`cursor-pointer rounded-2xl border-2 p-4 text-left text-sm font-semibold transition-colors ${
                  selected
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                    : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-gray-300 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300 dark:hover:border-slate-500'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </Card>

      <div className="mt-5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setQi((i) => Math.max(0, i - 1))}
          disabled={qi === 0}
          className="flex cursor-pointer items-center gap-1 rounded-xl px-4 py-2.5 text-sm font-bold text-gray-600 hover:bg-gray-100 disabled:cursor-default disabled:opacity-40 dark:text-slate-400 dark:hover:bg-slate-800"
        >
          <ChevronLeft size={16} /> Previous
        </button>
        {isLast ? (
          <Btn label="Submit exam" onClick={() => setConfirming(true)} />
        ) : (
          <button
            type="button"
            onClick={() => setQi((i) => Math.min(total - 1, i + 1))}
            className="flex cursor-pointer items-center gap-1 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
          >
            Next <ChevronRight size={16} />
          </button>
        )}
      </div>

      {/* Question navigator */}
      <div className="mt-6 flex flex-wrap gap-1.5">
        {attempt.questions.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setQi(i)}
            aria-label={`Go to question ${i + 1}`}
            className={`h-7 w-7 cursor-pointer rounded-lg text-[10px] font-bold transition-colors ${
              i === qi
                ? 'bg-emerald-500 text-white'
                : answers[i] !== null
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
                  : 'bg-gray-100 text-gray-400 dark:bg-slate-800 dark:text-slate-500'
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <p className="mt-4 text-center text-xs text-gray-400 dark:text-slate-500">
        Answers save automatically — you can refresh or come back and pick up where you left off.{' '}
        <Link to="/app/module/m10" className="font-semibold text-gray-500 underline dark:text-slate-400">
          Exit without submitting
        </Link>
      </p>

      {/* Submit confirmation */}
      {confirming && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-6" onClick={() => setConfirming(false)}>
          <div
            className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-extrabold text-gray-900 dark:text-slate-100">Submit your exam?</h3>
            <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">
              {answeredCount === total
                ? `All ${total} questions answered. Ready to see your score?`
                : `You've answered ${answeredCount} of ${total}. Unanswered questions count as incorrect.`}
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <Btn label={submitting ? 'Scoring…' : 'Submit and see results'} onClick={submitting ? undefined : submit} />
              <Btn label="Keep working" variant="secondary" onClick={() => setConfirming(false)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
