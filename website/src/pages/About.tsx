import { ArrowLeft, Ban, BookOpen, HeartHandshake, Stethoscope, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { PublicFooter, PublicHeader } from '../components/PublicNav';

/**
 * About. Written in the site's voice rather than a brochure's: the substance
 * here — the barrier, the founder's route in, how clinics were persuaded, the
 * five commitments — is all real, so it does not need selling.
 *
 * Two facts on this page are load-bearing and repeated elsewhere: the nine
 * Readiness Academy modules, and the six outpatient fields. If either changes,
 * this page changes with the FAQ and the Terms.
 */

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-14">
      <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl dark:text-white">
        {title}
      </h2>
      <div className="mt-5 flex flex-col gap-4 text-lg leading-relaxed text-gray-800 dark:text-slate-200">
        {children}
      </div>
    </section>
  );
}

/** What a student actually gets, each with the reason it exists. */
const COMMITMENTS = [
  {
    icon: Users,
    title: 'Open on curiosity alone',
    text: 'Any motivated high school student can apply. There is no interview about who your family knows, and no advantage to knowing someone already.',
  },
  {
    icon: Ban,
    title: 'Free, permanently',
    text: 'No application fee, no placement charge, no tuition. Paying could not move you up a list, because there is nothing to pay for.',
  },
  {
    icon: BookOpen,
    title: 'Trained before you arrive',
    text: 'The Readiness Academy is nine short modules on patient privacy, medical ethics, infection prevention, and how to conduct yourself in an exam room — the unwritten rules that students with family in medicine already know.',
  },
  {
    icon: Stethoscope,
    title: 'Six fields, not one',
    text: 'Physicians (MD/DO), nurse practitioners, physician assistants, medical assistants, health technicians, and health IT. Medicine is a building full of jobs, and most students only ever hear about one of them.',
  },
  {
    icon: HeartHandshake,
    title: 'Built for the communities we come from',
    text: 'Patients report better communication and better outcomes with clinicians who understand where they are from. Opening the pipeline early is how that workforce gets built.',
  },
];

const VALUES = [
  {
    n: '01',
    title: 'Access over connections',
    text: 'Shadowing has quietly run on social capital — a physician relative, or the money for a private enrichment camp. We partner directly with outpatient practices so a place is offered on interest and commitment, not on a family network or a zip code.',
  },
  {
    n: '02',
    title: 'Free, and non-commercial',
    text: 'Financial circumstances should not decide who gets to find out whether they want to do this. There is no paid tier and no plan for one.',
  },
  {
    n: '03',
    title: 'Preparation is part of access',
    text: 'Equal access without equal preparation is not equal. Every student is trained and certified before their first shift, so nobody walks in at a disadvantage for not having grown up around it.',
  },
  {
    n: '04',
    title: 'Student-led, as a service',
    text: 'Shadow360 was built by students for students, and runs as a community initiative rather than a business. Young people can identify a systemic problem and build something durable in response.',
  },
  {
    n: '05',
    title: 'A workforce that reflects its patients',
    text: 'When students from every background can picture themselves in medicine, more of them return to practise in the communities they came from. That is the long-term point of all of this.',
  },
];

export function About() {
  return (
    <div className="relative isolate bg-white dark:bg-slate-950">
      <div aria-hidden className="aurora-page pointer-events-none absolute inset-0 -z-10" />
      <PublicHeader minimal />

      <div className="mx-auto max-w-3xl px-6 py-12">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 transition-colors hover:text-gray-800 dark:text-slate-400 dark:hover:text-slate-200"
        >
          <ArrowLeft size={14} /> Back home
        </Link>

        <h1 className="font-display mt-6 text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
          Why Shadow360 exists
        </h1>
        <p className="font-display mt-4 text-xl font-bold tracking-tight text-gray-900 md:text-2xl dark:text-white">
          A healthcare career shouldn&apos;t depend on who you know, what your family can afford, or
          where you grew up.
        </p>

        <div className="mt-6 flex flex-col gap-4 text-lg leading-relaxed text-gray-800 dark:text-slate-200">
          <p>
            Getting inside a clinic has always run on connections. A parent who is a physician, a
            neighbour who can make a call, or a few thousand dollars for a private pre-med camp.
            Students without any of those — often first-generation students, and students from
            communities already underrepresented in medicine — find the door closed.
          </p>
          <p>
            That matters beyond fairness. Shadowing has become an unwritten prerequisite for
            pre-health applications, so a barrier that looks merely social ends up shaping who
            enters medicine at all, and the gap compounds with every year it goes unaddressed.
          </p>
          <p>
            Shadow360 was built by students to remove it. Early clinical exposure should be part of
            an education, not a private advantage, so we connect high schoolers directly with local
            outpatient practices — at no cost, on the basis of interest alone.
          </p>
        </div>

        <Section title="What that means in practice">
          <div className="flex flex-col gap-3">
            {COMMITMENTS.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="flex items-start gap-4 rounded-2xl border border-gray-100 bg-white/70 p-5 dark:border-slate-800 dark:bg-transparent"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400">
                  <Icon size={20} />
                </span>
                <div className="min-w-0">
                  <p className="font-display font-bold text-gray-900 dark:text-white">{title}</p>
                  <p className="mt-1 text-base leading-relaxed text-gray-700 dark:text-slate-300">
                    {text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Meet the founder">
          <div className="flex items-center gap-4">
            <span className="font-display flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-lg font-extrabold text-white">
              KM
            </span>
            <div>
              <p className="font-display text-lg font-bold text-gray-900 dark:text-white">
                Khush Mehta
              </p>
              <p className="text-base text-gray-600 dark:text-slate-300">
                Founder &amp; Director, Shadow360
              </p>
            </div>
          </div>

          <p>
            My route into medicine ran through two places at once: computational oncology and
            pathology research on tumour microenvironments at Stony Brook University, and a job as a
            medical scribe in outpatient primary care.
          </p>
          <p>
            Documenting real visits is what made it concrete. Textbook diagrams turn into a person
            in front of you, a problem being worked through, and a conversation that has to go well.
            But standing in the clinic, something else became obvious: almost every peer of mine who
            had shadowed got there through a family connection or a programme their parents paid
            for.
          </p>
          <p>
            Having run community service work with Blossom Charity, the conclusion was hard to
            avoid. Healthcare equity cannot start at medical school. By then the sorting has already
            happened.
          </p>
        </Section>

        <Section title="How we got clinics to say yes">
          <p>
            The obstacle was never unwilling clinicians. It was patient privacy, liability, and the
            disruption of a working clinic — all of which are legitimate. Practices turn down cold
            emails from teenagers because an untrained minor is a real risk, and answering that
            email costs staff time they do not have.
          </p>
          <p>So Shadow360 was designed to carry that weight instead of handing it to the clinic:</p>
          <ul className="flex list-disc flex-col gap-3 pl-5">
            <li>
              <span className="font-semibold text-gray-900 dark:text-white">
                Students arrive trained.
              </span>{' '}
              The nine-module Readiness Academy covers HIPAA and privacy, medical ethics, infection
              control, and exam room etiquette. Certification is finished before a student is ever
              placed.
            </li>
            <li>
              <span className="font-semibold text-gray-900 dark:text-white">
                The paperwork is handled.
              </span>{' '}
              Parent and guardian consent, minor participation agreements, and placement
              verification all sit with us, not with the practice manager.
            </li>
            <li>
              <span className="font-semibold text-gray-900 dark:text-white">
                Partnerships are local and direct.
              </span>{' '}
              With a system that vets, trains and certifies students, outpatient practices across
              Long Island that had been turning students away were glad to take part.
            </li>
          </ul>
        </Section>

        <Section title="What we stand for">
          <div className="flex flex-col gap-5">
            {VALUES.map(({ n, title, text }) => (
              <div key={n} className="flex gap-4">
                <span className="font-display shrink-0 text-base font-extrabold text-blue-600 dark:text-blue-400">
                  {n}
                </span>
                <div className="min-w-0">
                  <p className="font-display font-bold text-gray-900 dark:text-white">{title}</p>
                  <p className="mt-1 text-base leading-relaxed text-gray-700 dark:text-slate-300">
                    {text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <blockquote className="font-display mt-14 border-l-4 border-blue-600 pl-6 text-xl font-bold tracking-tight text-gray-900 md:text-2xl dark:text-white">
          A single afternoon in a clinic can start a career. Shadow360 exists so that afternoon is
          available to everyone.
          <footer className="mt-3 text-base font-semibold text-gray-600 dark:text-slate-300">
            Khush Mehta
          </footer>
        </blockquote>

        <div className="mt-12 flex flex-wrap items-center gap-4">
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-7 py-3.5 text-base font-bold text-white shadow-lg shadow-blue-600/25 transition-all hover:-translate-y-0.5 hover:bg-blue-700"
          >
            Create an account
          </Link>
          <Link
            to="/faq"
            className="text-sm font-bold text-blue-600 hover:underline dark:text-blue-400"
          >
            Read the FAQ
          </Link>
        </div>
      </div>

      <PublicFooter />
    </div>
  );
}
