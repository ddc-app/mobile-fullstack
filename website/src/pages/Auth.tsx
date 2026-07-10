import { Check } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Btn, Field, Logo } from '../components/ui';

function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Logo />
          <Link to="/" className="text-sm font-semibold text-gray-500 hover:text-gray-900">
            ← Back to site
          </Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-8 shadow-sm">
          {children}
        </div>
      </main>
    </div>
  );
}

export function Login() {
  const navigate = useNavigate();
  return (
    <AuthShell>
      <h1 className="text-2xl font-extrabold text-gray-900">Log In</h1>
      <p className="mt-1 text-sm text-gray-500">Welcome back!</p>
      <div className="mt-6 flex flex-col gap-4">
        <Field label="Email" type="email" />
        <Field label="Password" type="password" />
        <p className="-mt-1 cursor-pointer text-right text-sm font-semibold text-blue-600">
          Forgot password?
        </p>
        <Btn label="Log In" onClick={() => navigate('/app')} />
      </div>
      <p className="mt-6 text-center text-sm text-gray-500">
        No account?{' '}
        <Link to="/signup" className="font-semibold text-blue-600">
          Sign Up
        </Link>
      </p>
    </AuthShell>
  );
}

export function SignUp() {
  const navigate = useNavigate();
  const [agreed, setAgreed] = useState(false);
  return (
    <AuthShell>
      <h1 className="text-2xl font-extrabold text-gray-900">Sign Up</h1>
      <div className="mt-6 flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="First Name" />
          <Field label="Last Name" />
        </div>
        <Field label="Email" type="email" />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Password" type="password" />
          <Field label="Confirm Password" type="password" />
        </div>
        <Field label="School Name" />
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold tracking-wider text-gray-500 uppercase">Grade</span>
          <select className="rounded-xl bg-gray-100 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">Select grade</option>
            {['9th Grade', '10th Grade', '11th Grade', '12th Grade'].map((g) => (
              <option key={g}>{g}</option>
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
          <span className="text-sm text-gray-600">
            I agree to the <span className="font-semibold text-blue-600">Terms of Service</span> and{' '}
            <span className="font-semibold text-blue-600">Privacy Policy</span>
          </span>
        </button>
        <Btn label="Create Account" onClick={() => navigate('/onboarding')} />
      </div>
      <p className="mt-6 text-center text-sm text-gray-500">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-blue-600">
          Log In
        </Link>
      </p>
    </AuthShell>
  );
}

const INTERESTS = [
  'Emergency Medicine',
  'Pediatrics',
  'Surgery',
  'Nursing',
  'Mental Health',
  'Research',
];

const FOCUS = [
  { label: 'I know exactly what I want', sub: 'Specific role in mind' },
  { label: 'General direction', sub: 'Open to a few areas' },
  { label: 'Still exploring', sub: 'Want to learn before deciding' },
  { label: 'Open to anything', sub: 'Show me everything' },
];

const QUIZ = [
  'Have you shadowed a healthcare professional before?',
  'Do you know what a stethoscope is used for?',
  'Have you taken a biology or health class?',
  'Are you comfortable in medical settings?',
  'Do you know the difference between an RN and MD?',
];

export function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [interests, setInterests] = useState<string[]>([]);
  const [focus, setFocus] = useState<number | null>(null);
  const [qi, setQi] = useState(0);

  const toggle = (c: string) =>
    setInterests((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]));

  const nextQuiz = () => (qi < QUIZ.length - 1 ? setQi((q) => q + 1) : navigate('/app'));

  return (
    <AuthShell>
      <div className="mb-6 flex gap-1.5">
        {[1, 2, 3].map((i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-blue-600' : 'bg-gray-200'}`}
          />
        ))}
      </div>
      <p className="mb-1 text-xs font-bold tracking-widest text-gray-400">
        STEP {step} OF 3{step === 3 && ` · Q${qi + 1} OF ${QUIZ.length}`}
      </p>

      {step === 1 && (
        <>
          <h2 className="text-xl font-extrabold text-gray-900">What interests you?</h2>
          <p className="mt-1 mb-6 text-sm text-gray-500">
            Pick areas you want to explore in healthcare.
          </p>
          <div className="grid grid-cols-2 gap-3">
            {INTERESTS.map((c) => {
              const on = interests.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggle(c)}
                  className={`cursor-pointer rounded-2xl border-2 px-4 py-3 text-sm font-semibold transition-colors ${
                    on
                      ? 'border-blue-600 bg-blue-50 text-blue-600'
                      : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
          <Btn label="Next →" onClick={() => setStep(2)} className="mt-6 w-full" />
        </>
      )}

      {step === 2 && (
        <>
          <h2 className="text-xl font-extrabold text-gray-900">How focused is your path?</h2>
          <p className="mt-1 mb-6 text-sm text-gray-500">Helps us personalize your experience.</p>
          <div className="flex flex-col gap-3">
            {FOCUS.map((o, i) => (
              <button
                key={o.label}
                type="button"
                onClick={() => setFocus(i)}
                className={`cursor-pointer rounded-2xl border-2 p-4 text-left transition-colors ${
                  focus === i
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 bg-gray-50 hover:border-gray-300'
                }`}
              >
                <p className={`text-sm font-bold ${focus === i ? 'text-blue-600' : 'text-gray-900'}`}>
                  {o.label}
                </p>
                <p className="mt-0.5 text-xs text-gray-500">{o.sub}</p>
              </button>
            ))}
          </div>
          <Btn label="Next →" onClick={() => setStep(3)} className="mt-6 w-full" />
        </>
      )}

      {step === 3 && (
        <>
          <div className="mb-6 flex gap-1">
            {QUIZ.map((_, i) => (
              <span
                key={i}
                className={`h-1 flex-1 rounded-full ${i <= qi ? 'bg-blue-600' : 'bg-gray-200'}`}
              />
            ))}
          </div>
          <h2 className="min-h-24 text-xl leading-snug font-extrabold text-gray-900">{QUIZ[qi]}</h2>
          <div className="mt-6 flex gap-3">
            <Btn label="Yes" variant="success" onClick={nextQuiz} className="flex-1" />
            <Btn label="No" variant="secondary" onClick={nextQuiz} className="flex-1" />
          </div>
        </>
      )}
    </AuthShell>
  );
}
