import { ArrowLeft, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { PublicFooter, PublicHeader } from '../components/PublicNav';

/** The parent-facing FAQ — answers provided by the program, verbatim.
 *  A parent lands here asking "is this legitimate, is my child safe";
 *  the answers stay carefully non-promissory (nothing guarantees a
 *  placement, a letter, or an admission). Mirrors the app's /parent-faq. */
const FAQS: { q: string; a: string }[] = [
  {
    q: 'What is Shadow360?',
    a: 'Shadow360 is a healthcare career exploration and shadowing platform designed to help students learn about healthcare professions, prepare for real-world experiences, and keep their experiences organized.',
  },
  {
    q: 'Who is Shadow360 for?',
    a: 'Shadow360 is designed for students interested in exploring healthcare careers, including medicine, nursing, physician assistant, allied health, medical assisting, healthcare technology, and other healthcare pathways.',
  },
  {
    q: 'Does my student need to know which healthcare career they want?',
    a: 'No. In fact, that is one of the reasons Shadow360 exists. Students can explore different professions before deciding which paths they want to pursue further.',
  },
  {
    q: 'How does Shadow360 work?',
    a: 'Students begin by exploring healthcare careers and completing relevant learning. They can then access eligible shadowing opportunities, document their experiences, reflect on what they learned, and build a record of their healthcare journey.',
  },
  {
    q: 'What does my student do before shadowing?',
    a: 'Students may complete short lessons, quizzes, orientation materials, or other preparation required for the experience. Requirements may vary depending on the participating organization.',
  },
  {
    q: 'Are the shadowing experiences in person?',
    a: 'Shadowing opportunities may vary by organization, location, availability, and eligibility. Each opportunity should clearly state its format and requirements before a student participates.',
  },
  {
    q: 'How are students matched with opportunities?',
    a: 'Students can discover opportunities based on factors such as their interests, experience level, location, eligibility, and the requirements of participating healthcare organizations.',
  },
  {
    q: 'Is parent or guardian permission required?',
    a: 'For minors, parent or guardian consent may be required depending on the experience and participating organization. Shadow360 can provide a clear place for required forms and permissions.',
  },
  {
    q: 'What information will I receive before my child participates?',
    a: 'Relevant information may include the experience date, location, participating organization, preparation requirements, eligibility requirements, and any forms or permissions that need to be completed.',
  },
  {
    q: "Can I see my student's progress?",
    a: 'Where parent access is available, parents can view relevant information such as upcoming experiences, completed shadowing, learning progress, documented hours, and items requiring parent attention.',
  },
  {
    q: 'Are shadowing hours recorded?',
    a: 'Students can maintain an organized record of their completed shadowing experiences and hours within Shadow360.',
  },
  {
    q: 'What happens after a shadowing experience?',
    a: 'Students can reflect on what they observed, document important takeaways, and add the experience to their Shadow360 portfolio.',
  },
  {
    q: 'What is included in the student portfolio?',
    a: "Depending on the student's activity, the portfolio may include shadowing experiences, completed hours, reflections, learning milestones, achievements, and supporting documentation.",
  },
  {
    q: 'Can students receive letters of recommendation?',
    a: 'Recommendations may be available depending on the healthcare professional, organization, and individual experience. Letters of recommendation are not guaranteed.',
  },
  {
    q: 'Can Shadow360 help with college applications?',
    a: 'Shadow360 helps students organize meaningful experiences that they may later draw upon when preparing activity descriptions, resumes, essays, interviews, and applications. It does not guarantee admission to any college, university, or professional program.',
  },
  {
    q: 'Is Shadow360 only for students who want to become doctors?',
    a: 'No. Shadow360 is designed to expose students to a broad range of healthcare professions so they can better understand the many different careers available.',
  },
  {
    q: 'How does Shadow360 protect student information?',
    a: 'Shadow360 should clearly communicate what student information is collected, why it is collected, who may access it, and how it is protected. Parents can review the full Privacy Policy and Terms of Use for additional information.',
  },
  {
    q: 'Who can I contact if I have questions?',
    a: 'Parents can contact the Shadow360 support team for questions regarding accounts, upcoming experiences, documentation, permissions, or general platform support.',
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

export function ParentFaq() {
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
          Frequently Asked Questions for Parents
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-center text-lg text-gray-500 dark:text-slate-400">
          What shadow360 is, how shadowing works, and what you can expect as a parent or guardian.
        </p>

        <div className="mt-8 rounded-3xl border border-gray-100 bg-white px-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {FAQS.map((f) => (
            <FaqItem key={f.q} q={f.q} a={f.a} />
          ))}
        </div>

        <p className="mt-8 text-center text-base text-gray-500 dark:text-slate-400">
          Have a question that isn&apos;t answered here?{' '}
          <Link to="/support" className="font-bold text-blue-600 hover:underline dark:text-blue-400">
            Contact support
          </Link>
          .
        </p>
      </div>

      <PublicFooter />
    </div>
  );
}
