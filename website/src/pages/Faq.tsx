import { ArrowLeft, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { PublicFooter, PublicHeader } from '../components/PublicNav';

/** Every answer here is checked against what the platform actually does.
 *  Nothing promises a placement — the Readiness Academy is a prerequisite,
 *  not a guarantee, and the copy has to keep saying so. */
const FAQS: { q: string; a: string }[] = [
  {
    q: 'Who can participate?',
    a: 'High school and undergraduate students interested in exploring a healthcare career. You do not need any prior clinical experience or a connection to anyone in medicine — that is the whole point.',
  },
  {
    q: 'Is Shadow360 free?',
    a: 'Yes. Shadow360 is free for students. You never pay for access to an opportunity, and paying could never move you up a list, because there is nothing to pay for.',
  },
  {
    q: 'What age can students start?',
    a: 'You must be at least 13 to create an account. Students under 18 need a parent or guardian to sign the consent packet before their first shift.',
  },
  {
    q: 'Can high-school students participate?',
    a: 'Yes — high school students are exactly who Shadow360 was built for.',
  },
  {
    q: 'What is the Readiness Academy?',
    a: 'A short preparation program: nine modules covering privacy, professionalism, safety, ethics, and what to expect in a clinical setting, followed by a readiness assessment. Passing it earns your Readiness Certificate and unlocks applying.',
  },
  {
    q: 'How long does the Readiness Academy take?',
    a: 'Most students finish the modules in a few sittings and take the assessment in under an hour. You can stop and pick it back up whenever.',
  },
  {
    q: 'Does completing the Readiness Academy guarantee an opportunity?',
    a: 'No. It makes you eligible to apply — it does not reserve or guarantee a placement. Opportunities are limited by how many students each site can host.',
  },
  {
    q: 'How do I apply?',
    a: 'Once you are certified, browse opportunities, pick the dates that work for you on the calendar, answer a few short questions, and submit. Nothing is booked until the program confirms it.',
  },
  {
    q: 'How are students selected?',
    a: 'The program reviews each application — usually within about 48 hours. Each opportunity hosts a small number of students, so not every application can be approved.',
  },
  {
    q: 'How long is a shadowing experience?',
    a: 'Introductory sessions are a half day. Standard sessions are a full clinic day. Longitudinal placements are 3 to 5 full-day visits with the same team, so you see continuity of care.',
  },
  {
    q: 'Can I apply to multiple specialties?',
    a: 'Yes. You can hold up to 10 upcoming shadowing days at a time, with at most 2 in any single week, across as many specialties as you like.',
  },
  {
    q: 'What should I wear?',
    a: 'Business-casual clothing and closed-toe shoes, with hair neat and tied back, nails short and clean, and no strong fragrances. The dress code module covers the details before your first day.',
  },
  {
    q: 'What happens if I need to cancel?',
    a: 'Let the program know as early as you can so the spot can go to another student. Not showing up without notice is recorded and may affect future applications.',
  },
  {
    q: 'What information can I discuss after shadowing?',
    a: 'Nothing that could identify a patient — no names, no details, no photos, ever, including with friends and on social media. You can absolutely talk about what you learned and what the work is like. You sign a HIPAA agreement before your first shift, and the privacy module covers it thoroughly.',
  },
  {
    q: 'Are parents required to give permission for minors?',
    a: 'Yes. For students under 18, a parent or guardian e-signs the consent packet by email after an application is approved. There is nothing to print. One signature covers all of your shifts for the year.',
  },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-gray-100 dark:border-slate-800">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left"
      >
        <span className="font-display text-sm font-bold text-gray-900 md:text-base dark:text-white">
          {q}
        </span>
        <ChevronDown
          size={18}
          className={`shrink-0 text-gray-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <p className="pb-5 text-sm leading-relaxed text-gray-600 dark:text-slate-400">{a}</p>
      )}
    </div>
  );
}

export function Faq() {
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
          Questions students ask
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-center text-lg text-gray-500 dark:text-slate-400">
          Everything about eligibility, the Readiness Academy, applying, and what happens on the
          day.
        </p>

        <div className="mt-8 rounded-3xl border border-gray-100 bg-white px-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {FAQS.map((f) => (
            <FaqItem key={f.q} q={f.q} a={f.a} />
          ))}
        </div>

        <p className="mt-8 text-center text-base text-gray-500 dark:text-slate-400">
          Still stuck?{' '}
          <Link to="/support" className="font-bold text-blue-600 hover:underline dark:text-blue-400">
            Get help from a person
          </Link>
          .
        </p>
      </div>

      <PublicFooter />
    </div>
  );
}
