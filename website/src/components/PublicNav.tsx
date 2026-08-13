import { ChevronRight, GraduationCap, LifeBuoy, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

import { getToken } from '../lib/api';
import { useUser } from '../lib/user';
import { ThemeToggle } from './ThemeToggle';
import { Logo } from './ui';

/** The public nav. Student-facing only — there is deliberately no provider
 *  entry: this site is not marketed to healthcare providers. */
const NAV_LINKS = [
  { href: '/#how', label: 'How It Works' },
  { href: '/#opportunities', label: 'Opportunities' },
  { href: '/#academy', label: 'Readiness Academy' },
  { href: '/#stories', label: 'Success Stories' },
  { href: '/faq', label: 'FAQ' },
  { href: '/#about', label: 'About' },
];

/** Where a logged-in visitor's "Open App" should land. */
export function useSessionTarget(): string | null {
  const user = useUser();
  if (!getToken()) return null;
  return user?.role === 'admin' ? '/admin' : '/app';
}

/** Shared header for marketing pages; shows "Open App" when already logged in. */
export function PublicHeader({ minimal = false }: { minimal?: boolean }) {
  const sessionTarget = useSessionTarget();
  return (
    <header className="sticky top-0 z-30 border-b border-gray-100/70 bg-white/80 backdrop-blur-xl dark:border-white/8 dark:bg-slate-950/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
        <Logo size="lg" />
        {!minimal && (
          <nav className="mx-4 hidden items-center gap-3.5 text-sm font-semibold whitespace-nowrap text-gray-600 lg:flex xl:mx-10 xl:gap-7 xl:text-base dark:text-slate-400">
            {NAV_LINKS.map(({ href, label }) =>
              href.startsWith('/#') ? (
                <a
                  key={href}
                  href={href}
                  className="transition-colors hover:text-gray-900 dark:hover:text-white"
                >
                  {label}
                </a>
              ) : (
                <Link
                  key={href}
                  to={href}
                  className="transition-colors hover:text-gray-900 dark:hover:text-white"
                >
                  {label}
                </Link>
              ),
            )}
          </nav>
        )}
        <div className="flex shrink-0 items-center gap-3">
          <ThemeToggle />
          {sessionTarget ? (
            <Link
              to={sessionTarget}
              className="flex items-center gap-1 rounded-xl bg-blue-600 px-5 py-2.5 text-[15px] font-bold text-white shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5 hover:bg-blue-700 xl:text-base"
            >
              <span className="whitespace-nowrap">Open App</span> <ChevronRight size={16} />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="text-[15px] font-semibold text-gray-600 transition-colors hover:text-gray-900 xl:text-base dark:text-slate-400 dark:hover:text-white"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-[15px] font-bold text-white shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5 hover:bg-blue-700 xl:text-base"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  const sessionTarget = useSessionTarget();
  return (
    <footer className="border-t border-gray-100/70 dark:border-white/8">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-gray-500 dark:text-slate-400">
              Creating equal access to clinical shadowing opportunities for every curious student.
            </p>
          </div>

          <div>
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase dark:text-slate-500">
              Students
            </p>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm font-semibold text-gray-500 dark:text-slate-400">
              <li>
                <a href="/#how" className="transition-colors hover:text-gray-900 dark:hover:text-white">
                  How It Works
                </a>
              </li>
              <li>
                <a href="/#opportunities" className="transition-colors hover:text-gray-900 dark:hover:text-white">
                  Opportunities
                </a>
              </li>
              <li>
                <a href="/#academy" className="transition-colors hover:text-gray-900 dark:hover:text-white">
                  Readiness Academy
                </a>
              </li>
              <li>
                <Link to="/faq" className="transition-colors hover:text-gray-900 dark:hover:text-white">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/support" className="transition-colors hover:text-gray-900 dark:hover:text-white">
                  Help &amp; support
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase dark:text-slate-500">
              Legal
            </p>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm font-semibold text-gray-500 dark:text-slate-400">
              <li>
                <Link to="/privacy" className="transition-colors hover:text-gray-900 dark:hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition-colors hover:text-gray-900 dark:hover:text-white">
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link to="/forms/consent" className="transition-colors hover:text-gray-900 dark:hover:text-white">
                  Consent &amp; Participation
                </Link>
              </li>
              <li>
                <Link to="/forms/hipaa" className="transition-colors hover:text-gray-900 dark:hover:text-white">
                  HIPAA Agreement
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase dark:text-slate-500">
              Get started
            </p>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm font-semibold text-gray-500 dark:text-slate-400">
              <li>
                <Link
                  to={sessionTarget ?? '/login'}
                  className="flex items-center gap-1.5 transition-colors hover:text-gray-900 dark:hover:text-white"
                >
                  <GraduationCap size={15} /> {sessionTarget ? 'Open app' : 'Sign in'}
                </Link>
              </li>
              <li>
                <Link
                  to="/signup"
                  className="flex items-center gap-1 transition-colors hover:text-gray-900 dark:hover:text-white"
                >
                  Create an account <ChevronRight size={14} />
                </Link>
              </li>
              <li>
                <Link
                  to="/support"
                  className="flex items-center gap-1.5 transition-colors hover:text-gray-900 dark:hover:text-white"
                >
                  <LifeBuoy size={15} /> Help &amp; support
                </Link>
              </li>
              <li>
                <a
                  href="mailto:info@shadow360.app"
                  className="flex items-center gap-1.5 transition-colors hover:text-gray-900 dark:hover:text-white"
                >
                  <Mail size={15} /> Contact us
                </a>
              </li>
            </ul>
          </div>
        </div>

        <p className="mt-12 border-t border-gray-100/70 pt-6 text-xs text-gray-400 dark:border-white/8 dark:text-slate-500">
          © 2026 shadow360 · Expanding access to healthcare shadowing opportunities.
        </p>
      </div>
    </footer>
  );
}
