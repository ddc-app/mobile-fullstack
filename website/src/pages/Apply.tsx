import { Calendar, Check, Clock, MapPin, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';

import { DatePicker } from '../components/DatePicker';
import { Btn, Card, PageTitle, SectionLabel } from '../components/ui';
import {
  ApiError,
  applyToShift,
  formatPickedDates,
  getMe,
  getShiftDetail,
  shiftHasPassed,
  updateProfile,
  type ApiShiftDetail,
} from '../lib/api';
import { APPLICATION_QUESTIONS } from '../lib/program';
import { sanitizeName } from '../lib/name-input';
import { stripEmojis } from '../lib/strip-emoji';
import {
  VISIT_BOUNDS,
  experienceById,
  timeBlockById,
  type ExperienceId,
  type TimeBlockId,
} from '../lib/shifts';

const ANSWER_MAX = 280;

/** The server's whole-offering roster-cap message ("...maximum of 3
 * students...") is the one apply-time rejection that isn't about the dates
 * picked — no re-pick fixes it. There's no dedicated error code for it, but
 * the message wording is stable and documented server-side, so matching on
 * it is the cleanest signal available. */
function isRosterCapError(message: string): boolean {
  const m = message.toLowerCase();
  return m.includes('maximum of') && m.includes('students');
}

const CONFIRMATIONS = [
  "I'll follow the dress code and wear closed-toe shoes",
  "I'll bring photo ID on the day",
  "The parent/guardian contact I provide is real and reachable (if I'm under 18)",
];

export function ApplyForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [detail, setDetail] = useState<ApiShiftDetail | null>(null);
  const [loadError, setLoadError] = useState(false);
  // Normally carried in from the detail page's calendar. A deep link without
  // any gets the picker inline rather than a dead end.
  const [pickedDates, setPickedDates] = useState<string[]>(() =>
    (params.get('dates') ?? params.get('date') ?? '').split(',').filter(Boolean).sort(),
  );

  const [answers, setAnswers] = useState<Record<string, string>>({});
  // Parent/guardian contact — required for minors; the packet is emailed here
  // after approval. Prefilled from the profile when already on file.
  const [parentName, setParentName] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [parentPrefilled, setParentPrefilled] = useState(false);
  const [confirmed, setConfirmed] = useState<boolean[]>(CONFIRMATIONS.map(() => false));
  const [showErrors, setShowErrors] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // A roster-cap rejection ("...maximum of 3 students...") means this whole
  // opportunity is closed, not that these particular dates went stale —
  // retrying with different dates can't fix it, so resubmission is disabled
  // instead of clearing picked dates for a fresh calendar re-pick.
  const [rosterClosed, setRosterClosed] = useState(false);

  useEffect(() => {
    getShiftDetail(id ?? '')
      .then(setDetail)
      .catch(() => setLoadError(true));
    getMe()
      .then((me) => {
        if (me.profile?.parent_name) setParentName(me.profile.parent_name);
        if (me.profile?.parent_email) setParentEmail(me.profile.parent_email);
        if (me.profile?.parent_name && me.profile?.parent_email) setParentPrefilled(true);
      })
      .catch(() => {});
  }, [id]);

  const missingAnswers = APPLICATION_QUESTIONS.filter(
    (q) => q.required && !(answers[q.id] ?? '').trim(),
  );
  const allConfirmed = confirmed.every(Boolean);
  // A site shift can't be submitted below its tier's minimum date count — the
  // server would 422 (single-visit tiers: 1; longitudinal: 3-5).
  const minVisitsNeeded = VISIT_BOUNDS[(detail?.experience ?? 'intro') as ExperienceId].min;
  const needsDate = detail?.site != null && pickedDates.length < minVisitsNeeded;
  const needsParent =
    (detail?.requirements.parent_consent_required ?? false) &&
    (!parentName.trim() || !parentEmail.trim());
  const ready = missingAnswers.length === 0 && allConfirmed && !needsDate && !needsParent;

  const submit = async () => {
    if (!detail) return;
    if (!ready) {
      setShowErrors(true);
      return;
    }
    setServerError(null);
    setBusy(true);
    try {
      // Save the parent contact first — the consent packet is emailed there
      // once the program approves this application.
      if (detail.requirements.parent_consent_required && !parentPrefilled) {
        await updateProfile({
          parent_name: parentName.trim(),
          parent_email: parentEmail.trim(),
        });
      }
      // The server-gated application (re-checks eligibility + documents) is
      // the only record; the short answers ride along for the admin's review.
      await applyToShift(
        detail.id,
        APPLICATION_QUESTIONS.filter((q) => (answers[q.id] ?? '').trim()).map((q) => ({
          q: q.label,
          a: (answers[q.id] ?? '').trim(),
        })),
        pickedDates,
      );
      navigate('/app/applied', {
        state: {
          title: detail.title,
          location: detail.site
            ? `${detail.site.name} · ${detail.site.address}, ${detail.site.city}`
            : `${detail.practice ?? ''} · ${detail.location ?? ''}`,
          date: pickedDates.length
            ? `${formatPickedDates(pickedDates)} · ${detail.site?.opens_at ?? ''}–${detail.site?.closes_at ?? ''}`
            : `${detail.day ?? ''} · ${detail.date ?? ''}`,
        },
      });
    } catch (e) {
      const message =
        e instanceof ApiError ? e.message : 'Could not submit. Check your connection and try again.';
      setServerError(message);
      const rosterCap = e instanceof ApiError && isRosterCapError(message);
      setRosterClosed(rosterCap);
      // 409/422 on a site shift usually means a date went stale (filled up,
      // or the window moved) — clear them so the student re-picks from a
      // fresh calendar instead of resubmitting the same dead days. A
      // roster-cap rejection is different: no date choice fixes it, so leave
      // the picks alone (there's nothing to resubmit either way — see below).
      if (e instanceof ApiError && (e.status === 409 || e.status === 422) && detail.site && !rosterCap) {
        setPickedDates([]);
      }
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
  const site = detail.site;
  const experienceId = (detail.experience ?? 'intro') as ExperienceId;
  const exp = experienceById(experienceId);
  const bounds = VISIT_BOUNDS[experienceId];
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
              {site ? site.name : `${shift.practice} · ${shift.location} · with ${shift.mentor}`}
            </p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400 dark:text-slate-500">
          {site && (
            <span className="flex items-center gap-1">
              <MapPin size={11} /> {site.address}, {site.city}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Clock size={11} /> {site ? `${site.opens_at}–${site.closes_at}` : block.hours}
          </span>
          <span className="flex items-center gap-1">
            <Users size={11} /> {shift.spots} spot{shift.spots > 1 ? 's' : ''}
            {detail.spots_are_per_day ? ' per day' : ''}
          </span>
          {!site && (
            <span className="flex items-center gap-1">
              <Calendar size={11} /> {shift.day} · {shift.date}
            </span>
          )}
        </div>

        {/* The chosen days, or the picker when we arrived without any. */}
        {site && pickedDates.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-blue-50 px-4 py-3 dark:bg-blue-950/30">
            <p className="flex items-center gap-2 text-sm font-bold text-blue-800 dark:text-blue-200">
              <Calendar size={15} />
              {pickedDates.length > 1
                ? `${pickedDates.length} visits: ${formatPickedDates(pickedDates)}`
                : formatPickedDates(pickedDates)}
            </p>
            <button
              type="button"
              onClick={() => setPickedDates([])}
              className="cursor-pointer text-xs font-bold text-blue-700 underline dark:text-blue-300"
            >
              Change dates
            </button>
          </div>
        )}
        {site && pickedDates.length === 0 && (
          <div className="mt-4">
            <SectionLabel>Pick your dates</SectionLabel>
            <DatePicker
              slug={shift.id}
              value={pickedDates}
              onChange={setPickedDates}
              minVisits={bounds.min}
              maxVisits={bounds.max}
            />
            <p className="mt-2 text-xs text-gray-500 dark:text-slate-400">
              Or go back to{' '}
              <Link
                to={`/app/opportunity/${shift.id}`}
                className="font-bold text-blue-600 underline dark:text-blue-400"
              >
                the shift details
              </Link>
              .
            </p>
          </div>
        )}
      </Card>

      {alreadyApplied ? (
        <Card className="text-sm text-gray-600 dark:text-slate-300">
          You already applied to this shift. Track it in{' '}
          <button
            type="button"
            onClick={() => navigate('/app/applications')}
            className="cursor-pointer font-bold text-blue-600 underline dark:text-blue-400"
          >
            My Requests
          </button>
          .
        </Card>
      ) : (
        <>
          {/* Parent/guardian contact (minors) — the packet goes here. Already
              collected at onboarding for new accounts, so usually this is
              just a one-line confirmation. */}
          {detail.requirements.parent_consent_required && parentPrefilled ? (
            <Card className="mb-6 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-gray-600 dark:text-slate-400">
                Consent packet goes to{' '}
                <span className="font-bold text-gray-900 dark:text-slate-100">
                  {parentName}
                </span>{' '}
                ({parentEmail})
                {detail.requirements.parent_consent_signed &&
                  ' — already signed, covers this shift too'}
              </p>
              <button
                type="button"
                onClick={() => setParentPrefilled(false)}
                className="cursor-pointer text-xs font-bold text-blue-600 underline dark:text-blue-400"
              >
                Change
              </button>
            </Card>
          ) : detail.requirements.parent_consent_required && (
            <Card className="mb-6 flex flex-col gap-4">
              <SectionLabel>Parent or guardian</SectionLabel>
              <p className="-mt-2 text-sm text-gray-600 dark:text-slate-400">
                If your application is approved, your parent or guardian will
                receive the consent packet to e-sign at this email. No forms to
                print — they sign from their inbox.
              </p>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-bold text-gray-900 dark:text-slate-100">
                  Parent/guardian full name
                </span>
                <input
                  value={parentName}
                  onChange={(e) => {
                    setParentName(sanitizeName(e.target.value));
                    setParentPrefilled(false);
                  }}
                  className={`rounded-2xl border-2 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-blue-500 dark:bg-slate-800/50 ${
                    showErrors && !parentName.trim()
                      ? 'border-red-300 dark:border-red-900'
                      : 'border-gray-200 dark:border-slate-700'
                  }`}
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-bold text-gray-900 dark:text-slate-100">
                  Parent/guardian email
                </span>
                <input
                  type="email"
                  value={parentEmail}
                  onChange={(e) => {
                    setParentEmail(stripEmojis(e.target.value));
                    setParentPrefilled(false);
                  }}
                  className={`rounded-2xl border-2 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-blue-500 dark:bg-slate-800/50 ${
                    showErrors && !parentEmail.trim()
                      ? 'border-red-300 dark:border-red-900'
                      : 'border-gray-200 dark:border-slate-700'
                  }`}
                />
                <span className="text-xs text-gray-400 dark:text-slate-500">
                  Must be different from your own email.
                </span>
              </label>
            </Card>
          )}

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
              {needsDate
                ? bounds.min > 1
                  ? `Pick ${bounds.min} to ${bounds.max} dates to shadow.`
                  : 'Pick at least one date to shadow.'
                : missingAnswers.length > 0
                  ? 'Answer the required questions above, a sentence is enough.'
                  : 'Please confirm the items above to submit.'}
            </p>
          )}
          {serverError && (
            <p className="mt-4 text-center text-sm font-semibold text-red-500">{serverError}</p>
          )}

          {rosterClosed ? (
            <>
              <p className="mt-2 text-center text-xs text-gray-500 dark:text-slate-400">
                Different dates won't change this — the opportunity's roster is
                already full. Try another shift instead.
              </p>
              <Btn label="Back to Explore" to="/app/explore" className="mt-4" />
            </>
          ) : (
            <>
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
                {shift.mentor
                  ? `Your answers go to the program admin and your mentor, ${shift.mentor}.`
                  : 'Your answers go to the program admin and the team hosting you.'}
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}
