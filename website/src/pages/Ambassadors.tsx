import { ArrowLeft, Play } from 'lucide-react';
import { Link } from 'react-router-dom';

import { PublicFooter, PublicHeader } from '../components/PublicNav';
import { AMBASSADORS } from '../lib/ambassadors';

function initialsOf(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function Ambassadors() {
  return (
    <div className="relative isolate bg-white dark:bg-slate-950">
      <div aria-hidden className="aurora-page pointer-events-none absolute inset-0 -z-10" />
      <PublicHeader />

      <div className="mx-auto max-w-3xl px-6 py-14">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-400 transition-colors hover:text-gray-700 dark:text-slate-500 dark:hover:text-slate-300"
        >
          <ArrowLeft size={14} /> Back home
        </Link>

        <h1 className="font-display mt-6 text-center text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
          Meet Our Student Ambassadors
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-center text-lg text-gray-500 dark:text-slate-400">
          Our ambassadors are the program&apos;s student liaisons. They connect shadow360 with their
          schools and are a familiar face to ask about the program.
        </p>

        <div className="mt-10 flex flex-col gap-6">
          {AMBASSADORS.map((a) => (
            <div
              key={a.name}
              className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center gap-4">
                {a.photo ? (
                  <img
                    src={a.photo}
                    alt={a.name}
                    className="h-16 w-16 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-600 text-lg font-bold text-white">
                    {initialsOf(a.name)}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="font-display font-bold text-gray-900 dark:text-white">{a.name}</p>
                  <p className="text-sm text-gray-500 dark:text-slate-400">{a.school}</p>
                  {a.year && <p className="text-sm text-gray-500 dark:text-slate-400">{a.year}</p>}
                </div>
              </div>
              {a.video ? (
                <video
                  src={a.video}
                  controls
                  playsInline
                  preload="metadata"
                  className="mt-5 aspect-video w-full rounded-2xl border border-gray-200 bg-black object-contain dark:border-slate-800"
                />
              ) : (
                <div className="mt-5 flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-2xl border border-gray-200 bg-gray-50 dark:border-slate-800 dark:bg-slate-900/60">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600">
                    <Play size={16} className="text-white" fill="currentColor" />
                  </span>
                  <p className="text-sm font-bold text-gray-700 dark:text-slate-300">
                    {a.name.split(' ')[0]}&apos;s story
                  </p>
                  <p className="text-xs font-medium text-gray-400 dark:text-slate-500">Video coming soon</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <PublicFooter />
    </div>
  );
}
