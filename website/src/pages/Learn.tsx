import {
  Award,
  BadgeCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  DoorOpen,
  GraduationCap,
  Lightbulb,
  ListChecks,
  PartyPopper,
  Rocket,
  ScrollText,
  Sparkles,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { SpotArt, StepArt } from '../components/AcademyArt';
import { Btn, Card, PageTitle, ProgressBar, SectionLabel } from '../components/ui';
import {
  ACADEMY_MODULES,
  academyModuleById,
  useAcademyProgress,
  type AcademyModule,
  type CareerGroup,
  type LessonBlock,
  type LessonTone,
  type QuizQuestion,
  type ScenarioItem,
} from '../lib/academy';
import { EXAM_MINUTES, loadResult } from '../lib/assessment';
import { useUser } from '../lib/user';

const TONES: Record<LessonTone, { text: string; bg: string; solid: string; ring: string }> = {
  blue: { text: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-950/40', solid: 'bg-blue-500', ring: 'border-blue-500' },
  emerald: { text: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/40', solid: 'bg-emerald-500', ring: 'border-emerald-500' },
  amber: { text: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/40', solid: 'bg-amber-500', ring: 'border-amber-500' },
  violet: { text: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-50 dark:bg-violet-950/40', solid: 'bg-violet-500', ring: 'border-violet-500' },
  rose: { text: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-950/40', solid: 'bg-rose-500', ring: 'border-rose-500' },
  cyan: { text: 'text-cyan-600 dark:text-cyan-400', bg: 'bg-cyan-50 dark:bg-cyan-950/40', solid: 'bg-cyan-500', ring: 'border-cyan-500' },
  indigo: { text: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-950/40', solid: 'bg-indigo-500', ring: 'border-indigo-500' },
  teal: { text: 'text-teal-600 dark:text-teal-400', bg: 'bg-teal-50 dark:bg-teal-950/40', solid: 'bg-teal-500', ring: 'border-teal-500' },
  orange: { text: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-50 dark:bg-orange-950/40', solid: 'bg-orange-500', ring: 'border-orange-500' },
  fuchsia: { text: 'text-fuchsia-600 dark:text-fuchsia-400', bg: 'bg-fuchsia-50 dark:bg-fuchsia-950/40', solid: 'bg-fuchsia-500', ring: 'border-fuchsia-500' },
};

function CareerExplorer({ groups }: { groups: CareerGroup[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-4">
      {groups.map((g, gi) => {
        const Icon = g.icon;
        const t = TONES[g.tone];
        return (
          <div key={g.label} className="overflow-hidden rounded-2xl border border-gray-100 dark:border-slate-800">
            <div className={`flex items-start gap-3 p-4 ${t.bg}`}>
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/70 dark:bg-slate-900/50 ${t.text}`}>
                <Icon size={20} />
              </span>
              <div>
                <p className="font-bold text-gray-900 dark:text-slate-100">{g.label}</p>
                <p className="text-xs leading-relaxed text-gray-600 dark:text-slate-400">{g.blurb}</p>
              </div>
            </div>
            <div className="flex flex-col gap-2 p-3">
              {g.roles.map((r, ri) => {
                const key = `${gi}-${ri}`;
                const isOpen = open === key;
                return (
                  <div key={r.name}>
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : key)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border-2 px-4 py-3 text-left text-sm font-bold transition-colors ${
                        isOpen
                          ? `${t.ring} ${t.bg} ${t.text}`
                          : 'border-gray-200 bg-gray-50 text-gray-800 hover:border-gray-300 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:border-slate-500'
                      }`}
                    >
                      {r.name}
                      <ChevronDown size={16} className={`shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="mt-2 flex flex-col gap-3 rounded-xl bg-gray-50 p-4 dark:bg-slate-800/50">
                        <p className="text-sm leading-relaxed text-gray-700 dark:text-slate-300">{r.overview}</p>
                        <div className="flex items-start gap-2">
                          <GraduationCap size={16} className={`mt-0.5 shrink-0 ${t.text}`} />
                          <div>
                            <p className="text-xs font-bold tracking-wide text-gray-400 uppercase dark:text-slate-500">Education</p>
                            <p className="text-sm text-gray-700 dark:text-slate-300">{r.education}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <ListChecks size={16} className={`mt-0.5 shrink-0 ${t.text}`} />
                          <div>
                            <p className="text-xs font-bold tracking-wide text-gray-400 uppercase dark:text-slate-500">Day to day</p>
                            <p className="text-sm text-gray-700 dark:text-slate-300">{r.duties}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Shuffle a question's options and remap `correct` to the new position.
 * Quick checks and scenarios are authored with the answer first — without
 * this, option A is always right.
 */
function shuffleOptions<T extends { options: string[]; correct: number }>(q: T): T {
  const order = q.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { ...q, options: order.map((i) => q.options[i]), correct: order.indexOf(q.correct) };
}

function ScenarioCard({ item, index, tone }: { item: ScenarioItem; index: number; tone: LessonTone }) {
  // Shuffled once per mount so the order is stable while answering.
  const [q] = useState(() => shuffleOptions(item));
  const [selected, setSelected] = useState<number | null>(null);
  const t = TONES[tone];
  const answered = selected !== null;
  const gotIt = selected === q.correct;
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <p className={`text-xs font-extrabold tracking-widest uppercase ${t.text}`}>Scenario {index + 1}</p>
      <div className={`mt-2 rounded-xl ${t.bg} p-3`}>
        <p className="text-sm leading-relaxed text-gray-700 dark:text-slate-300">{item.situation}</p>
      </div>
      <p className="mt-3 text-sm font-bold text-gray-900 dark:text-slate-100">{item.question}</p>
      <div className="mt-3 flex flex-col gap-2">
        {q.options.map((opt, idx) => {
          const isCorrect = idx === q.correct;
          const isChosen = idx === selected;
          let style =
            'border-gray-200 bg-gray-50 text-gray-700 hover:border-gray-300 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300 dark:hover:border-slate-500';
          if (answered && isCorrect) {
            style = 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300';
          } else if (answered && isChosen && !isCorrect) {
            style = 'border-red-400 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300';
          }
          return (
            <button
              key={opt}
              type="button"
              disabled={answered}
              onClick={() => setSelected(idx)}
              className={`flex items-center justify-between gap-3 rounded-xl border-2 p-3 text-left text-sm font-semibold transition-colors ${style} ${answered ? 'cursor-default' : 'cursor-pointer'}`}
            >
              {opt}
              {answered && isCorrect && <Check size={16} className="shrink-0 text-emerald-600 dark:text-emerald-400" />}
              {answered && isChosen && !isCorrect && <X size={16} className="shrink-0 text-red-500" />}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className={`mt-3 rounded-xl p-3 ${gotIt ? 'bg-emerald-50 dark:bg-emerald-950/40' : 'bg-gray-50 dark:bg-slate-800/50'}`}>
          <p className={`text-sm font-bold ${gotIt ? 'text-emerald-700 dark:text-emerald-300' : t.text}`}>
            {gotIt ? 'Exactly right.' : "Here's the thing:"}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-slate-300">{q.explanation}</p>
        </div>
      )}
    </div>
  );
}

function LessonContent({ blocks }: { blocks: LessonBlock[] }) {
  return (
    <div className="flex flex-col gap-8">
      {blocks.map((block, i) => {
        switch (block.kind) {
          case 'text':
            return (
              <div key={i}>
                {block.heading && (
                  <h2 className="font-display mb-2 text-lg font-extrabold text-gray-900 dark:text-white">
                    {block.heading}
                  </h2>
                )}
                <p className="leading-relaxed text-gray-700 dark:text-slate-300">{block.body}</p>
              </div>
            );
          case 'facts':
            return (
              <div key={i} className="grid grid-cols-3 gap-3">
                {block.items.map((f) => (
                  <div
                    key={f.label}
                    className="rounded-2xl border border-gray-100 bg-white p-4 text-center dark:border-slate-800 dark:bg-slate-900"
                  >
                    <p className="font-display text-2xl font-extrabold text-blue-600 dark:text-blue-400">{f.stat}</p>
                    <p className="mt-1 text-xs font-medium text-gray-500 dark:text-slate-400">{f.label}</p>
                  </div>
                ))}
              </div>
            );
          case 'callout': {
            const t = TONES[block.tone];
            return (
              <div key={i} className={`flex items-center gap-3 rounded-2xl border-l-4 ${t.ring} ${t.bg} p-4`}>
                {block.art ? (
                  <SpotArt name={block.art} className="h-14 w-14 shrink-0 sm:h-16 sm:w-16" />
                ) : (
                  <Lightbulb size={20} className={`mt-0.5 shrink-0 self-start ${t.text}`} />
                )}
                <div>
                  <p className={`text-sm font-bold ${t.text}`}>{block.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-slate-300">{block.body}</p>
                </div>
              </div>
            );
          }
          case 'terms': {
            const t = TONES[block.tone];
            return (
              <div key={i}>
                <h2 className="font-display font-extrabold text-gray-900 dark:text-white">{block.title}</h2>
                {block.intro && (
                  <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-slate-400">{block.intro}</p>
                )}
                <div className="mt-4 flex flex-col gap-3">
                  {block.items.map((it) => (
                    <div
                      key={it.term}
                      className="rounded-2xl border border-gray-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <p className={`text-sm font-extrabold ${t.text}`}>{it.term}</p>
                      <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-slate-300">{it.def}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          }
          case 'careers':
            return <CareerExplorer key={i} groups={block.groups} />;
          case 'rules': {
            const t = TONES[block.tone];
            return (
              <div key={i}>
                {block.art && (
                  <div className="mb-3 flex items-center gap-2">
                    <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${t.bg}`}>
                      <SpotArt name={block.art} className="h-8 w-8" />
                    </span>
                  </div>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                  <p className="mb-3 text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
                    {block.dosLabel ?? 'Always'}
                  </p>
                  <ul className="flex flex-col gap-2.5">
                    {block.dos.map((d) => (
                      <li key={d} className="flex gap-2.5 text-sm leading-relaxed text-gray-700 dark:text-slate-300">
                        <Check size={16} strokeWidth={3} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-red-200 bg-red-50/60 p-5 dark:border-red-900/60 dark:bg-red-950/30">
                  <p className="mb-3 text-sm font-extrabold text-red-700 dark:text-red-300">
                    {block.dontsLabel ?? 'Never'}
                  </p>
                  <ul className="flex flex-col gap-2.5">
                    {block.donts.map((d) => (
                      <li key={d} className="flex gap-2.5 text-sm leading-relaxed text-gray-700 dark:text-slate-300">
                        <X size={16} strokeWidth={3} className="mt-0.5 shrink-0 text-red-500" />
                        {d}
                      </li>
                    ))}
                  </ul>
                  </div>
                </div>
              </div>
            );
          }
          case 'compare': {
            const t = TONES[block.tone];
            return (
              <div key={i}>
                <h2 className="font-display font-extrabold text-gray-900 dark:text-white">{block.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-slate-400">{block.intro}</p>
                <div className="mt-4 flex flex-col gap-3">
                  {block.pairs.map((p) => (
                    <div
                      key={p.better}
                      className="overflow-hidden rounded-2xl border border-gray-100 dark:border-slate-800"
                    >
                      <div className="flex items-start gap-3 bg-gray-50 p-3.5 dark:bg-slate-800/50">
                        <span className="w-16 shrink-0 text-xs font-bold tracking-wide text-gray-400 uppercase dark:text-slate-500">
                          Instead of
                        </span>
                        <p className="text-sm text-gray-500 dark:text-slate-400">{p.worse}</p>
                      </div>
                      <div className="flex items-start gap-3 bg-white p-3.5 dark:bg-slate-900">
                        <span className={`w-16 shrink-0 text-xs font-bold tracking-wide uppercase ${t.text}`}>
                          Better
                        </span>
                        <p className="text-sm font-medium text-gray-800 dark:text-slate-200">{p.better}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          }
          case 'scenarios':
            return (
              <div key={i}>
                <h2 className="font-display font-extrabold text-gray-900 dark:text-white">{block.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-slate-400">{block.intro}</p>
                <div className="mt-4 flex flex-col gap-4">
                  {block.items.map((item, idx) => (
                    <ScenarioCard key={idx} item={item} index={idx} tone={block.tone} />
                  ))}
                </div>
              </div>
            );
          case 'journey':
            return (
              <div key={i} className="rounded-2xl border border-gray-100 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="font-display font-extrabold text-gray-900 dark:text-white">{block.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-slate-400">{block.intro}</p>
                <ol className="mt-4 flex flex-col">
                  {block.steps.map((s, si) => (
                    <li key={s.role} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                          {si + 1}
                        </span>
                        {si < block.steps.length - 1 && (
                          <span className="w-0.5 flex-1 bg-blue-100 dark:bg-blue-950" />
                        )}
                      </div>
                      <div className="pb-5">
                        <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{s.role}</p>
                        <p className="text-sm text-gray-600 dark:text-slate-400">{s.action}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            );
          case 'steps': {
            const t = TONES[block.tone];
            return (
              <div key={i}>
                <h2 className="font-display font-extrabold text-gray-900 dark:text-white">{block.title}</h2>
                {block.intro && (
                  <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-slate-400">{block.intro}</p>
                )}
                <ol className="mt-4 flex flex-col">
                  {block.steps.map((s, si) => (
                    <li key={s.label} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${t.solid}`}>
                          {si + 1}
                        </span>
                        {si < block.steps.length - 1 && (
                          <span className="w-0.5 flex-1 bg-gray-200 dark:bg-slate-700" />
                        )}
                      </div>
                      <div className="pb-5">
                        <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{s.label}</p>
                        <p className="text-sm text-gray-600 dark:text-slate-400">{s.detail}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            );
          }
          case 'visualsteps': {
            const t = TONES[block.tone];
            return (
              <div key={i}>
                <h2 className="font-display font-extrabold text-gray-900 dark:text-white">{block.title}</h2>
                {block.intro && (
                  <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-slate-400">{block.intro}</p>
                )}
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {block.steps.map((s, si) => (
                    <div
                      key={s.label}
                      className="flex flex-col gap-2 rounded-2xl border border-gray-100 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className={`relative flex aspect-square items-center justify-center rounded-xl ${t.bg}`}>
                        <span className={`absolute top-2 left-2 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white ${t.solid}`}>
                          {si + 1}
                        </span>
                        <StepArt name={s.art} className="h-[82%] w-[82%]" />
                      </div>
                      <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{s.label}</p>
                      <p className="text-xs leading-relaxed text-gray-500 dark:text-slate-400">{s.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          }
          case 'visualgrid': {
            const t = TONES[block.tone];
            return (
              <div key={i}>
                <h2 className="font-display font-extrabold text-gray-900 dark:text-white">{block.title}</h2>
                {block.intro && (
                  <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-slate-400">{block.intro}</p>
                )}
                <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
                  {block.items.map((s) => (
                    <div
                      key={s.label}
                      className="flex flex-col gap-2 rounded-2xl border border-gray-100 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className={`flex aspect-square items-center justify-center rounded-xl ${t.bg}`}>
                        <SpotArt name={s.art} className="h-[78%] w-[78%]" />
                      </div>
                      <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{s.label}</p>
                      <p className="text-xs leading-relaxed text-gray-500 dark:text-slate-400">{s.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          }
          case 'takeaways':
            return (
              <div key={i} className="rounded-2xl bg-blue-50 p-5 dark:bg-blue-950/40">
                <div className="mb-3 flex items-center gap-2">
                  <Sparkles size={16} className="text-blue-600 dark:text-blue-400" />
                  <p className="text-sm font-extrabold text-blue-700 dark:text-blue-300">Key takeaways</p>
                </div>
                <ul className="flex flex-col gap-2">
                  {block.items.map((item) => (
                    <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-gray-700 dark:text-slate-300">
                      <Check size={16} className="mt-0.5 shrink-0 text-blue-600 dark:text-blue-400" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            );
        }
      })}
    </div>
  );
}

export function Learn() {
  const { progress } = useAcademyProgress();
  const modules = ACADEMY_MODULES.filter((m) => !m.assessment);
  const assessment = ACADEMY_MODULES.find((m) => m.assessment);
  const completedCount = modules.filter((m) => progress[m.id]).length;
  const allDone = completedCount === modules.length;

  return (
    <div>
      <p className="mb-1 text-xs font-bold tracking-widest text-gray-400 uppercase dark:text-slate-500">
        Learn
      </p>
      <PageTitle
        title="Shadow360 Readiness Academy"
        sub="Nine short modules that prepare you for real shadowing, then the assessment that earns your certificate. Each module ends with a quick check, no pressure, no pass/fail."
      />

      <Card className="mb-6 flex items-center gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
          <Award size={20} />
        </span>
        <div className="flex-1">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-sm font-bold text-gray-900 dark:text-slate-100">Modules complete</span>
            <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
              {completedCount} / {modules.length}
            </span>
          </div>
          <ProgressBar pct={(completedCount / modules.length) * 100} />
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((m) => {
          const Icon = m.icon;
          const done = !!progress[m.id];
          return (
            <Link key={m.id} to={`/app/module/${m.id}`} className="block h-full">
              <Card className="flex h-full flex-col gap-0 overflow-hidden !p-0 transition-shadow hover:shadow-md">
                <div className={`flex h-24 items-center justify-center ${m.bg}`}>
                  <Icon size={34} className={m.text} />
                </div>
                <div className="flex flex-1 flex-col gap-2 p-5">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-extrabold tracking-widest uppercase ${m.text}`}>
                      Module {m.number}
                    </span>
                    {done && (
                      <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        <Check size={13} /> Done
                      </span>
                    )}
                  </div>
                  <p className="font-bold text-gray-900 dark:text-slate-100">{m.title}</p>
                  <p className="text-xs leading-relaxed text-gray-500 dark:text-slate-400">{m.objective}</p>
                  <p className="mt-auto text-xs font-semibold text-gray-400 dark:text-slate-500">
                    5-question quick check
                  </p>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      {assessment && (
        <Link to={`/app/module/${assessment.id}`} className="mt-6 block">
          <Card className="flex flex-col items-center gap-4 overflow-hidden border-emerald-200! bg-emerald-50/50! p-6 text-center transition-shadow hover:shadow-md sm:flex-row sm:text-left dark:border-emerald-900/60! dark:bg-emerald-950/20!">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-sm">
              <Award size={30} />
            </span>
            <div className="flex-1">
              <p className="text-xs font-extrabold tracking-widest text-emerald-600 uppercase dark:text-emerald-400">
                Final step
              </p>
              <p className="mt-0.5 font-bold text-gray-900 dark:text-slate-100">{assessment.title}</p>
              <p className="mt-1 text-sm text-gray-600 dark:text-slate-400">
                Pass the assessment to earn your Readiness Certificate and unlock shadowing.
              </p>
            </div>
            <span className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-white">
              {allDone ? 'Start' : 'View'} <Rocket size={15} />
            </span>
          </Card>
        </Link>
      )}
    </div>
  );
}

function QuickCheck({
  quiz,
  color,
  bg,
  solid,
  onFinish,
}: {
  quiz: QuizQuestion[];
  color: string;
  bg: string;
  solid: string;
  onFinish: (correct: number) => void;
}) {
  // Shuffle every question's options once per quiz run.
  const [shuffledQuiz] = useState(() => quiz.map(shuffleOptions));
  const [qi, setQi] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const question = shuffledQuiz[qi];
  const answered = selected !== null;
  const isLast = qi === quiz.length - 1;

  const choose = (idx: number) => {
    if (answered) return;
    setSelected(idx);
    if (idx === question.correct) setCorrectCount((c) => c + 1);
  };

  const advance = () => {
    if (isLast) {
      onFinish(correctCount);
      return;
    }
    setQi((i) => i + 1);
    setSelected(null);
  };

  return (
    <div>
      <div className="mb-4 flex items-center gap-1.5">
        {quiz.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full ${i <= qi ? solid : 'bg-gray-200 dark:bg-slate-700'}`}
          />
        ))}
      </div>
      <p className="mb-1 text-xs font-bold text-gray-400 dark:text-slate-500">
        Question {qi + 1} of {quiz.length}
      </p>
      <h3 className="text-lg leading-snug font-extrabold text-gray-900 dark:text-slate-100">{question.question}</h3>
      <div className="mt-5 flex flex-col gap-3">
        {question.options.map((opt, idx) => {
          const isCorrect = idx === question.correct;
          const isChosen = idx === selected;
          let style =
            'border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 text-gray-700 dark:text-slate-300 hover:border-gray-300 dark:hover:border-slate-500';
          if (answered && isCorrect) {
            style = 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300';
          } else if (answered && isChosen && !isCorrect) {
            style = 'border-red-400 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300';
          }
          return (
            <button
              key={opt}
              type="button"
              onClick={() => choose(idx)}
              disabled={answered}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 p-4 text-left text-sm font-semibold transition-colors ${style} ${answered ? 'cursor-default' : ''}`}
            >
              {opt}
              {answered && isCorrect && <Check size={16} className="shrink-0 text-emerald-600 dark:text-emerald-400" />}
              {answered && isChosen && !isCorrect && <X size={16} className="shrink-0 text-red-500" />}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className={`mt-5 rounded-2xl p-4 ${bg}`}>
          <p className={`text-sm font-bold ${selected === question.correct ? 'text-emerald-700 dark:text-emerald-300' : color}`}>
            {selected === question.correct ? 'Nice, that’s right!' : 'Not quite, here’s why:'}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-slate-300">{question.explanation}</p>
        </div>
      )}
      {answered && (
        <Btn label={isLast ? 'See my results' : 'Next question'} onClick={advance} className="mt-6 w-full" />
      )}
    </div>
  );
}

export function Module() {
  const { id } = useParams();
  const module = academyModuleById(id);
  if (module.assessment) return <AssessmentScreen module={module} />;
  return <ModuleLesson module={module} />;
}

function ModuleLesson({ module }: { module: AcademyModule }) {
  const navigate = useNavigate();
  const { markComplete } = useAcademyProgress();
  const [phase, setPhase] = useState<'content' | 'quiz' | 'done'>('content');
  const [score, setScore] = useState(0);
  const Icon = module.icon;

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        to="/app/learn"
        className="text-sm font-semibold text-gray-400 underline decoration-gray-300 decoration-2 underline-offset-4 transition-colors hover:text-gray-700 dark:text-slate-500 dark:decoration-slate-700 dark:hover:text-slate-300"
      >
        Back to Academy
      </Link>

      <div className={`mt-5 flex h-32 items-center justify-center rounded-3xl ${module.bg}`}>
        <Icon size={44} className={module.text} />
      </div>

      <p className={`mt-5 text-xs font-extrabold tracking-widest uppercase ${module.text}`}>
        Module {module.number}
      </p>
      <h1 className="font-display mt-1 text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl dark:text-white">
        {module.title}
      </h1>
      <p className="mt-3 leading-relaxed text-gray-600 dark:text-slate-300">{module.objective}</p>

      {phase === 'content' && (
        <>
          {module.lesson ? (
            <div className="mt-8 border-t border-gray-100 pt-8 dark:border-slate-800">
              <LessonContent blocks={module.lesson} />
            </div>
          ) : (
            <>
              <div className="mt-8 border-t border-gray-100 pt-6 dark:border-slate-800">
                <SectionLabel>What you'll cover</SectionLabel>
                <ul className="flex flex-col gap-2.5">
                  {module.topics.map((t) => (
                    <li key={t} className="flex gap-2.5 text-sm leading-relaxed text-gray-700 dark:text-slate-300">
                      <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${module.solid}`} />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 border-t border-gray-100 pt-6 dark:border-slate-800">
                <SectionLabel>Overview</SectionLabel>
                <p className="leading-relaxed text-gray-700 dark:text-slate-300">{module.summary}</p>
              </div>
            </>
          )}

          <div className="mt-8 rounded-2xl border border-gray-100 bg-gray-50 p-5 text-center dark:border-slate-800 dark:bg-slate-900/50">
            <p className="text-sm font-semibold text-gray-700 dark:text-slate-300">Done reading? Test yourself.</p>
            <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
              5 quick questions with instant feedback. No pass or fail.
            </p>
            <Btn label="Start the quick check" onClick={() => setPhase('quiz')} className="mt-4 w-full" />
          </div>
        </>
      )}

      {phase === 'quiz' && (
        <div className="mt-8 border-t border-gray-100 pt-6 dark:border-slate-800">
          <SectionLabel>Quick Check</SectionLabel>
          <QuickCheck
            quiz={module.quiz}
            color={module.text}
            bg={module.bg}
            solid={module.solid}
            onFinish={(correct) => {
              setScore(correct);
              setPhase('done');
              // Finishing the quick check IS completing the module — record it
              // right away (idempotent) so no click is required.
              markComplete(module.id);
            }}
          />
        </div>
      )}

      {phase === 'done' && (
        <Card className="mt-8 flex flex-col items-center !p-8 text-center">
          <span className={`flex h-16 w-16 items-center justify-center rounded-full ${module.bg}`}>
            <PartyPopper size={28} className={module.text} />
          </span>
          <h2 className="mt-4 text-xl font-extrabold text-gray-900 dark:text-slate-100">
            Module {module.number} complete! ✓
          </h2>
          <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">
            You got {score} of {module.quiz.length} right on the quick check. That's just for fun, there's no
            pass or fail here — your progress is saved.
          </p>
          <div className="mt-6 flex w-full flex-col gap-3">
            <Btn
              label={module.number < 9 ? `Next: Module ${module.number + 1} →` : 'Continue to the Assessment →'}
              onClick={() => navigate(`/app/module/m${module.number + 1}`)}
            />
            <Btn label="Back to Academy" variant="ghost" to="/app/learn" />
          </div>
        </Card>
      )}
    </div>
  );
}

const ASSESSMENT_STEPS = [
  { icon: CheckCircle2, text: 'Finish all nine Readiness Academy modules first.' },
  { icon: Clock, text: `You'll have ${EXAM_MINUTES} minutes on a visible timer, plenty if you've done the modules.` },
  { icon: ListChecks, text: '50 randomized multiple-choice questions, including clinical scenarios. You can revisit and change answers before submitting.' },
  { icon: Award, text: 'Score 85% or higher to pass. Full performance breakdown the moment you submit.' },
];

const ASSESSMENT_REWARDS = [
  { icon: ScrollText, title: 'Readiness Certificate', desc: 'A shareable digital certificate for your portfolio.' },
  { icon: BadgeCheck, title: 'Shadow360 Ready badge', desc: "A badge on your profile that shows you're prepared." },
  { icon: DoorOpen, title: 'Shadowing unlocked', desc: 'Automatic eligibility to apply for approved opportunities.' },
];

function AssessmentScreen({ module }: { module: AcademyModule }) {
  const navigate = useNavigate();
  const user = useUser();
  const lastResult = loadResult();
  // Certification is a server fact — show it even in a fresh browser with no
  // local result cache.
  const certified = user?.certified || (lastResult?.passed ?? false);
  const Icon = module.icon;

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        to="/app/learn"
        className="text-sm font-semibold text-gray-400 underline decoration-gray-300 decoration-2 underline-offset-4 transition-colors hover:text-gray-700 dark:text-slate-500 dark:decoration-slate-700 dark:hover:text-slate-300"
      >
        Back to Academy
      </Link>

      <div className={`mt-5 flex h-32 items-center justify-center rounded-3xl ${module.bg}`}>
        <Icon size={44} className={module.text} />
      </div>

      <p className={`mt-5 text-xs font-extrabold tracking-widest uppercase ${module.text}`}>Certification</p>
      <h1 className="font-display mt-1 text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl dark:text-white">
        {module.title}
      </h1>
      <p className="mt-3 leading-relaxed text-gray-600 dark:text-slate-300">{module.objective}</p>

      <div className="mt-8 border-t border-gray-100 pt-6 dark:border-slate-800">
        <SectionLabel>Before you start</SectionLabel>
        <ul className="flex flex-col gap-3">
          {ASSESSMENT_STEPS.map(({ icon: StepIcon, text }) => (
            <li key={text} className="flex items-start gap-3 text-sm leading-relaxed text-gray-700 dark:text-slate-300">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                <StepIcon size={15} />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8 border-t border-gray-100 pt-6 dark:border-slate-800">
        <SectionLabel>What you'll earn</SectionLabel>
        <div className="grid gap-3 sm:grid-cols-3">
          {ASSESSMENT_REWARDS.map(({ icon: RewardIcon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-gray-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                <RewardIcon size={20} />
              </span>
              <p className="mt-3 text-sm font-bold text-gray-900 dark:text-slate-100">{title}</p>
              <p className="mt-1 text-xs leading-relaxed text-gray-500 dark:text-slate-400">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {(lastResult || certified) && (
        <div className="mt-8 rounded-2xl border border-gray-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-widest text-gray-400 uppercase dark:text-slate-500">
                {lastResult ? 'Last attempt' : 'Status'}
              </p>
              <p className="mt-0.5 text-sm font-bold text-gray-900 dark:text-slate-100">
                {lastResult
                  ? `${lastResult.pct}% · ${lastResult.correct}/${lastResult.total} correct`
                  : 'Readiness Certificate earned'}
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                certified
                  ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400'
                  : 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400'
              }`}
            >
              {certified ? 'Passed' : 'Not passed yet'}
            </span>
          </div>
        </div>
      )}

      <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 text-center dark:border-emerald-900/60 dark:bg-emerald-950/30">
        <p className="text-sm font-semibold text-gray-700 dark:text-slate-300">Ready to prove it?</p>
        <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
          {EXAM_MINUTES} minutes on the clock. You can retake the assessment if you don't pass the first time.
        </p>
        <button
          type="button"
          onClick={() => navigate('/app/assessment')}
          className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3.5 text-sm font-bold text-white transition-all duration-200 hover:-translate-y-px hover:bg-emerald-600 active:translate-y-0"
        >
          <Rocket size={16} /> {lastResult || certified ? 'Retake Assessment' : 'Launch Assessment'}
        </button>
      </div>
    </div>
  );
}
