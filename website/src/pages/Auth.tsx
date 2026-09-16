import { Check, GraduationCap, Stethoscope, UserCog } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { ThemeToggle } from '../components/ThemeToggle';
import { Btn, Field, Logo } from '../components/ui';
import {
  ApiError,
  clearToken,
  getMe,
  getToken,
  login as apiLogin,
  setToken,
  signup as apiSignup,
  submitOnboarding,
  updateProfile,
  type FocusCode,
} from '../lib/api';
import {
  guessLevel,
  LEVELS,
  SCHOOL_FIELD_LABEL,
  YEAR_FIELD_LABEL,
  YEAR_OPTIONS,
  type EducationLevel,
} from '../lib/education';
import { TRACKS, type TrackId } from '../lib/data';
import { ROLE_HOME, setRole, type Role } from '../lib/session';
import { clearUser } from '../lib/user';
import { sanitizeName } from '../lib/name-input';
import { stripEmojis } from '../lib/strip-emoji';

function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas dark:bg-slate-950">
      <header className="border-b border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Logo />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/" className="text-sm font-semibold text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white">
              ← Back to site
            </Link>
          </div>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-sm">
          {children}
        </div>
      </main>
    </div>
  );
}

const ROLES: { id: Role; label: string; icon: typeof GraduationCap; desc: string }[] = [
  { id: 'student', label: 'Student', icon: GraduationCap, desc: 'Learn and shadow' },
  { id: 'mentor', label: 'Mentor', icon: Stethoscope, desc: 'Host students' },
  { id: 'admin', label: 'Admin', icon: UserCog, desc: 'Run the program' },
];

export function Login() {
  const navigate = useNavigate();
  const [role, setPicked] = useState<Role>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError(null);
    setBusy(true);
    try {
      // Every role logs in for real now — mentors included (accounts are
      // provisioned from the roster; they reset via forgot-password).
      const { access_token, refresh_token } = await apiLogin(email, password);
      setToken(access_token, refresh_token ?? null);
      clearUser(); // drop any previous account's cached identity
      // The server's role is the truth (the picker is just a hint).
      const me = await getMe();
      const serverRole: Role =
        me.user.role === 'admin' ? 'admin' : me.user.role === 'mentor' ? 'mentor' : 'student';
      if (role !== serverRole && role !== 'student') {
        // Picked Admin/Mentor but the account isn't one — say so instead of
        // silently landing them on the wrong portal.
        clearToken();
        clearUser();
        setError(
          `${me.user.email} is a ${serverRole} account, not ${role === 'admin' ? 'an admin' : 'a mentor'}. Pick ${serverRole[0].toUpperCase() + serverRole.slice(1)} instead.`,
        );
        return;
      }
      setRole(serverRole);
      navigate(
        serverRole === 'admin' ? '/admin' : serverRole === 'mentor' ? ROLE_HOME.mentor : '/account',
      );
    } catch (e) {
      // 401 = wrong credentials; 422 = the email wasn't even email-shaped.
      // Same remedy for the user either way — say it plainly.
      setError(
        e instanceof ApiError
          ? e.status === 401 || e.status === 422
            ? 'Incorrect email or password.'
            : e.message
          : 'Something went wrong. Is the backend running on :8000?',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell>
      <h1 className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">Log In</h1>
      <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">Welcome back!</p>
      <div className="mt-5 grid grid-cols-3 gap-2">
        {ROLES.map(({ id, label, icon: Icon, desc }) => {
          const on = role === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setPicked(id)}
              className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 p-3 text-center transition-colors ${
                on
                  ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40'
                  : 'border-gray-200 bg-gray-50 hover:border-gray-300 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-slate-500'
              }`}
            >
              <Icon size={18} className={on ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400 dark:text-slate-500'} />
              <span className={`text-xs font-bold ${on ? 'text-blue-700 dark:text-blue-300' : 'text-gray-700 dark:text-slate-300'}`}>
                {label}
              </span>
              <span className="text-[10px] leading-tight text-gray-400 dark:text-slate-500">{desc}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-col gap-4">
        <Field label="Email" type="email" value={email} onChange={(t) => setEmail(stripEmojis(t))} />
        <Field label="Password" type="password" value={password} onChange={(t) => setPassword(stripEmojis(t))} />
        <Link
          to="/forgot-password"
          className="-mt-1 text-right text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
        >
          Forgot password?
        </Link>
        {error && <p className="text-sm font-semibold text-red-600 dark:text-red-400">{error}</p>}
        <Btn
          label={busy ? 'Logging in…' : `Log In as ${ROLES.find((r) => r.id === role)?.label}`}
          onClick={busy ? undefined : submit}
        />
      </div>
      <p className="mt-6 text-center text-sm text-gray-500 dark:text-slate-400">
        No account?{' '}
        <Link to="/signup" className="font-semibold text-blue-600 dark:text-blue-400">
          Sign Up
        </Link>
      </p>
    </AuthShell>
  );
}

/** Age in whole years as of today. */
function ageFrom(dobISO: string): number {
  const dob = new Date(dobISO + 'T00:00:00');
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const beforeBirthday =
    now.getMonth() < dob.getMonth() ||
    (now.getMonth() === dob.getMonth() && now.getDate() < dob.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}

/** ISO date N years before today (bounds for the DOB picker). */
function yearsAgoISO(years: number): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() - years);
  return d.toISOString().slice(0, 10);
}

export function SignUp() {
  const navigate = useNavigate();
  const [agreed, setAgreed] = useState(false);
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [school, setSchool] = useState('');
  const [grade, setGrade] = useState('');
  const [dob, setDob] = useState('');
  const [level, setLevel] = useState<EducationLevel | ''>('');
  // Once the student picks a level themselves, their choice is never
  // overridden — the date of birth only fills the likely default.
  const levelTouched = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const changeDob = (value: string) => {
    setDob(value);
    if (!levelTouched.current && value) setLevel(guessLevel(ageFrom(value)));
  };

  const chooseLevel = (next: EducationLevel) => {
    levelTouched.current = true;
    if (next !== level) setGrade(''); // the year choices change with the level
    setLevel(next);
  };

  const submit = async () => {
    setError(null);
    if (password !== confirm) return setError('Passwords do not match.');
    if (password.length < 8) return setError('Password must be at least 8 characters.');
    if (!dob) return setError('Please enter your date of birth.');
    if (ageFrom(dob) < 13)
      return setError('You must be at least 13 years old to create a shadow360 account.');
    if (!level) return setError('Please select whether you are in high school or college.');
    if (!grade)
      return setError(level === 'high_school' ? 'Please select your grade.' : 'Please select your year.');
    if (!agreed) return setError('Please agree to the Terms to continue.');

    setBusy(true);
    try {
      const { access_token, refresh_token } = await apiSignup({
        email,
        password,
        full_name: `${first} ${last}`.trim(),
        school_name: school,
        education_level: level,
        grade_or_year: parseInt(grade, 10),
        dob,
      });
      setToken(access_token, refresh_token ?? null);
      clearUser(); // fresh identity for the new account
      navigate('/onboarding');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong. Is the backend running on :8000?');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell>
      <h1 className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">Sign Up</h1>
      <div className="mt-6 flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="First Name" value={first} onChange={(t) => setFirst(sanitizeName(t))} />
          <Field label="Last Name" value={last} onChange={(t) => setLast(sanitizeName(t))} />
        </div>
        <Field label="Email" type="email" value={email} onChange={(t) => setEmail(stripEmojis(t))} />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Password" type="password" value={password} onChange={(t) => setPassword(stripEmojis(t))} />
          <Field
            label="Confirm Password"
            type="password"
            value={confirm}
            onChange={(t) => setConfirm(stripEmojis(t))}
          />
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">Date of Birth</span>
          <input
            type="date"
            value={dob}
            onChange={(e) => changeDob(e.target.value)}
            min="1920-01-01"
            max={yearsAgoISO(13)}
            className="rounded-xl bg-gray-100 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />
          <span className="text-xs text-gray-400 dark:text-slate-500">
            Used to check whether a parent or guardian consent form is needed.
          </span>
        </label>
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
        <Field
          label={level ? SCHOOL_FIELD_LABEL[level] : 'School Name'}
          value={school}
          onChange={(t) => setSchool(stripEmojis(t))}
        />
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
        <button
          type="button"
          onClick={() => setAgreed((a) => !a)}
          className="flex cursor-pointer items-start gap-2.5 text-left"
        >
          <span
            className={`mt-0.5 flex h-4 w-4 items-center justify-center rounded border-2 ${
              agreed ? 'border-blue-600 bg-blue-600' : 'border-gray-300'
            }`}
          >
            {agreed && <Check size={11} className="text-white" strokeWidth={3.5} />}
          </span>
          <span className="text-sm text-gray-600 dark:text-slate-400">
            I agree to the{' '}
            <a
              href="/terms"
              target="_blank"
              rel="noopener"
              onClick={(e) => e.stopPropagation()}
              className="font-semibold text-blue-600 underline dark:text-blue-400"
            >
              Terms of Service
            </a>{' '}
            and{' '}
            <a
              href="/privacy"
              target="_blank"
              rel="noopener"
              onClick={(e) => e.stopPropagation()}
              className="font-semibold text-blue-600 underline dark:text-blue-400"
            >
              Privacy Policy
            </a>
          </span>
        </button>
        {error && <p className="text-sm font-semibold text-red-600 dark:text-red-400">{error}</p>}
        <Btn label={busy ? 'Creating account…' : 'Create Account'} onClick={busy ? undefined : submit} />
      </div>
      <p className="mt-6 text-center text-sm text-gray-500 dark:text-slate-400">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-blue-600 dark:text-blue-400">
          Log In
        </Link>
      </p>
    </AuthShell>
  );
}

const FOCUS: { code: FocusCode; label: string; sub: string }[] = [
  { code: 'specific', label: 'I know exactly what I want', sub: 'Specific role in mind' },
  { code: 'general', label: 'General direction', sub: 'Open to a few areas' },
  { code: 'exploring', label: 'Still exploring', sub: 'Want to learn before deciding' },
  { code: 'open', label: 'Open to anything', sub: 'Show me everything' },
];

// One question per track: doctor, nurse, technician, IT, data.
const QUIZ = [
  'Have you shadowed a doctor or another healthcare professional before?',
  'Do you know the difference between an RN and MD?',
  'Have you ever used lab or medical equipment in a class?',
  'Are you comfortable working with computers and software?',
  'Have you worked with spreadsheets or data tools before?',
];

export function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [tracks, setTracks] = useState<TrackId[]>([]);
  const [focus, setFocus] = useState<number | null>(null);
  const [qi, setQi] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Minors get one extra step: parent/guardian contact, collected ONCE here
  // so the apply form never has to ask. The consent packet is emailed there
  // after a first approval; one signature then covers every shift.
  const [minor, setMinor] = useState(false);
  const [parentName, setParentName] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const totalSteps = minor ? 4 : 3;

  // Onboarding writes to /me, so it needs the session created at signup.
  useEffect(() => {
    if (!getToken()) navigate('/login');
    getMe()
      .then((me) => setMinor(me.profile?.is_minor ?? false))
      .catch(() => {});
  }, [navigate]);

  const toggle = (id: TrackId) =>
    setTracks((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const finish = async (allAnswers: boolean[]) => {
    setSaving(true);
    setError(null);
    try {
      await submitOnboarding({
        tracks,
        focus: focus === null ? undefined : FOCUS[focus].code,
        answers: QUIZ.map((q, i) => ({ q, a: allAnswers[i] ?? false })),
      });
      clearUser(); // /me changed — drop the cached identity
      navigate('/app');
    } catch (e) {
      setError(
        e instanceof ApiError ? e.message : 'Could not save your answers. Check your connection.',
      );
      setSaving(false);
    }
  };

  const saveParent = async () => {
    if (!parentName.trim() || !parentEmail.trim()) {
      setError("Add your parent or guardian's name and email to continue.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await updateProfile({
        parent_name: parentName.trim(),
        parent_email: parentEmail.trim(),
      });
      setSaving(false);
      setStep(4);
    } catch (e) {
      setError(
        e instanceof ApiError ? e.message : 'Could not save. Check your connection.',
      );
      setSaving(false);
    }
  };

  const answer = (value: boolean) => {
    const next = [...answers];
    next[qi] = value;
    setAnswers(next);
    if (qi < QUIZ.length - 1) setQi((q) => q + 1);
    else void finish(next);
  };

  return (
    <AuthShell>
      <div className="mb-6 flex gap-1.5">
        {Array.from({ length: totalSteps }, (_, i) => i + 1).map((i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-blue-600' : 'bg-gray-200 dark:bg-slate-700'}`}
          />
        ))}
      </div>
      <p className="mb-1 text-xs font-bold tracking-widest text-gray-400 dark:text-slate-500">
        STEP {step} OF {totalSteps}
        {step === totalSteps && ` · Q${qi + 1} OF ${QUIZ.length}`}
      </p>

      {step === 1 && (
        <>
          <h2 className="text-xl font-extrabold text-gray-900 dark:text-slate-100">Choose your path</h2>
          <p className="mt-1 mb-6 text-sm text-gray-500 dark:text-slate-400">
            Pick the healthcare tracks you want to explore.
          </p>
          <div className="flex flex-col gap-3">
            {TRACKS.map((t) => {
              const on = tracks.includes(t.id);
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => toggle(t.id)}
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition-colors ${
                    on ? `border-blue-600 ${t.bg}` : 'border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 hover:border-gray-300 dark:hover:border-slate-500'
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      on ? 'bg-white dark:bg-slate-900' : t.bg
                    } ${t.text}`}
                  >
                    <Icon size={19} />
                  </span>
                  <span className="flex-1">
                    <span className={`block text-sm font-bold ${on ? t.text : 'text-gray-900 dark:text-slate-100'}`}>
                      {t.name}
                    </span>
                    <span className="block text-xs text-gray-500 dark:text-slate-400">{t.desc}</span>
                  </span>
                  {on && (
                    <span className={`flex h-5 w-5 items-center justify-center rounded-full ${t.solid}`}>
                      <Check size={11} className="text-white" strokeWidth={3.5} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {tracks.length === 0 && (
            <p className="mt-4 text-center text-xs font-semibold text-gray-400 dark:text-slate-500">
              Pick at least one to continue — you can change these later.
            </p>
          )}
          <Btn
            label="Next →"
            onClick={tracks.length ? () => setStep(2) : undefined}
            className={`mt-6 w-full ${tracks.length ? '' : 'pointer-events-none opacity-40'}`}
          />
        </>
      )}

      {step === 2 && (
        <>
          <h2 className="text-xl font-extrabold text-gray-900 dark:text-slate-100">How focused is your path?</h2>
          <p className="mt-1 mb-6 text-sm text-gray-500 dark:text-slate-400">Helps us personalize your experience.</p>
          <div className="flex flex-col gap-3">
            {FOCUS.map((o, i) => (
              <button
                key={o.code}
                type="button"
                onClick={() => setFocus(i)}
                className={`cursor-pointer rounded-2xl border-2 p-4 text-left transition-colors ${
                  focus === i
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40'
                    : 'border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 hover:border-gray-300 dark:hover:border-slate-500'
                }`}
              >
                <p className={`text-sm font-bold ${focus === i ? 'text-blue-600 dark:text-blue-400' : 'text-gray-900 dark:text-slate-100'}`}>
                  {o.label}
                </p>
                <p className="mt-0.5 text-xs text-gray-500 dark:text-slate-400">{o.sub}</p>
              </button>
            ))}
          </div>
          <Btn label="Next →" onClick={() => setStep(3)} className="mt-6 w-full" />
        </>
      )}

      {minor && step === 3 && (
        <>
          <h2 className="text-xl font-extrabold text-gray-900 dark:text-slate-100">
            Your parent or guardian
          </h2>
          <p className="mt-1 mb-6 text-sm text-gray-500 dark:text-slate-400">
            When a shadowing application is approved, the consent packet is
            emailed to them to e-sign — once. One signature covers all your
            shifts for the year. Nothing to print.
          </p>
          <div className="flex flex-col gap-4">
            <Field
              label="Parent/guardian full name"
              value={parentName}
              onChange={(t) => setParentName(sanitizeName(t))}
            />
            <Field
              label="Parent/guardian email"
              type="email"
              value={parentEmail}
              onChange={(t) => setParentEmail(stripEmojis(t))}
            />
            <p className="-mt-2 text-xs text-gray-400 dark:text-slate-500">
              Must be different from your own email — this is how the program
              verifies a real parent or guardian signed.
            </p>
            {error && <p className="text-sm font-semibold text-red-600 dark:text-red-400">{error}</p>}
            <Btn label={saving ? 'Saving…' : 'Continue →'} onClick={saving ? undefined : saveParent} className="w-full" />
          </div>
        </>
      )}

      {step === totalSteps && step >= 3 && (
        <>
          <div className="mb-6 flex gap-1">
            {QUIZ.map((_, i) => (
              <span
                key={i}
                className={`h-1 flex-1 rounded-full ${i <= qi ? 'bg-blue-600' : 'bg-gray-200 dark:bg-slate-700'}`}
              />
            ))}
          </div>
          <h2 className="min-h-24 text-xl leading-snug font-extrabold text-gray-900 dark:text-slate-100">{QUIZ[qi]}</h2>
          <div className="mt-6 flex gap-3">
            <Btn
              label={saving ? 'Saving…' : 'Yes'}
              variant="success"
              onClick={saving ? undefined : () => answer(true)}
              className="flex-1"
            />
            <Btn
              label={saving ? '…' : 'No'}
              variant="secondary"
              onClick={saving ? undefined : () => answer(false)}
              className="flex-1"
            />
          </div>
          {error && (
            <p className="mt-4 text-center text-sm font-semibold text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
          <p className="mt-4 text-center text-xs text-gray-400 dark:text-slate-500">
            No wrong answers — this only sets where your Academy starts.
          </p>
        </>
      )}
    </AuthShell>
  );
}
