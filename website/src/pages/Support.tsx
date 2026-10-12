import { ArrowLeft, BookOpen, Check, Copy, LifeBuoy, Mail, MessageCircleQuestion, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { PublicFooter, PublicHeader } from '../components/PublicNav';
import { getToken } from '../lib/api';

/** Where support mail goes. One address for now — routing by topic can come
 *  later, but a wrong-inbox email still reaches a human, whereas a support
 *  page that doesn't exist reaches nobody. */
export const SUPPORT_EMAIL = 'developer@shadow360.app';

/** A mailto with the subject already set, so the inbox is sortable without
 *  asking students to format anything. The body is a template rather than a
 *  form: a real form needs a backend endpoint, and a broken form is worse than
 *  an email link. */
export function supportMailto(topic: string, extra = ''): string {
  const body = [
    'What happened:',
    '',
    '',
    'What I expected instead:',
    '',
    '',
    extra,
    '---',
    'Please do not include medical details in this email.',
  ]
    .filter((line) => line !== null)
    .join('\n');
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
    `[${topic}] shadow360`,
  )}&body=${encodeURIComponent(body)}`;
}

const ROUTES = [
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

/** `mailto:` only works if the browser has a default mail app registered —
 *  common to have none (webmail-only users), in which case the link silently
 *  does nothing. This is the fallback: copy the address so it can be pasted
 *  into Gmail/Outlook web instead. */
function CopyEmailButton({ className = '' }: { className?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable — the plain-text address alongside this
      // button is still there to select and copy by hand.
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-2xl border border-gray-200 px-4 py-2.5 text-sm font-bold text-gray-700 transition-colors hover:border-gray-300 dark:border-slate-700 dark:text-slate-200 ${className}`}
    >
      {copied ? (
        <Check size={15} className="text-emerald-600 dark:text-emerald-400" />
      ) : (
        <Copy size={15} />
      )}
      {copied ? 'Copied' : 'Copy email'}
    </button>
  );
}

export function Support() {
  const signedIn = !!getToken();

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
          {ROUTES.map(({ icon: Icon, title, text, topic, cta }) => (
            <div
              key={topic}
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
              <div className="flex shrink-0 flex-wrap gap-2">
                <a
                  href={supportMailto(topic)}
                  className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-blue-700"
                >
                  <Mail size={15} /> {cta}
                </a>
                <CopyEmailButton />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-1 text-xs text-gray-400 dark:text-slate-500">
          A button above should open your email app. If nothing happens, your browser has no
          default mail app set up — use &ldquo;Copy email&rdquo; and paste it into Gmail or
          Outlook web instead.
        </p>

        {/* Self-serve first: the FAQ answers most of what arrives by email, and
            the advisor is instant where support is not. */}
        <div className="mt-10 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="font-display font-bold text-gray-900 dark:text-white">
            Faster than email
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
            email: health records belong in{' '}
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

        <div className="mt-8 flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-slate-400">
          <p>
            Prefer to write your own?{' '}
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="font-bold text-blue-600 hover:underline dark:text-blue-400"
            >
              {SUPPORT_EMAIL}
            </a>
          </p>
          <CopyEmailButton />
        </div>
      </div>

      <PublicFooter />
    </div>
  );
}
