import {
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
import { Link } from 'react-router-dom';

import { Btn, Logo } from '../components/ui';

const FEATURES = [
  {
    icon: BookOpen,
    title: 'Learn the fundamentals',
    text: 'Bite-sized modules on emergency care, vital signs, patient communication, and more — built for students, checked by clinicians.',
  },
  {
    icon: Stethoscope,
    title: 'Shadow real professionals',
    text: 'Apply to shadowing shifts at partner hospitals and clinics. Check in on-site, log hours, and reflect on every experience.',
  },
  {
    icon: Users,
    title: 'Connect with mentors',
    text: 'Ask working physicians, nurses, and surgeons the questions you actually have — and get answers within days.',
  },
  {
    icon: MessageCircle,
    title: 'AI Career Advisor',
    text: 'A 24/7 advisor that knows your interests and progress, and helps you figure out which healthcare path fits you.',
  },
];

const STEPS = [
  {
    n: '1',
    title: 'Tell us what interests you',
    text: 'Pick specialties you’re curious about and how sure you are of your path. We personalize everything from there.',
  },
  {
    n: '2',
    title: 'Learn, then unlock',
    text: 'Complete short lessons and quizzes to unlock real-world shadowing opportunities that match your level.',
  },
  {
    n: '3',
    title: 'Shadow and build your portfolio',
    text: 'Every shift, reflection, and module becomes part of a portfolio you can share with colleges and programs.',
  },
];

const STATS = [
  { v: '1,200+', label: 'Students' },
  { v: '85', label: 'Partner sites' },
  { v: '9,400', label: 'Hours shadowed' },
  { v: '96%', label: 'Would recommend' },
];

export function Landing() {
  return (
    <div>
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-gray-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm font-semibold text-gray-600 md:flex">
            <a href="#features" className="hover:text-gray-900">
              Features
            </a>
            <a href="#how" className="hover:text-gray-900">
              How it works
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-semibold text-gray-600 hover:text-gray-900">
              Log in
            </Link>
            <Btn label="Get Started" to="/signup" className="!rounded-xl !px-4 !py-2" />
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-700 to-blue-500 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold tracking-wide">
              <Sparkles size={14} /> FOR ASPIRING HEALTHCARE PROFESSIONALS
            </p>
            <h1 className="text-4xl leading-tight font-extrabold md:text-5xl">
              Your path to a healthcare career starts here.
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-blue-100">
              Learn the fundamentals, shadow real professionals at partner hospitals, and build a
              portfolio that opens doors — all before you graduate.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="#download"
                className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-blue-700 transition-colors hover:bg-blue-50"
              >
                <Download size={16} /> Download the App
              </a>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10"
              >
                <Monitor size={16} /> Use it in the Browser
              </Link>
            </div>
          </div>
          <div className="hidden justify-center md:flex">
            <div className="w-full max-w-sm rounded-3xl bg-white/10 p-6 backdrop-blur">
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
                <p className="mt-1 text-sm">Emergency Medicine — Module 1 Complete</p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-200">
                  <div className="h-2 w-[72%] rounded-full bg-blue-600" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-gray-100 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 py-12 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-3xl font-extrabold text-blue-600">{s.v}</p>
              <p className="mt-1 text-sm font-medium text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-gray-50 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-3xl font-extrabold text-gray-900">
            Everything you need to explore healthcare
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-gray-500">
            One place to learn, get real clinical exposure, and figure out where you fit.
          </p>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon size={20} />
                </span>
                <h3 className="mt-4 font-bold text-gray-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-500">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-3xl font-extrabold text-gray-900">How it works</h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="relative rounded-2xl bg-blue-50 p-8">
                <span className="text-4xl font-extrabold text-blue-200">{s.n}</span>
                <h3 className="mt-3 font-bold text-gray-900">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial */}
      <section className="bg-gray-50 py-20">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <div className="flex justify-center gap-1 text-amber-400">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} size={18} className="fill-current" />
            ))}
          </div>
          <blockquote className="mt-6 text-2xl leading-relaxed font-semibold text-gray-900">
            “This was the most eye-opening experience of my high school career. I knew I wanted to
            be an ER physician after this shift.”
          </blockquote>
          <p className="mt-4 text-sm font-bold text-gray-400">— Maya T., Class of 2024</p>
        </div>
      </section>

      {/* Download CTA */}
      <section id="download" className="py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-gradient-to-br from-blue-900 to-blue-600 p-10 text-white md:flex-row md:items-center md:p-14">
            <div className="max-w-xl">
              <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold tracking-wide">
                <Download size={14} /> GET THE APP
              </p>
              <h2 className="text-3xl font-extrabold">Take MediPropel with you</h2>
              <p className="mt-3 leading-relaxed text-blue-100">
                Check in to shifts on-site, chat with your AI advisor, and log reflections right
                after your shift — all from your phone. Coming soon to the App Store and Google
                Play.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <span className="inline-flex cursor-default items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-bold text-blue-700">
                 App Store — coming soon
              </span>
              <span className="inline-flex cursor-default items-center justify-center gap-2 rounded-2xl border-2 border-white/40 px-6 py-3 text-sm font-bold text-white">
                ▶ Google Play — coming soon
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-6 py-10 md:flex-row">
          <Logo />
          <div className="flex items-center gap-8 text-sm font-semibold text-gray-500">
            <Link to="/login" className="flex items-center gap-1 hover:text-gray-900">
              <GraduationCap size={15} /> Log in
            </Link>
            <a href="#download" className="flex items-center gap-1 hover:text-gray-900">
              <Download size={15} /> Get the app
            </a>
            <Link to="/signup" className="flex items-center gap-1 hover:text-gray-900">
              Get started <ChevronRight size={14} />
            </Link>
          </div>
          <p className="text-xs text-gray-400">© 2026 MediPropel</p>
        </div>
      </footer>
    </div>
  );
}
