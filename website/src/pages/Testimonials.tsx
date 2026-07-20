import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

import { PublicFooter, PublicHeader } from '../components/PublicNav';

export function Testimonials() {
  return (
    <div className="bg-white dark:bg-slate-950">
      <PublicHeader minimal />
      <div className="mx-auto max-w-2xl px-6 py-16 text-center">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-400 transition-colors hover:text-gray-700 dark:text-slate-500 dark:hover:text-slate-300"
        >
          <ArrowLeft size={14} /> Back home
        </Link>
        <h1 className="font-display mt-6 text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
          Student Testimonials
        </h1>
        <p className="mt-4 leading-relaxed text-gray-500 dark:text-slate-400">
          We're collecting stories from students who've shadowed through shadow360. Check back
          soon to hear how it went, in their own words.
        </p>
      </div>
      <PublicFooter />
    </div>
  );
}
