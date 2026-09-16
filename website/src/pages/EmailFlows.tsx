/**
 * The three pages email links land on: verify-email, reset-password, and the
 * forgot-password form the login page links to. All public — a student
 * clicking from their inbox may not be logged in.
 */
import { CheckCircle, KeyRound, MailCheck, MailX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { Btn, Card, Logo } from '../components/ui';
import { ApiError, forgotPassword, resetPassword, verifyEmail } from '../lib/api';
import { stripEmojis } from '../lib/strip-emoji';

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center bg-canvas px-4 pt-16 dark:bg-slate-950">
      <Link to="/">
        <Logo />
      </Link>
      <Card className="mt-8 w-full max-w-md !p-8">{children}</Card>
    </div>
  );
}

export function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [state, setState] = useState<'working' | 'done' | 'failed'>('working');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setState('failed');
      setMessage('This link is missing its code — open the link from the email exactly as sent.');
      return;
    }
    verifyEmail(token)
      .then(() => setState('done'))
      .catch((e) => {
        setState('failed');
        setMessage(
          e instanceof ApiError
            ? e.message
            : 'Could not reach the server — check your connection and try the link again.',
        );
      });
  }, [token]);

  return (
    <Shell>
      {state === 'working' && (
        <p className="text-center text-sm font-semibold text-gray-500 dark:text-slate-400">
          Verifying your email…
        </p>
      )}
      {state === 'done' && (
        <div className="flex flex-col items-center text-center">
          <MailCheck size={40} className="text-emerald-500" />
          <h1 className="mt-4 text-xl font-extrabold text-gray-900 dark:text-slate-100">
            Email verified!
          </h1>
          <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">
            You're all set — applying to shadowing shifts is unlocked.
          </p>
          <Btn label="Continue to shadow360" to="/app" className="mt-6 w-full" />
        </div>
      )}
      {state === 'failed' && (
        <div className="flex flex-col items-center text-center">
          <MailX size={40} className="text-red-400" />
          <h1 className="mt-4 text-xl font-extrabold text-gray-900 dark:text-slate-100">
            That link didn't work
          </h1>
          <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">{message}</p>
          <p className="mt-3 text-xs text-gray-400 dark:text-slate-500">
            Links expire after a while. Log in and use “Resend email” on your home
            page to get a fresh one.
          </p>
          <Btn label="Go to login" variant="secondary" to="/login" className="mt-6 w-full" />
        </div>
      )}
    </Shell>
  );
}

export function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async () => {
    if (password.length < 8) return setError('Password must be at least 8 characters.');
    if (password !== confirm) return setError("Those passwords don't match.");
    setError(null);
    setBusy(true);
    try {
      await resetPassword(token, password);
      setDone(true);
    } catch (e) {
      setError(
        e instanceof ApiError
          ? `${e.message} — links expire after 60 minutes; request a new one if needed.`
          : 'Could not reach the server — try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <Shell>
        <div className="flex flex-col items-center text-center">
          <CheckCircle size={40} className="text-emerald-500" />
          <h1 className="mt-4 text-xl font-extrabold text-gray-900 dark:text-slate-100">
            Password updated
          </h1>
          <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">
            Log in with your new password. Any old sessions were signed out.
          </p>
          <Btn label="Log in" to="/login" className="mt-6 w-full" />
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="flex flex-col gap-4">
        <div className="text-center">
          <KeyRound size={32} className="mx-auto text-blue-600 dark:text-blue-400" />
          <h1 className="mt-3 text-xl font-extrabold text-gray-900 dark:text-slate-100">
            Set a new password
          </h1>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-bold text-gray-900 dark:text-slate-100">New password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(stripEmojis(e.target.value))}
            className="rounded-2xl border-2 border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800/50"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-bold text-gray-900 dark:text-slate-100">Confirm it</span>
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(stripEmojis(e.target.value))}
            className="rounded-2xl border-2 border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800/50"
          />
        </label>
        {error && <p className="text-sm font-semibold text-red-600 dark:text-red-400">{error}</p>}
        <Btn label={busy ? 'Saving…' : 'Save new password'} onClick={busy ? undefined : submit} />
      </div>
    </Shell>
  );
}

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!email.trim()) return;
    setBusy(true);
    try {
      await forgotPassword(email.trim());
    } catch {
      // Deliberately identical outcome — the form never reveals whether an
      // email is registered, and a network blip shouldn't either.
    } finally {
      setSent(true);
      setBusy(false);
    }
  };

  return (
    <Shell>
      {sent ? (
        <div className="flex flex-col items-center text-center">
          <MailCheck size={40} className="text-emerald-500" />
          <h1 className="mt-4 text-xl font-extrabold text-gray-900 dark:text-slate-100">
            Check your inbox
          </h1>
          <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">
            If <span className="font-semibold">{email.trim()}</span> is registered, a reset link is
            on its way. It expires in 60 minutes.
          </p>
          <Btn label="Back to login" variant="secondary" to="/login" className="mt-6 w-full" />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="text-center">
            <KeyRound size={32} className="mx-auto text-blue-600 dark:text-blue-400" />
            <h1 className="mt-3 text-xl font-extrabold text-gray-900 dark:text-slate-100">
              Forgot your password?
            </h1>
            <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">
              Enter your account email and we'll send a reset link.
            </p>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-bold text-gray-900 dark:text-slate-100">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(stripEmojis(e.target.value))}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              className="rounded-2xl border-2 border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800/50"
            />
          </label>
          <Btn label={busy ? 'Sending…' : 'Send reset link'} onClick={busy ? undefined : submit} />
          <Link
            to="/login"
            className="text-center text-sm font-semibold text-gray-500 hover:underline dark:text-slate-400"
          >
            Back to login
          </Link>
        </div>
      )}
    </Shell>
  );
}
