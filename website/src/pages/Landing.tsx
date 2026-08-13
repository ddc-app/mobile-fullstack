import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Building2,
  ChevronDown,
  Clock,
  GraduationCap,
  Heart,
  MapPin,
  Microscope,
  Search,
  Send,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import heroStudent from '../assets/hero-student.png';
import { PublicFooter, PublicHeader, useSessionTarget } from '../components/PublicNav';
import { Reveal } from '../components/Reveal';
import { CAREER_PATHS } from '../lib/careerPaths';

function CountUp({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        obs.disconnect();
        const start = performance.now();
        const dur = 1300;
        const tick = (t: number) => {
          const p = Math.min((t - start) / dur, 1);
          setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [value]);
  return (
    <span ref={ref}>
      {n.toLocaleString()}
      {suffix}
    </span>
  );
}

const WORDS = ['doctor', 'nurse', 'surgeon', 'paramedic', 'health techie', 'data scientist'];

function CyclingWord() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % WORDS.length), 2200);
    return () => clearInterval(id);
  }, []);
  return (
    // Every word is stacked in the same grid cell so the box always reserves
    // room for the widest one, and swapping the active word never reflows the
    // page. The "?" rides INSIDE each cell rather than after the whole
    // component: the cell is as wide as "data scientist", so a "?" outside it
    // hangs at that width no matter which word is showing.
    <span className="relative inline-grid align-bottom text-left" aria-label={`${WORDS[i]}?`}>
      {WORDS.map((w, idx) => (
        <span
          key={w}
          aria-hidden
          className={`col-start-1 row-start-1 whitespace-nowrap transition-opacity duration-500 ${
            idx === i ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          {/* The "?" is inside the gradient span on purpose, so it takes the
              gradient with the word: background-clip:text masks from every
              descendant glyph, which means anything in here gets painted. */}
          <span className="text-gradient">{w}?</span>
        </span>
      ))}
    </span>
  );
}

// ─── Content ─────────────────────────────────────────────────────────────────

const TRACK_BORDERS: Record<string, string> = {
  doctor: 'hover:border-blue-300 hover:shadow-blue-500/15 dark:hover:border-blue-700',
  nurse: 'hover:border-emerald-300 hover:shadow-emerald-500/15 dark:hover:border-emerald-700',
  pa: 'hover:border-cyan-300 hover:shadow-cyan-500/15 dark:hover:border-cyan-700',
  ma: 'hover:border-rose-300 hover:shadow-rose-500/15 dark:hover:border-rose-700',
  technician: 'hover:border-amber-300 hover:shadow-amber-500/15 dark:hover:border-amber-700',
  healthit: 'hover:border-violet-300 hover:shadow-violet-500/15 dark:hover:border-violet-700',
};

// Discover -> Prepare -> Apply -> Shadow. The order is the product thesis:
// students come for the opportunity, and the Readiness Academy exists to
// prepare them for it — not the other way round.
const STEPS = [
  {
    n: '1',
    icon: Search,
    title: 'Discover',
    text: 'Browse real, in-person shadowing opportunities at partner clinics.',
    chip: 'bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400',
  },
  {
    n: '2',
    icon: ShieldCheck,
    title: 'Prepare',
    text: 'Complete the short Readiness Academy and earn your certificate.',
    chip: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400',
  },
  {
    n: '3',
    icon: Send,
    title: 'Apply',
    text: 'Apply for the experiences that match your interests and schedule.',
    chip: 'bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-400',
  },
  {
    n: '4',
    icon: Stethoscope,
    title: 'Shadow',
    text: 'Attend in person and gain real clinical exposure alongside working professionals.',
    chip: 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400',
  },
];

/** The winding road behind "How Shadow360 Works". Four stops at x = 125, 375,
 *  625, 875 in a 1000x560 viewBox, alternating y = 190 / 370, joined by
 *  symmetric cubics so each bend mirrors the last. It runs edge to edge so the
 *  road reads as passing through rather than starting and stopping. Marker
 *  positions in the JSX are these coordinates as percentages — move one and
 *  the other has to follow. */
const ROAD =
  'M 0 190 L 125 190 C 245 190, 255 370, 375 370 C 495 370, 505 190, 625 190 ' +
  'C 745 190, 755 370, 875 370 L 1000 370';

/** The hero's step flow — the student journey, at a glance. */
const HERO_STEPS = [
  {
    n: 1,
    icon: BookOpen,
    title: 'Learn',
    text: 'Complete short modules covering essential healthcare topics.',
  },
  {
    n: 2,
    icon: ShieldCheck,
    title: 'Get Certified',
    text: 'Complete the readiness assessment and earn your certificate.',
  },
  {
    n: 3,
    icon: Search,
    title: 'Find Opportunities',
    text: 'Explore and apply to shadowing opportunities that match your interests.',
  },
  {
    n: 4,
    icon: Stethoscope,
    title: 'Gain Experience',
    text: 'Shadow, learn, and take the next step in your healthcare journey.',
  },
];

// The nine Readiness Academy modules, as students meet them.
const ACADEMY_TOPICS = [
  { label: 'HIPAA & Privacy', icon: ShieldCheck },
  { label: 'Professionalism', icon: Users },
  { label: 'Patient Interaction', icon: Heart },
  { label: 'Clinical Safety', icon: BadgeCheck },
  { label: 'Medical Ethics', icon: BookOpen },
  { label: 'Infection Prevention', icon: Microscope },
  { label: 'Healthcare Environment', icon: Building2 },
  { label: 'Shadowing Expectations', icon: Stethoscope },
  { label: 'Career Exploration', icon: GraduationCap },
];

/** A sample of live partner offerings, drawn from the real site list —
 *  these are the actual practices, not invented placeholders. */
const SAMPLE_OPPORTUNITIES = [
  {
    specialty: 'Gastroenterology',
    icon: Stethoscope,
    title: 'Full day at DDC Mineola',
    location: 'Mineola, NY · Outpatient practice',
    length: 'Full clinic day',
    chip: 'bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400',
  },
  {
    specialty: 'Endoscopy',
    icon: Heart,
    title: 'Half day at Northeast Endoscopy',
    location: 'East Setauket, NY · Procedure suite',
    length: 'Half day',
    chip: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400',
  },
  {
    specialty: 'Pathology',
    icon: Microscope,
    title: 'Longitudinal at Pathology Lab',
    location: 'East Setauket, NY · Diagnostic lab',
    length: '3–5 visits',
    chip: 'bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-400',
  },
];

/** Real counts, checked against the database — a section headed "built for
 *  trust" cannot lead with invented numbers. */
const TRUST_STATS = [
  { icon: Building2, value: 8, suffix: '', label: 'Partner locations' },
  { icon: Stethoscope, value: 24, suffix: '', label: 'Open opportunities' },
  { icon: BookOpen, value: 9, suffix: '', label: 'Readiness modules' },
  { icon: Users, value: 41, suffix: '', label: 'Clinicians hosting' },
];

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

export function Landing() {
  const sessionTarget = useSessionTarget();
  const exploreHref = sessionTarget ? `${sessionTarget}/explore` : '/signup';
  const academyHref = sessionTarget ? `${sessionTarget}/learn` : '/signup';

  return (
    <div className="relative isolate bg-white dark:bg-slate-950">
      {/* One continuous colour field for the whole page — see .aurora-page. */}
      <div aria-hidden className="aurora-page pointer-events-none absolute inset-0 -z-10" />

      <PublicHeader />

      {/* Hero — light, roomy, the opportunity front and centre. */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 -right-32 h-[520px] w-[520px] rounded-full bg-blue-100/60 blur-[120px] dark:bg-blue-900/20" />
          <div className="absolute top-40 -left-40 h-[420px] w-[420px] rounded-full bg-violet-100/50 blur-[120px] dark:bg-violet-900/15" />
        </div>

        {/* The visual column takes the larger share: four stacked step cards
            make a tall frame, and an even split would squeeze the student into
            a narrow vertical strip once object-cover crops her to fit. */}
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pt-16 pb-20 md:grid-cols-[0.88fr_1.12fr] md:pt-24 md:pb-28">
          <div>
            <p className="animate-enter mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-1.5 text-xs font-bold text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300">
              <BadgeCheck size={14} />
              Free for students · Real, in-person experiences
            </p>

            <h1
              className="font-display animate-enter text-5xl leading-[1.08] font-extrabold tracking-tight text-gray-900 md:text-6xl dark:text-white"
              style={{ animationDelay: '80ms' }}
            >
              Future <CyclingWord /><br />
              Start here.
            </h1>

            <p
              className="font-display animate-enter mt-6 max-w-lg text-xl leading-snug font-bold tracking-tight text-gray-900 md:text-2xl dark:text-white"
              style={{ animationDelay: '140ms' }}
            >
              Healthcare shadowing shouldn&apos;t depend on{' '}
              <span className="text-blue-600 dark:text-blue-400">who you know.</span>
            </p>

            <p
              className="animate-enter mt-4 max-w-lg text-base leading-relaxed text-gray-600 dark:text-slate-400"
              style={{ animationDelay: '180ms' }}
            >
              Shadow360 connects students with real healthcare shadowing opportunities and prepares
              them with a short readiness course before their first experience.
            </p>

            <ul
              className="animate-enter mt-7 flex flex-wrap gap-x-6 gap-y-3"
              style={{ animationDelay: '200ms' }}
            >
              {[
                { icon: BadgeCheck, text: 'Free for students' },
                { icon: MapPin, text: 'Real, in-person opportunities' },
                { icon: ShieldCheck, text: 'Prepare before you shadow' },
              ].map(({ icon: Icon, text }) => (
                <li
                  key={text}
                  className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-slate-300"
                >
                  <Icon size={16} className="shrink-0 text-blue-600 dark:text-blue-400" />
                  {text}
                </li>
              ))}
            </ul>

            <div
              className="animate-enter mt-9 flex flex-wrap items-center gap-4"
              style={{ animationDelay: '240ms' }}
            >
              <Link
                to={exploreHref}
                className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-8 py-4 text-base font-bold text-white shadow-lg shadow-blue-600/25 transition-all hover:-translate-y-0.5 hover:bg-blue-700"
              >
                <Search size={18} /> Find Shadowing Opportunities
              </Link>
              <a
                href="#how"
                className="inline-flex items-center gap-2 rounded-2xl border border-gray-200 bg-white px-6 py-3.5 text-sm font-bold text-gray-800 transition-all hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-md dark:border-slate-700 dark:hover:shadow-white/10 dark:bg-slate-900 dark:text-slate-200"
              >
                How It Works
              </a>
            </div>
          </div>

          {/* The student, with the journey stepping away from her: a ring node
              per step, joined by a hand-drawn navy line, cards to the right.

              The card stack is in NORMAL FLOW and sets this block's height;
              she is absolutely positioned to span exactly that. So she always
              runs from step 1 to step 4 no matter how the copy wraps, and the
              cards cannot collide the way hand-tuned percentages let them. */}
          <div className="relative hidden lg:block">
            {/* Light-blue halo, sitting behind her head and shoulders. */}
            <span
              aria-hidden
              className="absolute top-[10%] left-[7%] aspect-square w-[74%] rounded-full bg-blue-100/70 dark:bg-blue-400/70"
            />

            {/* object-top pins her head, so the frame taking a portrait to a
                tall narrow column crops her sides and hem, never her face. */}
            <img
              src={heroStudent}
              alt="A student in scrubs holding a tablet, looking ahead"
              className="absolute inset-y-0 left-0 w-[80%] object-cover object-top"
            />

            {/* The dotted rail, threading node to node. Percentage viewBox so
                the curve keeps its shape at any column width; the four node
                centres land at ~11/37/63/89% for any card height (see below). */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <path
              //dotted linw path
                d="M69.2 11 C 72.5 15.3, 78 19.7, 79 24 C 80 28.3, 77.7 32.7, 75.4 37 C 73.1 41.3, 65.7 45.7, 65 50 C 64.3 54.3, 69.5 58.7, 71.2 63 C 72.9 67.3, 75.8 71.7, 75 76 C 74.2 80.3, 69.2 84.7, 66.25 89
"

                fill="none"
                stroke="#f700ff"
                strokeWidth="0.55"
                strokeDasharray="1.6 2"
                strokeLinecap="round"
              />
            </svg>

            {/* Four EQUAL rows: every row is 1fr, so the node centres stay
                evenly spaced and the rail meets all four whatever the copy
                length. Each card carries its own left AND width — width is not
                derived from the offset, so pushing a card right no longer
                narrows it and the right edges stay ragged. */}
            <div className="grid grid-rows-4 gap-4">
              {HERO_STEPS.map((s, i) => (
                <div
                  key={s.n}
                  className="relative self-center"
                  // Left edge = the zigzag (the blue dot rides 5% off it);
                  // width is sized to each card's own copy.
                  style={
                    [
                      { marginLeft: '74%', width: '46%' },
                      { marginLeft: '80%', width: '46%' },
                      { marginLeft: '76%', width: '46%' },
                      { marginLeft: '71%', width: '46%' },
                    ][i]
                  }
                >
                  <span
                  //the blue dots bullet points ratio
                    className="animate-enter absolute top-1/2 left-[-10%] z-10 h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[5px] border-[#2E7DF6] bg-white dark:bg-slate-950"
                    style={{ animationDelay: `${320 + i * 110}ms` }}
                  />
                  <div
                    className="animate-enter rounded-2xl border border-gray-100 bg-white p-4 shadow-xl shadow-slate-900/10 dark:border-slate-800 dark:bg-slate-900"
                    style={{ animationDelay: `${340 + i * 110}ms` }}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="font-display text-xs font-extrabold text-blue-600 dark:text-blue-400">
                        {s.n}
                      </span>
                      <span className="text-gray-200 dark:text-slate-700">|</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <s.icon size={16} className="shrink-0 text-gray-700 dark:text-slate-300" />
                      <p className="font-display text-[15px] font-bold text-gray-900 dark:text-white">
                        {s.title}
                      </p>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-gray-500 dark:text-slate-400">
                      {s.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tablet and below: the illustration alone would crowd, so the
              journey stacks plainly under the copy. */}
          <div className="md:block lg:hidden">
            <div className="flex flex-col gap-3">
              {HERO_STEPS.map((s) => (
                <div
                  key={s.n}
                  className="flex items-start gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-extrabold text-white">
                    {s.n}
                  </span>
                  <div>
                    <p className="font-display text-sm font-bold text-gray-900 dark:text-white">
                      {s.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-gray-500 dark:text-slate-400">
                      {s.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Mission / the problem — sits high on purpose. */}
      <section id="about" className="py-24">
        {/* Wider than the old max-w-3xl so the two headline lines have room to
            sit on ONE line each. The body copy is re-narrowed below — a
            paragraph set to the full width would run past a comfortable
            measure and read as a wall. */}
        <div className="mx-auto max-w-6xl px-6 text-center">
          <Reveal>
            {/* nowrap only from lg. The heading is 42 characters: holding it on
                one line on a phone would mean shrinking it to roughly 14px,
                which is not a section heading any more. It wraps below lg and
                is pinned above it. */}
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl lg:text-[2rem] lg:whitespace-nowrap xl:text-4xl dark:text-white">
              Equal opportunity begins with equal access.
            </h2>
            <div className="mx-auto max-w-5xl">
              <p className="mt-6 text-lg leading-relaxed text-gray-600 dark:text-slate-400">
                Most students who are curious about medicine never get to see it up close. Not because
                they lack the interest or the grades, but because shadowing has always run on personal
                connections: a parent who is a physician, a neighbor who can make a call. If you do not
                already know someone, the door never opens.
              </p>
              <p className="mt-4 text-lg leading-relaxed text-gray-600 dark:text-slate-400">
                Shadow360 exists to open those doors. We partner with real clinical practices, prepare
                students properly beforehand, and make the whole thing free, so the only thing that
                decides whether you get to see this world is that you wanted to.
              </p>
            </div>
            {/* The quote is longer than the heading, so it takes its full size
                one breakpoint later — at lg it would overflow the viewport. */}
            <p className="font-display mt-10 text-lg font-bold text-gray-900 sm:text-xl lg:whitespace-nowrap xl:text-2xl dark:text-white">
              &ldquo;Every student deserves the opportunity to explore a future in healthcare.&rdquo;
            </p>
          </Reveal>
        </div>
      </section>

      {/* How Shadow360 Works — Discover, Prepare, Apply, Shadow. */}
      <section id="how" className="py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <h2 className="font-display text-center text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
              How Shadow360 Works
            </h2>
          </Reveal>
          {/* A winding road, not a fourth row of cards. The path is one
              stroked SVG with a dashed centreline drawn over it, so the road
              reads as a single object rather than four segments — and the two
              strokes swap colour by theme: dark road with white dashes in
              light mode, light road with dark dashes in dark. */}
          <div className="relative mt-16 hidden aspect-[1000/560] md:block">
            <svg
              viewBox="0 0 1000 560"
              aria-hidden
              className="absolute inset-0 h-full w-full"
            >
              <path
                d={ROAD}
                fill="none"
                strokeWidth={34}
                strokeLinecap="butt"
                className="stroke-slate-900 dark:stroke-slate-200"
              />
              <path
                d={ROAD}
                fill="none"
                strokeWidth={3}
                strokeDasharray="16 16"
                strokeLinecap="round"
                className="stroke-white dark:stroke-slate-900"
              />
            </svg>

            {STEPS.map((s, i) => {
              // Stops alternate high/low along the road; the copy sits on the
              // outside of each bend so it never crosses the tarmac.
              const stop = [
                { left: '12.5%', top: '34%', card: 'bottom-[72%]' },
                { left: '37.5%', top: '66%', card: 'top-[72%]' },
                { left: '62.5%', top: '34%', card: 'bottom-[72%]' },
                { left: '87.5%', top: '66%', card: 'top-[72%]' },
              ][i];
              return (
                <Reveal key={s.n} delay={i * 140} className="contents">
                  <>
                    {/* The marker sits ON the road, so it needs its own solid
                        backing to punch through the tarmac. */}
                    <span
                      style={{ left: stop.left, top: stop.top }}
                      className="absolute z-10 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-slate-900 bg-white shadow-lg dark:border-slate-200 dark:bg-slate-900"
                    >
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-full ${s.chip}`}
                      >
                        <s.icon size={22} />
                      </span>
                    </span>
                    <div
                      style={{ left: stop.left }}
                      className={`absolute w-[24%] -translate-x-1/2 text-center ${stop.card}`}
                    >
                      <p className="font-display text-base font-bold tracking-wide text-gray-500 uppercase dark:text-slate-400">
                        Step {s.n}
                      </p>
                      <h3 className="font-display mt-1 text-xl font-bold text-gray-900 dark:text-white">
                        {s.title}
                      </h3>
                      <p className="mt-1.5 text-base leading-relaxed text-gray-600 dark:text-slate-400">
                        {s.text}
                      </p>
                    </div>
                  </>
                </Reveal>
              );
            })}
          </div>

          {/* Below md the road has nowhere to wind, so the steps stack. */}
          <div className="mt-12 flex flex-col gap-4 md:hidden">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 110}>
                <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center gap-3.5">
                    <span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${s.chip}`}>
                      <s.icon size={26} />
                    </span>
                    <span className="font-display text-2xl font-normal text-gray-500 dark:text-slate-300">
                      {s.n}
                    </span>
                  </div>
                  <h3 className="font-display mt-5 text-lg font-bold text-gray-900 dark:text-white">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-base leading-relaxed text-gray-600 dark:text-slate-400">
                    {s.text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Paths */}
      <section id="paths" className="py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <h2 className="font-display text-center text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
              Find Your Fit
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-gray-500 dark:text-slate-400">
              Explore a career. Watch real professionals. Find shadowing opportunities.
            </p>
          </Reveal>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CAREER_PATHS.map((p, i) => {
              const Icon = p.icon;
              return (
                <Reveal key={p.id} delay={i * 80}>
                  <Link to={`/careers/${p.id}`} className="block h-full">
                    <div
                      className={`group h-full rounded-3xl border-2 border-gray-100 bg-white px-5 py-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:hover:shadow-white/12 ${TRACK_BORDERS[p.id]}`}
                    >
                      <span
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl text-white ${p.solid}`}
                      >
                        <Icon size={24} />
                      </span>
                      <h3 className="font-display mt-4 text-lg font-bold text-gray-900 dark:text-white">
                        {p.shortName}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed font-medium text-gray-500 dark:text-slate-400">
                        {p.tagline}
                      </p>
                      <p
                        className={`mt-4 text-sm font-bold opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${p.text}`}
                      >
                        See what it&apos;s like
                      </p>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Academy + Opportunities, side by side — opportunities on the right,
          where the eye lands last and the CTA lives. */}
      <section id="opportunities" className="py-24">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 lg:grid-cols-2">
          {/* Readiness Academy */}
          <Reveal>
            <div id="academy" className="h-full rounded-3xl border border-gray-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                The Readiness Academy
              </h2>
              <p className="mt-4 text-base leading-relaxed text-gray-600 dark:text-slate-400">
                Nine short modules and a readiness assessment get you genuinely prepared — what to
                expect, how to conduct yourself, and how to protect patient privacy. Finish it and
                you earn your Readiness Certificate.
              </p>
              <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {ACADEMY_TOPICS.map(({ label, icon: Icon }) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-gray-100 bg-white px-2.5 py-3.5 text-center dark:border-slate-800 dark:bg-slate-950/40"
                  >
                    <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400">
                      <Icon size={20} />
                    </span>
                    <p className="mt-2.5 text-[13px] leading-snug font-bold text-gray-700 dark:text-slate-300">
                      {label}
                    </p>
                  </div>
                ))}
              </div>
              <Link
                to={academyHref}
                className="mt-7 inline-flex items-center gap-1.5 text-base font-bold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400"
              >
                Explore the Academy <ArrowRight size={17} />
              </Link>
            </div>
          </Reveal>

          {/* Opportunities */}
          <Reveal delay={120}>
            <div className="h-full rounded-3xl border border-gray-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                Explore opportunities
              </h2>
              <p className="mt-4 text-base leading-relaxed text-gray-600 dark:text-slate-400">
                In-person shadowing at partner practices across Long Island — real clinical settings,
                not videos or simulations.
              </p>
              <div className="mt-7 flex flex-col gap-3">
                {SAMPLE_OPPORTUNITIES.map((o) => (
                  <Link
                    key={o.title}
                    to={exploreHref}
                    className="group flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-950/40 dark:hover:shadow-white/10"
                  >
                    <span
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${o.chip}`}
                    >
                      <o.icon size={22} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display truncate text-base font-bold text-gray-900 dark:text-white">
                        {o.title}
                      </p>
                      <p className="mt-0.5 truncate text-sm text-gray-500 dark:text-slate-400">
                        {o.location}
                      </p>
                      <p className="mt-1.5 inline-flex items-center gap-1 text-[13px] font-semibold text-gray-500 dark:text-slate-400">
                        <Clock size={13} /> {o.length}
                      </p>
                    </div>
                    <ArrowRight
                      size={16}
                      className="shrink-0 text-gray-300 transition-transform group-hover:translate-x-0.5 dark:text-slate-600"
                    />
                  </Link>
                ))}
              </div>
              <p className="mt-6 text-sm leading-relaxed font-medium text-gray-500 dark:text-slate-400">
                Free for students. Applications are reviewed by the program — completing the
                Readiness Academy does not guarantee a placement.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Trust — real counts only. */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <h2 className="font-display text-center text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
              Built for trust. Designed for impact.
            </h2>
          </Reveal>
          <div className="mt-14 grid grid-cols-2 gap-8 md:grid-cols-4">
            {TRUST_STATS.map(({ icon: Icon, value, suffix, label }, i) => (
              <Reveal key={label} delay={i * 90} className="text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
                  <Icon size={22} />
                </span>
                <p className="font-display mt-4 text-3xl font-extrabold text-gray-900 dark:text-white">
                  <CountUp value={value} suffix={suffix} />
                </p>
                <p className="mt-1 text-sm font-medium text-gray-500 dark:text-slate-400">{label}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Student voice */}
      <section id="stories" className="py-24">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <Reveal>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
              What students say
            </h2>
            <div className="mt-10 rounded-3xl border border-gray-100 bg-white p-10 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <span className="font-display text-4xl leading-none font-extrabold text-blue-200 dark:text-blue-900">
                &ldquo;
              </span>
              <blockquote className="font-display mt-2 text-xl leading-snug font-bold tracking-tight text-gray-900 md:text-2xl dark:text-white">
                This was the most eye-opening experience of my high school career. I knew I wanted to
                be an ER physician after this shift.
              </blockquote>
              <p className="mt-6 text-sm font-bold text-gray-400 dark:text-slate-500">
                Maya T., Class of 2024
              </p>
            </div>
            <Link
              to="/testimonials"
              className="mt-8 inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400"
            >
              Read more student stories <ArrowRight size={15} />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24">
        <div className="mx-auto max-w-3xl px-6">
          <Reveal>
            <h2 className="font-display text-center text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
              Questions students ask
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-center text-gray-500 dark:text-slate-400">
              Everything about eligibility, the Readiness Academy, applying, and what happens on the
              day.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <div className="mt-12 rounded-3xl border border-gray-100 bg-white px-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              {FAQS.map((f) => (
                <FaqItem key={f.q} q={f.q} a={f.a} />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Closing CTA — the one dark band on the page. */}
      <section className="pb-24">
        <div className="mx-auto max-w-6xl px-6 pt-24">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-[#1b1828] px-8 py-10 md:px-14">
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute -top-24 right-0 h-[320px] w-[320px] rounded-full bg-blue-600/25 blur-[100px]" />
              </div>
              <div className="relative flex flex-col items-center gap-7 text-center md:flex-row md:justify-between md:text-left">
                <div>
                  <h2 className="font-display max-w-xl text-2xl font-extrabold tracking-tight text-white md:text-3xl">
                    Your future in healthcare starts with a single opportunity.
                  </h2>
                  <p className="mt-3 text-sm text-slate-300">
                    Free for students. Real, in-person experiences.
                  </p>
                </div>
                <Link
                  to={exploreHref}
                  className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-white px-7 py-3.5 text-sm font-bold text-slate-900 transition-all hover:-translate-y-0.5 hover:bg-blue-50"
                >
                  Find Opportunities <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
