import { CheckCircle, Download, FileSignature, HeartPulse, LifeBuoy, Share2, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Av, Btn, Card, PageTitle, ProgressBar, SectionLabel, Tag } from '../components/ui';
import { ACADEMY_MODULES, useAcademyProgress } from '../lib/academy';
import { TRACKS } from '../lib/data';
import {
  LEVELS,
  SCHOOL_FIELD_LABEL,
  YEAR_FIELD_LABEL,
  YEAR_OPTIONS,
  type EducationLevel,
} from '../lib/education';
import { ALL_HEALTH_REQUIREMENTS, useHealthDocs } from '../lib/health';
import { loadResult } from '../lib/assessment';
import {
  ApiError,
  changeEmail,
  changePassword,
  clearToken,
  deleteAccount,
  formatPickedDates,
  getMe,
  updateProfile,
} from '../lib/api';
import { useMyApps } from '../lib/myApps';
import { portfolioHtml, portfolioShareText, type PortfolioData } from '../lib/portfolio-pdf';
import { clearUser, useUser } from '../lib/user';
import { sanitizeName } from '../lib/name-input';
import { stripEmojis } from '../lib/strip-emoji';

export function Profile() {
  const user = useUser();
  const { progress } = useAcademyProgress();
  const allModules = ACADEMY_MODULES.filter((m) => !m.assessment);
  const doneModules = allModules.filter((m) => progress[m.id]);
  const trackPct = Math.round((doneModules.length / allModules.length) * 100);
  const completed = useMyApps().filter((a) => a.completedAt);
  const verifiedHours = completed
    .filter((a) => a.hoursVerified)
    .reduce((s, a) => s + (a.hours ?? 0), 0);
  return (
    <div>
      <PageTitle
        title="Profile"
        right={
          <div className="flex gap-3">
            <Btn label="Account" variant="secondary" to="/app/profile/account" />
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
          {user && user.tracks.length > 0 && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {user.tracks.map((t) => (
                <Tag key={t} label={TRACKS.find((tr) => tr.id === t)?.name ?? t} tone="blue" />
              ))}
            </div>
          )}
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
              {completed.map((a) => (
                <div key={a.id} className="flex items-center gap-3 rounded-2xl bg-gray-50 dark:bg-slate-800/50 p-3">
                  <CheckCircle size={16} className={a.hoursVerified ? 'text-emerald-500' : 'text-amber-400'} />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{a.shift.title}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400">
                      {[
                        a.shift.practice || a.shift.location,
                        a.shift.requestedDates.length
                          ? formatPickedDates(a.shift.requestedDates)
                          : a.shift.date,
                      ]
                        .filter(Boolean)
                        .join(' · ')}{' '}
                      · {a.hours}h{' '}
                      {a.hoursVerified ? 'verified' : 'pending'}
                    </p>
                  </div>
                </div>
              ))}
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
          <BeforeYourFirstShift />
        </div>
      </div>
    </div>
  );
}

/**
 * The durable way into health records and agreements.
 *
 * Both pages used to be reachable ONLY from the Schedule nudge (which hides
 * until you've applied to a shift) and the post-apply screen — so a student
 * who hadn't applied yet had no route to them at all, and no way back to a
 * record they'd already started. The app has always had these buttons on
 * Profile; the website should match.
 */
function BeforeYourFirstShift() {
  const accepted = Object.keys(useHealthDocs()).length;
  const total = ALL_HEALTH_REQUIREMENTS.length;
  return (
    <Card>
      <SectionLabel>Before your first shift</SectionLabel>
      <div className="flex flex-col gap-3">
        <Link
          to="/app/health"
          className="flex items-center gap-3 rounded-2xl bg-gray-50 p-3 transition-shadow hover:shadow-md dark:bg-slate-800/50"
        >
          <HeartPulse size={17} className="shrink-0 text-blue-600 dark:text-blue-400" />
          <div className="flex-1">
            <p className="text-sm font-bold text-gray-900 dark:text-slate-100">Health records</p>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Physical exam and immunization records — {accepted} of {total} accepted.
            </p>
          </div>
        </Link>
        <Link
          to="/app/agreements"
          className="flex items-center gap-3 rounded-2xl bg-gray-50 p-3 transition-shadow hover:shadow-md dark:bg-slate-800/50"
        >
          <FileSignature size={17} className="shrink-0 text-blue-600 dark:text-blue-400" />
          <div className="flex-1">
            <p className="text-sm font-bold text-gray-900 dark:text-slate-100">Agreements</p>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Consent and HIPAA — e-signed by email after a shift is approved.
            </p>
          </div>
        </Link>
        <Link
          to="/support"
          className="flex items-center gap-3 rounded-2xl bg-gray-50 p-3 transition-shadow hover:shadow-md dark:bg-slate-800/50"
        >
          <LifeBuoy size={17} className="shrink-0 text-blue-600 dark:text-blue-400" />
          <div className="flex-1">
            <p className="text-sm font-bold text-gray-900 dark:text-slate-100">Help &amp; support</p>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Stuck on something, or a question about your application? A person will answer.
            </p>
          </div>
        </Link>
      </div>
    </Card>
  );
}

export function EditProfile() {
  const navigate = useNavigate();
  const user = useUser();
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [school, setSchool] = useState('');
  const [level, setLevel] = useState<EducationLevel | ''>('');
  const [grade, setGrade] = useState(''); // numeric string: grade 9-12 or college year 1-4
  const [minor, setMinor] = useState(false);
  const [parentName, setParentName] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Populate the form once the user loads.
  useEffect(() => {
    if (!user) return;
    const [f = '', ...rest] = user.name.split(' ');
    setFirst(f);
    setLast(rest.join(' '));
    setSchool(user.school);
  }, [user]);

  // Level, year, and parent contact live on the full profile, not the
  // cached identity.
  useEffect(() => {
    getMe()
      .then((me) => {
        setLevel((me.profile?.education_level as EducationLevel) ?? '');
        setGrade(me.profile?.grade_or_year ? String(me.profile.grade_or_year) : '');
        setMinor(me.profile?.is_minor ?? false);
        setParentName(me.profile?.parent_name ?? '');
        setParentEmail(me.profile?.parent_email ?? '');
      })
      .catch(() => undefined);
  }, []);

  const chooseLevel = (next: EducationLevel) => {
    if (next !== level) setGrade(''); // a grade number isn't a college year
    setLevel(next);
  };

  const save = async () => {
    setError(null);
    if (level && !grade)
      return setError(level === 'high_school' ? 'Please select your grade.' : 'Please select your year.');
    setBusy(true);
    try {
      const gradeNum = parseInt(grade, 10);
      await updateProfile({
        full_name: `${first} ${last}`.trim(),
        school_name: school.trim() || undefined,
        education_level: level || undefined,
        grade_or_year: Number.isNaN(gradeNum) ? undefined : gradeNum,
        parent_name: minor && parentName.trim() ? parentName.trim() : undefined,
        parent_email: minor && parentEmail.trim() ? parentEmail.trim() : undefined,
      });
      clearUser(); // refetch the fresh identity everywhere
      navigate('/app/profile');
    } catch (e) {
      setError(
        e instanceof ApiError ? e.message : 'Could not save. Check your connection and try again.',
      );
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
            <input value={first} onChange={(e) => setFirst(sanitizeName(e.target.value))} className="rounded-xl bg-gray-100 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">Last Name</span>
            <input value={last} onChange={(e) => setLast(sanitizeName(e.target.value))} className="rounded-xl bg-gray-100 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500" />
          </label>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">I am a</span>
          <div className="grid grid-cols-2 gap-2">
            {LEVELS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => chooseLevel(opt.value)}
                className={`rounded-xl border-2 px-4 py-3 text-sm font-semibold transition-colors ${
                  level === opt.value
                    ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300'
                    : 'border-transparent bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">
            {level ? SCHOOL_FIELD_LABEL[level] : 'School Name'}
          </span>
          <input value={school} onChange={(e) => setSchool(stripEmojis(e.target.value))} className="rounded-xl bg-gray-100 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500" />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">
            {level ? YEAR_FIELD_LABEL[level] : 'Grade'}
          </span>
          <select
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className="rounded-xl bg-gray-100 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">
              {level === 'undergraduate' ? 'Select year' : 'Select grade'}
            </option>
            {YEAR_OPTIONS[level || 'high_school'].map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        {minor && (
          <>
            <div className="mt-2 border-t border-gray-100 pt-4 dark:border-slate-800">
              <SectionLabel>Parent / Guardian</SectionLabel>
              <p className="-mt-1 mb-3 text-xs text-gray-500 dark:text-slate-400">
                Where the consent packet is sent when a shift is approved.
              </p>
              <div className="grid grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">Name</span>
                  <input value={parentName} onChange={(e) => setParentName(sanitizeName(e.target.value))} className="rounded-xl bg-gray-100 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500" />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">Email</span>
                  <input type="email" value={parentEmail} onChange={(e) => setParentEmail(stripEmojis(e.target.value))} className="rounded-xl bg-gray-100 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500" />
                </label>
              </div>
            </div>
          </>
        )}
        {error && <p className="text-center text-sm font-semibold text-red-500">{error}</p>}
        <div className="mt-2 flex gap-3">
          <Btn label="Cancel" variant="secondary" onClick={() => navigate('/app/profile')} className="flex-1" />
          <Btn label={busy ? 'Saving…' : 'Save Changes'} onClick={busy ? undefined : save} className="flex-1" />
        </div>
      </Card>
    </div>
  );
}

const inputCls =
  'rounded-xl bg-gray-100 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500';

export function AccountSettings() {
  const user = useUser();

  // --- email ---
  const [newEmail, setNewEmail] = useState('');
  const [emailPw, setEmailPw] = useState('');
  const [emailMsg, setEmailMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [emailBusy, setEmailBusy] = useState(false);

  // --- password ---
  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pwBusy, setPwBusy] = useState(false);

  const submitEmail = async () => {
    setEmailMsg(null);
    setEmailBusy(true);
    try {
      const { detail } = await changeEmail(emailPw, newEmail.trim());
      setEmailMsg({ ok: true, text: detail });
      setNewEmail('');
      setEmailPw('');
      clearUser(); // identity header shows the new address everywhere
    } catch (e) {
      setEmailMsg({
        ok: false,
        text: e instanceof ApiError ? e.message : 'Could not update your email. Try again.',
      });
    } finally {
      setEmailBusy(false);
    }
  };

  const submitPassword = async () => {
    setPwMsg(null);
    if (newPw.length < 8) {
      setPwMsg({ ok: false, text: 'New password must be at least 8 characters.' });
      return;
    }
    if (newPw !== confirmPw) {
      setPwMsg({ ok: false, text: 'New passwords do not match.' });
      return;
    }
    setPwBusy(true);
    try {
      await changePassword(curPw, newPw);
      setPwMsg({
        ok: true,
        text: 'Password updated. Other devices were signed out; this one stays signed in.',
      });
      setCurPw('');
      setNewPw('');
      setConfirmPw('');
    } catch (e) {
      setPwMsg({
        ok: false,
        text: e instanceof ApiError ? e.message : 'Could not update your password. Try again.',
      });
    } finally {
      setPwBusy(false);
    }
  };

  const msg = (m: { ok: boolean; text: string } | null) =>
    m && (
      <p
        className={`text-center text-sm font-semibold ${m.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}
      >
        {m.text}
      </p>
    );

  return (
    <div className="mx-auto max-w-xl">
      <PageTitle title="Account" sub="Your sign-in details. Changes here need your password." />
      <div className="flex flex-col gap-6">
        <Card className="flex flex-col gap-4 !p-8">
          <SectionLabel>Email address</SectionLabel>
          <p className="-mt-2 text-sm text-gray-500 dark:text-slate-400">
            Signed in as <span className="font-semibold text-gray-900 dark:text-slate-100">{user?.email ?? '…'}</span>.
            A new address gets a verification link — applying to shifts stays locked until you open it.
          </p>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">New Email</span>
            <input type="email" value={newEmail} onChange={(e) => setNewEmail(stripEmojis(e.target.value))} className={inputCls} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">Current Password</span>
            <input type="password" value={emailPw} onChange={(e) => setEmailPw(stripEmojis(e.target.value))} className={inputCls} autoComplete="current-password" />
          </label>
          {msg(emailMsg)}
          <Btn
            label={emailBusy ? 'Updating…' : 'Update Email'}
            onClick={emailBusy || !newEmail.trim() || !emailPw ? undefined : submitEmail}
          />
        </Card>
        <Card className="flex flex-col gap-4 !p-8">
          <SectionLabel>Password</SectionLabel>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">Current Password</span>
            <input type="password" value={curPw} onChange={(e) => setCurPw(stripEmojis(e.target.value))} className={inputCls} autoComplete="current-password" />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">New Password</span>
              <input type="password" value={newPw} onChange={(e) => setNewPw(stripEmojis(e.target.value))} className={inputCls} autoComplete="new-password" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">Confirm New</span>
              <input type="password" value={confirmPw} onChange={(e) => setConfirmPw(stripEmojis(e.target.value))} className={inputCls} autoComplete="new-password" />
            </label>
          </div>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            At least 8 characters. Changing it signs you out everywhere else.
          </p>
          {msg(pwMsg)}
          <Btn
            label={pwBusy ? 'Updating…' : 'Update Password'}
            onClick={pwBusy || !curPw || !newPw || !confirmPw ? undefined : submitPassword}
          />
        </Card>
        <p className="text-center text-xs text-gray-400 dark:text-slate-500">
          Forgot your current password? Log out and use “Forgot password” on the login screen.
        </p>
        <DeleteAccountCard />
      </div>
    </div>
  );
}

/** Permanent deletion, password-confirmed and double-gated. Mirrors the
 *  app's card (App Store guideline 5.1.1(v) requires it there; the website
 *  offers the same right). */
function DeleteAccountCard() {
  const [open, setOpen] = useState(false);
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await deleteAccount(pw);
      clearToken();
      clearUser();
      window.location.href = '/';
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong. Try again.');
      setBusy(false);
    }
  };

  return (
    <Card className="border-red-100! dark:border-red-950!">
      <SectionLabel>Delete account</SectionLabel>
      <p className="text-xs leading-relaxed text-gray-500 dark:text-slate-400">
        Permanently deletes your account and everything in it: applications, shadowing records,
        health documents, and your portfolio. This cannot be undone.
      </p>
      {!open ? (
        <Btn label="Delete my account…" variant="secondary" onClick={() => setOpen(true)} className="mt-4" />
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold tracking-wider text-gray-500 uppercase dark:text-slate-400">
              Confirm your password
            </span>
            <input
              type="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              className="rounded-xl bg-gray-100 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-red-500 dark:bg-slate-800"
            />
          </label>
          {error && <p className="text-xs font-semibold text-red-500">{error}</p>}
          <div className="flex gap-3">
            <Btn label="Cancel" variant="secondary" onClick={() => { setOpen(false); setPw(''); setError(null); }} className="flex-1" />
            <button
              type="button"
              disabled={busy || !pw}
              onClick={submit}
              className="flex-1 cursor-pointer rounded-xl bg-red-600 py-2.5 text-sm font-bold text-white transition-opacity hover:bg-red-700 disabled:cursor-default disabled:opacity-40"
            >
              {busy ? 'Deleting…' : 'Permanently delete'}
            </button>
          </div>
        </div>
      )}
    </Card>
  );
}

export function Portfolio() {
  const user = useUser();
  const { progress } = useAcademyProgress();
  const modules = ACADEMY_MODULES.filter((m) => !m.assessment);
  const doneModules = modules.filter((m) => progress[m.id]);
  const academyPct = Math.round((doneModules.length / modules.length) * 100);
  const certified = user?.certified || (loadResult()?.passed ?? false);

  const completed = useMyApps().filter((a) => a.completedAt);
  const latestReflection = [...completed].reverse().find((a) => a.reflection);
  const [shared, setShared] = useState(false);

  const portfolioData = (): PortfolioData => ({
    name: user?.name ?? 'shadow360 student',
    subtitle: [user?.grade, user?.school].filter(Boolean).join(' · ') || (user?.email ?? ''),
    statusLine: certified
      ? 'Shadow360 Ready · Certified'
      : `Readiness Academy · ${academyPct}% complete`,
    verifiedHours: completed
      .filter((a) => a.hoursVerified)
      .reduce((sum, a) => sum + (a.hours ?? 0), 0),
    shiftCount: completed.length,
    modulesDone: doneModules.length,
    modulesTotal: modules.length,
    shifts: completed.map((a) => ({
      title: a.shift.title,
      hours: a.hours ?? 0,
      verified: !!a.hoursVerified,
      details: [
        a.shift.practice,
        a.shift.location,
        a.shift.requestedDates.length ? formatPickedDates(a.shift.requestedDates) : a.shift.date,
        a.shift.mentor && `with ${a.shift.mentor}`,
      ]
        .filter(Boolean)
        .join(' · '),
      feedback: a.mentorFeedback ?? undefined,
      mentor: a.shift.mentor ?? undefined,
    })),
    modules: doneModules.map((m) => m.title),
    reflection: latestReflection?.reflection
      ? { text: latestReflection.reflection, shiftTitle: latestReflection.shift.title }
      : undefined,
    academyPct,
  });

  /** The browser's print dialog IS the PDF: a fresh window holding only the
   *  printable portfolio, so the app chrome never ends up in the file. */
  const downloadPdf = () => {
    const w = window.open('', '_blank');
    if (!w) return; // popup blocked — nothing sensible to do silently
    w.document.write(portfolioHtml(portfolioData()));
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 300);
  };

  const share = async () => {
    const text = portfolioShareText(portfolioData());
    try {
      if (navigator.share) {
        await navigator.share({ title: 'My shadow360 portfolio', text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {
      // Share sheet dismissed, or clipboard blocked — the button stays usable.
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle
        title="Portfolio"
        sub="A shareable record of everything you've done."
        right={
          <div className="flex gap-3">
            <Btn
              label={shared ? 'Copied!' : 'Share'}
              variant="secondary"
              className="!gap-2"
              onClick={share}
            />
            <Btn label="Download PDF" onClick={downloadPdf} />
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
              const s = a.shift;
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
                      {[s.practice, s.location, s.date, s.mentor && `with ${s.mentor}`]
                        .filter(Boolean)
                        .join(' · ')}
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
                {latestReflection.shift.title} reflection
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
        <Download size={12} /> Downloads as a single-page PDF · <Share2 size={12} /> Share a
        summary
      </p>
    </div>
  );
}
