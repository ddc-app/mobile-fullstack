import { Calendar, Check, Clock, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { Btn, Card, PageTitle, SectionLabel } from '../components/ui';
import {
  ApiError,
  applyToShift,
  getShiftDetail,
  shiftHasPassed,
  type ApiShiftDetail,
} from '../lib/api';
import { APPLICATION_QUESTIONS, submitApplication } from '../lib/program';
import { useUser } from '../lib/user';
import { experienceById, timeBlockById, type ExperienceId, type TimeBlockId } from '../lib/shifts';

const ANSWER_MAX = 280;

const CONFIRMATIONS = [
  "I'll follow the dress code and wear closed-toe shoes",
  "I'll bring photo ID on the day",
  'A parent or guardian consents to my participation (if under 18)',
];

export function ApplyForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useUser();
  const [detail, setDetail] = useState<ApiShiftDetail | null>(null);
  const [loadError, setLoadError] = useState(false);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [confirmed, setConfirmed] = useState<boolean[]>(CONFIRMATIONS.map(() => false));
  const [showErrors, setShowErrors] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getShiftDetail(id ?? '')
      .then(setDetail)
      .catch(() => setLoadError(true));
  }, [id]);

  const missingAnswers = APPLICATION_QUESTIONS.filter(
    (q) => q.required && !(answers[q.id] ?? '').trim(),
  );
  const allConfirmed = confirmed.every(Boolean);
  const ready = missingAnswers.length === 0 && allConfirmed;

  const submit = async () => {
    if (!detail) return;
    if (!ready) {
      setShowErrors(true);
      return;
    }
    setServerError(null);
    setBusy(true);
    try {
      // The real, server-gated application (re-checks eligibility + documents).
      await applyToShift(detail.id);
      // Mirror into the local demo store so the admin/mentor portals see it too.
      submitApplication(
        detail.id,
        {
          name: user?.name ?? 'Student',
          initials: user?.initials ?? '?',
          school: user?.school ?? '',
          grade: user?.grade ?? '',
        },
        APPLICATION_QUESTIONS.filter((q) => (answers[q.id] ?? '').trim()).map((q) => ({
          q: q.label,
          a: (answers[q.id] ?? '').trim(),
        })),
      );
      navigate('/app/applied', {
        state: {
          title: detail.title,
          location: `${detail.practice ?? ''} · ${detail.location ?? ''}`,
          date: `${detail.day ?? ''} · ${detail.date ?? ''}`,
        },
      });
    } catch (e) {
      setServerError(
        e instanceof ApiError ? e.message : 'Could not submit. Check your connection and try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  if (loadError) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card className="!p-8 text-center text-sm font-semibold text-gray-700 dark:text-slate-300">
          This shift isn't available anymore.
        </Card>
      </div>
    );
  }
  if (!detail) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card className="!p-8 text-center text-sm font-semibold text-gray-500 dark:text-slate-400">
          Loading…
        </Card>
      </div>
    );
  }
  if (shiftHasPassed(detail)) {
    // Backend would 409 the submit anyway; don't render a form that can't succeed.
    return (
      <div className="mx-auto max-w-2xl">
        <Card className="!p-8 text-center">
          <p className="text-sm font-semibold text-gray-700 dark:text-slate-300">
            This shift has already taken place
          </p>
          <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
            New shifts open all the time — keep an eye on Explore.
          </p>
          <Btn label="Back to Explore" variant="secondary" to="/app/explore" className="mt-4" />
        </Card>
      </div>
    );
  }

  const shift = {
    id: detail.id,
    title: detail.title,
    practice: detail.practice ?? '',
    location: detail.location ?? '',
    mentor: detail.mentor ?? '',
    day: detail.day ?? 'TBD',
    date: detail.date ?? 'TBD',
    spots: detail.spots_remaining,
  };
  const exp = experienceById((detail.experience ?? 'intro') as ExperienceId);
  const block = timeBlockById((detail.block ?? 'morning') as TimeBlockId);
  const alreadyApplied = detail.already_applied;

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle
        title="Apply"
        sub="A few short questions, honest answers beat polished ones. No essay needed."
      />

      {/* Shift summary */}
      <Card className="mb-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${exp.bg} ${exp.text}`}>
              {exp.name}
            </span>
            <p className="mt-2 font-bold text-gray-900 dark:text-slate-100">{shift.title}</p>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              {shift.practice} · {shift.location} · with {shift.mentor}
            </p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400 dark:text-slate-500">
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

      {alreadyApplied ? (
        <Card className="text-sm text-gray-600 dark:text-slate-300">
          You already applied to this shift. Track it in{' '}
          <button
            type="button"
            onClick={() => navigate('/app/applications')}
            className="cursor-pointer font-bold text-blue-600 underline dark:text-blue-400"
          >
            My Applications
          </button>
          .
        </Card>
      ) : (
        <>
          {/* Questions */}
          <Card className="flex flex-col gap-5">
            <SectionLabel>Your answers</SectionLabel>
            {APPLICATION_QUESTIONS.map((q) => {
              const value = answers[q.id] ?? '';
              const missing = showErrors && q.required && !value.trim();
              return (
                <label key={q.id} className="flex flex-col gap-1.5">
                  <span className="text-sm font-bold text-gray-900 dark:text-slate-100">
                    {q.label}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-slate-400">{q.hint}</span>
                  <textarea
                    value={value}
                    onChange={(e) =>
                      setAnswers((a) => ({ ...a, [q.id]: e.target.value.slice(0, ANSWER_MAX) }))
                    }
                    rows={3}
                    placeholder="A sentence or two is plenty"
                    className={`mt-1 w-full resize-none rounded-2xl border-2 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-blue-500 dark:bg-slate-800/50 ${
                      missing
                        ? 'border-red-300 dark:border-red-900'
                        : 'border-gray-200 dark:border-slate-700'
                    }`}
                  />
                  <span
                    className={`text-right text-xs font-medium ${
                      missing ? 'text-red-500' : 'text-gray-400 dark:text-slate-500'
                    }`}
                  >
                    {missing ? 'Required' : `${value.length}/${ANSWER_MAX}`}
                  </span>
                </label>
              );
            })}
          </Card>

          {/* Confirmations */}
          <Card className="mt-6 flex flex-col gap-3">
            <SectionLabel>Before you submit</SectionLabel>
            {CONFIRMATIONS.map((c, i) => {
              const on = confirmed[i];
              const missing = showErrors && !on;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() =>
                    setConfirmed((arr) => arr.map((v, idx) => (idx === i ? !v : v)))
                  }
                  className="flex cursor-pointer items-start gap-2.5 text-left"
                >
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 ${
                      on
                        ? 'border-blue-600 bg-blue-600'
                        : missing
                          ? 'border-red-400'
                          : 'border-gray-300 dark:border-slate-600'
                    }`}
                  >
                    {on && <Check size={11} className="text-white" strokeWidth={3.5} />}
                  </span>
                  <span
                    className={`text-sm ${missing ? 'text-red-600 dark:text-red-400' : 'text-gray-600 dark:text-slate-400'}`}
                  >
                    {c}
                  </span>
                </button>
              );
            })}
          </Card>

          {showErrors && !ready && (
            <p className="mt-4 text-center text-sm font-semibold text-red-500">
              {missingAnswers.length > 0
                ? 'Answer the required questions above, a sentence is enough.'
                : 'Please confirm the items above to submit.'}
            </p>
          )}
          {serverError && (
            <p className="mt-4 text-center text-sm font-semibold text-red-500">{serverError}</p>
          )}

          <button
            type="button"
            onClick={busy ? undefined : submit}
            className={`mt-6 w-full cursor-pointer rounded-2xl px-5 py-3.5 text-sm font-bold text-white transition-all duration-200 ${
              ready && !busy
                ? 'bg-blue-600 hover:-translate-y-px hover:bg-blue-700 active:translate-y-0'
                : 'bg-gray-300 dark:bg-slate-700'
            }`}
          >
            {busy ? 'Submitting…' : 'Submit application'}
          </button>
          <p className="mt-3 text-center text-xs text-gray-400 dark:text-slate-500">
            Your answers go to the program admin and your mentor, {shift.mentor}.
          </p>
        </>
      )}
    </div>
  );
}
