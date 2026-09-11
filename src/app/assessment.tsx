import { useRouter } from 'expo-router';
import { Award, ChevronLeft, ChevronRight, Clock } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Circle, Svg, Text as SvgText } from 'react-native-svg';

import { Btn, Card, ProgressBar } from '@/components/ui';
import { PASS_PCT, saveResult } from '@/constants/assessment';
import { useIsDark } from '@/constants/theme-store';
import { refreshEligibility } from '@/hooks/use-eligibility';
import {
  ApiError,
  saveAttemptAnswers,
  startAttempt,
  submitAttempt,
  type Attempt,
  type SubmitResult,
} from '@/lib/api';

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

/**
 * The exam is server-driven: the backend draws the questions (without the
 * answer key), stamps the deadline, stores autosaved answers so the attempt
 * survives leaving the screen, and scores on submit. This screen is the UI
 * shell around that attempt.
 */
export default function AssessmentScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [qi, setQi] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const submittedRef = useRef(false);

  // Start (or resume) the server attempt — it returns any saved answers and
  // the authoritative seconds_remaining, which we tick down locally.
  useEffect(() => {
    let active = true;
    startAttempt()
      .then((a) => {
        if (!active) return;
        setAttempt(a);
        setAnswers(a.questions.map((q) => q.selected_index));
        setSecondsLeft(a.seconds_remaining);
      })
      .catch((e) => {
        if (!active) return;
        // Show the server's reason (e.g. modules not finished) instead of
        // blaming the connection.
        setLoadError(
          e instanceof ApiError
            ? e.status === 401
              ? 'Please log in to take the assessment.'
              : e.message
            : 'Could not reach the backend. Check your connection and try again.',
        );
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  /** Native stand-in for the website's page reload: back to a fresh attempt
   *  load. The attempt is resumable, so saved answers come back with it. */
  const reload = () => {
    submittedRef.current = false;
    setAttempt(null);
    setLoadError(null);
    setAnswers([]);
    setQi(0);
    setSecondsLeft(0);
    setConfirming(false);
    setSubmitting(false);
    setResult(null);
    setReloadKey((k) => k + 1);
  };

  const answeredCount = answers.filter((a) => a !== null).length;

  const submit = async () => {
    if (submittedRef.current || !attempt) return;
    submittedRef.current = true;
    setSubmitting(true);
    try {
      // Flush every answer first — the server scores what IT has saved.
      await saveAttemptAnswers(
        attempt.id,
        attempt.questions.map((q, i) => ({ question_id: q.question_id, selected_index: answers[i] })),
      ).catch(() => {}); // past-deadline autosave is rejected; submit still scores saved answers
      const r = await submitAttempt(attempt.id);
      // Cache for the display screens (Home/Portfolio read this). The server's
      // certificate row is the source of truth; `passed` stays sticky locally.
      saveResult({
        pct: r.percent,
        correct: r.score,
        total: r.total,
        passed: r.passed || r.certificate !== null,
        date: new Date().toISOString(),
        perModule: {},
      });
      refreshEligibility(); // gates across the app re-read the server verdict
      setConfirming(false);
      setResult(r);
    } catch {
      submittedRef.current = false;
      setConfirming(false);
      setLoadError('Submitting failed. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };
  const submitRef = useRef(submit);
  submitRef.current = submit;

  /** "Try again" from the error card. When the failure was the SUBMIT (the
   *  attempt is still in hand), retry the submit with the in-memory answers —
   *  nothing is lost. Only a failed load goes back through startAttempt. The
   *  error card stays up while the retry runs; success swaps in the results. */
  const retry = () => {
    if (attempt && !result) {
      void submit();
    } else {
      reload();
    }
  };

  // Countdown from the server-stamped deadline; auto-submit at zero.
  useEffect(() => {
    if (result || !attempt) return;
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
  }, [result, attempt]);

  const pick = (idx: number) => {
    if (!attempt) return;
    setAnswers((a) => {
      const next = [...a];
      next[qi] = idx;
      return next;
    });
    // Autosave in the background so the attempt survives leaving the screen.
    // A lost autosave self-heals: submit re-flushes every answer.
    saveAttemptAnswers(attempt.id, [
      { question_id: attempt.questions[qi].question_id, selected_index: idx },
    ]).catch(() => {});
  };

  // ── Loading / error ───────────────────────────────────────────────────────
  if (loadError && !result) {
    return (
      <View className="flex-1 justify-center bg-canvas px-5 dark:bg-slate-950" style={{ paddingTop: insets.top }}>
        <Card className="items-center gap-2 !p-8">
          <Text className="text-center text-sm font-semibold text-red-600 dark:text-red-400">{loadError}</Text>
          <Btn
            label={submitting ? 'Retrying…' : 'Try again'}
            onPress={submitting ? undefined : retry}
            className="mt-3 w-full"
          />
          <Btn label="Back to Academy" variant="ghost" onPress={() => router.back()} className="w-full" />
        </Card>
      </View>
    );
  }
  if (!attempt) {
    return (
      <View className="flex-1 justify-center bg-canvas px-5 dark:bg-slate-950" style={{ paddingTop: insets.top }}>
        <Card className="items-center !p-8">
          <Text className="text-sm font-semibold text-gray-500 dark:text-slate-400">Preparing your exam…</Text>
        </Card>
      </View>
    );
  }

  // ── Results ───────────────────────────────────────────────────────────────
  if (result) {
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
                : `You need ${PASS_PCT}% to pass. Review the modules and try again, you can retake it anytime.`}
            </Text>
            {result.certificate && (
              <Text className="text-xs font-bold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
                Certificate {result.certificate.serial}
              </Text>
            )}
            <ScoreDonut pct={result.percent} />
            <View className="flex-row gap-7">
              <View className="items-center">
                <Text className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">{result.score}</Text>
                <Text className="text-[11px] font-semibold text-gray-500 dark:text-slate-400">Correct</Text>
              </View>
              <View className="items-center">
                <Text className="text-xl font-extrabold text-red-500">{result.total - result.score}</Text>
                <Text className="text-[11px] font-semibold text-gray-500 dark:text-slate-400">Missed</Text>
              </View>
              <View className="items-center">
                <Text className="text-xl font-extrabold text-gray-900 dark:text-slate-100">{PASS_PCT}%</Text>
                <Text className="text-[11px] font-semibold text-gray-500 dark:text-slate-400">Needed</Text>
              </View>
            </View>
          </Card>

          <View className="mt-3 gap-2.5">
            <Btn
              label="Retake the assessment"
              variant={result.passed ? 'secondary' : 'primary'}
              onPress={reload}
            />
            <Btn label="Back to Academy" variant="ghost" onPress={() => router.back()} />
          </View>
        </ScrollView>
      </View>
    );
  }

  // ── Exam ──────────────────────────────────────────────────────────────────
  const q = attempt.questions[qi];
  const total = attempt.questions.length;
  const lowTime = secondsLeft < 5 * 60;
  const isLast = qi === total - 1;

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center justify-between bg-white px-5 py-3.5 dark:bg-slate-900">
        <View>
          <Text className="text-xs font-extrabold tracking-widest text-emerald-600 uppercase dark:text-emerald-400">
            Readiness Assessment
          </Text>
          <Text className="mt-0.5 text-xs font-semibold text-gray-500 dark:text-slate-400">
            Question {qi + 1} of {total} · {answeredCount} answered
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
        <ProgressBar pct={((qi + 1) / total) * 100} color="bg-emerald-500" />
      </View>

      <ScrollView contentContainerClassName="gap-3.5 px-5 py-5">
        <Card className="!p-4">
          {q.situation ? (
            <View className="mb-3 rounded-xl bg-emerald-50 p-3.5 dark:bg-emerald-950/40">
              <Text className="text-xs font-extrabold tracking-widest text-emerald-600 uppercase dark:text-emerald-400">
                Scenario
              </Text>
              <Text className="mt-1 text-sm leading-relaxed text-gray-700 dark:text-slate-300">
                {q.situation}
              </Text>
            </View>
          ) : null}
          <Text className="text-base leading-snug font-extrabold text-gray-900 dark:text-slate-100">{q.prompt}</Text>
          <View className="mt-3 gap-2">
            {q.options.map((opt, idx) => {
              const selected = answers[qi] === idx;
              return (
                <Pressable
                  key={opt}
                  onPress={() => pick(idx)}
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
              onPress={() => setQi((i) => Math.min(total - 1, i + 1))}
            >
              <Text className="text-sm font-bold text-white">Next</Text>
              <ChevronRight size={16} color="#ffffff" />
            </Pressable>
          )}
        </View>

        {/* question navigator */}
        <View className="flex-row flex-wrap gap-1.5">
          {attempt.questions.map((_, i) => {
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

        <Text className="mt-1 text-center text-xs text-gray-400 dark:text-slate-500">
          Answers save automatically — you can leave and pick up where you left off.
        </Text>
        <Pressable onPress={() => router.back()}>
          <Text className="text-center text-xs text-gray-400 underline dark:text-slate-500">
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
              {answeredCount === total
                ? `All ${total} questions answered. Ready to see your score?`
                : `You've answered ${answeredCount} of ${total}. Unanswered questions count as incorrect.`}
            </Text>
            <Btn
              label={submitting ? 'Scoring…' : 'Submit and see results'}
              onPress={submitting ? undefined : submit}
              className="mt-3.5 w-full"
            />
            <Btn label="Keep working" variant="secondary" onPress={() => setConfirming(false)} className="w-full" />
          </View>
        </View>
      </Modal>
    </View>
  );
}
