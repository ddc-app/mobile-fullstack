import { useState } from "react";
import {
  ArrowLeft, Home, BookOpen, Compass, MessageCircle, User,
  ChevronRight, Menu, Send, Lock, Star, Clock,
  Calendar, Users, CheckCircle, FileText, BarChart2,
} from "lucide-react";

type Screen =
  | "splash" | "signup" | "login"
  | "onboarding-interests" | "onboarding-career" | "onboarding-quiz"
  | "home" | "learn" | "lesson" | "quiz" | "quiz-results"
  | "explore" | "opportunity-detail" | "app-confirmation"
  | "ai-advisor" | "mentor-connect"
  | "shift-checkin" | "reflection" | "profile"
  | "admin-dashboard" | "post-slot" | "applicant-review"
  | "confirm-attendance" | "mentor-questions" | "talent-pipeline";

interface Nav {
  go: (s: Screen) => void;
  back: () => void;
}

const P = "#2563EB";
const PL = "#EFF6FF";
const G = "#10B981";
const GL = "#ECFDF5";
const AM = "#F59E0B";

// ─── Shared primitives ───────────────────────────────────────────────────────

function BottomNav({ active, nav }: { active: string; nav: Nav }) {
  const items: { id: string; icon: React.ElementType; label: string; screen: Screen }[] = [
    { id: "home", icon: Home, label: "Home", screen: "home" },
    { id: "learn", icon: BookOpen, label: "Learn", screen: "learn" },
    { id: "explore", icon: Compass, label: "Explore", screen: "explore" },
    { id: "advisor", icon: MessageCircle, label: "Advisor", screen: "ai-advisor" },
    { id: "profile", icon: User, label: "Profile", screen: "profile" },
  ];
  return (
    <div className="flex bg-white px-2 pt-2 pb-6" style={{ borderTop: "1px solid #E5E7EB" }}>
      {items.map(({ id, icon: Icon, label, screen }) => (
        <button
          key={id}
          onClick={() => nav.go(screen)}
          className="flex-1 flex flex-col items-center gap-0.5"
        >
          <Icon size={22} color={active === id ? P : "#9CA3AF"} strokeWidth={active === id ? 2.5 : 2} />
          <span style={{ fontSize: 10, color: active === id ? P : "#9CA3AF", fontWeight: active === id ? 700 : 400 }}>
            {label}
          </span>
        </button>
      ))}
    </div>
  );
}

function BackHeader({ title, nav, light }: { title: string; nav: Nav; light?: boolean }) {
  const c = light ? "white" : "#111827";
  return (
    <div
      className="flex items-center gap-3 px-4 py-4"
      style={{ borderBottom: light ? "none" : "1px solid #E5E7EB" }}
    >
      <button
        onClick={nav.back}
        className="p-2 rounded-xl"
        style={{ background: light ? "rgba(255,255,255,0.2)" : "#F3F4F6" }}
      >
        <ArrowLeft size={18} color={c} />
      </button>
      <span className="font-bold text-base" style={{ color: c }}>{title}</span>
    </div>
  );
}

function Av({ size = 44, initials, color = P }: { size?: number; initials: string; color?: string }) {
  return (
    <div
      className="rounded-full flex items-center justify-center font-bold text-white flex-shrink-0"
      style={{ width: size, height: size, background: color, fontSize: size * 0.33 }}
    >
      {initials}
    </div>
  );
}

function Tag({ label, bg = "#F3F4F6", color = "#6B7280" }: { label: string; bg?: string; color?: string }) {
  return (
    <span className="text-xs px-2.5 py-1 rounded-full font-semibold" style={{ background: bg, color }}>
      {label}
    </span>
  );
}

function Btn({ label, onClick, variant = "primary" }: { label: string; onClick?: () => void; variant?: "primary" | "secondary" | "ghost" | "danger" }) {
  const styles = {
    primary: { background: P, color: "white", border: "none" },
    secondary: { background: "white", color: "#374151", border: "1.5px solid #E5E7EB" },
    ghost: { background: "transparent", color: P, border: "none" },
    danger: { background: "#FEF2F2", color: "#DC2626", border: "none" },
  }[variant];
  return (
    <button
      onClick={onClick}
      className="w-full py-3.5 rounded-2xl font-bold text-sm"
      style={styles as React.CSSProperties}
    >
      {label}
    </button>
  );
}

function Field({ label, type = "text", placeholder }: { label: string; type?: string; placeholder?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{label}</label>
      <input
        type={type}
        placeholder={placeholder ?? label}
        className="px-4 py-3 rounded-xl text-sm outline-none"
        style={{ background: "#F3F4F6" }}
      />
    </div>
  );
}

function ProgressBar({ pct, color = P }: { pct: number; color?: string }) {
  return (
    <div className="h-2 rounded-full w-full" style={{ background: "#E5E7EB" }}>
      <div className="h-2 rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

// ─── 1. Splash ───────────────────────────────────────────────────────────────

function SplashScreen({ nav }: { nav: Nav }) {
  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex-1 flex flex-col items-center justify-center px-8 gap-6">
        <div className="w-24 h-24 rounded-3xl flex items-center justify-center shadow-lg" style={{ background: P }}>
          <Star size={44} color="white" fill="white" />
        </div>
        <div className="text-center">
          <h1 className="text-3xl font-extrabold text-gray-900">MentorConnect</h1>
          <p className="text-gray-500 mt-2 text-sm leading-relaxed">Your path to a healthcare career<br />starts here.</p>
        </div>
      </div>
      <div className="px-6 pb-10 flex flex-col gap-3">
        <Btn label="Sign Up" onClick={() => nav.go("signup")} />
        <Btn label="Log In" onClick={() => nav.go("login")} variant="secondary" />
      </div>
    </div>
  );
}

// ─── 2. Sign Up ──────────────────────────────────────────────────────────────

function SignUpScreen({ nav }: { nav: Nav }) {
  const [agreed, setAgreed] = useState(false);
  return (
    <div className="flex flex-col h-full bg-white overflow-y-auto">
      <div className="flex items-center gap-3 px-4 py-4">
        <button onClick={nav.back} className="p-2 rounded-xl" style={{ background: "#F3F4F6" }}>
          <ArrowLeft size={18} color="#111827" />
        </button>
      </div>
      <div className="px-5 pb-8 flex flex-col gap-4">
        <h1 className="text-2xl font-extrabold text-gray-900">Sign Up</h1>
        {["First Name", "Last Name", "Email", "Password", "Confirm Password", "School Name"].map(l => (
          <Field key={l} label={l} type={l.includes("Password") ? "password" : "text"} />
        ))}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Grade</label>
          <select className="px-4 py-3 rounded-xl text-sm outline-none appearance-none" style={{ background: "#F3F4F6" }}>
            <option value="">Select grade</option>
            {["9th Grade", "10th Grade", "11th Grade", "12th Grade"].map(g => <option key={g}>{g}</option>)}
          </select>
        </div>
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} className="mt-0.5 w-4 h-4 rounded" style={{ accentColor: P }} />
          <span className="text-sm text-gray-600">I agree to the <span style={{ color: P }} className="font-semibold">Terms of Service</span> and <span style={{ color: P }} className="font-semibold">Privacy Policy</span></span>
        </label>
        <Btn label="Create Account" onClick={() => nav.go("onboarding-interests")} />
        <p className="text-center text-sm text-gray-500">Already have an account?{" "}
          <span style={{ color: P }} className="font-semibold cursor-pointer" onClick={() => nav.go("login")}>Log In</span>
        </p>
      </div>
    </div>
  );
}

// ─── 3. Log In ───────────────────────────────────────────────────────────────

function LoginScreen({ nav }: { nav: Nav }) {
  return (
    <div className="flex flex-col h-full bg-white px-5 justify-center gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Log In</h1>
        <p className="text-sm text-gray-500 mt-1">Welcome back!</p>
      </div>
      <div className="flex flex-col gap-4">
        <Field label="Email" type="email" />
        <Field label="Password" type="password" />
        <p style={{ color: P }} className="text-sm font-semibold text-right -mt-1 cursor-pointer">Forgot password?</p>
      </div>
      <Btn label="Log In" onClick={() => nav.go("home")} />
      <p className="text-center text-sm text-gray-500">No account?{" "}
        <span style={{ color: P }} className="font-semibold cursor-pointer" onClick={() => nav.go("signup")}>Sign Up</span>
      </p>
    </div>
  );
}

// ─── 4. Onboarding: Interests ─────────────────────────────────────────────────

function OnboardingInterestsScreen({ nav }: { nav: Nav }) {
  const chips = ["Emergency Medicine", "Pediatrics", "Surgery", "Nursing", "Mental Health", "Research"];
  const [sel, setSel] = useState<string[]>([]);
  const toggle = (c: string) => setSel(s => s.includes(c) ? s.filter(x => x !== c) : [...s, c]);
  return (
    <div className="flex flex-col h-full bg-white px-5 pt-8 pb-8">
      <div className="flex gap-1.5 mb-6">
        {[1, 2, 3].map(i => <div key={i} className="h-1.5 flex-1 rounded-full" style={{ background: i === 1 ? P : "#E5E7EB" }} />)}
      </div>
      <p className="text-xs font-bold text-gray-400 mb-1 tracking-widest">STEP 1 OF 3</p>
      <h2 className="text-xl font-extrabold text-gray-900 mb-1">What interests you?</h2>
      <p className="text-sm text-gray-500 mb-6">Pick areas you want to explore in healthcare.</p>
      <div className="grid grid-cols-2 gap-3 flex-1">
        {chips.map(c => (
          <button
            key={c}
            onClick={() => toggle(c)}
            className="py-3 px-4 rounded-2xl text-sm font-semibold transition-all"
            style={{
              background: sel.includes(c) ? PL : "#F9FAFB",
              color: sel.includes(c) ? P : "#374151",
              border: `2px solid ${sel.includes(c) ? P : "#E5E7EB"}`,
            }}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="mt-6">
        <Btn label="Next →" onClick={() => nav.go("onboarding-career")} />
      </div>
    </div>
  );
}

// ─── 5. Onboarding: Career Openness ──────────────────────────────────────────

function OnboardingCareerScreen({ nav }: { nav: Nav }) {
  const opts = [
    { label: "I know exactly what I want", sub: "Specific role in mind" },
    { label: "General direction", sub: "Open to a few areas" },
    { label: "Still exploring", sub: "Want to learn before deciding" },
    { label: "Open to anything", sub: "Show me everything" },
  ];
  const [sel, setSel] = useState<number | null>(null);
  return (
    <div className="flex flex-col h-full bg-white px-5 pt-8 pb-8">
      <div className="flex gap-1.5 mb-6">
        {[1, 2, 3].map(i => <div key={i} className="h-1.5 flex-1 rounded-full" style={{ background: i <= 2 ? P : "#E5E7EB" }} />)}
      </div>
      <p className="text-xs font-bold text-gray-400 mb-1 tracking-widest">STEP 2 OF 3</p>
      <h2 className="text-xl font-extrabold text-gray-900 mb-1">How focused is your path?</h2>
      <p className="text-sm text-gray-500 mb-6">Helps us personalize your experience.</p>
      <div className="flex flex-col gap-3 flex-1">
        {opts.map((o, i) => (
          <button
            key={i}
            onClick={() => setSel(i)}
            className="p-4 rounded-2xl text-left transition-all"
            style={{
              background: sel === i ? PL : "#F9FAFB",
              border: `2px solid ${sel === i ? P : "#E5E7EB"}`,
            }}
          >
            <p className="font-bold text-sm" style={{ color: sel === i ? P : "#111827" }}>{o.label}</p>
            <p className="text-xs text-gray-500 mt-0.5">{o.sub}</p>
          </button>
        ))}
      </div>
      <div className="mt-6">
        <Btn label="Next →" onClick={() => nav.go("onboarding-quiz")} />
      </div>
    </div>
  );
}

// ─── 6. Onboarding: Knowledge Check ──────────────────────────────────────────

function OnboardingQuizScreen({ nav }: { nav: Nav }) {
  const qs = [
    "Have you shadowed a healthcare professional before?",
    "Do you know what a stethoscope is used for?",
    "Have you taken a biology or health class?",
    "Are you comfortable in medical settings?",
    "Do you know the difference between an RN and MD?",
  ];
  const [qi, setQi] = useState(0);
  const next = () => (qi < qs.length - 1 ? setQi(q => q + 1) : nav.go("home"));
  return (
    <div className="flex flex-col h-full bg-white px-5 pt-8 pb-8">
      <div className="flex gap-1.5 mb-3">
        {[1, 2, 3].map(i => <div key={i} className="h-1.5 flex-1 rounded-full" style={{ background: P }} />)}
      </div>
      <div className="flex gap-1 mb-6">
        {qs.map((_, i) => <div key={i} className="h-1 flex-1 rounded-full" style={{ background: i <= qi ? P : "#E5E7EB" }} />)}
      </div>
      <p className="text-xs font-bold text-gray-400 mb-1 tracking-widest">STEP 3 OF 3 · Q{qi + 1} OF {qs.length}</p>
      <div className="flex-1 flex items-center">
        <h2 className="text-xl font-extrabold text-gray-900 leading-snug">{qs[qi]}</h2>
      </div>
      <div className="flex gap-3 mt-4">
        <button onClick={next} className="flex-1 py-4 rounded-2xl font-bold text-white text-lg" style={{ background: G }}>Yes</button>
        <button onClick={next} className="flex-1 py-4 rounded-2xl font-bold text-gray-700 text-lg" style={{ border: "2px solid #E5E7EB" }}>No</button>
      </div>
    </div>
  );
}

// ─── 7. Home ─────────────────────────────────────────────────────────────────

function HomeScreen({ nav }: { nav: Nav }) {
  return (
    <div className="flex flex-col h-full" style={{ background: "#F9FAFB" }}>
      <div className="bg-white px-5 pt-12 pb-5">
        <p className="text-sm text-gray-500">Good morning,</p>
        <h2 className="text-2xl font-extrabold text-gray-900">Jordan Rivera 👋</h2>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-5">
        <div className="grid grid-cols-3 gap-3">
          {[{ label: "Hours", value: "12" }, { label: "Lessons", value: "8" }, { label: "Streak", value: "5d" }].map(s => (
            <div key={s.label} className="bg-white rounded-2xl p-3 flex flex-col items-center gap-1 shadow-sm">
              <span className="text-2xl font-extrabold" style={{ color: P }}>{s.value}</span>
              <span className="text-xs text-gray-500 font-medium">{s.label}</span>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm flex flex-col gap-3">
          <p className="font-bold text-sm text-gray-900">Your Progress</p>
          {[
            { label: "Emergency Medicine", pct: 72 },
            { label: "Patient Communication", pct: 45 },
          ].map(p => (
            <div key={p.label}>
              <div className="flex justify-between mb-1.5">
                <span className="text-xs text-gray-600 font-medium">{p.label}</span>
                <span className="text-xs font-bold" style={{ color: P }}>{p.pct}%</span>
              </div>
              <ProgressBar pct={p.pct} />
            </div>
          ))}
        </div>
        <div>
          <p className="font-bold text-sm text-gray-900 mb-3">Upcoming Opportunity</p>
          <button className="bg-white rounded-2xl p-4 shadow-sm text-left w-full" onClick={() => nav.go("opportunity-detail")}>
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="font-bold text-sm text-gray-900">ER Shadow Shift</p>
                <p className="text-xs text-gray-500">St. Mary&apos;s Medical Center</p>
              </div>
              <Tag label="Confirmed" bg={GL} color={G} />
            </div>
            <div className="flex gap-4 mt-2">
              <span className="text-xs text-gray-400 flex items-center gap-1"><Calendar size={11} /> Jul 15</span>
              <span className="text-xs text-gray-400 flex items-center gap-1"><Clock size={11} /> 9:00 AM</span>
              <span className="text-xs text-gray-400 flex items-center gap-1"><Users size={11} /> 2 spots</span>
            </div>
          </button>
        </div>
      </div>
      <BottomNav active="home" nav={nav} />
    </div>
  );
}

// ─── 8. Learn ────────────────────────────────────────────────────────────────

function LearnScreen({ nav }: { nav: Nav }) {
  const filters = ["All", "Beginner", "Intermediate", "Advanced"];
  const [active, setActive] = useState("All");
  const lessons = [
    { title: "Intro to Emergency Care", sub: "Module 1", badge: "New", bc: P, bg: PL },
    { title: "Vital Signs 101", sub: "Module 2", badge: "In Progress", bc: AM, bg: "#FFF7ED" },
    { title: "Patient Communication", sub: "Module 3", badge: "Locked", bc: "#9CA3AF", bg: "#F3F4F6" },
    { title: "Anatomy Basics", sub: "Module 4", badge: "Locked", bc: "#9CA3AF", bg: "#F3F4F6" },
    { title: "Medical Ethics", sub: "Module 5", badge: "Locked", bc: "#9CA3AF", bg: "#F3F4F6" },
  ];
  return (
    <div className="flex flex-col h-full" style={{ background: "#F9FAFB" }}>
      <div className="bg-white px-5 pt-12 pb-4">
        <h2 className="text-2xl font-extrabold text-gray-900 mb-4">Learn</h2>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {filters.map(f => (
            <button
              key={f}
              onClick={() => setActive(f)}
              className="px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap"
              style={{ background: active === f ? P : "#F3F4F6", color: active === f ? "white" : "#374151" }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3">
        {lessons.map(l => (
          <button key={l.title} onClick={() => nav.go("lesson")} className="bg-white rounded-2xl p-4 flex items-center gap-3 shadow-sm text-left">
            <div className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center" style={{ background: l.bg }}>
              <BookOpen size={18} color={l.bc} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm text-gray-900 truncate">{l.title}</p>
              <p className="text-xs text-gray-500">{l.sub}</p>
            </div>
            <Tag label={l.badge} bg={l.bg} color={l.bc} />
          </button>
        ))}
      </div>
      <BottomNav active="learn" nav={nav} />
    </div>
  );
}

// ─── 9. Lesson View ──────────────────────────────────────────────────────────

function LessonScreen({ nav }: { nav: Nav }) {
  return (
    <div className="flex flex-col h-full bg-white">
      <BackHeader title="Intro to Emergency Care" nav={nav} />
      <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-4 pb-20">
        <p className="text-sm text-gray-700 leading-relaxed">Emergency medicine is one of the most dynamic fields in healthcare. Providers must make rapid, high-stakes decisions while maintaining composure under pressure.</p>
        <div className="w-full h-36 rounded-2xl bg-gray-100 flex items-center justify-center">
          <span className="text-gray-400 text-xs font-medium">Emergency Room Overview</span>
        </div>
        <p className="text-sm text-gray-700 leading-relaxed">The emergency department (ED) serves as the frontline for acute care. From trauma patients to sudden illness, the ED handles cases requiring immediate attention.</p>
        <div className="p-4 rounded-2xl" style={{ background: PL, borderLeft: `4px solid ${P}` }}>
          <p className="text-xs font-bold mb-1" style={{ color: P }}>KEY INSIGHT</p>
          <p className="text-sm text-gray-700 leading-relaxed">About 1 in 5 Americans visits an ED each year. The average visit lasts 2.5 hours.</p>
        </div>
        <p className="text-sm text-gray-700 leading-relaxed">Roles include emergency physicians, nurses, paramedics, PAs, and support staff. Each plays a critical part in patient outcomes.</p>
        <div className="w-full h-36 rounded-2xl bg-gray-100 flex items-center justify-center">
          <span className="text-gray-400 text-xs font-medium">Healthcare Team Collaboration</span>
        </div>
        <p className="text-sm text-gray-700 leading-relaxed">As a shadowing student, you&apos;ll observe how the team communicates and prioritizes patients in real time.</p>
        <Btn label="Mark as Complete" onClick={() => nav.go("quiz")} />
      </div>
      <div className="h-1.5 bg-gray-100 absolute bottom-0 left-0 right-0">
        <div className="h-1.5 rounded-r-full" style={{ width: "65%", background: P }} />
      </div>
    </div>
  );
}

// ─── 10. Module Quiz ─────────────────────────────────────────────────────────

function QuizScreen({ nav }: { nav: Nav }) {
  const [sel, setSel] = useState<number | null>(null);
  return (
    <div className="flex flex-col h-full bg-white">
      <div className="px-5 pt-12 pb-4" style={{ borderBottom: "1px solid #E5E7EB" }}>
        <div className="flex justify-between items-center">
          <span className="text-sm font-bold text-gray-900">Emergency Care — Module 1</span>
          <Tag label="1 of 10" bg={PL} color={P} />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-6 flex flex-col gap-6">
        <h3 className="text-lg font-extrabold text-gray-900 leading-snug">What does "triage" mean in an emergency department?</h3>
        <div className="flex flex-col gap-3">
          {[
            "Sorting patients by severity of condition",
            "Cleaning and sterilizing equipment",
            "Scheduling follow-up appointments",
            "Documenting patient medical history",
          ].map((a, i) => (
            <button
              key={i}
              onClick={() => setSel(i)}
              className="p-4 rounded-2xl text-left text-sm font-semibold transition-all"
              style={{
                background: sel === i ? PL : "#F9FAFB",
                color: sel === i ? P : "#374151",
                border: `2px solid ${sel === i ? P : "#E5E7EB"}`,
              }}
            >
              {a}
            </button>
          ))}
        </div>
      </div>
      <div className="px-5 pb-10">
        <Btn label="Submit Answer" onClick={() => nav.go("quiz-results")} />
      </div>
    </div>
  );
}

// ─── 11. Quiz Results ────────────────────────────────────────────────────────

function QuizResultsScreen({ nav }: { nav: Nav }) {
  return (
    <div className="flex flex-col h-full bg-white px-5 py-12 items-center">
      <div className="w-24 h-24 rounded-full flex items-center justify-center mb-5" style={{ background: GL }}>
        <CheckCircle size={52} color={G} />
      </div>
      <h2 className="text-2xl font-extrabold text-gray-900">You Passed!</h2>
      <p className="text-5xl font-extrabold mt-2" style={{ color: P }}>90%</p>
      <p className="text-sm text-gray-500 mt-1 font-medium">9 out of 10 correct</p>
      <div className="w-full mt-6 p-4 rounded-2xl" style={{ background: PL }}>
        <p className="text-sm font-bold" style={{ color: P }}>🏆 Achievement Unlocked</p>
        <p className="text-sm text-gray-700 mt-1">Emergency Medicine — Module 1 Complete</p>
      </div>
      <div className="flex-1" />
      <div className="w-full flex flex-col gap-3">
        <Btn label="Continue Learning" onClick={() => nav.go("learn")} />
        <Btn label="Review Answers" onClick={() => nav.go("quiz")} variant="ghost" />
      </div>
    </div>
  );
}

// ─── 12. Explore ─────────────────────────────────────────────────────────────

function ExploreScreen({ nav }: { nav: Nav }) {
  const opps = [
    { title: "ER Shadow Shift", sub: "St. Mary's Medical Center", tags: ["Emergency", "In-person"], match: 95, locked: false },
    { title: "Pediatrics Observation", sub: "Children's Hospital", tags: ["Pediatrics", "Beginner"], match: 88, locked: false },
    { title: "Surgery Suite Tour", sub: "University Hospital", tags: ["Surgery", "Advanced"], match: 76, locked: false },
    { title: "Nursing Practicum", sub: "Community Health Clinic", tags: ["Nursing", "Weekly"], match: 62, locked: true },
  ];
  return (
    <div className="flex flex-col h-full" style={{ background: "#F9FAFB" }}>
      <div className="bg-white px-5 pt-12 pb-4">
        <h2 className="text-2xl font-extrabold text-gray-900 mb-3">Explore</h2>
        <div className="flex gap-2">
          <select className="flex-1 px-3 py-2 rounded-xl text-xs font-semibold outline-none appearance-none" style={{ background: "#F3F4F6" }}>
            <option>All Specialties</option>
          </select>
          <input type="date" className="flex-1 px-3 py-2 rounded-xl text-xs outline-none" style={{ background: "#F3F4F6" }} />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3">
        {opps.map(o => (
          <div key={o.title} className="relative">
            <button
              onClick={() => !o.locked && nav.go("opportunity-detail")}
              className="bg-white rounded-2xl p-4 shadow-sm text-left w-full"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-bold text-sm text-gray-900">{o.title}</p>
                  <p className="text-xs text-gray-500">{o.sub}</p>
                </div>
                <span className="text-xs font-extrabold px-2.5 py-1 rounded-full" style={{ background: PL, color: P }}>{o.match}%</span>
              </div>
              <div className="flex gap-2 flex-wrap">
                {o.tags.map(t => <Tag key={t} label={t} />)}
              </div>
            </button>
            {o.locked && (
              <div className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center gap-1.5" style={{ background: "rgba(255,255,255,0.82)", backdropFilter: "blur(2px)" }}>
                <Lock size={20} color="#6B7280" />
                <span className="text-xs font-bold text-gray-500">Complete Module 3 to unlock</span>
              </div>
            )}
          </div>
        ))}
      </div>
      <BottomNav active="explore" nav={nav} />
    </div>
  );
}

// ─── 13. Opportunity Detail ───────────────────────────────────────────────────

function OpportunityDetailScreen({ nav }: { nav: Nav }) {
  return (
    <div className="flex flex-col h-full bg-white">
      <div className="px-5 pt-10 pb-6" style={{ background: P }}>
        <BackHeader title="Opportunity" nav={nav} light />
        <h2 className="text-xl font-extrabold text-white mt-2">ER Shadow Shift</h2>
        <p className="text-sm text-blue-100 mt-1">St. Mary&apos;s Medical Center</p>
        <div className="flex gap-2 mt-3 flex-wrap">
          {["Emergency", "In-person", "4 Hours"].map(t => (
            <Tag key={t} label={t} bg="rgba(255,255,255,0.25)" color="white" />
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-5 pb-24">
        {[
          { label: "About", text: "Spend a 4-hour shift shadowing emergency medicine physicians and nurses at St. Mary's. You'll observe triage, patient assessment, and team communication in a real ED setting." },
          { label: "What You'll Learn", text: "Emergency triage protocols, patient communication techniques, how the ED team coordinates under pressure, and basic medical documentation." },
          { label: "Requirements", text: "Must have completed Modules 1 and 2. Closed-toe shoes required. Arrive 10 minutes early for orientation." },
        ].map(s => (
          <div key={s.label}>
            <p className="text-xs font-extrabold text-gray-400 mb-1.5 tracking-widest">{s.label.toUpperCase()}</p>
            <p className="text-sm text-gray-700 leading-relaxed">{s.text}</p>
          </div>
        ))}
        <div className="p-4 rounded-2xl" style={{ background: "#F9FAFB", border: "1.5px solid #E5E7EB" }}>
          <p className="text-3xl text-gray-300 leading-none">&ldquo;</p>
          <p className="text-sm italic text-gray-600 -mt-2 leading-relaxed">This was the most eye-opening experience of my high school career. I knew I wanted to be an ER physician after this shift.</p>
          <p className="text-xs font-bold text-gray-400 mt-2">— Maya T., Class of 2024</p>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 px-5 pb-8 pt-4 bg-white" style={{ borderTop: "1px solid #E5E7EB" }}>
        <Btn label="Apply Now" onClick={() => nav.go("app-confirmation")} />
      </div>
    </div>
  );
}

// ─── 14. Application Confirmation ─────────────────────────────────────────────

function AppConfirmationScreen({ nav }: { nav: Nav }) {
  return (
    <div className="flex flex-col h-full bg-white px-5 py-12">
      <div className="flex flex-col items-center mb-8">
        <div className="w-24 h-24 rounded-full flex items-center justify-center mb-5" style={{ background: GL }}>
          <CheckCircle size={52} color={G} />
        </div>
        <h2 className="text-2xl font-extrabold text-gray-900">Application Sent!</h2>
        <p className="text-sm text-gray-500 mt-2 text-center">You&apos;ll hear back within 48 hours.</p>
      </div>
      <div className="rounded-2xl overflow-hidden mb-5" style={{ border: "1.5px solid #E5E7EB" }}>
        {[
          { label: "Opportunity", value: "ER Shadow Shift" },
          { label: "Location", value: "St. Mary's Medical Center" },
          { label: "Date", value: "July 15, 2026" },
        ].map((r, i, a) => (
          <div key={r.label} className="flex justify-between px-4 py-3" style={{ borderBottom: i < a.length - 1 ? "1px solid #E5E7EB" : "none" }}>
            <span className="text-sm text-gray-500">{r.label}</span>
            <span className="text-sm font-bold text-gray-900">{r.value}</span>
          </div>
        ))}
      </div>
      <p className="text-sm text-gray-500 leading-relaxed text-center">Confirm attendance once approved. You&apos;ll receive a notification with next steps.</p>
      <div className="flex-1" />
      <Btn label="Back to Explore" onClick={() => nav.go("explore")} />
    </div>
  );
}

// ─── 15. AI Advisor ───────────────────────────────────────────────────────────

function AIAdvisorScreen({ nav }: { nav: Nav }) {
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState([
    { from: "ai", text: "Hi Jordan! I'm your AI Advisor. I'm here to help you navigate your healthcare career journey. What's on your mind?" },
    { from: "user", text: "I'm not sure if I should focus on emergency medicine or pediatrics." },
    { from: "ai", text: "Both are incredibly rewarding! Based on your interest profile, you've bookmarked both. Have you had a chance to shadow in either specialty yet?" },
  ]);
  const chips = ["What careers fit me?", "How do I prepare?", "Tell me about pediatrics"];
  const send = (text: string) => {
    if (!text.trim()) return;
    setMsgs(m => [...m, { from: "user", text }]);
    setInput("");
    setTimeout(() => setMsgs(m => [...m, { from: "ai", text: "Great question! Let me help you think through that. Based on your profile, here are some things to consider..." }]), 600);
  };
  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex items-center gap-3 px-5 pt-12 pb-4" style={{ borderBottom: "1px solid #E5E7EB" }}>
        <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: P }}>
          <Star size={18} color="white" fill="white" />
        </div>
        <div>
          <p className="font-bold text-sm text-gray-900">AI Career Advisor</p>
          <p className="text-xs font-semibold" style={{ color: G }}>● Online</p>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3">
        {msgs.map((m, i) => (
          <div key={i} className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className="max-w-[78%] px-4 py-2.5 text-sm leading-relaxed"
              style={{
                background: m.from === "user" ? P : "#F3F4F6",
                color: m.from === "user" ? "white" : "#111827",
                borderRadius: m.from === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
              }}
            >
              {m.text}
            </div>
          </div>
        ))}
      </div>
      <div className="px-5 py-2 flex gap-2 overflow-x-auto">
        {chips.map(c => (
          <button key={c} onClick={() => send(c)} className="text-xs px-3 py-1.5 rounded-full whitespace-nowrap font-semibold" style={{ background: PL, color: P }}>
            {c}
          </button>
        ))}
      </div>
      <div className="px-4 pb-2 flex items-center gap-2" style={{ borderTop: "1px solid #E5E7EB" }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && send(input)}
          placeholder="Ask anything..."
          className="flex-1 px-4 py-2.5 rounded-full text-sm outline-none"
          style={{ background: "#F3F4F6" }}
        />
        <button onClick={() => send(input)} className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: P }}>
          <Send size={15} color="white" />
        </button>
      </div>
      <BottomNav active="advisor" nav={nav} />
    </div>
  );
}

// ─── 16. Mentor Connect ───────────────────────────────────────────────────────

function MentorConnectScreen({ nav }: { nav: Nav }) {
  const mentors = [
    { name: "Dr. Priya Sharma", role: "Emergency Physician", desc: "10+ years in emergency medicine at St. Mary's. Passionate about mentoring aspiring doctors.", initials: "PS", color: P },
    { name: "James Okafor, RN", role: "Pediatric Nurse", desc: "Specialist in pediatric care, dedicated to nurturing the next generation of nurses.", initials: "JO", color: G },
    { name: "Dr. Lisa Chen", role: "Cardiothoracic Surgeon", desc: "Focused on healthcare equity and active student mentorship across the city.", initials: "LC", color: AM },
  ];
  return (
    <div className="flex flex-col h-full bg-white">
      <BackHeader title="Mentor Connect" nav={nav} />
      <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3">
        {mentors.map(m => (
          <button key={m.name} className="flex items-center gap-4 p-4 rounded-2xl bg-white text-left shadow-sm w-full" style={{ border: "1.5px solid #F3F4F6" }}>
            <Av size={54} initials={m.initials} color={m.color} />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm text-gray-900">{m.name}</p>
              <p className="text-xs font-semibold mt-0.5" style={{ color: m.color }}>{m.role}</p>
              <p className="text-xs text-gray-500 mt-1 leading-snug">{m.desc}</p>
            </div>
            <ChevronRight size={16} color="#D1D5DB" />
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── 17. Shift Check-in ───────────────────────────────────────────────────────

function ShiftCheckinScreen({ nav }: { nav: Nav }) {
  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex items-center gap-3 px-4 py-4">
        <button onClick={nav.back} className="p-2 rounded-xl" style={{ background: "#F3F4F6" }}>
          <ArrowLeft size={18} color="#111827" />
        </button>
      </div>
      <div className="px-5 flex flex-col flex-1">
        <div className="p-4 rounded-2xl mb-8" style={{ background: PL }}>
          <p className="font-bold text-sm" style={{ color: P }}>ER Shadow Shift</p>
          <p className="text-xs text-gray-600 mt-1">St. Mary&apos;s Medical Center</p>
          <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1"><Clock size={11} /> 9:00 AM – 1:00 PM · July 15, 2026</p>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <div className="w-28 h-28 rounded-full flex items-center justify-center" style={{ background: GL }}>
            <CheckCircle size={60} color={G} />
          </div>
          <h2 className="text-xl font-extrabold text-gray-900">Ready to check in?</h2>
          <p className="text-sm text-gray-500 text-center">Make sure you&apos;re physically at the facility before confirming.</p>
        </div>
        <button
          onClick={() => nav.go("reflection")}
          className="w-full py-4 rounded-2xl font-bold text-white text-base mb-10"
          style={{ background: G }}
        >
          Check In
        </button>
      </div>
    </div>
  );
}

// ─── 18. Post-Shift Reflection ────────────────────────────────────────────────

function ReflectionScreen({ nav }: { nav: Nav }) {
  const [text, setText] = useState("");
  const max = 500;
  return (
    <div className="flex flex-col h-full bg-white">
      <BackHeader title="Post-Shift Reflection" nav={nav} />
      <div className="flex-1 flex flex-col px-5 py-4 gap-4 overflow-y-auto">
        <div className="p-3 rounded-xl" style={{ background: "#F9FAFB", border: "1px solid #E5E7EB" }}>
          <p className="text-xs font-semibold text-gray-600">ER Shadow Shift · July 15, 2026 · 4 hrs</p>
        </div>
        <p className="text-sm font-bold text-gray-900">What did you observe, learn, or find surprising today?</p>
        <div className="flex-1 flex flex-col">
          <textarea
            value={text}
            onChange={e => setText(e.target.value.slice(0, max))}
            placeholder="Write your reflection here..."
            className="flex-1 px-4 py-3 rounded-2xl text-sm outline-none resize-none min-h-[200px]"
            style={{ background: "#F9FAFB", border: "1.5px solid #E5E7EB" }}
          />
          <p className="text-xs text-gray-400 text-right mt-1.5 font-medium">{text.length}/{max}</p>
        </div>
      </div>
      <div className="px-5 pb-8 pt-3" style={{ borderTop: "1px solid #E5E7EB" }}>
        <Btn label="Submit Reflection" onClick={() => nav.go("home")} />
      </div>
    </div>
  );
}

// ─── 19. Profile & Portfolio ──────────────────────────────────────────────────

function ProfileScreen({ nav }: { nav: Nav }) {
  return (
    <div className="flex flex-col h-full" style={{ background: "#F9FAFB" }}>
      <div className="bg-white px-5 pt-12 pb-5 flex flex-col items-center">
        <Av size={76} initials="JR" color={P} />
        <h2 className="text-xl font-extrabold text-gray-900 mt-3">Jordan Rivera</h2>
        <p className="text-sm text-gray-500 font-medium">11th Grade · Lincoln High School</p>
        <div className="flex gap-10 mt-4">
          {[{ label: "Hours", v: "12" }, { label: "Shifts", v: "3" }, { label: "Modules", v: "8" }].map(s => (
            <div key={s.label} className="flex flex-col items-center">
              <span className="font-extrabold text-2xl text-gray-900">{s.v}</span>
              <span className="text-xs text-gray-500 font-medium">{s.label}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-2 mt-3 flex-wrap justify-center">
          {["Emergency Med", "Pediatrics", "First Aid"].map(b => <Tag key={b} label={b} bg={PL} color={P} />)}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-4">
        <div>
          <p className="font-bold text-sm text-gray-900 mb-2">Experience</p>
          {[
            { title: "ER Shadow Shift", date: "Jun 20, 2026", hours: "4 hrs" },
            { title: "Pediatrics Observation", date: "May 10, 2026", hours: "3 hrs" },
            { title: "Anatomy Seminar", date: "Apr 5, 2026", hours: "2 hrs" },
          ].map(e => (
            <div key={e.title} className="flex items-center gap-3 bg-white rounded-2xl p-3 mb-2 shadow-sm">
              <CheckCircle size={16} color={G} />
              <div className="flex-1">
                <p className="text-sm font-bold text-gray-900">{e.title}</p>
                <p className="text-xs text-gray-500">{e.date} · {e.hours}</p>
              </div>
            </div>
          ))}
        </div>
        <div>
          <p className="font-bold text-sm text-gray-900 mb-2">Completed Modules</p>
          <div className="flex flex-wrap gap-2">
            {["EM Module 1", "Vital Signs", "Ethics 101"].map(m => <Tag key={m} label={m} bg={GL} color={G} />)}
          </div>
        </div>
        <div>
          <div className="flex justify-between mb-1.5">
            <p className="text-sm font-bold text-gray-900">Healthcare Track Progress</p>
            <span className="text-xs font-bold" style={{ color: P }}>60%</span>
          </div>
          <ProgressBar pct={60} />
        </div>
        <div className="flex flex-col gap-3 pb-2">
          <Btn label="Download Portfolio" />
          <Btn label="Edit Profile" variant="secondary" />
        </div>
      </div>
      <BottomNav active="profile" nav={nav} />
    </div>
  );
}

// ─── 20. Admin Dashboard ──────────────────────────────────────────────────────

function AdminDashboardScreen({ nav }: { nav: Nav }) {
  return (
    <div className="flex flex-col h-full" style={{ background: "#F9FAFB" }}>
      <div className="bg-white px-5 pt-12 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button className="p-2 rounded-xl" style={{ background: "#F3F4F6" }}><Menu size={18} color="#111827" /></button>
          <h2 className="text-xl font-extrabold text-gray-900">Admin</h2>
        </div>
        <button onClick={() => nav.go("post-slot")} className="px-3 py-1.5 rounded-xl text-xs font-bold text-white" style={{ background: P }}>+ Post Slot</button>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-5">
        <div className="grid grid-cols-3 gap-3">
          {[{ label: "Applicants", v: "24" }, { label: "Open Slots", v: "6" }, { label: "This Week", v: "3" }].map(s => (
            <div key={s.label} className="bg-white rounded-2xl p-3 flex flex-col items-center shadow-sm">
              <span className="text-2xl font-extrabold" style={{ color: P }}>{s.v}</span>
              <span className="text-xs text-gray-500 font-medium">{s.label}</span>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <p className="px-4 py-3 font-bold text-sm text-gray-900" style={{ borderBottom: "1px solid #E5E7EB" }}>Action Needed</p>
          {[
            { title: "Maya Thompson applied", sub: "ER Shadow Shift · Review required" },
            { title: "Shift confirmation pending", sub: "James Wu · Jul 15" },
            { title: "Reflection submitted", sub: "Priya Patel · needs review" },
          ].map((r, i) => (
            <button
              key={i}
              onClick={() => nav.go("applicant-review")}
              className="flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-gray-50"
              style={{ borderBottom: i < 2 ? "1px solid #E5E7EB" : "none" }}
            >
              <div className="flex-1">
                <p className="text-sm font-bold text-gray-900">{r.title}</p>
                <p className="text-xs text-gray-500">{r.sub}</p>
              </div>
              <ChevronRight size={16} color="#D1D5DB" />
            </button>
          ))}
        </div>
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <p className="px-4 py-3 font-bold text-sm text-gray-900" style={{ borderBottom: "1px solid #E5E7EB" }}>Upcoming Shifts</p>
          {[
            { title: "ER Shadow Shift", info: "Jul 15 · 9 AM · 2 students", screen: "confirm-attendance" as Screen },
            { title: "Pediatrics Observation", info: "Jul 18 · 1 PM · 1 student", screen: "confirm-attendance" as Screen },
            { title: "Surgery Tour", info: "Jul 22 · 10 AM · 3 students", screen: "confirm-attendance" as Screen },
          ].map((r, i) => (
            <div key={i} className="flex items-center justify-between px-4 py-3" style={{ borderBottom: i < 2 ? "1px solid #E5E7EB" : "none" }}>
              <div>
                <p className="text-sm font-bold text-gray-900">{r.title}</p>
                <p className="text-xs text-gray-500">{r.info}</p>
              </div>
              <button onClick={() => nav.go(r.screen)} className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: PL, color: P }}>Confirm</button>
            </div>
          ))}
        </div>
        <div className="flex gap-3">
          <button onClick={() => nav.go("mentor-questions")} className="flex-1 py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2" style={{ background: "white", border: "1.5px solid #E5E7EB", color: "#374151" }}>
            <FileText size={15} /> Questions
          </button>
          <button onClick={() => nav.go("talent-pipeline")} className="flex-1 py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2" style={{ background: "white", border: "1.5px solid #E5E7EB", color: "#374151" }}>
            <BarChart2 size={15} /> Pipeline
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── 21. Post a Slot ─────────────────────────────────────────────────────────

function PostSlotScreen({ nav }: { nav: Nav }) {
  return (
    <div className="flex flex-col h-full bg-white">
      <BackHeader title="Post a Slot" nav={nav} />
      <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-4">
        <Field label="Opportunity Title" />
        <Field label="Date" type="date" />
        <div className="flex gap-3">
          {["Start Time", "End Time"].map(f => (
            <div key={f} className="flex-1 flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{f}</label>
              <input type="time" className="px-3 py-3 rounded-xl text-sm outline-none" style={{ background: "#F3F4F6" }} />
            </div>
          ))}
        </div>
        <Field label="Max Students" type="number" placeholder="e.g. 3" />
        {["Specialty", "Location"].map(f => (
          <div key={f} className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{f}</label>
            <select className="px-4 py-3 rounded-xl text-sm outline-none appearance-none" style={{ background: "#F3F4F6" }}>
              <option>Select {f}</option>
            </select>
          </div>
        ))}
        {["Description", "Student Requirements"].map(f => (
          <div key={f} className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{f}</label>
            <textarea rows={3} placeholder={f} className="px-4 py-3 rounded-xl text-sm outline-none resize-none" style={{ background: "#F3F4F6" }} />
          </div>
        ))}
        <div className="flex flex-col gap-3 pb-4 mt-2">
          <Btn label="Save as Draft" variant="secondary" />
          <Btn label="Publish" onClick={() => nav.go("admin-dashboard")} />
        </div>
      </div>
    </div>
  );
}

// ─── 22. Applicant Review ─────────────────────────────────────────────────────

function ApplicantReviewScreen({ nav }: { nav: Nav }) {
  return (
    <div className="flex flex-col h-full bg-white">
      <BackHeader title="Applicant Review" nav={nav} />
      <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-5">
        <div className="flex items-center gap-4 p-4 rounded-2xl" style={{ background: "#F9FAFB", border: "1.5px solid #E5E7EB" }}>
          <Av size={52} initials="MT" color={AM} />
          <div className="flex-1">
            <p className="font-bold text-gray-900">Maya Thompson</p>
            <p className="text-xs text-gray-500 font-medium">10th Grade · Westside High</p>
          </div>
          <Tag label="Score: 87" bg={PL} color={P} />
        </div>
        {[
          { label: "Personal Statement", text: "I've always been drawn to emergency medicine because of its fast-paced environment and the direct impact it has on patients' lives. This shadowing experience will help me understand what that path looks like." },
          { label: "Relevant Experience", text: "Volunteered at a local hospital for 6 months. Completed CPR certification. Participated in health science club for 2 years." },
          { label: "Why This Opportunity", text: "St. Mary's has an excellent reputation for student mentorship and I'm eager to learn from the emergency team specifically." },
        ].map(s => (
          <div key={s.label}>
            <p className="text-xs font-extrabold text-gray-400 uppercase tracking-widest mb-1.5">{s.label}</p>
            <p className="text-sm text-gray-700 leading-relaxed">{s.text}</p>
          </div>
        ))}
      </div>
      <div className="px-5 pb-10 pt-3 flex gap-3" style={{ borderTop: "1px solid #E5E7EB" }}>
        <Btn label="Decline" onClick={nav.back} variant="danger" />
        <Btn label="Approve" onClick={() => nav.go("admin-dashboard")} />
      </div>
    </div>
  );
}

// ─── 23. Confirm Attendance ───────────────────────────────────────────────────

function ConfirmAttendanceScreen({ nav }: { nav: Nav }) {
  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex items-center gap-3 px-4 py-4">
        <button onClick={nav.back} className="p-2 rounded-xl" style={{ background: "#F3F4F6" }}>
          <ArrowLeft size={18} color="#111827" />
        </button>
      </div>
      <div className="px-5 flex flex-col flex-1">
        <div className="p-4 rounded-2xl mb-5" style={{ background: PL }}>
          <p className="font-bold text-sm" style={{ color: P }}>ER Shadow Shift</p>
          <p className="text-xs text-gray-600 mt-1">St. Mary&apos;s Medical Center · Jul 15, 9:00 AM</p>
        </div>
        <p className="text-xs font-extrabold text-gray-400 uppercase tracking-widest mb-3">Student</p>
        <div className="flex items-center gap-3 p-4 rounded-2xl" style={{ background: "#F9FAFB", border: "1.5px solid #E5E7EB" }}>
          <Av size={44} initials="MT" color={AM} />
          <div>
            <p className="font-bold text-sm text-gray-900">Maya Thompson</p>
            <p className="text-xs text-gray-500">10th Grade · Westside High</p>
          </div>
        </div>
        <div className="flex-1 flex items-end pb-10">
          <button
            onClick={() => nav.go("admin-dashboard")}
            className="w-full py-4 rounded-2xl font-bold text-white text-base"
            style={{ background: G }}
          >
            Confirm Attendance
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── 24. Mentor Questions ─────────────────────────────────────────────────────

function MentorQuestionsScreen({ nav }: { nav: Nav }) {
  const qs = [
    { name: "Jordan Rivera", preview: "What's a typical day like for an ER physician?", time: "2h ago", status: "New", color: P },
    { name: "Carlos Vega", preview: "Do I need research experience before applying to med school?", time: "5h ago", status: "New", color: G },
    { name: "Aisha Williams", preview: "How do I decide between NP and MD?", time: "1d ago", status: "Replied", color: AM },
    { name: "Sam Park", preview: "What specialties offer the best work-life balance?", time: "2d ago", status: "Replied", color: "#8B5CF6" },
  ];
  return (
    <div className="flex flex-col h-full bg-white">
      <BackHeader title="Student Questions" nav={nav} />
      <div className="flex-1 overflow-y-auto">
        {qs.map((q, i) => (
          <button key={i} className="flex items-center gap-3 w-full px-5 py-4 text-left hover:bg-gray-50" style={{ borderBottom: "1px solid #F3F4F6" }}>
            <Av size={42} initials={q.name.split(" ").map(n => n[0]).join("")} color={q.color} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-900">{q.name}</p>
              <p className="text-xs text-gray-500 truncate">{q.preview}</p>
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <span className="text-xs text-gray-400 font-medium">{q.time}</span>
              <Tag label={q.status} bg={q.status === "New" ? PL : "#F3F4F6"} color={q.status === "New" ? P : "#9CA3AF"} />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── 25. Talent Pipeline ──────────────────────────────────────────────────────

function TalentPipelineScreen({ nav }: { nav: Nav }) {
  const students = [
    { name: "Jordan Rivera", year: "2027", hours: 12, tags: ["Emergency", "Pediatrics"], color: P },
    { name: "Maya Thompson", year: "2028", hours: 8, tags: ["Surgery"], color: AM },
    { name: "Carlos Vega", year: "2027", hours: 15, tags: ["Research", "Internal Med"], color: G },
    { name: "Aisha Williams", year: "2026", hours: 20, tags: ["Nursing", "Mental Health"], color: "#8B5CF6" },
    { name: "Sam Park", year: "2028", hours: 5, tags: ["Pediatrics"], color: "#EC4899" },
  ];
  return (
    <div className="flex flex-col h-full bg-white">
      <BackHeader title="Talent Pipeline" nav={nav} />
      <div className="px-5 py-3 flex gap-2" style={{ borderBottom: "1px solid #E5E7EB" }}>
        {["Graduation Year", "Specialty"].map(f => (
          <select key={f} className="flex-1 px-3 py-2 rounded-xl text-xs font-semibold outline-none appearance-none" style={{ background: "#F3F4F6" }}>
            <option>{f}</option>
          </select>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto">
        {students.map((s, i) => (
          <div key={i} className="flex items-center gap-3 px-5 py-3.5" style={{ borderBottom: "1px solid #F3F4F6" }}>
            <Av size={40} initials={s.name.split(" ").map(n => n[0]).join("")} color={s.color} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-sm font-bold text-gray-900">{s.name}</p>
                <span className="text-xs font-semibold text-gray-400">'{s.year.slice(2)}</span>
                <span className="text-xs font-bold" style={{ color: P }}>{s.hours}h</span>
              </div>
              <div className="flex gap-1.5 flex-wrap">
                {s.tags.map(t => <Tag key={t} label={t} />)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Screen Navigator Drawer ──────────────────────────────────────────────────

const ALL_SCREENS: { id: Screen; label: string; group: string }[] = [
  { id: "splash", label: "1. Splash", group: "Auth" },
  { id: "signup", label: "2. Sign Up", group: "Auth" },
  { id: "login", label: "3. Log In", group: "Auth" },
  { id: "onboarding-interests", label: "4. Interests", group: "Onboarding" },
  { id: "onboarding-career", label: "5. Career Openness", group: "Onboarding" },
  { id: "onboarding-quiz", label: "6. Knowledge Check", group: "Onboarding" },
  { id: "home", label: "7. Home", group: "Student" },
  { id: "learn", label: "8. Learn", group: "Student" },
  { id: "lesson", label: "9. Lesson View", group: "Student" },
  { id: "quiz", label: "10. Module Quiz", group: "Student" },
  { id: "quiz-results", label: "11. Quiz Results", group: "Student" },
  { id: "explore", label: "12. Explore", group: "Student" },
  { id: "opportunity-detail", label: "13. Opportunity Detail", group: "Student" },
  { id: "app-confirmation", label: "14. App Confirmation", group: "Student" },
  { id: "ai-advisor", label: "15. AI Advisor", group: "Student" },
  { id: "mentor-connect", label: "16. Mentor Connect", group: "Student" },
  { id: "shift-checkin", label: "17. Shift Check-in", group: "Student" },
  { id: "reflection", label: "18. Post-Shift Reflection", group: "Student" },
  { id: "profile", label: "19. Profile & Portfolio", group: "Student" },
  { id: "admin-dashboard", label: "20. Admin Dashboard", group: "Admin" },
  { id: "post-slot", label: "21. Post a Slot", group: "Admin" },
  { id: "applicant-review", label: "22. Applicant Review", group: "Admin" },
  { id: "confirm-attendance", label: "23. Confirm Attendance", group: "Admin" },
  { id: "mentor-questions", label: "24. Mentor Questions", group: "Admin" },
  { id: "talent-pipeline", label: "25. Talent Pipeline", group: "Admin" },
];

function ScreenNav({ current, onSelect, onClose }: { current: Screen; onSelect: (s: Screen) => void; onClose: () => void }) {
  const groups = ["Auth", "Onboarding", "Student", "Admin"];
  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: "1px solid #E5E7EB" }}>
        <span className="font-bold text-sm text-gray-900">All Screens</span>
        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100">
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24"><path stroke="#374151" strokeWidth="2.5" strokeLinecap="round" d="M6 6l12 12M6 18L18 6" /></svg>
        </button>
      </div>
      <div className="flex-1 overflow-y-auto py-2">
        {groups.map(g => (
          <div key={g}>
            <p className="px-4 pt-3 pb-1 text-xs font-extrabold text-gray-400 uppercase tracking-widest">{g}</p>
            {ALL_SCREENS.filter(s => s.group === g).map(s => (
              <button
                key={s.id}
                onClick={() => { onSelect(s.id); onClose(); }}
                className="w-full text-left px-4 py-2 text-sm font-medium hover:bg-gray-50"
                style={{ color: current === s.id ? P : "#374151", fontWeight: current === s.id ? 700 : 500 }}
              >
                {s.label}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── App ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [history, setHistory] = useState<Screen[]>(["splash"]);
  const [navOpen, setNavOpen] = useState(false);
  const current = history[history.length - 1];

  const nav: Nav = {
    go: (s: Screen) => setHistory(h => [...h, s]),
    back: () => setHistory(h => h.length > 1 ? h.slice(0, -1) : h),
  };

  const screenMap: Record<Screen, React.ReactElement> = {
    "splash": <SplashScreen nav={nav} />,
    "signup": <SignUpScreen nav={nav} />,
    "login": <LoginScreen nav={nav} />,
    "onboarding-interests": <OnboardingInterestsScreen nav={nav} />,
    "onboarding-career": <OnboardingCareerScreen nav={nav} />,
    "onboarding-quiz": <OnboardingQuizScreen nav={nav} />,
    "home": <HomeScreen nav={nav} />,
    "learn": <LearnScreen nav={nav} />,
    "lesson": <LessonScreen nav={nav} />,
    "quiz": <QuizScreen nav={nav} />,
    "quiz-results": <QuizResultsScreen nav={nav} />,
    "explore": <ExploreScreen nav={nav} />,
    "opportunity-detail": <OpportunityDetailScreen nav={nav} />,
    "app-confirmation": <AppConfirmationScreen nav={nav} />,
    "ai-advisor": <AIAdvisorScreen nav={nav} />,
    "mentor-connect": <MentorConnectScreen nav={nav} />,
    "shift-checkin": <ShiftCheckinScreen nav={nav} />,
    "reflection": <ReflectionScreen nav={nav} />,
    "profile": <ProfileScreen nav={nav} />,
    "admin-dashboard": <AdminDashboardScreen nav={nav} />,
    "post-slot": <PostSlotScreen nav={nav} />,
    "applicant-review": <ApplicantReviewScreen nav={nav} />,
    "confirm-attendance": <ConfirmAttendanceScreen nav={nav} />,
    "mentor-questions": <MentorQuestionsScreen nav={nav} />,
    "talent-pipeline": <TalentPipelineScreen nav={nav} />,
  };

  const currentLabel = ALL_SCREENS.find(s => s.id === current)?.label ?? "";

  return (
    <div className="size-full flex flex-col items-center justify-center" style={{ background: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 50%, #3b82f6 100%)" }}>
      {/* Screen label pill */}
      <div className="mb-4 flex items-center gap-2">
        <button
          onClick={() => setNavOpen(true)}
          className="px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5"
          style={{ background: "rgba(255,255,255,0.18)", color: "white", backdropFilter: "blur(8px)" }}
        >
          <svg width="12" height="12" fill="none" viewBox="0 0 24 24"><path stroke="white" strokeWidth="2.5" strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
          {currentLabel}
        </button>
      </div>

      {/* Phone frame */}
      <div
        className="relative overflow-hidden shadow-2xl"
        style={{
          width: 390,
          height: 780,
          borderRadius: 44,
          background: "white",
          boxShadow: "0 40px 80px rgba(0,0,0,0.4), 0 0 0 8px rgba(255,255,255,0.12)",
        }}
      >
        {/* Status bar */}
        <div className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between px-7 pt-3 pb-0 pointer-events-none" style={{ height: 40 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: current === "opportunity-detail" ? "white" : "#111827" }}>9:41</span>
          <div className="flex items-center gap-1.5">
            <div className="flex gap-0.5 items-end h-3">
              {[3, 5, 7, 9].map((h, i) => (
                <div key={i} className="w-1 rounded-sm" style={{ height: h, background: current === "opportunity-detail" ? "white" : "#111827", opacity: 0.6 + i * 0.13 }} />
              ))}
            </div>
            <div className="w-5 h-3 rounded-sm border-2 flex items-center px-0.5" style={{ borderColor: current === "opportunity-detail" ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.4)" }}>
              <div className="h-1.5 rounded-sm flex-1" style={{ background: current === "opportunity-detail" ? "white" : "#111827", opacity: 0.7 }} />
            </div>
          </div>
        </div>

        {/* Screen content */}
        <div className="absolute inset-0 overflow-hidden">
          {screenMap[current]}
        </div>

        {/* Nav drawer overlay */}
        {navOpen && (
          <div className="absolute inset-0 z-[100]" style={{ background: "rgba(0,0,0,0.4)" }} onClick={() => setNavOpen(false)}>
            <div
              className="absolute right-0 top-0 bottom-0 w-64 shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <ScreenNav
                current={current}
                onSelect={s => { setHistory([s]); }}
                onClose={() => setNavOpen(false)}
              />
            </div>
          </div>
        )}
      </div>

      <p className="mt-4 text-xs font-medium" style={{ color: "rgba(255,255,255,0.5)" }}>
        Tap the pill above to jump between screens
      </p>
    </div>
  );
}
