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
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SpotArt, StepArt } from '@/components/academy-art';
import { TONES, type CareerGroup, type LessonBlock, type LessonTone, type ScenarioItem } from '@/constants/academy';
import { Palette as C } from '@/constants/design';

// ─── Careers explorer (Module 1) ─────────────────────────────────────────────

function CareerExplorer({ groups }: { groups: CareerGroup[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <View style={{ gap: 14 }}>
      {groups.map((g, gi) => {
        const Icon = g.icon;
        const t = TONES[g.tone];
        return (
          <View key={g.label} style={styles.careerGroup}>
            <View style={[styles.careerHeader, { backgroundColor: t.bg }]}>
              <View style={styles.careerHeaderIcon}>
                <Icon size={20} color={t.text} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.careerLabel}>{g.label}</Text>
                <Text style={styles.careerBlurb}>{g.blurb}</Text>
              </View>
            </View>
            <View style={{ padding: 10, gap: 8 }}>
              {g.roles.map((r, ri) => {
                const key = `${gi}-${ri}`;
                const isOpen = open === key;
                return (
                  <View key={r.name}>
                    <Pressable
                      onPress={() => setOpen(isOpen ? null : key)}
                      style={[
                        styles.roleBtn,
                        isOpen
                          ? { borderColor: t.solid, backgroundColor: t.bg }
                          : { borderColor: C.gray200, backgroundColor: C.gray50 },
                      ]}
                    >
                      <Text style={[styles.roleBtnText, { color: isOpen ? t.text : C.gray700 }]}>
                        {r.name}
                      </Text>
                      <ChevronDown
                        size={16}
                        color={isOpen ? t.text : C.gray400}
                        style={{ transform: [{ rotate: isOpen ? '180deg' : '0deg' }] }}
                      />
                    </Pressable>
                    {isOpen && (
                      <View style={styles.roleDetail}>
                        <Text style={styles.bodyText}>{r.overview}</Text>
                        <View style={styles.roleMetaRow}>
                          <GraduationCap size={16} color={t.text} />
                          <View style={{ flex: 1 }}>
                            <Text style={styles.roleMetaLabel}>EDUCATION</Text>
                            <Text style={styles.roleMetaText}>{r.education}</Text>
                          </View>
                        </View>
                        <View style={styles.roleMetaRow}>
                          <ListChecks size={16} color={t.text} />
                          <View style={{ flex: 1 }}>
                            <Text style={styles.roleMetaLabel}>DAY TO DAY</Text>
                            <Text style={styles.roleMetaText}>{r.duties}</Text>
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
    <View style={styles.card}>
      <Text style={[styles.scenarioEyebrow, { color: t.text }]}>SCENARIO {index + 1}</Text>
      <View style={[styles.scenarioSituation, { backgroundColor: t.bg }]}>
        <Text style={styles.bodyText}>{item.situation}</Text>
      </View>
      <Text style={styles.scenarioQuestion}>{item.question}</Text>
      <View style={{ gap: 8 }}>
        {item.options.map((opt, idx) => {
          const isCorrect = idx === item.correct;
          const isChosen = idx === selected;
          let border: string = C.gray200;
          let bg: string = C.gray50;
          let color: string = C.gray700;
          if (answered && isCorrect) {
            border = '#10B981';
            bg = '#ECFDF5';
            color = '#047857';
          } else if (answered && isChosen && !isCorrect) {
            border = '#F87171';
            bg = '#FEF2F2';
            color = '#B91C1C';
          }
          return (
            <Pressable
              key={opt}
              disabled={answered}
              onPress={() => setSelected(idx)}
              style={[styles.option, { borderColor: border, backgroundColor: bg }]}
            >
              <Text style={[styles.optionText, { color }]}>{opt}</Text>
              {answered && isCorrect && <Check size={16} color="#059669" strokeWidth={3} />}
              {answered && isChosen && !isCorrect && <X size={16} color="#EF4444" strokeWidth={3} />}
            </Pressable>
          );
        })}
      </View>
      {answered && (
        <View style={[styles.scenarioExplain, { backgroundColor: gotIt ? '#ECFDF5' : C.gray50 }]}>
          <Text style={[styles.scenarioExplainTitle, { color: gotIt ? '#047857' : t.text }]}>
            {gotIt ? 'Exactly right.' : "Here's the thing:"}
          </Text>
          <Text style={styles.bodyTextSm}>{item.explanation}</Text>
        </View>
      )}
    </View>
  );
}

// ─── Block renderer ──────────────────────────────────────────────────────────

export function LessonBlocks({ blocks }: { blocks: LessonBlock[] }) {
  return (
    <View style={{ gap: 24 }}>
      {blocks.map((block, i) => {
        switch (block.kind) {
          case 'text':
            return (
              <View key={i} style={{ gap: 6 }}>
                {block.heading ? <Text style={styles.heading}>{block.heading}</Text> : null}
                <Text style={styles.bodyText}>{block.body}</Text>
              </View>
            );
          case 'facts':
            return (
              <View key={i} style={styles.factsRow}>
                {block.items.map((f) => (
                  <View key={f.label} style={styles.factTile}>
                    <Text style={styles.factStat}>{f.stat}</Text>
                    <Text style={styles.factLabel}>{f.label}</Text>
                  </View>
                ))}
              </View>
            );
          case 'callout': {
            const t = TONES[block.tone];
            return (
              <View key={i} style={[styles.callout, { borderLeftColor: t.solid, backgroundColor: t.bg }]}>
                {block.art ? (
                  <SpotArt name={block.art} size={56} />
                ) : (
                  <Lightbulb size={20} color={t.text} style={{ marginTop: 2 }} />
                )}
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={[styles.calloutTitle, { color: t.text }]}>{block.title}</Text>
                  <Text style={styles.bodyTextSm}>{block.body}</Text>
                </View>
              </View>
            );
          }
          case 'terms': {
            const t = TONES[block.tone];
            return (
              <View key={i} style={{ gap: 10 }}>
                <Text style={styles.heading}>{block.title}</Text>
                {block.intro ? <Text style={styles.bodyTextSm}>{block.intro}</Text> : null}
                {block.items.map((it) => (
                  <View key={it.term} style={styles.card}>
                    <Text style={[styles.termTitle, { color: t.text }]}>{it.term}</Text>
                    <Text style={styles.bodyTextSm}>{it.def}</Text>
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
              <View key={i} style={{ gap: 12 }}>
                {block.art ? (
                  <View style={[styles.rulesArtChip, { backgroundColor: t.bg }]}>
                    <SpotArt name={block.art} size={30} />
                  </View>
                ) : null}
                <View style={[styles.rulesCard, { borderColor: '#A7F3D0', backgroundColor: '#ECFDF580' }]}>
                  <Text style={[styles.rulesLabel, { color: '#047857' }]}>{block.dosLabel ?? 'Always'}</Text>
                  {block.dos.map((d) => (
                    <View key={d} style={styles.rulesRow}>
                      <Check size={16} color="#059669" strokeWidth={3} style={{ marginTop: 2 }} />
                      <Text style={[styles.bodyTextSm, { flex: 1 }]}>{d}</Text>
                    </View>
                  ))}
                </View>
                <View style={[styles.rulesCard, { borderColor: '#FECACA', backgroundColor: '#FEF2F280' }]}>
                  <Text style={[styles.rulesLabel, { color: '#B91C1C' }]}>{block.dontsLabel ?? 'Never'}</Text>
                  {block.donts.map((d) => (
                    <View key={d} style={styles.rulesRow}>
                      <X size={16} color="#EF4444" strokeWidth={3} style={{ marginTop: 2 }} />
                      <Text style={[styles.bodyTextSm, { flex: 1 }]}>{d}</Text>
                    </View>
                  ))}
                </View>
              </View>
            );
          }
          case 'compare': {
            const t = TONES[block.tone];
            return (
              <View key={i} style={{ gap: 10 }}>
                <Text style={styles.heading}>{block.title}</Text>
                <Text style={styles.bodyTextSm}>{block.intro}</Text>
                {block.pairs.map((p) => (
                  <View key={p.better} style={styles.compareCard}>
                    <View style={[styles.compareRow, { backgroundColor: C.gray50 }]}>
                      <Text style={styles.compareTag}>INSTEAD OF</Text>
                      <Text style={[styles.bodyTextSm, { flex: 1, color: C.gray500 }]}>{p.worse}</Text>
                    </View>
                    <View style={[styles.compareRow, { backgroundColor: C.white }]}>
                      <Text style={[styles.compareTag, { color: t.text }]}>BETTER</Text>
                      <Text style={[styles.bodyTextSm, { flex: 1, fontWeight: '600', color: C.gray900 }]}>
                        {p.better}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            );
          }
          case 'steps': {
            const t = TONES[block.tone];
            return (
              <View key={i} style={{ gap: 4 }}>
                <Text style={styles.heading}>{block.title}</Text>
                {block.intro ? <Text style={styles.bodyTextSm}>{block.intro}</Text> : null}
                <View style={{ marginTop: 10 }}>
                  {block.steps.map((s, si) => (
                    <View key={s.label} style={{ flexDirection: 'row', gap: 12 }}>
                      <View style={{ alignItems: 'center' }}>
                        <View style={[styles.stepNum, { backgroundColor: t.solid }]}>
                          <Text style={styles.stepNumText}>{si + 1}</Text>
                        </View>
                        {si < block.steps.length - 1 && <View style={styles.stepLine} />}
                      </View>
                      <View style={{ flex: 1, paddingBottom: 18 }}>
                        <Text style={styles.stepLabel}>{s.label}</Text>
                        <Text style={styles.bodyTextSm}>{s.detail}</Text>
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
              <View key={i} style={{ gap: 4 }}>
                <Text style={styles.heading}>{block.title}</Text>
                {block.intro ? <Text style={styles.bodyTextSm}>{block.intro}</Text> : null}
                <View style={styles.tileGrid}>
                  {block.steps.map((s, si) => (
                    <View key={s.label} style={styles.tile}>
                      <View style={[styles.tileArt, { backgroundColor: t.bg }]}>
                        <View style={[styles.tileBadge, { backgroundColor: t.solid }]}>
                          <Text style={styles.stepNumText}>{si + 1}</Text>
                        </View>
                        <StepArt name={s.art} size={96} />
                      </View>
                      <Text style={styles.tileLabel}>{s.label}</Text>
                      <Text style={styles.tileDetail}>{s.detail}</Text>
                    </View>
                  ))}
                </View>
              </View>
            );
          }
          case 'visualgrid': {
            const t = TONES[block.tone];
            return (
              <View key={i} style={{ gap: 4 }}>
                <Text style={styles.heading}>{block.title}</Text>
                {block.intro ? <Text style={styles.bodyTextSm}>{block.intro}</Text> : null}
                <View style={styles.tileGrid}>
                  {block.items.map((s) => (
                    <View key={s.label} style={styles.tile}>
                      <View style={[styles.tileArt, { backgroundColor: t.bg }]}>
                        <SpotArt name={s.art} size={92} />
                      </View>
                      <Text style={styles.tileLabel}>{s.label}</Text>
                      <Text style={styles.tileDetail}>{s.detail}</Text>
                    </View>
                  ))}
                </View>
              </View>
            );
          }
          case 'journey':
            return (
              <View key={i} style={styles.card}>
                <Text style={styles.heading}>{block.title}</Text>
                <Text style={styles.bodyTextSm}>{block.intro}</Text>
                <View style={{ marginTop: 12 }}>
                  {block.steps.map((s, si) => (
                    <View key={s.role} style={{ flexDirection: 'row', gap: 12 }}>
                      <View style={{ alignItems: 'center' }}>
                        <View style={[styles.stepNum, { backgroundColor: C.primary }]}>
                          <Text style={styles.stepNumText}>{si + 1}</Text>
                        </View>
                        {si < block.steps.length - 1 && (
                          <View style={[styles.stepLine, { backgroundColor: C.blue100 }]} />
                        )}
                      </View>
                      <View style={{ flex: 1, paddingBottom: 16 }}>
                        <Text style={styles.stepLabel}>{s.role}</Text>
                        <Text style={styles.bodyTextSm}>{s.action}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            );
          case 'scenarios':
            return (
              <View key={i} style={{ gap: 12 }}>
                <Text style={styles.heading}>{block.title}</Text>
                <Text style={styles.bodyTextSm}>{block.intro}</Text>
                {block.items.map((item, idx) => (
                  <ScenarioCard key={idx} item={item} index={idx} tone={block.tone} />
                ))}
              </View>
            );
          case 'takeaways':
            return (
              <View key={i} style={styles.takeaways}>
                <View style={styles.takeawaysHeader}>
                  <Sparkles size={16} color={C.primary} />
                  <Text style={styles.takeawaysTitle}>Key takeaways</Text>
                </View>
                {block.items.map((item) => (
                  <View key={item} style={styles.rulesRow}>
                    <Check size={16} color={C.primary} style={{ marginTop: 2 }} />
                    <Text style={[styles.bodyTextSm, { flex: 1 }]}>{item}</Text>
                  </View>
                ))}
              </View>
            );
        }
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: {
    fontSize: 17,
    fontWeight: '800',
    color: C.gray900,
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 21,
    color: C.gray700,
  },
  bodyTextSm: {
    fontSize: 13,
    lineHeight: 19,
    color: C.gray600,
  },
  card: {
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.gray200,
    padding: 16,
    gap: 8,
  },
  // facts
  factsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  factTile: {
    flex: 1,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.gray200,
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    gap: 4,
  },
  factStat: {
    fontSize: 20,
    fontWeight: '800',
    color: C.primary,
  },
  factLabel: {
    fontSize: 11,
    color: C.gray500,
    textAlign: 'center',
  },
  // callout
  callout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderLeftWidth: 4,
    borderRadius: 16,
    padding: 14,
  },
  calloutTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  // terms
  termTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  // careers
  careerGroup: {
    borderWidth: 1,
    borderColor: C.gray200,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: C.white,
  },
  careerHeader: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    alignItems: 'flex-start',
  },
  careerHeaderIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  careerLabel: {
    fontWeight: '700',
    fontSize: 14,
    color: C.gray900,
  },
  careerBlurb: {
    fontSize: 12,
    color: C.gray600,
    lineHeight: 17,
  },
  roleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  roleBtnText: {
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
  },
  roleDetail: {
    marginTop: 8,
    backgroundColor: C.gray50,
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  roleMetaRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
  },
  roleMetaLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    color: C.gray400,
  },
  roleMetaText: {
    fontSize: 13,
    color: C.gray700,
    lineHeight: 18,
  },
  // rules
  rulesArtChip: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rulesCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  rulesLabel: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 2,
  },
  rulesRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
  },
  // compare
  compareCard: {
    borderWidth: 1,
    borderColor: C.gray200,
    borderRadius: 16,
    overflow: 'hidden',
  },
  compareRow: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    alignItems: 'flex-start',
  },
  compareTag: {
    width: 72,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: C.gray400,
    marginTop: 2,
  },
  // steps / journey
  stepNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: {
    color: C.white,
    fontSize: 11,
    fontWeight: '700',
  },
  stepLine: {
    width: 2,
    flex: 1,
    backgroundColor: C.gray200,
  },
  stepLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
  },
  // visual tiles
  tileGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 10,
  },
  tile: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.gray200,
    borderRadius: 16,
    padding: 10,
    gap: 6,
  },
  tileArt: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  tileBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  tileLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: C.gray900,
  },
  tileDetail: {
    fontSize: 11,
    lineHeight: 16,
    color: C.gray500,
  },
  // scenarios
  scenarioEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  scenarioSituation: {
    borderRadius: 12,
    padding: 12,
  },
  scenarioQuestion: {
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    borderWidth: 2,
    borderRadius: 12,
    padding: 12,
  },
  optionText: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
    lineHeight: 18,
  },
  scenarioExplain: {
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  scenarioExplainTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  takeaways: {
    backgroundColor: C.primaryLight,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  takeawaysHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  takeawaysTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1D4ED8',
  },
});
