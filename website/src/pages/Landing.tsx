import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Building2,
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
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';

import heroStudent from '../assets/hero-student.png';
import logoDdc from '../assets/logos/ddc_logo_final.png.webp';
import logoNortheastEndoscopy from '../assets/logos/ne.png';
import logoNhpSurgery from '../assets/logos/nhpelogo.png';
import logoNortheastPrimary from '../assets/logos/northeast_primary_care_white_bg.png';
import { PublicFooter, PublicHeader } from '../components/PublicNav';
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

const WORDS = [
  'doctor',
  'nurse',
  'nurse practitioner',
  'physician assistant',
  'medical assistant',
  'technician',
  'health techie',
];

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
    <span className="relative inline-grid align-bottom text-left" aria-label={WORDS[i]}>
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
          <span className="text-gradient">{w}</span>
        </span>
      ))}
    </span>
  );
}


/** Confetti, precomputed. Angles are evenly spread with a staggered radius so
 *  the burst looks scattered without Math.random — which would reshuffle every
 *  render and cannot be reasoned about. Biased upward, because confetti falls. */
const CONFETTI = Array.from({ length: 22 }, (_, i) => {
  const angle = (i / 22) * Math.PI * 2;
  const spread = 64 + (i % 5) * 18;
  return {
    dx: Math.round(Math.cos(angle) * spread),
    dy: Math.round(Math.sin(angle) * spread) - 34,
    rot: (i % 2 ? 1 : -1) * (200 + i * 19),
    delay: (i % 4) * 55,
    color: ['bg-blue-500', 'bg-emerald-500', 'bg-violet-500', 'bg-amber-500', 'bg-rose-500'][i % 5],
  };
});

/** An ambulance, drawn rather than imported: it inherits the SVG's scaling, so
 *  it stays sharp at any width, and the light bar can be two animated shapes
 *  instead of a sprite sheet. Drawn around (0,0) so the caller only has to
 *  translate and rotate it onto the path. */
function Ambulance() {
  return (
    <g>
      {/* Light bar — exactly one half lit at a time (see .siren-* in index.css). */}
      <rect x={-13} y={-19} width={26} height={5} rx={2.5} className="fill-slate-700" />
      <rect x={-12} y={-18.5} width={11} height={4} rx={2} className="siren-red fill-red-500" />
      <rect x={1} y={-18.5} width={11} height={4} rx={2} className="siren-blue fill-blue-500" />

      {/* Body: box at the back, sloped cab at the front (facing +x). */}
      <path
        d="M -26 -14 H 8 L 20 -4 H 26 a 3 3 0 0 1 3 3 V 8 a 3 3 0 0 1 -3 3 H -26 a 3 3 0 0 1 -3 -3 V -11 a 3 3 0 0 1 3 -3 Z"
        className="fill-white stroke-slate-900 dark:stroke-slate-300"
        strokeWidth={2}
      />
      {/* Windscreen. */}
      <path d="M 9 -11 L 18 -3 H 9 Z" className="fill-sky-200 dark:fill-sky-300" />
      {/* The cross reads as an ambulance at a glance far better than any label. */}
      <rect x={-14} y={-7} width={4} height={12} rx={1} className="fill-red-600" />
      <rect x={-18} y={-3} width={12} height={4} rx={1} className="fill-red-600" />
      {/* Wheels. */}
      <circle cx={-17} cy={11} r={5} className="fill-slate-900 dark:fill-slate-700" />
      <circle cx={-17} cy={11} r={2} className="fill-slate-400" />
      <circle cx={17} cy={11} r={5} className="fill-slate-900 dark:fill-slate-700" />
      <circle cx={17} cy={11} r={2} className="fill-slate-400" />
    </g>
  );
}

/** "How Shadow360 Works" as a road the visitor drives. The ambulance advances
 *  one stop per click, and only the next stop is clickable — the point is that
 *  the steps happen in order, so letting someone jump to step 4 would say the
 *  opposite of what the section is for. */
/** Everything the road needs that differs between the wide and narrow
 *  layouts. A phone cannot show a road that runs left to right — four
 *  captions need horizontal room a 375px screen does not have — so the narrow
 *  version turns the same journey downward rather than dropping it. */
type RoadShape = {
  viewBox: string;
  d: string;
  /** Stop coordinates in viewBox units; the driver finds the nearest point on
   *  the path to each, so they never have to sit exactly on the curve. */
  stops: [number, number][];
  stroke: number;
  dash: string;
  /** The van is drawn at a fixed size, so it has to be scaled against the
   *  viewBox it is dropped into or it dwarfs a narrow road. */
  vanScale: number;
  /** Distance short of a marker the van parks, and past the last one. */
  arriveBefore: number;
  passBy: number;
  frame: string;
  marker: string;
  markerIcon: number;
  /** Per-stop placement for the marker and its caption, as CSS percentages. */
  place: { left: string; top: string; caption: string }[];
  celebrateAt: { left: string; top: string };
};

const WIDE: RoadShape = {
  viewBox: '0 0 1000 460',
  d:
    'M 0 155 L 125 155 C 245 155, 255 305, 375 305 C 495 305, 505 155, 625 155 ' +
    'C 745 155, 755 305, 875 305 L 1000 305',
  stops: [
    [125, 155],
    [375, 305],
    [625, 155],
    [875, 305],
  ],
  stroke: 34,
  dash: '16 16',
  vanScale: 1,
  arriveBefore: 30,
  passBy: 60,
  frame: 'relative mt-8 hidden aspect-[1000/460] md:block',
  marker: 'h-16 w-16 border-4',
  markerIcon: 22,
  place: [
    { left: '12.5%', top: '34%', caption: 'w-[24%] -translate-x-1/2 bottom-[72%] text-center' },
    { left: '37.5%', top: '66%', caption: 'w-[24%] -translate-x-1/2 top-[72%] text-center' },
    { left: '62.5%', top: '34%', caption: 'w-[24%] -translate-x-1/2 bottom-[72%] text-center' },
    { left: '87.5%', top: '66%', caption: 'w-[24%] -translate-x-1/2 top-[72%] text-center' },
  ],
  celebrateAt: { left: '87.5%', top: '66%' },
};

const NARROW: RoadShape = {
  viewBox: '0 0 320 820',
  d:
    'M 52 0 C 52 60, 84 80, 84 140 C 84 220, 52 240, 52 320 C 52 400, 84 420, 84 480 ' +
    'C 84 560, 52 580, 52 660 C 52 720, 52 770, 52 820',
  stops: [
    [84, 140],
    [52, 320],
    [84, 480],
    [52, 660],
  ],
  stroke: 26,
  dash: '12 12',
  vanScale: 0.55,
  arriveBefore: 22,
  passBy: 42,
  frame: 'relative mx-auto mt-8 aspect-[320/820] max-w-sm md:hidden',
  marker: 'h-12 w-12 border-[3px]',
  markerIcon: 17,
  // Captions sit to the right of the road and are centred on their stop.
  place: [
    { left: '26.3%', top: '17.1%', caption: 'left-[36%] w-[60%] -translate-y-1/2 top-[17.1%]' },
    { left: '16.3%', top: '39%', caption: 'left-[36%] w-[60%] -translate-y-1/2 top-[39%]' },
    { left: '26.3%', top: '58.5%', caption: 'left-[36%] w-[60%] -translate-y-1/2 top-[58.5%]' },
    { left: '16.3%', top: '80.5%', caption: 'left-[36%] w-[60%] -translate-y-1/2 top-[80.5%]' },
  ],
  celebrateAt: { left: '16.3%', top: '80.5%' },
};

/** Drives the ambulance along one road. Position comes from the path itself —
 *  the nearest distance-along-path to each stop is measured at mount — so no
 *  coordinate is hand-tuned and both shapes work from the same code. */
function useRoadDriver(shape: RoadShape) {
  const pathRef = useRef<SVGPathElement>(null);
  const [stops, setStops] = useState<number[]>([]);
  const [reached, setReached] = useState(-1);
  const [dist, setDist] = useState(shape.vanScale * 40);
  const [celebrate, setCelebrate] = useState(false);
  const frame = useRef<number | undefined>(undefined);

  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;
    const total = path.getTotalLength();
    setStops(
      shape.stops.map(([sx, sy]) => {
        let best = 0;
        let bestD = Infinity;
        for (let l = 0; l <= total; l += 2) {
          const pt = path.getPointAtLength(l);
          const d = (pt.x - sx) ** 2 + (pt.y - sy) ** 2;
          if (d < bestD) {
            bestD = d;
            best = l;
          }
        }
        return best;
      }),
    );
  }, [shape]);

  useEffect(() => () => {
    if (frame.current !== undefined) cancelAnimationFrame(frame.current);
  }, []);

  const driveTo = (to: number, onArrive?: () => void) => {
    if (frame.current !== undefined) cancelAnimationFrame(frame.current);
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setDist(to);
      onArrive?.();
      return;
    }
    const from = dist;
    const t0 = performance.now();
    const tick = (now: number) => {
      const k = Math.min((now - t0) / 1500, 1);
      const e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
      setDist(from + (to - from) * e);
      if (k < 1) frame.current = requestAnimationFrame(tick);
      else onArrive?.();
    };
    frame.current = requestAnimationFrame(tick);
  };

  const go = (i: number) => {
    const last = i === STEPS.length - 1;
    setReached(i);
    driveTo(
      last ? stops[i] + shape.passBy : stops[i] - shape.arriveBefore,
      last ? () => setCelebrate(true) : undefined,
    );
  };

  const path = pathRef.current;
  let van: { x: number; y: number; angle: number } | null = null;
  if (path) {
    const total = path.getTotalLength();
    const a = path.getPointAtLength(Math.min(dist, total));
    const b = path.getPointAtLength(Math.min(dist + 1, total));
    van = { x: a.x, y: a.y, angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI };
  }

  return { pathRef, stops, reached, celebrate, van, go };
}

function Road({ shape }: { shape: RoadShape }) {
  const { pathRef, stops, reached, celebrate, van, go } = useRoadDriver(shape);
  const next = reached + 1;

  return (
    <div className={shape.frame}>
      <svg viewBox={shape.viewBox} className="absolute inset-0 h-full w-full">
        {/* One stroked path with a dashed centreline over the SAME path, so
            the road is a single object and the dashes cannot drift off it.
            Both swap by theme: dark road with white dashes in light mode. */}
        <path
          ref={pathRef}
          d={shape.d}
          fill="none"
          strokeWidth={shape.stroke}
          strokeLinecap="butt"
          className="stroke-slate-900 dark:stroke-slate-200"
        />
        <path
          d={shape.d}
          fill="none"
          strokeWidth={shape.stroke / 11}
          strokeDasharray={shape.dash}
          strokeLinecap="round"
          className="stroke-white dark:stroke-slate-900"
        />
      </svg>

      {/* The van rides in its OWN overlay: the markers are HTML stacked above
          the road SVG, so anything drawn inside it is painted under them. */}
      {van && (
        <svg
          viewBox={shape.viewBox}
          aria-hidden
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        >
          <g
            transform={`translate(${van.x} ${van.y}) rotate(${van.angle}) scale(${shape.vanScale})`}
          >
            <Ambulance />
          </g>
        </svg>
      )}

      {celebrate && (
        <div
          style={{ left: shape.celebrateAt.left, top: shape.celebrateAt.top }}
          aria-hidden
          className="pointer-events-none absolute z-40 -translate-x-1/2 -translate-y-1/2"
        >
          {CONFETTI.map((c, i) => (
            <span
              key={i}
              style={
                {
                  '--dx': `${c.dx}px`,
                  '--dy': `${c.dy}px`,
                  '--rot': `${c.rot}deg`,
                  animationDelay: `${c.delay}ms`,
                } as CSSProperties
              }
              className={`confetti-bit absolute h-2 w-2 rounded-[2px] ${c.color}`}
            />
          ))}
        </div>
      )}

      {STEPS.map((s, i) => {
        const spot = shape.place[i];
        const isNext = i === next && stops.length > 0;
        const visited = i <= reached;
        return (
          <div key={s.n} className="contents">
            <button
              type="button"
              disabled={!isNext}
              onClick={() => go(i)}
              style={{ left: spot.left, top: spot.top }}
              aria-label={`Step ${s.n}: ${s.title}${isNext ? ': drive here' : ''}`}
              className={`absolute z-10 flex ${shape.marker} -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-slate-900 bg-white shadow-lg transition-transform duration-300 dark:border-slate-200 dark:bg-slate-900 ${
                isNext ? 'scale-110 cursor-pointer hover:scale-125' : 'cursor-default'
              }`}
            >
              <span
                className={`flex items-center justify-center rounded-full ${s.chip}`}
                style={{ width: '69%', height: '69%' }}
              >
                <s.icon size={shape.markerIcon} />
              </span>
            </button>

            {isNext && (
              <span
                style={{ left: spot.left, top: spot.top }}
                className="animate-nudge pointer-events-none absolute z-30 -translate-x-1/2 translate-y-[26px] rounded-full bg-blue-600 px-3 py-1.5 text-xs font-bold whitespace-nowrap text-white shadow-lg"
              >
                {reached < 0 ? 'Click here' : 'Next stop'}
              </span>
            )}

            <div
              className={`absolute transition-opacity duration-500 ${spot.caption} ${
                visited ? 'opacity-100' : 'opacity-70'
              }`}
              style={spot.caption.includes('-translate-x-1/2') ? { left: spot.left } : undefined}
            >
              <p className="font-display text-sm font-bold tracking-wide text-gray-600 uppercase md:text-base dark:text-slate-300">
                Step {s.n}
              </p>
              <h3 className="font-display mt-1 text-lg font-bold text-gray-900 md:text-xl dark:text-white">
                {s.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-gray-600 md:text-base dark:text-slate-300">
                {s.text}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Both roads are rendered; CSS picks one. They hold independent state, which
 *  is the right trade — the alternative is measuring the viewport in JS and
 *  re-mounting on resize, for a case nobody hits. */
function HowItWorksRoad() {
  return (
    <>
      <Road shape={WIDE} />
      <Road shape={NARROW} />
    </>
  );
}

// ─── Content ─────────────────────────────────────────────────────────────────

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

/** The practices students actually shadow at — each logo links to the
 *  practice's own site, because "verified partner" should be checkable. */
const PARTNERS = [
  { name: 'Digestive Disease Care', logo: logoDdc, url: 'https://digestivediseasecare.com/' },
  { name: 'Northeast Endoscopy', logo: logoNortheastEndoscopy, url: 'https://northeastendoscopyny.com/' },
  { name: 'NHP Surgery Center', logo: logoNhpSurgery, url: 'https://nhpsurgerycenter.com/' },
  { name: 'Northeast Primary Care', logo: logoNortheastPrimary, url: 'https://northeastprimarycare.com/' },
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

export function Landing() {
  // Marketing page: every CTA ends at sign-up, for signed-in and signed-out
  // visitors alike. These used to resolve against the session, which dropped a
  // logged-in visitor into the portal mid-browse — and sent an ADMIN to
  // /admin/explore, a route that does not exist.
  const exploreHref = '/signup';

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
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pt-10 pb-12 md:grid-cols-[0.88fr_1.12fr] md:pt-16 md:pb-16">
          <div>
            <p className="animate-enter mb-6 inline-flex max-w-full items-center gap-2 text-sm font-bold tracking-wide text-blue-700 uppercase sm:text-base dark:text-blue-300">
              <BadgeCheck size={17} />
              Free for students
            </p>

            <h1
              className="font-display animate-enter text-5xl leading-[1.08] font-extrabold tracking-tight text-gray-900 md:text-6xl dark:text-white"
              style={{ animationDelay: '80ms' }}
            >
              Future <CyclingWord /><br />
              Start here.
            </h1>

            <p
              className="animate-enter mt-4 text-base font-bold text-blue-600 md:text-lg dark:text-blue-400"
              style={{ animationDelay: '120ms' }}
            >
              Real clinical experiences. Verified partner sites.
            </p>

            <p
              className="font-display animate-enter mt-4 max-w-lg text-xl leading-snug font-bold tracking-tight text-gray-900 md:text-2xl dark:text-white"
              style={{ animationDelay: '140ms' }}
            >
              Healthcare shadowing shouldn&apos;t depend on{' '}
              <span className="text-blue-600 dark:text-blue-400">who you know.</span>
            </p>

            <p
              className="animate-enter mt-4 max-w-lg text-base leading-relaxed text-gray-600 dark:text-slate-300"
              style={{ animationDelay: '180ms' }}
            >
              Equal access. Real opportunity. A first step into healthcare for every student. Turn curiosity into reality and begin building tomorrow, today.
            </p>

            <ul
              className="animate-enter mt-7 flex flex-wrap gap-x-6 gap-y-3"
              style={{ animationDelay: '200ms' }}
            >
              {[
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
                className="inline-flex max-w-full items-center gap-2 rounded-2xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition-all hover:-translate-y-0.5 hover:bg-blue-700 sm:px-8 sm:py-4 sm:text-base"
              >
                <Search size={18} /> Explore Shadowing Opportunities
              </Link>
              <a
                href="#how"
                className="inline-flex items-center gap-2 rounded-2xl border border-gray-200 bg-white px-6 py-3.5 text-sm font-bold text-gray-800 transition-all hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-md dark:border-slate-700 dark:hover:shadow-white/10 dark:bg-slate-900 dark:text-slate-200"
              >
                How It Works
              </a>
            </div>
            <p
              className="animate-enter mt-3 text-sm text-gray-500 dark:text-slate-400"
              style={{ animationDelay: '260ms' }}
            >
              Explore careers, complete preparation modules, and unlock clinical experiences.
            </p>
          </div>

          {/* The student, with the journey stepping away from her: a ring node
              per step, joined by a hand-drawn navy line, cards to the right.

              The card stack is in NORMAL FLOW and sets this block's height;
              she is absolutely positioned to span exactly that. So she always
              runs from step 1 to step 4 no matter how the copy wraps, and the
              cards cannot collide the way hand-tuned percentages let them. */}
          <div className="relative">
            {/* Light-blue halo, sitting behind her head and shoulders. */}
            <span
              aria-hidden
              className="absolute top-[20%] left-[10%] aspect-square w-[80%] rounded-full bg-blue-100/70 lg:top-[10%] lg:left-[7%] lg:w-[74%] dark:bg-blue-400/70"
            />

            {/* object-top pins her head, so the frame taking a portrait to a
                tall narrow column crops her sides and hem, never her face. */}
            <img
              src={heroStudent}
              alt="A student in scrubs holding a tablet, looking ahead"
              className="absolute inset-y-0 left-0 hidden w-full object-cover object-top lg:block lg:w-[80%]"
            />

            {/* The dotted rail, threading node to node. Percentage viewBox so
                the curve keeps its shape at any column width; the four node
                centres land at ~11/37/63/89% for any card height (see below). */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden
              className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
            >
              {/* Wide: dots land at 69/75/71/66%. */}
              <path
                d="M69.2 11 C 72.5 15.3, 78 19.7, 79 24 C 80 28.3, 77.7 32.7, 75.4 37 C 73.1 41.3, 65.7 45.7, 65 50 C 64.3 54.3, 69.5 58.7, 71.2 63 C 72.9 67.3, 75.8 71.7, 75 76 C 74.2 80.3, 69.2 84.7, 66.25 89"
                fill="none"
                stroke="#f700ff"
                strokeWidth="0.55"
                strokeDasharray="1.6 2"
                strokeLinecap="round"
                className="hidden lg:block"
              />
            </svg>

            {/* Four EQUAL rows: every row is 1fr, so the node centres stay
                evenly spaced and the rail meets all four whatever the copy
                length. Each card carries its own left AND width — width is not
                derived from the offset, so pushing a card right no longer
                narrows it and the right edges stay ragged. */}
            <div className="grid grid-rows-4 gap-3 lg:gap-4">
              {HERO_STEPS.map((s, i) => (
                <div
                  key={s.n}
                  // Left edge is the zigzag; the dot rides 10% of the card's
                  // own width off it, so the rail follows from these alone.
                  className={`relative self-center ${
                    [
                      'ml-[5%] w-[90%] lg:ml-[74%] lg:w-[46%]',
                      'ml-[5%] w-[90%] lg:ml-[80%] lg:w-[46%]',
                      'ml-[5%] w-[90%] lg:ml-[76%] lg:w-[46%]',
                      'ml-[5%] w-[90%] lg:ml-[71%] lg:w-[46%]',
                    ][i]
                  }`}
                >
                  <span
                  //the blue dots bullet points ratio
                    className="animate-enter absolute top-1/2 left-[-10%] z-10 hidden h-[11px] w-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[#2E7DF6] bg-white lg:block lg:h-[18px] lg:w-[18px] lg:border-[5px] dark:bg-slate-950"
                    style={{ animationDelay: `${320 + i * 110}ms` }}
                  />
                  <div
                    className="animate-enter rounded-2xl border border-gray-100 bg-white p-4 shadow-xl shadow-slate-900/10 dark:border-slate-800 dark:bg-slate-900"
                    style={{ animationDelay: `${340 + i * 110}ms` }}
                  >
                    {/* Number, rule, icon and title on one line — the number
                        was its own row for no reason, costing a line of height
                        per card in a stack whose height sets the whole block. */}
                    <div className="flex items-center gap-2">
                      <span className="font-display text-xs font-extrabold text-blue-600 dark:text-blue-400">
                        {s.n}
                      </span>
                      <span className="text-gray-200 dark:text-slate-700">|</span>
                      <s.icon size={16} className="shrink-0 text-gray-700 dark:text-slate-300" />
                      <p className="font-display text-[15px] leading-tight font-bold text-gray-900 dark:text-white">
                        {s.title}
                      </p>
                    </div>
                    <p className="mt-2 text-base leading-relaxed text-gray-600 lg:text-sm dark:text-slate-300">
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
      <section id="about" className="py-10">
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
              <p className="mt-6 text-lg leading-relaxed text-gray-800 dark:text-slate-200">
                Most students who are curious about medicine never get to see it up close. Not because
                they lack the interest or the grades, but because shadowing has always run on personal
                connections: a parent who is a physician, a neighbor who can make a call. If you do not
                already know someone, the door never opens.
              </p>
              <p className="mt-4 text-lg leading-relaxed text-gray-800 dark:text-slate-200">
                Shadow360 exists to open those doors. We partner with real clinical practices, prepare
                students properly beforehand, and make the whole thing free, so the only thing that
                decides whether you get to see this world is that you wanted to.
              </p>
            </div>
            {/* Same size as the heading above it, and NOT pinned to one line.
                It is 74 characters against the heading's 42, so at text-4xl it
                needs about 1600px — no breakpoint here has that. Matching the
                size means accepting that it wraps. */}
            <p className="font-display mt-10 text-xl font-extrabold tracking-tight text-gray-900 sm:text-2xl lg:text-[1.75rem] xl:text-3xl dark:text-white">
              Every student deserves the opportunity to explore a future in healthcare.
            </p>
          </Reveal>
        </div>
      </section>

      {/* The one dark band on the page: a break between the mission and the
          mechanics, and the sign-up prompt for anyone already convinced. */}
      <section className="py-10">
        {/* Wider than the other sections on purpose: the headline is 58
            characters and only fits on one line if the band is given the room.
            The old max-w-xl on the heading was what forced the wrap, and
            justify-between then pushed the button to the far edge, opening the
            gap in the middle. */}
        <div className="mx-auto max-w-7xl px-6">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-[#1b1828] px-8 py-9 md:px-10">
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute -top-24 right-0 h-[320px] w-[320px] rounded-full bg-blue-600/25 blur-[100px]" />
              </div>
              <div className="relative flex flex-col items-center gap-6 text-center md:flex-row md:justify-between md:text-left">
                <div>
                  {/* nowrap only from xl: below that the band is too narrow to
                      hold the line, and forcing it would overflow rather than
                      wrap. */}
                  <h2 className="font-display text-2xl font-extrabold tracking-tight text-white xl:whitespace-nowrap">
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

      {/* Paths */}
      <section id="paths" className="py-10">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <h2 className="font-display text-center text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
              Find Your Fit
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-gray-600 dark:text-slate-300">
              Explore a career. Watch real professionals. Find shadowing opportunities.
            </p>
          </Reveal>
          {/* Between the two extremes: two per row rather than one, so each
              path gets real width without the section running down the page;
              a soft surface instead of a bordered card, so the rows read as
              deliberate objects rather than floating text; and colour confined
              to the icon rather than the headline. */}
          <div className="mx-auto mt-8 grid max-w-5xl gap-4 md:grid-cols-2">
            {CAREER_PATHS.map((p, i) => {
              return (
                <Reveal key={p.id} delay={i * 70}>
                  <Link
                    to={`/careers/${p.id}`}
                    className="group flex h-full items-start gap-5 rounded-2xl border border-transparent bg-white/70 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-gray-200 hover:bg-white hover:shadow-lg dark:bg-transparent dark:hover:border-white/10 dark:hover:bg-white/[0.05] dark:hover:shadow-white/10"
                  >
                    <img
                      src={p.image}
                      alt=""
                      className="h-14 w-14 shrink-0 transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="min-w-0">
                      <h3 className="font-display flex items-center gap-1.5 text-xl font-bold text-gray-900 dark:text-white">
                        {p.shortName}
                        {/* The only place the path's colour touches type — a
                            cue on hover, not a permanent six-colour headline. */}
                        <ArrowRight
                          size={17}
                          className={`shrink-0 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100 ${p.text}`}
                        />
                      </h3>
                      <p className="mt-1.5 text-base leading-relaxed text-gray-600 dark:text-slate-300">
                        {p.tagline}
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
      <section id="opportunities" className="py-10">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 lg:grid-cols-2">
          {/* Readiness Academy */}
          <Reveal>
            <div id="academy" className="h-full rounded-3xl border border-gray-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                The Readiness Academy
              </h2>
              <p className="mt-4 text-base leading-relaxed text-gray-600 dark:text-slate-300">
                Nine short modules and a readiness assessment get you genuinely prepared: what to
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
            </div>
          </Reveal>

          {/* Opportunities */}
          <Reveal delay={120}>
            <div className="h-full rounded-3xl border border-gray-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                Explore opportunities
              </h2>
              <p className="mt-4 text-base leading-relaxed text-gray-600 dark:text-slate-300">
                In-person shadowing at partner practices across Long Island. Real clinical settings,
                not videos or simulations.
              </p>
              <div className="mt-7 flex flex-col gap-3">
                {SAMPLE_OPPORTUNITIES.map((o) => (
                  <div
                    key={o.title}
                    className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/40"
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
                      <p className="mt-0.5 truncate text-sm text-gray-600 dark:text-slate-300">
                        {o.location}
                      </p>
                      <p className="mt-1.5 inline-flex items-center gap-1 text-[13px] font-semibold text-gray-600 dark:text-slate-300">
                        <Clock size={13} /> {o.length}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-6 text-sm leading-relaxed font-medium text-gray-600 dark:text-slate-300">
                Free for students. Applications are reviewed by the program, and completing the
                Readiness Academy does not guarantee a placement.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* How Shadow360 Works — Discover, Prepare, Apply, Shadow. */}
      <section id="how" className="py-10">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <h2 className="font-display text-center text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
              How Shadow360 Works
            </h2>
          </Reveal>
          <HowItWorksRoad />

        </div>
      </section>

      {/* Student voice */}
      <section id="stories" className="pt-3 pb-10">
        {/* No heading: the quotation mark and the attribution already say what
            this is, and a label above them was only restating it. Wider than
            the 3xl it sat in, so the quote runs long on fewer lines. */}
        <div className="mx-auto max-w-4xl px-6 text-center">
          <Reveal>
            <div className="rounded-3xl border border-gray-100 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <span className="font-display text-3xl leading-none font-extrabold text-blue-200 dark:text-blue-900">
                &ldquo;
              </span>
              <blockquote className="font-display mt-1 text-lg leading-snug font-bold tracking-tight text-gray-900 md:text-xl dark:text-white">
                This was the most eye-opening experience of my high school career. I knew I wanted to
                be an ER physician after this shift.
              </blockquote>
              <p className="mt-4 text-sm font-bold text-gray-500 dark:text-slate-400">
                Maya T., Class of 2024
              </p>
            </div>
            <Link
              to="/testimonials"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400"
            >
              Read more student stories <ArrowRight size={15} />
            </Link>
          </Reveal>

          {/* Student story video — same placeholder the app carries until the
              recorded content lands. */}
          <Reveal>
            <div className="mt-8 flex aspect-video flex-col items-center justify-center gap-2 rounded-3xl border border-gray-200 bg-gray-50 dark:border-slate-800 dark:bg-slate-900">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-600">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#ffffff" aria-hidden>
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
              <p className="text-sm font-bold text-gray-700 dark:text-slate-300">
                Why I chose shadow360: a student&apos;s story
              </p>
              <p className="text-xs font-medium text-gray-400 dark:text-slate-500">
                Video coming soon
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Parents: FAQ */}
      <section className="py-10">
        <div className="mx-auto max-w-4xl px-6">
          <Reveal>
            <Link
              to="/parent-faq"
              className="group flex items-center gap-5 rounded-3xl border border-gray-100 bg-white p-7 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:shadow-white/10"
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
                <Users size={26} />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                  Parent resources
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
                  What shadow360 is, how experiences work, consent, safety, and what you can see.
                </p>
              </div>
              <ArrowRight
                size={20}
                className="shrink-0 text-blue-600 transition-transform group-hover:translate-x-0.5 dark:text-blue-400"
              />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Partner practices — the logos behind "verified partner sites". */}
      <section id="partners" className="pt-8 pb-10">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <h2 className="font-display text-center text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
              Our Partner Practices
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-gray-600 dark:text-slate-300">
              Real medical practices where shadow360 students shadow. Tap a logo to visit them.
            </p>
          </Reveal>
          <div className="mx-auto mt-8 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PARTNERS.map((p, i) => (
              <Reveal key={p.name} delay={i * 70}>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={p.name}
                  className="flex h-28 items-center justify-center rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-gray-200 hover:shadow-lg dark:border-slate-300/20 dark:hover:shadow-white/10"
                >
                  <img
                    src={p.logo}
                    alt={`${p.name} logo`}
                    className="max-h-full max-w-full object-contain"
                    loading="lazy"
                  />
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Trust — real counts only. */}
      <section className="pt-10 pb-3">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <h2 className="font-display text-center text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
              Built for trust. Designed for impact.
            </h2>
          </Reveal>
          <div className="mt-8 grid grid-cols-2 gap-8 md:grid-cols-4">
            {TRUST_STATS.map(({ icon: Icon, value, suffix, label }, i) => (
              <Reveal key={label} delay={i * 90} className="text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
                  <Icon size={22} />
                </span>
                <p className="font-display mt-4 text-3xl font-extrabold text-gray-900 dark:text-white">
                  <CountUp value={value} suffix={suffix} />
                </p>
                <p className="mt-1 text-sm font-medium text-gray-600 dark:text-slate-300">{label}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Why shadow360 — the closing thought. */}
      <section className="py-10">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <Reveal>
            <h2 className="font-display text-3xl leading-snug font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
              Give them the opportunity to explore before they have to decide.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-gray-600 dark:text-slate-300">
              Shadow360 helps students gain real-world exposure, understand their options, and make
              more informed decisions about their future in healthcare.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-gray-600 dark:text-slate-300">
              Build the next generation of healthcare professionals without managing spreadsheets,
              emails, training modules, and shadowing logs manually.
            </p>
          </Reveal>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
