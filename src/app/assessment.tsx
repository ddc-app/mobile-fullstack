import { useRouter } from 'expo-router';
import { Award, Check, ChevronLeft, ChevronRight, Clock, X } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Circle, Svg, Text as SvgText } from 'react-native-svg';

import { Btn, Card, ProgressBar, SectionLabel } from '@/components/ui';
import { ACADEMY_MODULES, TONES } from '@/constants/academy';
import { useIsDark } from '@/constants/theme-store';
import {
  EXAM_MINUTES,
  PASS_PCT,
  buildExam,
  saveResult,
  type AssessmentResult,
  type ExamQuestion,
} from '@/constants/assessment';

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Donut chart: correct (emerald) vs missed (red), with the score in the middle. */
function ScoreDonut({ pct }: { pct: number }) {
  const dark = useIsDark();
  const r = 54;
  const c = 2 * Math.PI * r;
  const correctLen = (pct / 100) * c;
  return (
    <Svg viewBox="0 0 140 140" width={168} height={168}>
      <Circle cx={70} cy={70} r={r} fill="none" strokeWidth={16} stroke={dark ? '#450a0a' : '#fecaca'} />
      <Circle
        cx={70}
        cy={70}
        r={r}
        fill="none"
        strokeWidth={16}
        strokeLinecap={pct > 0 && pct < 100 ? 'round' : 'butt'}
        strokeDasharray={`${correctLen} ${c - correctLen}`}
        transform="rotate(-90 70 70)"
        stroke="#10b981"
      />
      <SvgText x={70} y={66} textAnchor="middle" fontSize={24} fontWeight="800" fill={dark ? '#f1f5f9' : '#111827'}>
        {`${pct}%`}
      </SvgText>
      <SvgText x={70} y={86} textAnchor="middle" fontSize={9} fontWeight="700" fill={dark ? '#64748b' : '#9ca3af'}>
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
    setResult(saveResult(r));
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
      <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
        <ScrollView contentContainerClassName="gap-3.5 px-5 py-5">
          <Card className="items-center gap-2.5 !p-6">
            <View
              className={`h-16 w-16 items-center justify-center rounded-full ${result.passed ? 'bg-emerald-50 dark:bg-emerald-950/40' : 'bg-amber-50 dark:bg-amber-950/40'}`}
            >
              <Award size={30} color={result.passed ? '#10b981' : '#f59e0b'} />
            </View>
            <Text className="text-xl font-extrabold text-gray-900 dark:text-slate-100">
              {result.passed ? 'You passed!' : 'Not this time'}
            </Text>
            <Text className="text-center text-sm text-gray-500 dark:text-slate-400">
              {result.passed
                ? 'You met the Shadow360 readiness standard. Your certificate and badge are on the way.'
                : `You need ${PASS_PCT}% to pass. Review the modules below and try again, you can retake it anytime.`}
            </Text>
            <ScoreDonut pct={result.pct} />
            <View className="flex-row gap-7">
              <View className="items-center">
                <Text className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">{result.correct}</Text>
                <Text className="text-[11px] font-semibold text-gray-500 dark:text-slate-400">Correct</Text>
              </View>
              <View className="items-center">
                <Text className="text-xl font-extrabold text-red-500">{result.total - result.correct}</Text>
                <Text className="text-[11px] font-semibold text-gray-500 dark:text-slate-400">Missed</Text>
              </View>
              <View className="items-center">
                <Text className="text-xl font-extrabold text-gray-900 dark:text-slate-100">{PASS_PCT}%</Text>
                <Text className="text-[11px] font-semibold text-gray-500 dark:text-slate-400">Needed</Text>
              </View>
            </View>
          </Card>

          {/* Per-module breakdown */}
          <Card>
            <SectionLabel>Performance by module</SectionLabel>
            <View className="gap-3">
              {ACADEMY_MODULES.filter((m) => result.perModule[m.id]).map((m) => {
                const pm = result.perModule[m.id];
                const pct = Math.round((pm.correct / pm.total) * 100);
                const t = TONES[m.tone];
                return (
                  <View key={m.id} className="gap-1.5">
                    <View className="flex-row items-center justify-between gap-2.5">
                      <Text className="flex-1 text-sm font-semibold text-gray-700 dark:text-slate-300" numberOfLines={1}>
                        {m.title}
                      </Text>
                      <Text className={`text-sm font-bold ${t.text}`}>
                        {pm.correct}/{pm.total}
                      </Text>
                    </View>
                    <ProgressBar pct={pct} color={t.solid} />
                  </View>
                );
              })}
            </View>
          </Card>

          {/* Review */}
          <View className="mt-1 flex-row items-center justify-between">
            <SectionLabel className="mb-0">
              {showAllReview ? 'All questions' : `Missed questions (${missed.length})`}
            </SectionLabel>
            <Pressable onPress={() => setShowAllReview((v) => !v)}>
              <Text className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                {showAllReview ? 'Show missed only' : 'Show all'}
              </Text>
            </Pressable>
          </View>
          {review.length === 0 ? (
            <Card>
              <Text className="text-center text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                Perfect score, nothing to review! 🎉
              </Text>
            </Card>
          ) : (
            <View className="gap-2.5">
              {review.map(({ q, i }) => {
                const chosen = answers[i];
                const isCorrect = chosen === q.correct;
                return (
                  <Card key={q.id} className="flex-row gap-2.5">
                    <View
                      className={`mt-0.5 h-6 w-6 items-center justify-center rounded-full ${isCorrect ? 'bg-emerald-50 dark:bg-emerald-950/40' : 'bg-red-50 dark:bg-red-950/40'}`}
                    >
                      {isCorrect ? (
                        <Check size={14} color="#10b981" strokeWidth={3} />
                      ) : (
                        <X size={14} color="#ef4444" strokeWidth={3} />
                      )}
                    </View>
                    <View className="flex-1 gap-1">
                      <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">
                        Q{i + 1}. {q.question}
                      </Text>
                      <Text className="text-sm">
                        <Text className="font-semibold text-gray-400 dark:text-slate-500">Your answer: </Text>
                        <Text
                          className={`font-semibold ${isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}
                        >
                          {chosen === null ? 'Not answered' : q.options[chosen]}
                        </Text>
                      </Text>
                      {!isCorrect && (
                        <Text className="text-sm">
                          <Text className="font-semibold text-gray-400 dark:text-slate-500">Correct: </Text>
                          <Text className="font-semibold text-emerald-600 dark:text-emerald-400">
                            {q.options[q.correct]}
                          </Text>
                        </Text>
                      )}
                      <Text className="text-xs leading-relaxed text-gray-500 dark:text-slate-400">{q.explanation}</Text>
                    </View>
                  </Card>
                );
              })}
            </View>
          )}

          <View className="mt-3 gap-2.5">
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
    <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center justify-between bg-white px-5 py-3.5 dark:bg-slate-900">
        <View>
          <Text className="text-xs font-extrabold tracking-widest text-emerald-600 uppercase dark:text-emerald-400">
            Readiness Assessment
          </Text>
          <Text className="mt-0.5 text-xs font-semibold text-gray-500 dark:text-slate-400">
            Question {qi + 1} of {exam.length} · {answeredCount} answered
          </Text>
        </View>
        <View
          className={`flex-row items-center gap-1.5 rounded-xl px-3 py-2 ${lowTime ? 'bg-red-50 dark:bg-red-950/40' : 'bg-gray-100 dark:bg-slate-800'}`}
        >
          <Clock size={14} color={lowTime ? '#dc2626' : '#374151'} />
          <Text className={`text-sm font-bold ${lowTime ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-slate-300'}`}>
            {formatTime(secondsLeft)}
          </Text>
        </View>
      </View>
      <View className="bg-white px-5 pb-3 dark:bg-slate-900">
        <ProgressBar pct={((qi + 1) / exam.length) * 100} color="bg-emerald-500" />
      </View>

      <ScrollView contentContainerClassName="gap-3.5 px-5 py-5">
        <Card className="!p-4">
          {q.situation ? (
            <View className="mb-3 gap-1 rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/40">
              <Text className="text-[10px] font-extrabold tracking-widest text-emerald-600 uppercase dark:text-emerald-400">
                Scenario
              </Text>
              <Text className="text-sm leading-relaxed text-gray-700 dark:text-slate-300">{q.situation}</Text>
            </View>
          ) : null}
          <Text className="text-base leading-snug font-extrabold text-gray-900 dark:text-slate-100">{q.question}</Text>
          <View className="mt-3 gap-2">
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
                  className={`rounded-2xl border-2 p-3.5 ${selected ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' : 'border-gray-200 bg-gray-50 dark:border-slate-700 dark:bg-slate-800/50'}`}
                >
                  <Text className={`text-sm font-semibold ${selected ? 'text-emerald-700 dark:text-emerald-300' : 'text-gray-700 dark:text-slate-300'}`}>
                    {opt}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        {/* nav row */}
        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={() => setQi((i) => Math.max(0, i - 1))}
            disabled={qi === 0}
            className={`flex-row items-center gap-1 rounded-xl px-3.5 py-2.5 ${qi === 0 ? 'opacity-40' : ''}`}
          >
            <ChevronLeft size={16} color="#4b5563" />
            <Text className="text-sm font-bold text-gray-600 dark:text-slate-400">Previous</Text>
          </Pressable>
          {isLast ? (
            <Pressable
              className="rounded-xl bg-emerald-500 px-[18px] py-2.5 active:opacity-80"
              onPress={() => setConfirming(true)}
            >
              <Text className="text-sm font-bold text-white">Submit exam</Text>
            </Pressable>
          ) : (
            <Pressable
              className="flex-row items-center gap-1 rounded-xl bg-blue-600 px-[18px] py-2.5 active:opacity-80"
              onPress={() => setQi((i) => Math.min(exam.length - 1, i + 1))}
            >
              <Text className="text-sm font-bold text-white">Next</Text>
              <ChevronRight size={16} color="#ffffff" />
            </Pressable>
          )}
        </View>

        {/* question navigator */}
        <View className="flex-row flex-wrap gap-1.5">
          {exam.map((_, i) => {
            const current = i === qi;
            const done = answers[i] !== null;
            return (
              <Pressable
                key={i}
                onPress={() => setQi(i)}
                className={`h-7 w-7 items-center justify-center rounded-lg ${current ? 'bg-emerald-500' : done ? 'bg-emerald-100 dark:bg-emerald-950/60' : 'bg-gray-100 dark:bg-slate-800'}`}
              >
                <Text
                  className={`text-[10px] font-bold ${current ? 'text-white' : done ? 'text-emerald-700 dark:text-emerald-400' : 'text-gray-400 dark:text-slate-500'}`}
                >
                  {i + 1}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable onPress={() => router.back()}>
          <Text className="mt-1 text-center text-xs text-gray-400 underline dark:text-slate-500">
            Exit without submitting
          </Text>
        </Pressable>
      </ScrollView>

      {/* submit confirmation */}
      <Modal visible={confirming} transparent animationType="fade" onRequestClose={() => setConfirming(false)}>
        <View className="flex-1 items-center justify-center bg-black/40 p-6">
          <View className="w-full max-w-sm items-center gap-2 rounded-3xl bg-white p-6 dark:bg-slate-900">
            <Text className="text-lg font-extrabold text-gray-900 dark:text-slate-100">Submit your exam?</Text>
            <Text className="text-center text-sm text-gray-500 dark:text-slate-400">
              {answeredCount === exam.length
                ? `All ${exam.length} questions answered. Ready to see your score?`
                : `You've answered ${answeredCount} of ${exam.length}. Unanswered questions count as incorrect.`}
            </Text>
            <Btn label="Submit and see results" onPress={submit} className="mt-3.5 w-full" />
            <Btn label="Keep working" variant="secondary" onPress={() => setConfirming(false)} className="w-full" />
          </View>
        </View>
      </Modal>
    </View>
  );
}
