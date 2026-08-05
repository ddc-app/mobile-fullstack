/**
 * Native renderer for Readiness Academy lesson blocks.
 * Mirrors the web renderer in website/src/pages/Learn.tsx (LessonContent).
 */
import {
  Check,
  ChevronDown,
  GraduationCap,
  Lightbulb,
  ListChecks,
  Sparkles,
  X,
} from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { SpotArt, StepArt } from '@/components/academy-art';
import { TONE_HEX, TONES, type CareerGroup, type LessonBlock, type LessonTone, type ScenarioItem } from '@/constants/academy';

// ─── Careers explorer (Module 1) ─────────────────────────────────────────────

function CareerExplorer({ groups }: { groups: CareerGroup[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <View className="gap-3.5">
      {groups.map((g, gi) => {
        const Icon = g.icon;
        const t = TONES[g.tone];
        return (
          <View
            key={g.label}
            className="overflow-hidden rounded-2xl border border-gray-100 bg-white dark:border-slate-800 dark:bg-slate-900"
          >
            <View className={`flex-row items-start gap-2.5 p-3.5 ${t.bg}`}>
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-white/70 dark:bg-slate-900/50">
                <Icon size={20} color={TONE_HEX[g.tone]} />
              </View>
              <View className="flex-1">
                <Text className="font-bold text-gray-900 dark:text-slate-100">{g.label}</Text>
                <Text className="text-xs leading-relaxed text-gray-600 dark:text-slate-400">{g.blurb}</Text>
              </View>
            </View>
            <View className="gap-2 p-2.5">
              {g.roles.map((r, ri) => {
                const key = `${gi}-${ri}`;
                const isOpen = open === key;
                return (
                  <View key={r.name}>
                    <Pressable
                      onPress={() => setOpen(isOpen ? null : key)}
                      className={`flex-row items-center justify-between gap-2 rounded-xl border-2 px-3.5 py-3 ${
                        isOpen ? `${t.ring} ${t.bg}` : 'border-gray-200 bg-gray-50 dark:border-slate-700 dark:bg-slate-800/50'
                      }`}
                    >
                      <Text className={`flex-1 text-sm font-bold ${isOpen ? t.text : 'text-gray-700 dark:text-slate-300'}`}>
                        {r.name}
                      </Text>
                      <ChevronDown size={16} color={isOpen ? TONE_HEX[g.tone] : '#9ca3af'} />
                    </Pressable>
                    {isOpen && (
                      <View className="mt-2 gap-2.5 rounded-xl bg-gray-50 p-3.5 dark:bg-slate-800/50">
                        <Text className="text-sm leading-relaxed text-gray-700 dark:text-slate-300">{r.overview}</Text>
                        <View className="flex-row items-start gap-2">
                          <GraduationCap size={16} color={TONE_HEX[g.tone]} />
                          <View className="flex-1">
                            <Text className="text-xs font-bold tracking-wide text-gray-400 uppercase dark:text-slate-500">
                              Education
                            </Text>
                            <Text className="text-sm text-gray-700 dark:text-slate-300">{r.education}</Text>
                          </View>
                        </View>
                        <View className="flex-row items-start gap-2">
                          <ListChecks size={16} color={TONE_HEX[g.tone]} />
                          <View className="flex-1">
                            <Text className="text-xs font-bold tracking-wide text-gray-400 uppercase dark:text-slate-500">
                              Day to day
                            </Text>
                            <Text className="text-sm text-gray-700 dark:text-slate-300">{r.duties}</Text>
                          </View>
                        </View>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        );
      })}
    </View>
  );
}

// ─── Interactive scenario card ───────────────────────────────────────────────

function ScenarioCard({ item, index, tone }: { item: ScenarioItem; index: number; tone: LessonTone }) {
  const [selected, setSelected] = useState<number | null>(null);
  const t = TONES[tone];
  const answered = selected !== null;
  const gotIt = selected === item.correct;
  return (
    <View className="rounded-2xl border border-gray-100 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <Text className={`text-xs font-extrabold tracking-widest uppercase ${t.text}`}>Scenario {index + 1}</Text>
      <View className={`mt-2 rounded-xl ${t.bg} p-3`}>
        <Text className="text-sm leading-relaxed text-gray-700 dark:text-slate-300">{item.situation}</Text>
      </View>
      <Text className="mt-3 text-sm font-bold text-gray-900 dark:text-slate-100">{item.question}</Text>
      <View className="mt-3 gap-2">
        {item.options.map((opt, idx) => {
          const isCorrect = idx === item.correct;
          const isChosen = idx === selected;
          let cls =
            'border-gray-200 bg-gray-50 dark:border-slate-700 dark:bg-slate-800/50';
          let textCls = 'text-gray-700 dark:text-slate-300';
          if (answered && isCorrect) {
            cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40';
            textCls = 'text-emerald-700 dark:text-emerald-300';
          } else if (answered && isChosen && !isCorrect) {
            cls = 'border-red-400 bg-red-50 dark:bg-red-950/40';
            textCls = 'text-red-700 dark:text-red-300';
          }
          return (
            <Pressable
              key={opt}
              disabled={answered}
              onPress={() => setSelected(idx)}
              className={`flex-row items-center justify-between gap-3 rounded-xl border-2 p-3 ${cls}`}
            >
              <Text className={`flex-1 text-sm font-semibold ${textCls}`}>{opt}</Text>
              {answered && isCorrect && <Check size={16} color="#059669" strokeWidth={3} />}
              {answered && isChosen && !isCorrect && <X size={16} color="#ef4444" strokeWidth={3} />}
            </Pressable>
          );
        })}
      </View>
      {answered && (
        <View className={`mt-3 rounded-xl p-3 ${gotIt ? 'bg-emerald-50 dark:bg-emerald-950/40' : 'bg-gray-50 dark:bg-slate-800/50'}`}>
          <Text className={`text-sm font-bold ${gotIt ? 'text-emerald-700 dark:text-emerald-300' : t.text}`}>
            {gotIt ? 'Exactly right.' : "Here's the thing:"}
          </Text>
          <Text className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-slate-300">{item.explanation}</Text>
        </View>
      )}
    </View>
  );
}

// ─── Block renderer ──────────────────────────────────────────────────────────

export function LessonBlocks({ blocks }: { blocks: LessonBlock[] }) {
  return (
    <View className="gap-6">
      {blocks.map((block, i) => {
        switch (block.kind) {
          case 'text':
            return (
              <View key={i} className="gap-1.5">
                {block.heading ? (
                  <Text className="font-display text-lg font-extrabold text-gray-900 dark:text-slate-100">
                    {block.heading}
                  </Text>
                ) : null}
                <Text className="leading-relaxed text-gray-700 dark:text-slate-300">{block.body}</Text>
              </View>
            );
          case 'facts':
            return (
              <View key={i} className="flex-row gap-2.5">
                {block.items.map((f) => (
                  <View
                    key={f.label}
                    className="flex-1 items-center gap-1 rounded-2xl border border-gray-100 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <Text className="font-display text-xl font-extrabold text-blue-600 dark:text-blue-400">{f.stat}</Text>
                    <Text className="text-center text-[11px] font-medium text-gray-500 dark:text-slate-400">{f.label}</Text>
                  </View>
                ))}
              </View>
            );
          case 'callout': {
            const t = TONES[block.tone];
            return (
              <View key={i} className={`flex-row items-center gap-3 rounded-2xl border-l-4 ${t.ring} ${t.bg} p-4`}>
                {block.art ? (
                  <SpotArt name={block.art} size={56} />
                ) : (
                  <Lightbulb size={20} color={TONE_HEX[block.tone]} style={{ marginTop: 2 }} />
                )}
                <View className="flex-1 gap-1">
                  <Text className={`text-sm font-bold ${t.text}`}>{block.title}</Text>
                  <Text className="text-sm leading-relaxed text-gray-600 dark:text-slate-300">{block.body}</Text>
                </View>
              </View>
            );
          }
          case 'terms': {
            const t = TONES[block.tone];
            return (
              <View key={i} className="gap-2.5">
                <Text className="font-display font-extrabold text-gray-900 dark:text-slate-100">{block.title}</Text>
                {block.intro ? (
                  <Text className="text-sm leading-relaxed text-gray-600 dark:text-slate-400">{block.intro}</Text>
                ) : null}
                {block.items.map((it) => (
                  <View
                    key={it.term}
                    className="rounded-2xl border border-gray-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <Text className={`text-sm font-extrabold ${t.text}`}>{it.term}</Text>
                    <Text className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-slate-300">{it.def}</Text>
                  </View>
                ))}
              </View>
            );
          }
          case 'careers':
            return <CareerExplorer key={i} groups={block.groups} />;
          case 'rules': {
            const t = TONES[block.tone];
            return (
              <View key={i} className="gap-3">
                {block.art ? (
                  <View className={`h-11 w-11 items-center justify-center rounded-xl ${t.bg}`}>
                    <SpotArt name={block.art} size={30} />
                  </View>
                ) : null}
                <View className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                  <Text className="mb-2.5 text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
                    {block.dosLabel ?? 'Always'}
                  </Text>
                  <View className="gap-2">
                    {block.dos.map((d) => (
                      <View key={d} className="flex-row gap-2.5">
                        <Check size={16} color="#059669" strokeWidth={3} style={{ marginTop: 2 }} />
                        <Text className="flex-1 text-sm leading-relaxed text-gray-700 dark:text-slate-300">{d}</Text>
                      </View>
                    ))}
                  </View>
                </View>
                <View className="rounded-2xl border border-red-200 bg-red-50/60 p-5 dark:border-red-900/60 dark:bg-red-950/30">
                  <Text className="mb-2.5 text-sm font-extrabold text-red-700 dark:text-red-300">
                    {block.dontsLabel ?? 'Never'}
                  </Text>
                  <View className="gap-2">
                    {block.donts.map((d) => (
                      <View key={d} className="flex-row gap-2.5">
                        <X size={16} color="#ef4444" strokeWidth={3} style={{ marginTop: 2 }} />
                        <Text className="flex-1 text-sm leading-relaxed text-gray-700 dark:text-slate-300">{d}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            );
          }
          case 'compare': {
            const t = TONES[block.tone];
            return (
              <View key={i} className="gap-2.5">
                <Text className="font-display font-extrabold text-gray-900 dark:text-slate-100">{block.title}</Text>
                <Text className="text-sm leading-relaxed text-gray-600 dark:text-slate-400">{block.intro}</Text>
                {block.pairs.map((p) => (
                  <View
                    key={p.better}
                    className="overflow-hidden rounded-2xl border border-gray-100 dark:border-slate-800"
                  >
                    <View className="flex-row items-start gap-3 bg-gray-50 p-3.5 dark:bg-slate-800/50">
                      <Text className="w-16 shrink-0 text-xs font-bold tracking-wide text-gray-400 uppercase dark:text-slate-500">
                        Instead of
                      </Text>
                      <Text className="flex-1 text-sm text-gray-500 dark:text-slate-400">{p.worse}</Text>
                    </View>
                    <View className="flex-row items-start gap-3 bg-white p-3.5 dark:bg-slate-900">
                      <Text className={`w-16 shrink-0 text-xs font-bold tracking-wide uppercase ${t.text}`}>Better</Text>
                      <Text className="flex-1 text-sm font-medium text-gray-800 dark:text-slate-200">{p.better}</Text>
                    </View>
                  </View>
                ))}
              </View>
            );
          }
          case 'steps': {
            const t = TONES[block.tone];
            return (
              <View key={i} className="gap-1">
                <Text className="font-display font-extrabold text-gray-900 dark:text-slate-100">{block.title}</Text>
                {block.intro ? (
                  <Text className="text-sm leading-relaxed text-gray-600 dark:text-slate-400">{block.intro}</Text>
                ) : null}
                <View className="mt-2.5">
                  {block.steps.map((s, si) => (
                    <View key={s.label} className="flex-row gap-3">
                      <View className="items-center">
                        <View className={`h-7 w-7 items-center justify-center rounded-full ${t.solid}`}>
                          <Text className="text-[11px] font-bold text-white">{si + 1}</Text>
                        </View>
                        {si < block.steps.length - 1 && (
                          <View className="w-0.5 flex-1 bg-gray-200 dark:bg-slate-700" />
                        )}
                      </View>
                      <View className="flex-1 pb-[18px]">
                        <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">{s.label}</Text>
                        <Text className="text-sm text-gray-600 dark:text-slate-400">{s.detail}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            );
          }
          case 'visualsteps': {
            const t = TONES[block.tone];
            return (
              <View key={i} className="gap-1">
                <Text className="font-display font-extrabold text-gray-900 dark:text-slate-100">{block.title}</Text>
                {block.intro ? (
                  <Text className="text-sm leading-relaxed text-gray-600 dark:text-slate-400">{block.intro}</Text>
                ) : null}
                <View className="mt-2.5 flex-row flex-wrap gap-2.5">
                  {block.steps.map((s, si) => (
                    <View
                      key={s.label}
                      className="w-[47%] grow gap-1.5 rounded-2xl border border-gray-100 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <View className={`items-center justify-center rounded-xl py-3 ${t.bg}`}>
                        <View className={`absolute top-2 left-2 z-10 h-6 w-6 items-center justify-center rounded-full ${t.solid}`}>
                          <Text className="text-[11px] font-bold text-white">{si + 1}</Text>
                        </View>
                        <StepArt name={s.art} size={96} />
                      </View>
                      <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">{s.label}</Text>
                      <Text className="text-xs leading-relaxed text-gray-500 dark:text-slate-400">{s.detail}</Text>
                    </View>
                  ))}
                </View>
              </View>
            );
          }
          case 'visualgrid': {
            const t = TONES[block.tone];
            return (
              <View key={i} className="gap-1">
                <Text className="font-display font-extrabold text-gray-900 dark:text-slate-100">{block.title}</Text>
                {block.intro ? (
                  <Text className="text-sm leading-relaxed text-gray-600 dark:text-slate-400">{block.intro}</Text>
                ) : null}
                <View className="mt-2.5 flex-row flex-wrap gap-2.5">
                  {block.items.map((s) => (
                    <View
                      key={s.label}
                      className="w-[47%] grow gap-1.5 rounded-2xl border border-gray-100 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <View className={`items-center justify-center rounded-xl py-3 ${t.bg}`}>
                        <SpotArt name={s.art} size={92} />
                      </View>
                      <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">{s.label}</Text>
                      <Text className="text-xs leading-relaxed text-gray-500 dark:text-slate-400">{s.detail}</Text>
                    </View>
                  ))}
                </View>
              </View>
            );
          }
          case 'journey':
            return (
              <View key={i} className="rounded-2xl border border-gray-100 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <Text className="font-display font-extrabold text-gray-900 dark:text-slate-100">{block.title}</Text>
                <Text className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-slate-400">{block.intro}</Text>
                <View className="mt-3">
                  {block.steps.map((s, si) => (
                    <View key={s.role} className="flex-row gap-3">
                      <View className="items-center">
                        <View className="h-7 w-7 items-center justify-center rounded-full bg-blue-600">
                          <Text className="text-[11px] font-bold text-white">{si + 1}</Text>
                        </View>
                        {si < block.steps.length - 1 && (
                          <View className="w-0.5 flex-1 bg-blue-100 dark:bg-blue-950" />
                        )}
                      </View>
                      <View className="flex-1 pb-4">
                        <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">{s.role}</Text>
                        <Text className="text-sm text-gray-600 dark:text-slate-400">{s.action}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            );
          case 'scenarios':
            return (
              <View key={i} className="gap-3">
                <Text className="font-display font-extrabold text-gray-900 dark:text-slate-100">{block.title}</Text>
                <Text className="text-sm leading-relaxed text-gray-600 dark:text-slate-400">{block.intro}</Text>
                {block.items.map((item, idx) => (
                  <ScenarioCard key={idx} item={item} index={idx} tone={block.tone} />
                ))}
              </View>
            );
          case 'takeaways':
            return (
              <View key={i} className="gap-2 rounded-2xl bg-blue-50 p-5 dark:bg-blue-950/40">
                <View className="mb-1 flex-row items-center gap-2">
                  <Sparkles size={16} color="#2563eb" />
                  <Text className="text-sm font-extrabold text-blue-700 dark:text-blue-300">Key takeaways</Text>
                </View>
                {block.items.map((item) => (
                  <View key={item} className="flex-row gap-2.5">
                    <Check size={16} color="#2563eb" style={{ marginTop: 2 }} />
                    <Text className="flex-1 text-sm leading-relaxed text-gray-700 dark:text-slate-300">{item}</Text>
                  </View>
                ))}
              </View>
            );
        }
      })}
    </View>
  );
}
