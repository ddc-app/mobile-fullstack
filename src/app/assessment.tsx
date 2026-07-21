import { useRouter } from 'expo-router';
import { Award, Check, ChevronLeft, ChevronRight, Clock, X } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Circle, Svg, Text as SvgText } from 'react-native-svg';

import { Btn, ProgressBar } from '@/components/ui-kit';
import { ACADEMY_MODULES, TONES } from '@/constants/academy';
import {
  EXAM_MINUTES,
  PASS_PCT,
  buildExam,
  saveResult,
  type AssessmentResult,
  type ExamQuestion,
} from '@/constants/assessment';
import { Palette as C } from '@/constants/design';

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Donut chart: correct (emerald) vs missed (red), with the score in the middle. */
function ScoreDonut({ pct }: { pct: number }) {
  const r = 54;
  const c = 2 * Math.PI * r;
  const correctLen = (pct / 100) * c;
  return (
    <Svg viewBox="0 0 140 140" width={168} height={168}>
      <Circle cx={70} cy={70} r={r} fill="none" strokeWidth={16} stroke="#FECACA" />
      <Circle
        cx={70}
        cy={70}
        r={r}
        fill="none"
        strokeWidth={16}
        strokeLinecap={pct > 0 && pct < 100 ? 'round' : 'butt'}
        strokeDasharray={`${correctLen} ${c - correctLen}`}
        transform="rotate(-90 70 70)"
        stroke="#10B981"
      />
      <SvgText x={70} y={66} textAnchor="middle" fontSize={24} fontWeight="800" fill={C.gray900}>
        {`${pct}%`}
      </SvgText>
      <SvgText x={70} y={86} textAnchor="middle" fontSize={9} fontWeight="700" fill={C.gray400}>
        SCORE
      </SvgText>
    </Svg>
  );
}

function computeResult(exam: ExamQuestion[], answers: (number | null)[]): AssessmentResult {
  const perModule: Record<string, { correct: number; total: number }> = {};
  let correct = 0;
  exam.forEach((q, i) => {
    const pm = (perModule[q.module] ??= { correct: 0, total: 0 });
    pm.total += 1;
    if (answers[i] === q.correct) {
      correct += 1;
      pm.correct += 1;
    }
  });
  const pct = Math.round((correct / exam.length) * 100);
  return {
    pct,
    correct,
    total: exam.length,
    passed: pct >= PASS_PCT,
    date: new Date().toISOString(),
    perModule,
  };
}

export default function AssessmentScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [exam] = useState<ExamQuestion[]>(() => buildExam());
  const [answers, setAnswers] = useState<(number | null)[]>(() => exam.map(() => null));
  const [qi, setQi] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(EXAM_MINUTES * 60);
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [showAllReview, setShowAllReview] = useState(false);
  const submittedRef = useRef(false);

  const answeredCount = answers.filter((a) => a !== null).length;

  const submit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setConfirming(false);
    const r = computeResult(exam, answers);
    saveResult(r).then(setResult);
  };
  const submitRef = useRef(submit);
  submitRef.current = submit;

  useEffect(() => {
    if (result) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(id);
          submitRef.current();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [result]);

  // ── Results ───────────────────────────────────────────────────────────────
  if (result) {
    const missed = exam.map((q, i) => ({ q, i })).filter(({ q, i }) => answers[i] !== q.correct);
    const review = showAllReview ? exam.map((q, i) => ({ q, i })) : missed;
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.resultCard}>
            <View
              style={[
                styles.resultBadge,
                { backgroundColor: result.passed ? '#ECFDF5' : '#FFFBEB' },
              ]}
            >
              <Award size={30} color={result.passed ? '#10B981' : '#F59E0B'} />
            </View>
            <Text style={styles.resultTitle}>{result.passed ? 'You passed!' : 'Not this time'}</Text>
            <Text style={[styles.bodyText, { textAlign: 'center' }]}>
              {result.passed
                ? 'You met the Shadow360 readiness standard. Your certificate and badge are on the way.'
                : `You need ${PASS_PCT}% to pass. Review the modules below and try again, you can retake it anytime.`}
            </Text>
            <ScoreDonut pct={result.pct} />
            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={[styles.statNum, { color: '#059669' }]}>{result.correct}</Text>
                <Text style={styles.statLabel}>Correct</Text>
              </View>
              <View style={styles.stat}>
                <Text style={[styles.statNum, { color: '#EF4444' }]}>
                  {result.total - result.correct}
                </Text>
                <Text style={styles.statLabel}>Missed</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statNum}>{PASS_PCT}%</Text>
                <Text style={styles.statLabel}>Needed</Text>
              </View>
            </View>
          </View>

          {/* Per-module breakdown */}
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>PERFORMANCE BY MODULE</Text>
            <View style={{ gap: 12 }}>
              {ACADEMY_MODULES.filter((m) => result.perModule[m.id]).map((m) => {
                const pm = result.perModule[m.id];
                const pct = Math.round((pm.correct / pm.total) * 100);
                const t = TONES[m.tone];
                return (
                  <View key={m.id} style={{ gap: 5 }}>
                    <View style={styles.moduleRow}>
                      <Text style={styles.moduleRowTitle} numberOfLines={1}>
                        {m.title}
                      </Text>
                      <Text style={[styles.moduleRowScore, { color: t.text }]}>
                        {pm.correct}/{pm.total}
                      </Text>
                    </View>
                    <ProgressBar pct={pct} color={t.solid} />
                  </View>
                );
              })}
            </View>
          </View>

          {/* Review */}
          <View style={styles.reviewHeader}>
            <Text style={styles.sectionLabel}>
              {showAllReview ? 'ALL QUESTIONS' : `MISSED QUESTIONS (${missed.length})`}
            </Text>
            <Pressable onPress={() => setShowAllReview((v) => !v)}>
              <Text style={styles.reviewToggle}>{showAllReview ? 'Show missed only' : 'Show all'}</Text>
            </Pressable>
          </View>
          {review.length === 0 ? (
            <View style={styles.card}>
              <Text style={[styles.bodyText, { textAlign: 'center', color: '#059669', fontWeight: '600' }]}>
                Perfect score, nothing to review! 🎉
              </Text>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {review.map(({ q, i }) => {
                const chosen = answers[i];
                const isCorrect = chosen === q.correct;
                return (
                  <View key={q.id} style={[styles.card, { flexDirection: 'row', gap: 10 }]}>
                    <View
                      style={[
                        styles.reviewBadge,
                        { backgroundColor: isCorrect ? '#ECFDF5' : '#FEF2F2' },
                      ]}
                    >
                      {isCorrect ? (
                        <Check size={14} color="#10B981" strokeWidth={3} />
                      ) : (
                        <X size={14} color="#EF4444" strokeWidth={3} />
                      )}
                    </View>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={styles.reviewQuestion}>
                        Q{i + 1}. {q.question}
                      </Text>
                      <Text style={styles.bodyText}>
                        <Text style={{ color: C.gray400, fontWeight: '600' }}>Your answer: </Text>
                        <Text style={{ color: isCorrect ? '#059669' : '#DC2626', fontWeight: '600' }}>
                          {chosen === null ? 'Not answered' : q.options[chosen]}
                        </Text>
                      </Text>
                      {!isCorrect && (
                        <Text style={styles.bodyText}>
                          <Text style={{ color: C.gray400, fontWeight: '600' }}>Correct: </Text>
                          <Text style={{ color: '#059669', fontWeight: '600' }}>
                            {q.options[q.correct]}
                          </Text>
                        </Text>
                      )}
                      <Text style={[styles.bodyText, { fontSize: 12 }]}>{q.explanation}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          <View style={{ gap: 10, marginTop: 20 }}>
            <Btn
              label="Retake the assessment"
              variant={result.passed ? 'secondary' : 'primary'}
              onPress={() => router.replace('/assessment')}
            />
            <Btn label="Back to Academy" variant="ghost" onPress={() => router.back()} />
          </View>
        </ScrollView>
      </View>
    );
  }

  // ── Exam ──────────────────────────────────────────────────────────────────
  const q = exam[qi];
  const lowTime = secondsLeft < 5 * 60;
  const isLast = qi === exam.length - 1;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.examHeader}>
        <View>
          <Text style={styles.examEyebrow}>READINESS ASSESSMENT</Text>
          <Text style={styles.examCounter}>
            Question {qi + 1} of {exam.length} · {answeredCount} answered
          </Text>
        </View>
        <View style={[styles.timer, { backgroundColor: lowTime ? '#FEF2F2' : C.gray100 }]}>
          <Clock size={14} color={lowTime ? '#DC2626' : C.gray700} />
          <Text style={[styles.timerText, { color: lowTime ? '#DC2626' : C.gray700 }]}>
            {formatTime(secondsLeft)}
          </Text>
        </View>
      </View>
      <View style={styles.examProgress}>
        <ProgressBar pct={((qi + 1) / exam.length) * 100} color="#10B981" />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          {q.situation ? (
            <View style={styles.situation}>
              <Text style={styles.situationEyebrow}>SCENARIO</Text>
              <Text style={styles.bodyText}>{q.situation}</Text>
            </View>
          ) : null}
          <Text style={styles.examQuestion}>{q.question}</Text>
          <View style={{ gap: 8, marginTop: 12 }}>
            {q.options.map((opt, idx) => {
              const selected = answers[qi] === idx;
              return (
                <Pressable
                  key={opt}
                  onPress={() =>
                    setAnswers((a) => {
                      const next = [...a];
                      next[qi] = idx;
                      return next;
                    })
                  }
                  style={[
                    styles.option,
                    selected
                      ? { borderColor: '#10B981', backgroundColor: '#ECFDF5' }
                      : { borderColor: C.gray200, backgroundColor: C.gray50 },
                  ]}
                >
                  <Text
                    style={[
                      styles.optionText,
                      { color: selected ? '#047857' : C.gray700 },
                    ]}
                  >
                    {opt}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* nav row */}
        <View style={styles.navRow}>
          <Pressable
            onPress={() => setQi((i) => Math.max(0, i - 1))}
            disabled={qi === 0}
            style={[styles.navBtn, qi === 0 && { opacity: 0.4 }]}
          >
            <ChevronLeft size={16} color={C.gray600} />
            <Text style={styles.navBtnText}>Previous</Text>
          </Pressable>
          {isLast ? (
            <Pressable style={styles.submitBtn} onPress={() => setConfirming(true)}>
              <Text style={styles.submitBtnText}>Submit exam</Text>
            </Pressable>
          ) : (
            <Pressable
              style={styles.nextBtn}
              onPress={() => setQi((i) => Math.min(exam.length - 1, i + 1))}
            >
              <Text style={styles.submitBtnText}>Next</Text>
              <ChevronRight size={16} color={C.white} />
            </Pressable>
          )}
        </View>

        {/* question navigator */}
        <View style={styles.navigator}>
          {exam.map((_, i) => {
            const current = i === qi;
            const done = answers[i] !== null;
            return (
              <Pressable
                key={i}
                onPress={() => setQi(i)}
                style={[
                  styles.navCell,
                  {
                    backgroundColor: current ? '#10B981' : done ? '#D1FAE5' : C.gray100,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.navCellText,
                    { color: current ? C.white : done ? '#047857' : C.gray400 },
                  ]}
                >
                  {i + 1}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable onPress={() => router.back()}>
          <Text style={styles.exitLink}>Exit without submitting</Text>
        </Pressable>
      </ScrollView>

      {/* submit confirmation */}
      <Modal visible={confirming} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Submit your exam?</Text>
            <Text style={[styles.bodyText, { textAlign: 'center' }]}>
              {answeredCount === exam.length
                ? `All ${exam.length} questions answered. Ready to see your score?`
                : `You've answered ${answeredCount} of ${exam.length}. Unanswered questions count as incorrect.`}
            </Text>
            <Btn label="Submit and see results" onPress={submit} style={{ marginTop: 14 }} />
            <Btn label="Keep working" variant="secondary" onPress={() => setConfirming(false)} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.screenBg,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
    gap: 14,
  },
  bodyText: {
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
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: C.gray400,
    marginBottom: 10,
  },
  // exam header
  examHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: C.white,
  },
  examEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: '#059669',
  },
  examCounter: {
    fontSize: 12,
    fontWeight: '600',
    color: C.gray500,
    marginTop: 2,
  },
  timer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  timerText: {
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  examProgress: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: C.white,
  },
  situation: {
    backgroundColor: '#ECFDF5',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    gap: 4,
  },
  situationEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: '#059669',
  },
  examQuestion: {
    fontSize: 16,
    fontWeight: '800',
    color: C.gray900,
    lineHeight: 23,
  },
  option: {
    borderWidth: 2,
    borderRadius: 14,
    padding: 14,
  },
  optionText: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  navBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: C.gray600,
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.primary,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  submitBtn: {
    backgroundColor: '#10B981',
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  submitBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: C.white,
  },
  navigator: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  navCell: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navCellText: {
    fontSize: 10,
    fontWeight: '700',
  },
  exitLink: {
    fontSize: 12,
    color: C.gray400,
    textAlign: 'center',
    textDecorationLine: 'underline',
    marginTop: 4,
  },
  // results
  resultCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.gray200,
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  resultBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: C.gray900,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 28,
  },
  stat: {
    alignItems: 'center',
  },
  statNum: {
    fontSize: 22,
    fontWeight: '800',
    color: C.gray900,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: C.gray500,
  },
  moduleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  moduleRowTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: C.gray700,
    flex: 1,
  },
  moduleRowScore: {
    fontSize: 13,
    fontWeight: '700',
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reviewToggle: {
    fontSize: 13,
    fontWeight: '600',
    color: C.primary,
  },
  reviewBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  reviewQuestion: {
    fontSize: 13,
    fontWeight: '700',
    color: C.gray900,
    lineHeight: 18,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: C.white,
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 360,
    gap: 8,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: C.gray900,
  },
});
