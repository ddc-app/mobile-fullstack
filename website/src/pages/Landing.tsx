import {
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronRight,
  Download,
  GraduationCap,
  HeartPulse,
  MessageCircle,
  Monitor,
  Sparkles,
  Star,
  Stethoscope,
  Users,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { Reveal } from '../components/Reveal';
import { ThemeToggle } from '../components/ThemeToggle';
import { Logo } from '../components/ui';
import { TRACKS } from '../lib/data';

// ─── Fun bits ────────────────────────────────────────────────────────────────

const WORDS = ['doctor', 'nurse', 'surgeon', 'paramedic', 'health techie', 'data scientist'];

function CyclingWord() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % WORDS.length), 2200);
    return () => clearInterval(id);
  }, []);
  return (
    <span
      key={i}
      className="text-gradient inline-block animate-[word-in_0.5s_cubic-bezier(0.22,1,0.36,1)]"
    >
      {WORDS[i]}
    </span>
  );
}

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

const TRACK_TAGLINES: Record<string, string> = {
  doctor: 'For the ones who run toward the chaos.',
  nurse: 'The heartbeat of every hospital.',
  technician: 'Hands on the machines that save lives.',
  it: 'Keep the hospital’s brain online.',
  data: 'Find the story hiding in the stats.',
};

const TRACK_BORDERS: Record<string, string> = {
  doctor: 'hover:border-blue-300 hover:shadow-blue-500/15 dark:hover:border-blue-700',
  nurse: 'hover:border-emerald-300 hover:shadow-emerald-500/15 dark:hover:border-emerald-700',
  technician: 'hover:border-amber-300 hover:shadow-amber-500/15 dark:hover:border-amber-700',
  it: 'hover:border-violet-300 hover:shadow-violet-500/15 dark:hover:border-violet-700',
  data: 'hover:border-pink-300 hover:shadow-pink-500/15 dark:hover:border-pink-700',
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
    text: 'Real shifts at real hospitals. Check in on-site, log hours, collect stories.',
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

const STEPS = [
  {
    n: '01',
    title: 'Pick your path',
    text: 'Doctor, nurse, technician, health IT, or data. Not sure? That’s literally what we’re for.',
  },
  {
    n: '02',
    title: 'Learn, then unlock',
    text: 'Short lessons and quizzes unlock real shadowing opportunities that match your level.',
  },
  {
    n: '03',
    title: 'Build proof it happened',
    text: 'Shifts, reflections, and letters of recommendation stack into a portfolio colleges can see.',
  },
];

export function Landing() {
  return (
    <div>
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B1220]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Logo dark />
          <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-300 md:flex">
            <a href="#paths" className="transition-colors hover:text-white">
              Paths
            </a>
            <a href="#how" className="transition-colors hover:text-white">
              How it works
            </a>
            <a href="#download" className="transition-colors hover:text-white">
              Get the app
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <ThemeToggle onDark />
            <Link
              to="/login"
              className="text-sm font-semibold text-slate-300 transition-colors hover:text-white"
            >
              Log in
            </Link>
            <Link
              to="/signup"
              className="rounded-xl bg-white px-4 py-2 text-sm font-bold text-slate-900 shadow-glow transition-all hover:-translate-y-0.5 hover:bg-blue-50"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B1220] text-white">
        <div className="pointer-events-none absolute inset-0">
          <div className="animate-blob absolute -top-32 -left-24 h-[480px] w-[480px] rounded-full bg-blue-600/35 blur-[120px]" />
          <div className="animate-blob absolute top-24 right-0 h-[420px] w-[420px] rounded-full bg-violet-600/25 blur-[120px] [animation-delay:-6s]" />
          <div className="animate-blob absolute -bottom-40 left-1/3 h-[380px] w-[380px] rounded-full bg-pink-500/15 blur-[120px] [animation-delay:-12s]" />
        </div>

        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-6 pt-20 pb-24 md:grid-cols-2 md:pt-24 md:pb-32">
          <div>
            <p className="animate-enter mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-bold tracking-widest text-slate-200 backdrop-blur">
              <span className="animate-pulse-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
              NO SCRUBS REQUIRED (YET)
            </p>
            <h1
              className="font-display animate-enter text-5xl leading-[1.08] font-extrabold tracking-tight md:text-6xl"
              style={{ animationDelay: '80ms' }}
            >
              Future <CyclingWord />?<br />
              Start here.
            </h1>
            <p
              className="animate-enter mt-6 max-w-lg text-lg leading-relaxed text-slate-300"
              style={{ animationDelay: '160ms' }}
            >
              Learn the fundamentals, shadow real professionals at real hospitals, and build a
              portfolio that opens doors — all before you graduate.
            </p>
            <div
              className="animate-enter mt-9 flex flex-wrap gap-4"
              style={{ animationDelay: '240ms' }}
            >
              <a
                href="#download"
                className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-bold text-slate-900 shadow-glow transition-all hover:-translate-y-0.5 hover:bg-blue-50 active:translate-y-0"
              >
                <Download size={16} /> Download the App
              </a>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/20 px-6 py-3.5 text-sm font-bold text-white backdrop-blur transition-all hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/5 active:translate-y-0"
              >
                <Monitor size={16} /> Use it in the Browser
              </Link>
            </div>
          </div>

          {/* Floating app cards */}
          <div className="relative hidden justify-center md:flex">
            <div className="animate-float-slow w-full max-w-sm rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
              <div className="rounded-2xl bg-white p-5 text-gray-900 shadow-2xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold">ER Shadow Shift</p>
                    <p className="text-xs text-gray-500">St. Mary&apos;s Medical Center</p>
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
                    <HeartPulse size={11} /> Emergency
                  </span>
                </div>
              </div>
              <div className="mt-4 rounded-2xl bg-white p-5 text-gray-900 shadow-2xl">
                <p className="text-xs font-bold text-blue-600">🏆 Achievement Unlocked</p>
                <p className="mt-1 text-sm font-semibold">Doctor Track — Module 1 Complete</p>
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

      {/* Paths */}
      <section id="paths" className="bg-gray-50 py-24 dark:bg-slate-900/50">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <h2 className="font-display text-center text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
              Which future you?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-center text-gray-500 dark:text-slate-400">
              Five paths into healthcare. Try one, switch anytime — exploring is the whole point.
            </p>
          </Reveal>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {TRACKS.map((t, i) => {
              const Icon = t.icon;
              return (
                <Reveal key={t.id} delay={i * 80}>
                  <Link to="/signup" className="block h-full">
                    <div
                      className={`group h-full rounded-3xl border-2 border-gray-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 ${TRACK_BORDERS[t.id]}`}
                    >
                      <span
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl text-white ${t.solid}`}
                      >
                        <Icon size={22} />
                      </span>
                      <h3 className="font-display mt-4 font-bold text-gray-900 dark:text-white">
                        {t.name}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed font-medium text-gray-500 dark:text-slate-400">
                        {TRACK_TAGLINES[t.id]}
                      </p>
                      <p
                        className={`mt-4 flex items-center gap-1 text-xs font-bold opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${t.text}`}
                      >
                        Start here <ArrowRight size={12} />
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

      {/* How it works */}
      <section id="how" className="bg-gray-50 py-24 dark:bg-slate-900/50">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <h2 className="font-display text-center text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
              How it works
            </h2>
          </Reveal>
          <div className="relative mt-14 grid gap-8 md:grid-cols-3">
            <div className="absolute top-10 right-[16%] left-[16%] hidden border-t-2 border-dashed border-gray-200 md:block dark:border-slate-800" />
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 120}>
                <div className="relative flex h-full flex-col items-center rounded-3xl bg-white p-8 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:bg-slate-900">
                  <span className="font-display relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-lg font-extrabold text-white shadow-glow">
                    {s.n}
                  </span>
                  <h3 className="font-display mt-5 font-bold text-gray-900 dark:text-white">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-slate-400">
                    {s.text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial */}
      <section className="py-24">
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
              — Maya T., Class of 2024
            </p>
          </Reveal>
        </div>
      </section>

      {/* Download CTA */}
      <section id="download" className="pb-24">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2.5rem] bg-[#0B1220] p-10 text-white md:p-16">
              <div className="pointer-events-none absolute inset-0">
                <div className="animate-blob absolute -top-24 right-0 h-[360px] w-[360px] rounded-full bg-blue-600/30 blur-[100px]" />
                <div className="animate-blob absolute -bottom-24 left-1/4 h-[300px] w-[300px] rounded-full bg-violet-600/25 blur-[100px] [animation-delay:-8s]" />
              </div>
              <div className="relative flex flex-col items-start justify-between gap-10 md:flex-row md:items-center">
                <div className="max-w-xl">
                  <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-bold tracking-widest">
                    <Sparkles size={13} /> GET THE APP
                  </p>
                  <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">
                    Take MediPropel with you
                  </h2>
                  <p className="mt-4 leading-relaxed text-slate-300">
                    Check in to shifts on-site, chat with your AI advisor, and log reflections
                    right after your shift — all from your phone. Coming soon to the App Store and
                    Google Play.
                  </p>
                </div>
                <div className="flex flex-col gap-3">
                  <span className="inline-flex cursor-default items-center justify-center gap-2 rounded-2xl bg-white px-7 py-3.5 text-sm font-bold text-slate-900 shadow-glow">
                     App Store — coming soon
                  </span>
                  <span className="inline-flex cursor-default items-center justify-center gap-2 rounded-2xl border border-white/25 px-7 py-3.5 text-sm font-bold text-white backdrop-blur">
                    ▶ Google Play — coming soon
                  </span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-6 py-10 md:flex-row">
          <Logo />
          <div className="flex items-center gap-8 text-sm font-semibold text-gray-500 dark:text-slate-400">
            <Link
              to="/login"
              className="flex items-center gap-1 transition-colors hover:text-gray-900 dark:hover:text-white"
            >
              <GraduationCap size={15} /> Log in
            </Link>
            <a
              href="#download"
              className="flex items-center gap-1 transition-colors hover:text-gray-900 dark:hover:text-white"
            >
              <Download size={15} /> Get the app
            </a>
            <Link
              to="/signup"
              className="flex items-center gap-1 transition-colors hover:text-gray-900 dark:hover:text-white"
            >
              Get started <ChevronRight size={14} />
            </Link>
          </div>
          <p className="text-xs text-gray-400 dark:text-slate-600">
            © 2026 MediPropel · Made for future healthcare heroes
          </p>
        </div>
      </footer>
    </div>
  );
}
