import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

import { PublicFooter, PublicHeader } from '../components/PublicNav';

/**
 * About. A starting point rather than a finished page — the mission copy here
 * is the real thing (it also opens the landing page), and the sections below
 * it are where the story about the partnership, the team and the programme's
 * history should go once that copy exists. Nothing here is invented.
 */
export function About() {
  return (
    <div className="relative isolate bg-white dark:bg-slate-950">
      <div aria-hidden className="aurora-page pointer-events-none absolute inset-0 -z-10" />
      <PublicHeader minimal />

      <div className="mx-auto max-w-3xl px-6 py-14">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-400 transition-colors hover:text-gray-700 dark:text-slate-500 dark:hover:text-slate-300"
        >
          <ArrowLeft size={14} /> Back home
        </Link>

        <h1 className="font-display mt-6 text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
          About shadow360
        </h1>

        <div className="mt-8 flex flex-col gap-5 text-lg leading-relaxed text-gray-600 dark:text-slate-400">
          <p>
            Most students who are curious about medicine never get to see it up close. Not because
            they lack the interest or the grades, but because shadowing has always run on personal
            connections: a parent who is a physician, a neighbor who can make a call. If you do not
            already know someone, the door never opens.
          </p>
          <p>
            shadow360 exists to open those doors. We partner with real clinical practices, prepare
            students properly beforehand, and make the whole thing free, so the only thing that
            decides whether you get to see this world is that you wanted to.
          </p>
        </div>

        <p className="font-display mt-10 text-xl font-bold text-gray-900 md:text-2xl dark:text-white">
          &ldquo;Every student deserves the opportunity to explore a future in healthcare.&rdquo;
        </p>

        <div className="mt-12 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="font-display font-bold text-gray-900 dark:text-white">
            How the program runs
          </p>
          <p className="mt-2 text-base leading-relaxed text-gray-600 dark:text-slate-400">
            shadow360 is operated by Digestive Disease Care. Students complete a short Readiness
            Academy covering privacy, professionalism and clinical safety, then apply to observe at
            partner practices across Long Island. Applications are reviewed by the program, and
            students under 18 need a parent or guardian&apos;s consent before their first shift.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/faq"
              className="inline-flex items-center gap-1.5 rounded-2xl border border-gray-200 px-4 py-2 text-sm font-bold text-gray-800 transition-colors hover:border-gray-300 dark:border-slate-700 dark:text-slate-200"
            >
              Read the FAQ
            </Link>
            <Link
              to="/support"
              className="inline-flex items-center gap-1.5 rounded-2xl border border-gray-200 px-4 py-2 text-sm font-bold text-gray-800 transition-colors hover:border-gray-300 dark:border-slate-700 dark:text-slate-200"
            >
              Get in touch
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-7 py-3.5 text-base font-bold text-white shadow-lg shadow-blue-600/25 transition-all hover:-translate-y-0.5 hover:bg-blue-700"
          >
            Create an account
          </Link>
          <Link
            to="/#how"
            className="text-sm font-bold text-blue-600 hover:underline dark:text-blue-400"
          >
            See how it works
          </Link>
        </div>
      </div>

      <PublicFooter />
    </div>
  );
}
