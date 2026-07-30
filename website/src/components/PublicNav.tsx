import { ChevronRight, Download, GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';

import { getToken } from '../lib/api';
import { useUser } from '../lib/user';
import { ThemeToggle } from './ThemeToggle';
import { Logo } from './ui';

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
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B1220]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Logo dark />
        {!minimal && (
          <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-300 md:flex">
            <a href="/#paths" className="transition-colors hover:text-white">
              Paths
            </a>
            <a href="/#how" className="transition-colors hover:text-white">
              How it works
            </a>
            <a href="/#download" className="transition-colors hover:text-white">
              Get the app
            </a>
          </nav>
        )}
        <div className="flex items-center gap-3">
          <ThemeToggle onDark />
          {sessionTarget ? (
            <Link
              to={sessionTarget}
              className="flex items-center gap-1 rounded-xl bg-white px-4 py-2 text-sm font-bold text-slate-900 shadow-glow transition-all hover:-translate-y-0.5 hover:bg-blue-50"
            >
              Open App <ChevronRight size={14} />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-semibold text-slate-300 transition-colors hover:text-white"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="rounded-xl bg-white px-4 py-2 text-sm font-bold text-slate-900 shadow-glow transition-all hover:-translate-y-0.5 hover:bg-blue-50"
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
    <footer className="border-t border-gray-100 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-6 py-10 md:flex-row">
        <Logo />
        <div className="flex items-center gap-8 text-sm font-semibold text-gray-500 dark:text-slate-400">
          <Link
            to={sessionTarget ?? '/login'}
            className="flex items-center gap-1 transition-colors hover:text-gray-900 dark:hover:text-white"
          >
            <GraduationCap size={15} /> {sessionTarget ? 'Open app' : 'Log in'}
          </Link>
          <a
            href="/#download"
            className="flex items-center gap-1 transition-colors hover:text-gray-900 dark:hover:text-white"
          >
            <Download size={15} /> Get the app
          </a>
          <Link
            to="/signup"
            className="flex items-center gap-1 transition-colors hover:text-gray-900 dark:hover:text-white"
          >
            Get started <ChevronRight size={14} />
          </Link>
        </div>
        <p className="text-xs text-gray-400 dark:text-slate-600">
          © 2026 shadow360 · Made for future healthcare heroes ·{' '}
          <Link to="/terms" className="hover:text-gray-600 dark:hover:text-slate-400">
            Terms
          </Link>{' '}
          ·{' '}
          <Link to="/privacy" className="hover:text-gray-600 dark:hover:text-slate-400">
            Privacy
          </Link>
        </p>
      </div>
    </footer>
  );
}
