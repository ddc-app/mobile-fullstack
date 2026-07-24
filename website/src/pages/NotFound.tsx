import { Compass } from 'lucide-react';

import { PublicFooter, PublicHeader } from '../components/PublicNav';
import { Btn } from '../components/ui';

function NotFoundBody({ to, label }: { to: string; label: string }) {
  return (
    <div className="flex flex-col items-center px-6 py-20 text-center">
      <p className="font-display text-7xl font-extrabold text-blue-600/20 dark:text-blue-400/20">404</p>
      <span className="-mt-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/40">
        <Compass size={26} className="text-blue-600 dark:text-blue-400" />
      </span>
      <h1 className="font-display mt-5 text-2xl font-extrabold tracking-tight text-gray-900 dark:text-slate-100">
        This page isn't on the schedule
      </h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-gray-500 dark:text-slate-400">
        The link may be old, or the page may have moved. Let's get you back somewhere useful.
      </p>
      <Btn label={label} to={to} className="mt-8" />
    </div>
  );
}

/** In-shell 404 for unknown routes inside the student, mentor, or admin areas. */
export function ShellNotFound({ to, label }: { to: string; label: string }) {
  return <NotFoundBody to={to} label={label} />;
}

/** Full-page 404 for unknown public routes. */
export function PublicNotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas dark:bg-slate-950">
      <PublicHeader minimal />
      <main className="flex flex-1 items-center justify-center">
        <NotFoundBody to="/" label="Back to shadow360" />
      </main>
      <PublicFooter />
    </div>
  );
}
