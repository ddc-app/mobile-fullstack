import {
  ArrowLeft,
  BookOpen,
  CheckCircle,
  LifeBuoy,
  MessageCircleQuestion,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { PublicFooter, PublicHeader } from '../components/PublicNav';
import { ApiError, getToken, submitSupportRequest, type SupportTopic } from '../lib/api';

/** Where support submissions land. Shown as plain text only — mailto: links
 *  silently do nothing for webmail-only users, which is exactly the "button
 *  that doesn't work" complaint the form replaced. */
export const SUPPORT_EMAIL = 'developer@shadow360.app';

const ROUTES: { icon: typeof ShieldAlert; title: string; text: string; topic: SupportTopic; cta: string }[] = [
  {
    icon: ShieldAlert,
    title: 'Something is broken',
    text: "A page won't load, an upload fails, or you're stuck on a step you can't get past.",
    topic: 'Technical',
    cta: 'Report a problem',
  },
  {
    icon: MessageCircleQuestion,
    title: 'A question about your application',
    text: 'Dates, approvals, consent forms, or anything about a shift you applied to.',
    topic: 'Application',
    cta: 'Ask about an application',
  },
  {
    icon: BookOpen,
    title: 'Account and sign-in',
    text: "Can't sign in, didn't get a verification email, or need to change your address.",
    topic: 'Account',
    cta: 'Get account help',
  },
];

const inputClass =
  'w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition-colors focus:border-blue-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100';

function SupportForm({
  topic,
  setTopic,
}: {
  topic: SupportTopic;
  setTopic: (t: SupportTopic) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [company, setCompany] = useState(''); // honeypot — hidden from people
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await submitSupportRequest({
        name: name.trim(),
        email: email.trim(),
        topic,
        message: message.trim(),
        company,
      });
      setSent(res.detail);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not send — check your connection and try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-3xl border border-emerald-200 bg-emerald-50/60 p-8 text-center dark:border-emerald-900/50 dark:bg-emerald-950/20">
        <CheckCircle size={40} className="text-emerald-600 dark:text-emerald-400" />
        <p className="font-display font-bold text-gray-900 dark:text-white">Message sent</p>
        <p className="max-w-md text-sm leading-relaxed text-gray-600 dark:text-slate-400">
          {sent} We reply to the email address you gave us.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-slate-400">
            Your name
          </span>
          <input
            type="text"
            required
            maxLength={255}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
            placeholder="First and last name"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-slate-400">
            Your email
          </span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            placeholder="So we can reply to you"
          />
        </label>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-slate-400">
          What is this about?
        </span>
        <select
          value={topic}
          onChange={(e) => setTopic(e.target.value as SupportTopic)}
          className={inputClass}
        >
          <option value="Technical">Something is broken</option>
          <option value="Application">A question about my application</option>
          <option value="Account">Account and sign-in</option>
        </select>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-slate-400">
          What happened?
        </span>
        <textarea
          required
          maxLength={4000}
          rows={6}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={inputClass}
          placeholder="Tell us what you were trying to do, and what happened instead. Please keep medical details out of this message."
        />
      </label>

      {/* Honeypot: invisible to people, filled only by bots. */}
      <input
        type="text"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      {error && (
        <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="inline-flex items-center justify-center gap-2 self-start rounded-2xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-blue-700 disabled:translate-y-0 disabled:opacity-60"
      >
        <Send size={15} /> {busy ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}

export function Support() {
  const signedIn = !!getToken();
  const [topic, setTopic] = useState<SupportTopic>('Technical');
  const formRef = useRef<HTMLDivElement>(null);

  const openForm = (t: SupportTopic) => {
    setTopic(t);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="relative isolate bg-white dark:bg-slate-950">
      <div aria-hidden className="aurora-page pointer-events-none absolute inset-0 -z-10" />
      <PublicHeader minimal />

      <div className="mx-auto max-w-3xl px-6 py-16">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-400 transition-colors hover:text-gray-700 dark:text-slate-500 dark:hover:text-slate-300"
        >
          <ArrowLeft size={14} /> Back home
        </Link>

        <div className="mt-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
            <LifeBuoy size={22} />
          </span>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
            Help &amp; support
          </h1>
        </div>
        <p className="mt-4 max-w-xl leading-relaxed text-gray-600 dark:text-slate-400">
          A real person reads every message. Tell us what you were trying to do and what happened
          instead. That is usually enough for us to fix it without a back-and-forth.
        </p>

        <div className="mt-10 flex flex-col gap-3">
          {ROUTES.map(({ icon: Icon, title, text, topic: t, cta }) => (
            <div
              key={t}
              className="flex flex-col gap-3 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
                <Icon size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display font-bold text-gray-900 dark:text-white">{title}</p>
                <p className="mt-1 text-sm leading-relaxed text-gray-500 dark:text-slate-400">
                  {text}
                </p>
              </div>
              <button
                type="button"
                onClick={() => openForm(t)}
                className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-blue-700"
              >
                <Send size={15} /> {cta}
              </button>
            </div>
          ))}
        </div>

        <div
          ref={formRef}
          className="mt-10 scroll-mt-24 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm md:p-8 dark:border-slate-800 dark:bg-slate-900"
        >
          <p className="font-display text-lg font-bold text-gray-900 dark:text-white">
            Send us a message
          </p>
          <p className="mt-1 text-sm leading-relaxed text-gray-500 dark:text-slate-400">
            No email app needed — this goes straight to the support team.
          </p>
          <div className="mt-5">
            <SupportForm topic={topic} setTopic={setTopic} />
          </div>
        </div>

        {/* Self-serve first: the FAQ answers most of what arrives by email, and
            the advisor is instant where support is not. */}
        <div className="mt-10 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="font-display font-bold text-gray-900 dark:text-white">
            Faster than a message
          </p>
          <p className="mt-1 text-sm leading-relaxed text-gray-500 dark:text-slate-400">
            Questions about how the program works (eligibility, the Readiness Academy, what
            happens after you apply) are usually answered already.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              to="/faq"
              className="inline-flex items-center gap-1.5 rounded-2xl border border-gray-200 px-4 py-2 text-sm font-bold text-gray-800 transition-colors hover:border-gray-300 dark:border-slate-700 dark:text-slate-200"
            >
              Read the FAQ
            </Link>
            <Link
              to="/signup"
              className="inline-flex items-center gap-1.5 rounded-2xl border border-gray-200 px-4 py-2 text-sm font-bold text-gray-800 transition-colors hover:border-gray-300 dark:border-slate-700 dark:text-slate-200"
            >
              Ask the AI advisor
            </Link>
          </div>
        </div>

        {/* Two boundaries worth stating plainly to an audience that includes
            minors: this is not an emergency channel, and health details must
            not travel by email. */}
        <div className="mt-6 rounded-3xl border border-amber-200 bg-amber-50/60 p-6 dark:border-amber-900/50 dark:bg-amber-950/20">
          <p className="text-sm font-bold text-amber-900 dark:text-amber-300">
            Please don&apos;t use support for emergencies or medical questions
          </p>
          <p className="mt-1 text-sm leading-relaxed text-amber-800/90 dark:text-amber-200/80">
            If someone is hurt or in danger, call 911 or talk to a trusted adult right away. We
            can&apos;t respond quickly enough to help. And please keep medical details out of your
            message: health records belong in{' '}
            {signedIn ? (
              <Link to="/app/health" className="font-semibold underline">
                Health records
              </Link>
            ) : (
              'the Health records page once you are signed in'
            )}
            , where they&apos;re handled properly.
          </p>
        </div>

        <p className="mt-8 text-sm text-gray-500 dark:text-slate-400">
          Prefer your own email app? Write to{' '}
          <span className="font-bold text-gray-700 dark:text-slate-200">{SUPPORT_EMAIL}</span>
        </p>
      </div>

      <PublicFooter />
    </div>
  );
}
