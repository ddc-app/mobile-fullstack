/**
 * The marketing content from the landing page (hero through footer), shared
 * between the pre-login screen (app/index.tsx) and the post-login "Overview"
 * screen (app/(tabs)/overview.tsx) — same page, reachable from the sidebar
 * once you're signed in, per the user's ask to keep it around after login.
 */
import { useRouter } from 'expo-router';
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  MessageCircle,
  Sparkles,
  Star,
  Stethoscope,
  User,
  Users,
} from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, Image, Linking, Pressable, Text, View } from 'react-native';

import { Logo, StoryVideo } from '@/components/ui';
import { CAREER_PATHS } from '@/constants/career-paths';

// ─── Cycling hero word ───────────────────────────────────────────────────────

const WORDS = [
  'Doctor',
  'Nurse',
  'Nurse Practitioner',
  'Physician Associate',
  'Medical Assistant',
  'Technician',
  'Health Techie',
];

function CyclingWord() {
  const [i, setI] = useState(0);
  const opacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const id = setInterval(() => {
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]).start();
      setTimeout(() => setI((v) => (v + 1) % WORDS.length), 200);
    }, 2200);
    return () => clearInterval(id);
  }, [opacity]);
  return (
    <Animated.Text style={{ opacity }} className="text-blue-400">
      {WORDS[i]}
    </Animated.Text>
  );
}

// ─── Count-up stat ───────────────────────────────────────────────────────────

function CountUp({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const dur = 1300;
    let raf: ReturnType<typeof setTimeout>;
    const tick = () => {
      const p = Math.min((Date.now() - start) / dur, 1);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = setTimeout(tick, 16);
    };
    tick();
    return () => clearTimeout(raf);
  }, [value]);
  return (
    <Text className="font-display text-3xl font-extrabold text-blue-600 dark:text-blue-400">
      {n.toLocaleString()}
      {suffix}
    </Text>
  );
}

// ─── Content ─────────────────────────────────────────────────────────────────

// Real counts only — matches the website's trust section.
const STATS = [
  { value: 8, suffix: '', label: 'Partner locations' },
  { value: 24, suffix: '', label: 'Open opportunities' },
  { value: 9, suffix: '', label: 'Readiness modules' },
  { value: 41, suffix: '', label: 'Clinicians hosting' },
];

const FEATURES = [
  { icon: BookOpen, title: 'Learn the fundamentals', text: 'Build essential knowledge through concise, clinician-reviewed learning modules.', chip: 'bg-blue-50 dark:bg-blue-950/50', tint: '#2563eb' },
  { icon: Stethoscope, title: 'Shadow real professionals', text: 'Gain firsthand experience through supervised clinical shadowing in real healthcare settings.', chip: 'bg-emerald-50 dark:bg-emerald-950/50', tint: '#059669' },
  { icon: Users, title: 'Connect with Mentors', text: 'Get practical guidance and answers directly from experienced healthcare professionals.', chip: 'bg-amber-50 dark:bg-amber-950/50', tint: '#d97706' },
  { icon: MessageCircle, title: 'AI Career Advisor', text: 'Receive personalized, on-demand guidance tailored to your interests, goals, and progress.', chip: 'bg-violet-50 dark:bg-violet-950/50', tint: '#7c3aed' },
];

/** The practices students actually shadow at — each logo opens the
 *  practice's own site, because "verified partner" should be checkable. */
const PARTNERS = [
  { name: 'Northeast Primary Care', logo: require('../../assets/logos/northeast_primary_care_white_bg.png'), url: 'https://northeastprimarycare.com/' },
  { name: 'Digestive Disease Care', logo: require('../../assets/logos/ddc_logo_final.png.webp'), url: 'https://digestivediseasecare.com/' },
  { name: 'Northeast Endoscopy', logo: require('../../assets/logos/ne.png'), url: 'https://northeastendoscopyny.com/' },
  { name: 'NHP Surgery Center', logo: require('../../assets/logos/nhpelogo.png'), url: 'https://nhpsurgerycenter.com/' },
];

const STEPS = [
  { n: '01', title: 'Pick your path', text: 'Explore careers in medicine, nursing, PA, medical assisting, healthcare technology, and more. Not sure where you fit? We’ll help you find the right path.' },
  { n: '02', title: 'Learn, then unlock', text: 'Complete short lessons and quizzes to unlock real-world shadowing opportunities matched to your interests and experience level.' },
  { n: '03', title: 'Build your portfolio', text: 'Track shadowing experiences, reflections, and letters of recommendation in one portfolio you can use for college and future applications.' },
];

export function LandingContent() {
  const router = useRouter();

  return (
    <>
      {/* Hero */}
      <View className="overflow-hidden bg-[#0B1220] px-6 pt-10 pb-10">
        <View pointerEvents="none" className="absolute -top-16 -left-12 h-64 w-64 rounded-full bg-blue-600/20" />
        <View pointerEvents="none" className="absolute top-12 right-0 h-56 w-56 rounded-full bg-violet-600/15" />

        <View className="mb-5 flex-row items-center gap-2 self-start rounded-full border border-white/15 bg-white/5 px-4 py-1.5">
          <Sparkles size={13} color="#60a5fa" />
          <Text className="text-xs font-bold text-slate-200">From Curiosity to Clinical Experience</Text>
        </View>

        {/* min-height fits the 3-line case ("Future physician assistant" wraps),
            so shorter words don't let the page bounce as the word cycles. */}
        <Text className="font-display min-h-[124px] text-4xl leading-[1.1] font-extrabold tracking-tight text-white">
          Future{' '}
          <Text>
            <CyclingWord />
          </Text>
          {'\n'}Start here.
        </Text>
        <Text className="mt-4 text-base leading-relaxed text-slate-300">
          Real clinical experiences at verified partner sites, designed to give every student equal access to meaningful healthcare opportunities. Turn curiosity into reality and take the first step toward your future today.
        </Text>

      </View>

      {/* Paths */}
      <View className="bg-canvas px-6 pt-8 pb-14 dark:bg-slate-900/50">
        <Text className="font-display text-center text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
          Explore Your Path
        </Text>
        <View className="mt-8 gap-4">
          {CAREER_PATHS.map((p) => {
            return (
              <Pressable key={p.id} onPress={() => router.push(`/career/${p.id}`)}>
                <View className="rounded-3xl border-2 border-gray-100 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <Image source={p.image} resizeMode="contain" style={{ width: 44, height: 44 }} />
                  <Text className="font-display mt-3 font-bold text-gray-900 dark:text-white">{p.shortName}</Text>
                  <Text className="mt-1 text-xs leading-relaxed font-medium text-gray-500 dark:text-slate-400">
                    {p.tagline}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Features */}
      <View className="px-6 py-14">
        <Text className="font-display text-center text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
          Core Features
        </Text>
        <View className="mt-8 gap-4">
          {FEATURES.map(({ icon: Icon, title, text, chip, tint }) => (
            <View
              key={title}
              className="rounded-3xl border border-gray-100 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <View className={`h-11 w-11 items-center justify-center rounded-2xl ${chip}`}>
                <Icon size={20} color={tint} />
              </View>
              <Text className="font-display mt-4 font-bold text-gray-900 dark:text-white">{title}</Text>
              <Text className="mt-1.5 text-sm leading-relaxed text-gray-500 dark:text-slate-400">{text}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* How it works */}
      <View className="bg-canvas px-6 py-14 dark:bg-slate-900/50">
        <Text className="font-display text-center text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
          How it works
        </Text>
        <View className="mt-8 gap-4">
          {STEPS.map((s) => (
            <View key={s.n} className="items-center rounded-3xl bg-white p-7 text-center dark:bg-slate-900">
              <View className="h-12 w-12 items-center justify-center rounded-2xl bg-blue-600">
                <Text className="font-display text-base font-extrabold text-white">{s.n}</Text>
              </View>
              <Text className="font-display mt-4 font-bold text-gray-900 dark:text-white">{s.title}</Text>
              <Text className="mt-1.5 text-center text-sm leading-relaxed text-gray-600 dark:text-slate-400">
                {s.text}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Testimonial */}
      <View className="px-6 py-14">
        <View className="flex-row justify-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} size={18} color="#fbbf24" fill="#fbbf24" />
          ))}
        </View>
        <Text className="font-display mt-5 text-center text-xl leading-snug font-bold tracking-tight text-gray-900 dark:text-white">
          This was the most eye-opening experience of my high school career. I knew I wanted to be an ER physician
          after this shift.
        </Text>
        <Text className="mt-4 text-center text-sm font-bold text-gray-400 dark:text-slate-500">
          Maya T., Class of 2024
        </Text>
        <Pressable
          onPress={() => router.push('/testimonials')}
          className="mt-3 flex-row items-center justify-center gap-1.5"
        >
          <Text className="text-sm font-bold text-blue-600 dark:text-blue-400">
            Read more student stories
          </Text>
          <ArrowRight size={15} color="#2563eb" />
        </Pressable>

        <View className="mt-8">
          <StoryVideo url="https://shadow360.app/videos/ananeah-dhanamjay.mp4" />
          <Text className="mt-3 text-center text-sm font-bold text-gray-700 dark:text-slate-300">
            Why I chose shadow360: a student&apos;s story
          </Text>
        </View>
      </View>

      {/* Student Ambassadors */}
      <View className="px-6 pb-4">
        <Pressable
          onPress={() => router.push('/ambassadors')}
          className="flex-row items-center gap-4 rounded-3xl bg-blue-600 p-6 active:bg-blue-700"
        >
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
            <GraduationCap size={20} color="#ffffff" />
          </View>
          <View className="flex-1">
            <Text className="font-display font-bold text-white">
              Meet our student ambassadors
            </Text>
            <Text className="mt-1 text-xs leading-relaxed text-blue-50">
              The program&apos;s student liaisons at schools across Long Island.
            </Text>
          </View>
          <Text className="text-lg font-bold text-white">›</Text>
        </Pressable>
      </View>

      {/* Parents: FAQ */}
      <View className="px-6 pb-14">
        <Pressable
          onPress={() => router.push('/parent-faq')}
          className="flex-row items-center gap-4 rounded-3xl border-2 border-gray-100 bg-white p-6 active:bg-gray-50 dark:border-slate-800 dark:bg-slate-900 dark:active:bg-slate-800"
        >
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/50">
            <Users size={20} color="#2563eb" />
          </View>
          <View className="flex-1">
            <Text className="font-display font-bold text-gray-900 dark:text-white">
              Parent resources
            </Text>
            <Text className="mt-1 text-xs leading-relaxed text-gray-500 dark:text-slate-400">
              What shadow360 is, how experiences work, consent, safety, and what you can see.
            </Text>
          </View>
          <Text className="text-lg font-bold text-blue-600 dark:text-blue-400">›</Text>
        </Pressable>
      </View>

      {/* Partner practices — the logos behind "verified partner sites". */}
      <View className="bg-canvas px-6 py-14 dark:bg-slate-900/50">
        <Text className="font-display text-center text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
          Our Partner Practices
        </Text>
        <Text className="mx-auto mt-3 max-w-xs text-center text-sm text-gray-500 dark:text-slate-400">
          Verified medical practices where shadow360 students shadow. Tap a logo to visit them.
        </Text>
        <View className="mt-8 flex-row flex-wrap justify-between gap-y-4">
          {PARTNERS.map((p) => (
            <Pressable
              key={p.name}
              onPress={() => void Linking.openURL(p.url)}
              accessibilityLabel={`Visit ${p.name}`}
              className="h-24 w-[48.5%] items-center justify-center rounded-2xl border border-gray-100 bg-white p-4 active:opacity-70 dark:border-slate-300/20"
            >
              <Image source={p.logo} resizeMode="contain" className="h-full w-full" />
            </Pressable>
          ))}
        </View>
      </View>

      {/* Stats — real counts, right under the practices they describe. */}
      <View className="flex-row flex-wrap gap-y-7 bg-white px-6 py-10 dark:bg-slate-950">
        {STATS.map((s) => (
          <View key={s.label} className="w-1/2 items-center">
            <CountUp value={s.value} suffix={s.suffix} />
            <Text className="mt-1 text-sm font-medium text-gray-500 dark:text-slate-400">{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Why shadow360 */}
      <View className="bg-canvas px-6 py-14 dark:bg-slate-900/50">
        <Text className="font-display text-center text-2xl leading-snug font-extrabold tracking-tight text-gray-900 dark:text-white">
          Give them the opportunity to explore before they have to decide.
        </Text>
        <Text className="mt-5 text-center text-base leading-relaxed font-medium text-gray-800 dark:text-slate-100">
          Shadow360 gives students real-world exposure to healthcare careers, helping them explore
          their interests, understand their options, and make more informed decisions about their
          future.
        </Text>
        <Text className="font-display mt-6 text-center text-xl font-extrabold tracking-tight text-blue-600 dark:text-blue-400">
          Empower students. Simplify the process.
        </Text>
      </View>

      {/* Footer */}
      <View className="items-center gap-4 border-t border-gray-100 px-6 py-8 dark:border-slate-800">
        <Logo />
        <View className="flex-row items-center gap-6">
          <Pressable onPress={() => router.push('/log-in')} className="flex-row items-center gap-1.5">
            <User size={13} color="#6b7280" />
            <Text className="text-sm font-semibold text-gray-500 dark:text-slate-400">Log in</Text>
          </Pressable>
          <Pressable onPress={() => router.push('/sign-up')}>
            <Text className="text-sm font-semibold text-gray-500 dark:text-slate-400">Get started</Text>
          </Pressable>
          <Pressable onPress={() => router.push('/credits')}>
            <Text className="text-sm font-semibold text-gray-500 dark:text-slate-400">Credits</Text>
          </Pressable>
        </View>
        <Text className="text-xs text-gray-400 dark:text-slate-600">
          © 2026 shadow360 · Built for the next generation of healthcare professionals.
        </Text>
      </View>
    </>
  );
}
