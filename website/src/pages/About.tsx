import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { PublicFooter, PublicHeader } from '../components/PublicNav';

/**
 * About, set as an editorial page rather than a stack of cards.
 *
 * The previous version put every idea in a rounded box with an icon tile, so
 * five commitments, a founder note and five values all arrived in the same
 * shape and the page read as assembled rather than written. Nothing here sits
 * in a container: hierarchy comes from type size, weight, hairline rules and
 * an asymmetric column, and each section is allowed to look different from
 * the one above it.
 *
 * The nine Academy modules and the six outpatient fields are stated here and
 * also in the FAQ and the Terms — if either changes, all three move together.
 */

/** One row of the page grid: a label hanging in the left margin on wide
 *  screens, its content in the shared column.
 *
 *  It renders a FRAGMENT, not a wrapper. A section that builds its own grid
 *  sets its own left edge, which is what had the intro, the labelled blocks
 *  and the closing quote each starting somewhere different. As direct
 *  children of one grid, every section lines up on the same column.
 *
 *  Spacing is margin, not row-gap: a row-gap separates a label from its own
 *  content by the same distance it separates two sections, which can only be
 *  right for one of the two layouts. Classes are spelled out rather than
 *  composed, so the build can find them. */
function Row({
  label,
  first = false,
  children,
}: {
  label?: string;
  first?: boolean;
  children: ReactNode;
}) {
  const labelCls = first ? '' : 'mt-16';
  const contentCls = label ? (first ? 'mt-3 md:mt-0' : 'mt-3 md:mt-16') : first ? '' : 'mt-16';
  return (
    <>
      {label ? (
        <p
          className={`font-display text-xs font-bold tracking-[0.18em] text-blue-600 uppercase md:pt-1 dark:text-blue-400 ${labelCls}`}
        >
          {label}
        </p>
      ) : (
        <div className={`hidden md:block ${labelCls}`} />
      )}
      <div className={`min-w-0 ${contentCls}`}>{children}</div>
    </>
  );
}

/** A bold lead-in that runs INTO its sentence, divided by a hairline. No box:
 *  the rule and the weight change carry the structure. */
function Point({ lead, children }: { lead: string; children: ReactNode }) {
  return (
    <p className="border-t border-gray-200 py-4 text-lg leading-relaxed text-gray-800 first:border-0 first:pt-0 dark:border-white/10 dark:text-slate-200">
      <span className="font-display font-bold text-gray-900 dark:text-white">{lead}</span>{' '}
      {children}
    </p>
  );
}

export function About() {
  return (
    <div className="relative isolate bg-white dark:bg-slate-950">
      <div aria-hidden className="aurora-page pointer-events-none absolute inset-0 -z-10" />
      <PublicHeader minimal />

      {/* ONE grid for the whole page. Every section is a direct child, so the
          content column has a single left edge and a single right edge from
          the headline down to the last button. The max-w-2xl caps that used to
          sit on the intro are gone for the same reason: they ended the prose
          short of where the sections below it ended. */}
      <div className="mx-auto grid max-w-4xl grid-cols-1 px-6 py-12 md:grid-cols-[7.5rem_minmax(0,1fr)] md:gap-x-10">
        <Row first>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 transition-colors hover:text-gray-800 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <ArrowLeft size={14} /> Back home
          </Link>

          {/* The strongest sentence opens the page, at the size it deserves. */}
          <h1 className="font-display mt-10 text-2xl leading-[1.15] font-extrabold tracking-tight text-gray-900 sm:text-3xl md:text-4xl dark:text-white">
            A healthcare career shouldn&apos;t depend on who you know, what your family can afford,
            or where you come from.
          </h1>

          <div className="mt-8 flex flex-col gap-5 text-lg leading-relaxed text-gray-800 dark:text-slate-200">
            <p>
              Getting inside a clinic has always run on connections. A parent who is a physician, a
              neighbour who can make a call, or a few thousand dollars for a private pre-med camp.
              Students without any of those, often first-generation students or students from
              communities already underrepresented in medicine, find the door closed.
            </p>
            <p>
              That is not only unfair, it compounds. Systemic inequity has kept marginalised
              communities underrepresented in healthcare for generations, so a pipeline that runs on
              connections and on what a family can pay keeps widening the same racial and economic
              divides in medicine.
            </p>
            <p className="font-display text-xl font-bold tracking-tight text-gray-900 md:text-2xl dark:text-white">
              Shadow360 was built by students, for students, to break that cycle.
            </p>
            <p>
              Early clinical exposure should be part of an education, not a private advantage. We
              connect high schoolers directly with local outpatient practices, at no cost and on the
              basis of interest alone.
            </p>
          </div>
        </Row>

        <Row label="What we do">
          <Point lead="Open on curiosity alone.">
            Any motivated high school student can apply. There is no interview about who your family
            knows, and no advantage to knowing someone already.
          </Point>
          <Point lead="Free, permanently.">
            No application fee, no placement charge, no tuition. Paying could not move you up a
            list, because there is nothing to pay for.
          </Point>
          <Point lead="Trained before you arrive.">
            The Readiness Academy is nine short modules on HIPAA and patient privacy, medical
            ethics, infection prevention and patient communication: the unwritten rules that
            students with family in medicine already know.
          </Point>
          <Point lead="Six fields, not one.">
            Physicians (MD/DO), nurse practitioners, physician assistants, medical assistants,
            health technicians and health IT. Medicine is a building full of jobs, and most students
            only ever hear about one of them.
          </Point>
          <Point lead="Built for the communities we come from.">
            Patients report better communication and better outcomes with clinicians who understand
            where they are from. Opening the pipeline early is how that workforce gets built.
          </Point>
        </Row>

        <Row label="The founder">
          <p className="font-display text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl dark:text-white">
            Khush Mehta
          </p>
          <p className="mt-1 text-base text-gray-600 dark:text-slate-300">Founder and Director</p>
          <div className="mt-6 flex flex-col gap-5 text-lg leading-relaxed text-gray-800 dark:text-slate-200">
            <p>
              My route into medicine ran through two places at once: computational oncology and
              pathology research on tumour microenvironments at Stony Brook University, and a job as
              a medical scribe in outpatient primary care.
            </p>
            <p>
              Documenting real visits is what made it concrete. Textbook diagrams turn into a person
              in front of you, a problem being worked through, and a conversation that has to go
              well. But standing in the clinic, something else became obvious: almost every peer of
              mine who had shadowed got there through a family connection, or a programme their
              parents paid for.
            </p>
            <p>
              Shadowing had become an unwritten prerequisite for pre-health success, and it was
              governed almost entirely by social capital. Having run community service work with
              Blossom Charity, the conclusion was hard to avoid: healthcare equity cannot wait for
              medical school. By then the sorting has already happened.
            </p>
          </div>
        </Row>

        <Row label="Working with clinics">
          <div className="flex flex-col gap-5 text-lg leading-relaxed text-gray-800 dark:text-slate-200">
            <p>
              The obstacle was never unwilling clinicians. It was patient privacy, liability and the
              disruption of a working clinic, all of which are legitimate. Practices turn down cold
              emails from teenagers because an untrained minor is a real risk, and answering that
              email costs staff time they do not have.
            </p>
            <p className="font-display text-xl font-bold tracking-tight text-gray-900 dark:text-white">
              So Shadow360 carries that weight instead of handing it to the clinic.
            </p>
          </div>
          <div className="mt-6">
            <Point lead="Students arrive trained.">
              Nine modules covering HIPAA and privacy, medical ethics, infection control and exam
              room etiquette. Certification is finished before a student is ever placed.
            </Point>
            <Point lead="The paperwork is handled.">
              Parent and guardian consent, minor participation agreements and placement verification
              sit with us, not with the practice manager.
            </Point>
            <Point lead="Partnerships are local and direct.">
              With a system that vets, trains and certifies students, outpatient practices across
              Long Island that had been turning students away were glad to take part.
            </Point>
          </div>
        </Row>

        <Row label="What we stand for">
          <p className="mb-8 text-lg leading-relaxed text-gray-800 dark:text-slate-200">
            Our mission is to eliminate social, economic and institutional gatekeeping in pre-health
            education, by giving every curious high school student direct, cost-free access to real
            clinical observation and the medical literacy to make sense of it.
          </p>
          <ol className="flex flex-col">
            {[
              [
                'Access over connections',
                'Shadowing has quietly run on social capital: a physician relative, or the money for a private enrichment camp. We partner directly with outpatient practices so a place is offered on interest and commitment, never on a family network or a zip code.',
              ],
              [
                'Free, and non-commercial',
                'Financial circumstances should not decide who gets to find out whether they want to do this. There is no paid tier and no plan for one.',
              ],
              [
                'Preparation is part of access',
                'Equal access without equal preparation is not equal. Every student is trained and certified before their first shift, so nobody walks in at a disadvantage for not having grown up around it.',
              ],
              [
                'Student-led, as a service',
                'Built by students for students, and run as a community initiative rather than a business. Young people can identify a systemic problem and build something durable in response.',
              ],
              [
                'A workforce that reflects its patients',
                'When students from every background can picture themselves in medicine, more of them return to practise in the communities they came from. That is the long-term point of all of this.',
              ],
            ].map(([title, text], i) => (
              <li
                key={title}
                className="grid grid-cols-[2.5rem_minmax(0,1fr)] border-t border-gray-200 py-5 first:border-0 first:pt-0 dark:border-white/10"
              >
                {/* Hanging figure: the numeral sits in the margin at display
                    size, which orders the list without a chip or a bullet. */}
                <span className="font-display pt-0.5 text-2xl font-extrabold text-gray-200 dark:text-white/15">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="font-display text-lg font-bold text-gray-900 dark:text-white">
                    {title}
                  </p>
                  <p className="mt-1.5 text-lg leading-relaxed text-gray-800 dark:text-slate-200">
                    {text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Row>

        {/* No rule, no box, no oversized quotation mark — just the sentence,
            set large, with the name beneath it. */}
        <Row>
          <figure>
            <blockquote className="font-display text-2xl leading-snug font-extrabold tracking-tight text-gray-900 md:text-3xl dark:text-white">
              &ldquo;A single afternoon in a clinic can ignite a lifetime of service. Shadow360
              exists to make sure that spark is open to everyone.&rdquo;
            </blockquote>
            <figcaption className="mt-4 text-base font-semibold text-gray-600 dark:text-slate-300">
              Khush Mehta
            </figcaption>
          </figure>
        </Row>

        <Row>
          <div className="flex flex-wrap items-center gap-5 border-t border-gray-200 pt-8 dark:border-white/10">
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
        </Row>
      </div>

      <PublicFooter />
    </div>
  );
}
