import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

import { PublicFooter, PublicHeader } from '../components/PublicNav';
import { ROLE_LABEL, TESTIMONIALS, type Testimonial } from '../lib/testimonials';

function QuoteCard({ t }: { t: Testimonial }) {
  return (
    <figure className="mb-5 break-inside-avoid rounded-3xl border border-gray-100 bg-white p-6 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <span className="font-display text-3xl leading-none font-extrabold text-blue-200 dark:text-blue-900">
        &ldquo;
      </span>
      <blockquote className="mt-1 leading-relaxed text-gray-700 dark:text-slate-300">
        {t.quote}
      </blockquote>
      <figcaption className="mt-4 text-sm font-bold text-gray-400 dark:text-slate-500">
        {ROLE_LABEL[t.role]}
      </figcaption>
    </figure>
  );
}

export function Testimonials() {
  const students = TESTIMONIALS.filter((t) => t.role === 'student');
  const others = TESTIMONIALS.filter((t) => t.role !== 'student');
  return (
    <div className="bg-white dark:bg-slate-950">
      <PublicHeader minimal />
      <div className="mx-auto max-w-4xl px-6 py-16">
        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-400 transition-colors hover:text-gray-700 dark:text-slate-500 dark:hover:text-slate-300"
          >
            <ArrowLeft size={14} /> Back home
          </Link>
          <h1 className="font-display mt-6 text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
            Student Testimonials
          </h1>
          <p className="mx-auto mt-4 max-w-xl leading-relaxed text-gray-500 dark:text-slate-400">
            Straight from the people who know shadow360 best: the students who shadowed, the
            parents who signed off, and the mentors who hosted them. In their own words.
          </p>
        </div>

        <div className="mt-12 columns-1 gap-5 sm:columns-2">
          {students.map((t, i) => (
            <QuoteCard key={i} t={t} />
          ))}
        </div>

        <h2 className="font-display mt-10 text-center text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
          From Parents and Mentors
        </h2>
        <div className="mt-6 columns-1 gap-5 sm:columns-2">
          {others.map((t, i) => (
            <QuoteCard key={i} t={t} />
          ))}
        </div>
      </div>
      <PublicFooter />
    </div>
  );
}
