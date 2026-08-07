import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Calendar,
  ChevronDown,
  HeartPulse,
  MapPin,
  MessageCircle,
  Play,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  Users,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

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

// ─── Content ─────────────────────────────────────────────────────────────────

const TRACK_BORDERS: Record<string, string> = {
  doctor: 'hover:border-blue-300 hover:shadow-blue-500/15 dark:hover:border-blue-700',
  nurse: 'hover:border-emerald-300 hover:shadow-emerald-500/15 dark:hover:border-emerald-700',
  pa: 'hover:border-cyan-300 hover:shadow-cyan-500/15 dark:hover:border-cyan-700',
  ma: 'hover:border-rose-300 hover:shadow-rose-500/15 dark:hover:border-rose-700',
  technician: 'hover:border-amber-300 hover:shadow-amber-500/15 dark:hover:border-amber-700',
  healthit: 'hover:border-violet-300 hover:shadow-violet-500/15 dark:hover:border-violet-700',
};

const FEATURES = [
  {
    icon: BookOpen,
    title: 'Learn the fundamentals',
    text: 'Bite-sized modules checked by real clinicians. No 40-page PDFs, we promise.',
    chip: 'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400',
  },
  {
    icon: Stethoscope,
    title: 'Shadow real professionals',
    text: 'In-person shifts in real clinical settings. Check in on-site, log hours, collect stories.',
    chip: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400',
  },
  {
    icon: Users,
    title: 'Ask actual humans',
    text: 'Mentors who do the job answer the questions Google can’t.',
    chip: 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400',
  },
  {
    icon: MessageCircle,
    title: 'AI Career Advisor',
    text: 'A 24/7 advisor that knows your progress and never judges a 2am question.',
    chip: 'bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-400',
  },
];

// Discover -> Prepare -> Apply -> Shadow. The order is the product thesis:
// students come for the opportunity, and ShadowReady exists to prepare them
// for it — not the other way round.
const STEPS = [
  {
    n: '1',
    icon: Search,
    title: 'Discover',
    text: 'Browse real, in-person shadowing opportunities at partner clinics.',
  },
  {
    n: '2',
    icon: ShieldCheck,
    title: 'Prepare',
    text: 'Complete the short ShadowReady readiness program and earn your badge.',
  },
  {
    n: '3',
    icon: Send,
    title: 'Apply',
    text: 'Apply for the experiences that match your interests and schedule.',
  },
  {
    n: '4',
    icon: Stethoscope,
    title: 'Shadow',
    text: 'Attend in person and gain real clinical exposure alongside working professionals.',
  },
];

/** A sample of live partner offerings, drawn from the real site list —
 *  these are the actual practices, not invented placeholders. */
const SAMPLE_OPPORTUNITIES = [
  {
    specialty: 'Gastroenterology',
    title: 'Full day at DDC Mineola',
    location: 'Mineola, NY · Outpatient practice',
    length: 'Full clinic day',
    chip: 'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400',
  },
  {
    specialty: 'Endoscopy',
    title: 'Half day at Northeast Endoscopy',
    location: 'East Setauket, NY · Procedure suite',
    length: 'Half day',
    chip: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400',
  },
  {
    specialty: 'Pathology',
    title: 'Longitudinal at Pathology Lab',
    location: 'East Setauket, NY · Diagnostic lab',
    length: '3–5 visits',
    chip: 'bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-400',
  },
];

/** The ShadowReady mark — a badge students earn, not a gate they pass. */
function ShadowReadyBadge({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-sm font-extrabold text-white shadow-glow ${className}`}
    >
      <ShieldCheck size={16} /> ShadowReady
    </span>
  );
}

// The nine ShadowReady modules, as students meet them.
const READY_TOPICS = [
  'HIPAA & Patient Privacy',
  'Professionalism',
  'Patient Interaction',
  'Clinical Safety',
  'Medical Ethics',
  'Infection Prevention',
  'Healthcare Environment',
  'Shadowing Expectations',
  'Career Exploration',
];

/** Every answer here is checked against what the platform actually does.
 *  Nothing promises a placement — ShadowReady is a prerequisite, not a
 *  guarantee, and the copy has to keep saying so. */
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
    q: 'What is ShadowReady?',
    a: 'ShadowReady is our short readiness program: nine modules covering privacy, professionalism, safety, ethics, and what to expect in a clinical setting, followed by a readiness assessment. Passing it earns you ShadowReady status.',
  },
  {
    q: 'How long does ShadowReady take?',
    a: 'Most students finish the modules in a few sittings and take the assessment in under an hour. You can stop and pick it back up whenever.',
  },
  {
    q: 'Does completing ShadowReady guarantee an opportunity?',
    a: 'No. ShadowReady makes you eligible to apply — it does not reserve or guarantee a placement. Opportunities are limited by how many students each site can host.',
  },
  {
    q: 'How do I apply?',
    a: 'Once you are ShadowReady, browse opportunities, pick the dates that work for you on the calendar, answer a few short questions, and submit. Nothing is booked until the program confirms it.',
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
  return (
    <div>
      <PublicHeader />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B1220] text-white">
        <div className="pointer-events-none absolute inset-0">
          <div className="animate-blob absolute -top-32 -left-24 h-[480px] w-[480px] rounded-full bg-blue-600/35 blur-[120px]" />
          <div className="animate-blob absolute top-24 right-0 h-[420px] w-[420px] rounded-full bg-violet-600/25 blur-[120px] [animation-delay:-6s]" />
          <div className="animate-blob absolute -bottom-40 left-1/3 h-[380px] w-[380px] rounded-full bg-pink-500/15 blur-[120px] [animation-delay:-12s]" />
        </div>

        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-6 pt-20 pb-24 md:grid-cols-2 md:pt-24 md:pb-32">
          <div>
            <p
              className="animate-enter mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-bold tracking-wide text-slate-200 backdrop-blur"
            >
              <Sparkles size={13} className="text-blue-400" />
              Free for students. Real, in-person experiences.
            </p>

            <h1
              className="font-display animate-enter text-5xl leading-[1.08] font-extrabold tracking-tight md:text-6xl"
              style={{ animationDelay: '80ms' }}
            >
              Clinical shadowing shouldn&apos;t depend on{' '}
              <span className="text-gradient">who you know.</span>
            </h1>
            <p
              className="animate-enter mt-6 max-w-lg text-lg leading-relaxed text-slate-300"
              style={{ animationDelay: '160ms' }}
            >
              Shadow360 connects students with real healthcare shadowing opportunities and prepares
              them with a short readiness course before their first experience.
            </p>

            {/* The three benefits, immediately under the hero copy. */}
            <ul
              className="animate-enter mt-7 flex flex-wrap gap-x-6 gap-y-3"
              style={{ animationDelay: '200ms' }}
            >
              {[
                { icon: BadgeCheck, text: 'Free for students' },
                { icon: MapPin, text: 'Real, in-person opportunities' },
                { icon: ShieldCheck, text: 'Prepare before you shadow' },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                  <Icon size={16} className="shrink-0 text-blue-400" />
                  {text}
                </li>
              ))}
            </ul>

            <div
              className="animate-enter mt-9 flex flex-wrap items-center gap-4"
              style={{ animationDelay: '240ms' }}
            >
              {/* Primary CTA, deliberately the largest thing on the screen —
                  the opportunity is the product. */}
              <Link
                to={sessionTarget ?? '/signup'}
                className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-8 py-4 text-base font-bold text-white shadow-glow transition-all hover:-translate-y-0.5 hover:bg-blue-500 active:translate-y-0"
              >
                <Search size={18} /> Find Shadowing Opportunities
              </Link>
              <a
                href="#how"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/20 px-6 py-3.5 text-sm font-bold text-white backdrop-blur transition-all hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/5 active:translate-y-0"
              >
                How It Works
              </a>
            </div>
          </div>

          {/* Floating app cards */}
          <div className="relative hidden justify-center md:flex">
            <div className="animate-float-slow w-full max-w-sm rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
              <div className="rounded-2xl bg-white p-5 text-gray-900 shadow-2xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold">Shadow Shift</p>
                    <p className="text-xs text-gray-500">DDC New Hyde Park</p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-600">
                    Confirmed
                  </span>
                </div>
                <div className="mt-3 flex gap-4 text-xs text-gray-400">
                  <span className="flex items-center gap-1">
                    <Calendar size={11} /> Jul 15
                  </span>
                  <span className="flex items-center gap-1">
                    <HeartPulse size={11} /> Primary Care
                  </span>
                </div>
              </div>
              <div className="mt-4 rounded-2xl bg-white p-5 text-gray-900 shadow-2xl">
                <p className="text-xs font-bold text-blue-600">🏆 Achievement Unlocked</p>
                <p className="mt-1 text-sm font-semibold">ShadowReady, Module 1 Complete</p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100">
                  <div className="h-2 w-[72%] rounded-full bg-gradient-to-r from-blue-600 to-violet-500" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white dark:bg-slate-950">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 py-14 md:grid-cols-4">
          {[
            { value: 1200, suffix: '+', label: 'Students' },
            { value: 85, suffix: '', label: 'Partner sites' },
            { value: 9400, suffix: '', label: 'Hours shadowed' },
            { value: 96, suffix: '%', label: 'Would recommend' },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 90} className="text-center">
              <p className="font-display text-gradient-brand text-4xl font-extrabold">
                <CountUp value={s.value} suffix={s.suffix} />
              </p>
              <p className="mt-1 text-sm font-medium text-gray-500 dark:text-slate-400">
                {s.label}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Mission / the problem — sits high on purpose. */}
      <section id="about" className="bg-white py-24 dark:bg-slate-950">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <Reveal>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
              Equal opportunity begins with equal access.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-gray-600 dark:text-slate-400">
              Most students who are curious about medicine never get to see it up close. Not because
              they lack the interest or the grades, but because shadowing has always run on personal
              connections: a parent who is a physician, a neighbor who can make a call. If you do not
              already know someone, the door never opens.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-gray-600 dark:text-slate-400">
              Shadow360 exists to open those doors. We partner with real clinical practices, prepare
              students properly beforehand, and make the whole thing free — so the only thing that
              decides whether you get to see this world is that you wanted to.
            </p>
            <p className="font-display mt-10 text-xl font-bold text-gray-900 md:text-2xl dark:text-white">
              &ldquo;Every student deserves the opportunity to explore a future in healthcare.&rdquo;
            </p>
          </Reveal>
        </div>
      </section>

      {/* How Shadow360 Works — Discover, Prepare, Apply, Shadow. */}
      <section id="how" className="bg-canvas py-24 dark:bg-slate-900/50">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <h2 className="font-display text-center text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
              How Shadow360 Works
            </h2>
          </Reveal>
          {/* Horizontal on desktop, vertical on mobile; the arrow between
              steps rotates to match the axis. */}
          <div className="mt-14 flex flex-col items-stretch gap-4 md:flex-row md:items-center">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 110} className="contents">
                <>
                  <div className="flex-1 rounded-3xl border border-gray-100 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
                        <s.icon size={20} />
                      </span>
                      <span className="font-display text-sm font-extrabold text-blue-600 dark:text-blue-400">
                        {s.n}
                      </span>
                    </div>
                    <h3 className="font-display mt-4 font-bold text-gray-900 dark:text-white">
                      {s.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-slate-400">
                      {s.text}
                    </p>
                  </div>
                  {i < STEPS.length - 1 && (
                    <ArrowRight
                      size={20}
                      aria-hidden
                      className="mx-auto shrink-0 rotate-90 text-gray-300 md:rotate-0 dark:text-slate-700"
                    />
                  )}
                </>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Opportunities — ABOVE ShadowReady, deliberately: students come for
          the opportunity; the readiness course exists to serve it. */}
      <section id="opportunities" className="bg-white py-24 dark:bg-slate-950">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <h2 className="font-display text-center text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
              Real opportunities, in real clinical settings
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-gray-500 dark:text-slate-400">
              In-person shadowing at partner practices across Long Island — not videos, not
              simulations. Here is a sample of what students apply to.
            </p>
          </Reveal>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SAMPLE_OPPORTUNITIES.map((o, i) => (
              <Reveal key={o.title} delay={i * 80}>
                <div className="h-full rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${o.chip}`}
                  >
                    {o.specialty}
                  </span>
                  <h3 className="font-display mt-4 font-bold text-gray-900 dark:text-white">
                    {o.title}
                  </h3>
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-slate-400">
                    <MapPin size={12} className="shrink-0" /> {o.location}
                  </p>
                  <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-gray-400 dark:text-slate-500">
                    <Calendar size={12} className="shrink-0" /> {o.length}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={200}>
            <div className="mt-12 text-center">
              <Link
                to={sessionTarget ? `${sessionTarget}/explore` : '/signup'}
                className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-8 py-4 text-base font-bold text-white shadow-glow transition-all hover:-translate-y-0.5 hover:bg-blue-500"
              >
                View All Opportunities <ArrowRight size={18} />
              </Link>
              <p className="mt-4 text-xs font-medium text-gray-400 dark:text-slate-500">
                Free for students. Applications are reviewed by the program — completing ShadowReady
                does not guarantee a placement.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ShadowReady — the branded readiness program, AFTER opportunities. */}
      <section id="shadowready" className="bg-canvas py-24 dark:bg-slate-900/50">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 md:grid-cols-2">
          <Reveal>
            <ShadowReadyBadge />
            <h2 className="font-display mt-7 text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
              Earn your ShadowReady badge
            </h2>
            <p className="mt-5 leading-relaxed text-gray-600 dark:text-slate-400">
              Before your first experience, a short readiness program gets you genuinely prepared —
              what to expect, how to conduct yourself, and how to protect patient privacy. Finish the
              modules, pass the assessment, and you are ShadowReady.
            </p>
            <p className="mt-4 leading-relaxed text-gray-600 dark:text-slate-400">
              It is something you earn, and clinicians know it means you will walk in ready.
            </p>
            <Link
              to={sessionTarget ? `${sessionTarget}/learn` : '/signup'}
              className="mt-7 inline-flex items-center gap-2 rounded-2xl border-2 border-blue-600 px-6 py-3 text-sm font-bold text-blue-600 transition-all hover:-translate-y-0.5 hover:bg-blue-50 dark:hover:bg-blue-950/40"
            >
              Start ShadowReady <ArrowRight size={16} />
            </Link>
          </Reveal>
          <Reveal delay={120}>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {READY_TOPICS.map((t) => (
                <div
                  key={t}
                  className="rounded-2xl border border-gray-100 bg-white p-4 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <p className="text-xs leading-snug font-bold text-gray-700 dark:text-slate-300">
                    {t}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Paths */}
      <section id="paths" className="bg-white py-24 dark:bg-slate-950">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <h2 className="font-display text-center text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
              Find Your Fit
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-center text-gray-500 dark:text-slate-400">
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
                      className={`group h-full rounded-3xl border-2 border-gray-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 ${TRACK_BORDERS[p.id]}`}
                    >
                      <span
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl text-white ${p.solid}`}
                      >
                        <Icon size={22} />
                      </span>
                      <h3 className="font-display mt-4 font-bold text-gray-900 dark:text-white">
                        {p.shortName}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed font-medium text-gray-500 dark:text-slate-400">
                        {p.tagline}
                      </p>
                      <p
                        className={`mt-4 text-xs font-bold opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${p.text}`}
                      >
                        See what it's like
                      </p>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <h2 className="font-display text-center text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
              Everything around the shift
            </h2>
          </Reveal>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(({ icon: Icon, title, text, chip }, i) => (
              <Reveal key={title} delay={i * 90}>
                <div className="group h-full rounded-3xl border border-gray-100 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${chip}`}>
                    <Icon size={22} />
                  </span>
                  <h3 className="font-display mt-5 font-bold text-gray-900 dark:text-white">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-500 dark:text-slate-400">
                    {text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial */}
      <section id="stories" className="bg-canvas py-24 dark:bg-slate-900/50">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <Reveal>
            <div className="flex justify-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={20} className="fill-amber-400 text-amber-400" />
              ))}
            </div>
            <blockquote className="font-display mt-7 text-2xl leading-snug font-bold tracking-tight text-gray-900 md:text-3xl dark:text-white">
              This was the most eye-opening experience of my high school career. I knew I wanted to
              be an ER physician after this shift.
            </blockquote>
            <p className="mt-5 text-sm font-bold text-gray-400 dark:text-slate-500">
              Maya T., Class of 2024
            </p>
          </Reveal>

          <Reveal delay={100}>
            <div className="mt-14 flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 dark:border-slate-800 dark:bg-slate-900">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white shadow-md">
                <Play size={22} className="ml-0.5" fill="currentColor" />
              </span>
              <p className="text-sm font-bold text-gray-700 dark:text-slate-300">
                Why I chose shadow360: a student's story
              </p>
              <p className="text-xs font-medium text-gray-400 dark:text-slate-500">Video coming soon</p>
            </div>
            <Link
              to="/testimonials"
              className="mt-4 inline-block text-sm font-semibold text-blue-600 underline decoration-blue-200 decoration-2 underline-offset-4 transition-colors hover:text-blue-700 dark:text-blue-400 dark:decoration-blue-900"
            >
              Check out student testimonials
            </Link>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-white py-24 dark:bg-slate-950">
        <div className="mx-auto max-w-3xl px-6">
          <Reveal>
            <h2 className="font-display text-center text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
              Questions students ask
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-center text-gray-500 dark:text-slate-400">
              Everything about eligibility, ShadowReady, applying, and what happens on the day.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <div className="mt-12">
              {FAQS.map((f) => (
                <FaqItem key={f.q} q={f.q} a={f.a} />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="bg-canvas pb-24 dark:bg-slate-900/50">
        <div className="mx-auto max-w-6xl px-6 pt-24">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2.5rem] bg-[#0B1220] p-10 text-center text-white md:p-16">
              <div className="pointer-events-none absolute inset-0">
                <div className="animate-blob absolute -top-24 right-0 h-[360px] w-[360px] rounded-full bg-blue-600/30 blur-[100px]" />
                <div className="animate-blob absolute -bottom-24 left-1/4 h-[300px] w-[300px] rounded-full bg-violet-600/25 blur-[100px] [animation-delay:-8s]" />
              </div>
              <div className="relative">
                <h2 className="font-display mx-auto max-w-2xl text-3xl font-extrabold tracking-tight md:text-4xl">
                  Your future in healthcare starts with a single opportunity.
                </h2>
                <p className="mt-5 text-slate-300">
                  Free for students. Real, in-person experiences.
                </p>
                <Link
                  to={sessionTarget ?? '/signup'}
                  className="mt-9 inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-8 py-4 text-base font-bold text-white shadow-glow transition-all hover:-translate-y-0.5 hover:bg-blue-500"
                >
                  <Search size={18} /> Find Opportunities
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
