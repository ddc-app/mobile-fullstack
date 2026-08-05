import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Award,
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock,
  DoorOpen,
  ListChecks,
  PartyPopper,
  Rocket,
  ScrollText,
  X,
} from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LessonBlocks } from '@/components/lesson-blocks';
import { BackHeader, Btn, SectionLabel } from '@/components/ui';
import {
  TONE_HEX,
  TONES,
  academyModuleById,
  useAcademyProgress,
  type AcademyModule,
  type QuizQuestion,
} from '@/constants/academy';
import { EXAM_MINUTES, useAssessmentResult } from '@/constants/assessment';
import { useEligibility } from '@/hooks/use-eligibility';

// ─── Quick check ─────────────────────────────────────────────────────────────

function QuickCheck({
  quiz,
  tone,
  onFinish,
}: {
  quiz: QuizQuestion[];
  tone: { text: string; bg: string; solid: string };
  onFinish: (correct: number) => void;
}) {
  const [qi, setQi] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);

  const question = quiz[qi];
  const answered = selected !== null;
  const isLast = qi === quiz.length - 1;

  const pick = (idx: number) => {
    if (answered) return;
    setSelected(idx);
    if (idx === question.correct) setCorrectCount((c) => c + 1);
  };

  const next = () => {
    if (isLast) {
      onFinish(correctCount);
    } else {
      setQi((i) => i + 1);
      setSelected(null);
    }
  };

  return (
    <View className="gap-3.5">
      <View className="flex-row gap-1.5">
        {quiz.map((_, i) => (
          <View
            key={i}
            className={`h-1.5 flex-1 rounded-full ${i < qi || (i === qi && answered) ? tone.solid : 'bg-gray-200 dark:bg-slate-700'}`}
          />
        ))}
      </View>
      <Text className="text-xs font-bold text-gray-400 dark:text-slate-500">
        Question {qi + 1} of {quiz.length}
      </Text>
      <Text className="text-base leading-snug font-extrabold text-gray-900 dark:text-slate-100">
        {question.question}
      </Text>
      <View className="gap-2">
        {question.options.map((opt, idx) => {
          const isCorrect = idx === question.correct;
          const isChosen = idx === selected;
          let cls = 'border-gray-200 bg-gray-50 dark:border-slate-700 dark:bg-slate-800/50';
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
              onPress={() => pick(idx)}
              className={`flex-row items-center justify-between gap-2.5 rounded-2xl border-2 p-3.5 ${cls}`}
            >
              <Text className={`flex-1 text-sm font-semibold ${textCls}`}>{opt}</Text>
              {answered && isCorrect && <Check size={16} color="#059669" strokeWidth={3} />}
              {answered && isChosen && !isCorrect && <X size={16} color="#ef4444" strokeWidth={3} />}
            </Pressable>
          );
        })}
      </View>
      {answered && (
        <View className={`rounded-xl p-3 ${tone.bg}`}>
          <Text className={`text-sm font-bold ${tone.text}`}>
            {selected === question.correct ? 'Nice, correct!' : 'Good try.'}
          </Text>
          <Text className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
            {question.explanation}
          </Text>
        </View>
      )}
      {answered && <Btn label={isLast ? 'See my results' : 'Next question'} onPress={next} className="w-full" />}
    </View>
  );
}

// ─── Certification screen (m10) ──────────────────────────────────────────────

const ASSESSMENT_STEPS = [
  { icon: CheckCircle2, text: 'Finish all nine Readiness Academy modules first.' },
  {
    icon: Clock,
    text: `You'll have ${EXAM_MINUTES} minutes on a visible timer, plenty if you've done the modules.`,
  },
  {
    icon: ListChecks,
    text: '50 randomized multiple-choice questions, including clinical scenarios. You can revisit and change answers before submitting.',
  },
  { icon: Award, text: 'Score 85% or higher to pass. Full performance breakdown the moment you submit.' },
];

const ASSESSMENT_REWARDS = [
  { icon: ScrollText, title: 'Readiness Certificate', desc: 'A shareable digital certificate for your portfolio.' },
  { icon: BadgeCheck, title: 'Shadow360 Ready badge', desc: "A badge on your profile that shows you're prepared." },
  { icon: DoorOpen, title: 'Shadowing unlocked', desc: 'Automatic eligibility to apply for approved opportunities.' },
];

function AssessmentScreen({ module }: { module: AcademyModule }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { result } = useAssessmentResult();
  // Certification is a server fact — show it even on a fresh install with no
  // local result cache (useEligibility mirrors GET /me's eligibility block).
  const { assessmentPassed } = useEligibility();
  const certified = assessmentPassed || (result?.passed ?? false);
  const t = TONES[module.tone];
  const Icon = module.icon;

  return (
    <View className="flex-1 bg-white dark:bg-slate-950">
      <View style={{ paddingTop: insets.top }}>
        <BackHeader title="Readiness Academy" />
      </View>
      <ScrollView contentContainerClassName="px-5 pt-5 pb-10">
        <View className={`mb-4 h-[120px] items-center justify-center rounded-3xl ${t.bg}`}>
          <Icon size={44} color={TONE_HEX[module.tone]} />
        </View>
        <Text className={`text-xs font-extrabold tracking-widest ${t.text}`}>CERTIFICATION</Text>
        <Text className="mt-1 text-2xl font-extrabold text-gray-900 dark:text-slate-100">{module.title}</Text>
        <Text className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-slate-400">{module.objective}</Text>

        <SectionLabel className="mt-5">Before you start</SectionLabel>
        <View className="gap-2.5">
          {ASSESSMENT_STEPS.map(({ icon: StepIcon, text }) => (
            <View key={text} className="flex-row items-start gap-2.5">
              <View className="h-[30px] w-[30px] items-center justify-center rounded-[9px] bg-emerald-50 dark:bg-emerald-950/40">
                <StepIcon size={15} color="#059669" />
              </View>
              <Text className="flex-1 text-sm leading-relaxed text-gray-600 dark:text-slate-400">{text}</Text>
            </View>
          ))}
        </View>

        <SectionLabel className="mt-5">What you'll earn</SectionLabel>
        <View className="gap-2.5">
          {ASSESSMENT_REWARDS.map(({ icon: RewardIcon, title, desc }) => (
            <View
              key={title}
              className="flex-row items-start gap-3 rounded-2xl border border-gray-100 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
            >
              <View className="h-[30px] w-[30px] items-center justify-center rounded-[9px] bg-emerald-50 dark:bg-emerald-950/40">
                <RewardIcon size={18} color="#059669" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">{title}</Text>
                <Text className="text-sm leading-relaxed text-gray-600 dark:text-slate-400">{desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {(result || certified) && (
          <View className="mt-5 flex-row items-center gap-2.5 rounded-2xl border border-gray-100 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
            <View className="flex-1">
              <Text className="text-[10px] font-extrabold tracking-widest text-gray-400 dark:text-slate-500">
                {result ? 'LAST ATTEMPT' : 'STATUS'}
              </Text>
              <Text className="mt-0.5 text-sm font-bold text-gray-900 dark:text-slate-100">
                {result
                  ? `${result.pct}% · ${result.correct}/${result.total} correct`
                  : 'Readiness Certificate earned'}
              </Text>
            </View>
            <View
              className={`rounded-full px-3 py-1.5 ${certified ? 'bg-emerald-50 dark:bg-emerald-950/40' : 'bg-amber-50 dark:bg-amber-950/40'}`}
            >
              <Text
                className={`text-[11px] font-bold ${certified ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}
              >
                {certified ? 'Passed' : 'Not passed yet'}
              </Text>
            </View>
          </View>
        )}

        <View className="mt-5 items-center gap-1.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-[18px] dark:border-emerald-900/60 dark:bg-emerald-950/30">
          <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">Ready to prove it?</Text>
          <Text className="text-center text-sm leading-relaxed text-gray-600 dark:text-slate-400">
            {EXAM_MINUTES} minutes on the clock. You can retake the assessment if you don't pass the first time.
          </Text>
          <Pressable
            className="mt-2.5 w-full flex-row items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-3.5 active:opacity-80"
            onPress={() => router.push('/assessment')}
          >
            <Rocket size={16} color="#ffffff" />
            <Text className="text-sm font-bold text-white">
              {result || certified ? 'Retake Assessment' : 'Launch Assessment'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

// ─── Module screen ───────────────────────────────────────────────────────────

export default function ModuleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const module = academyModuleById(id);
  const { markComplete } = useAcademyProgress();
  const [phase, setPhase] = useState<'content' | 'quiz' | 'done'>('content');
  const [score, setScore] = useState(0);

  if (module.assessment) {
    return <AssessmentScreen module={module} />;
  }

  const t = TONES[module.tone];
  const Icon = module.icon;

  return (
    <View className="flex-1 bg-white dark:bg-slate-950">
      <View style={{ paddingTop: insets.top }}>
        <BackHeader title="Readiness Academy" />
      </View>
      <ScrollView contentContainerClassName="px-5 pt-5 pb-10">
        <View className={`mb-4 h-[120px] items-center justify-center rounded-3xl ${t.bg}`}>
          <Icon size={44} color={TONE_HEX[module.tone]} />
        </View>
        <Text className={`text-xs font-extrabold tracking-widest ${t.text}`}>MODULE {module.number}</Text>
        <Text className="mt-1 text-2xl font-extrabold text-gray-900 dark:text-slate-100">{module.title}</Text>
        <Text className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-slate-400">{module.objective}</Text>

        {phase === 'content' && (
          <>
            <View className="my-5 h-px bg-gray-100 dark:bg-slate-800" />
            {module.lesson ? (
              <LessonBlocks blocks={module.lesson} />
            ) : (
              <View className="gap-[18px]">
                <View>
                  <SectionLabel>What you'll cover</SectionLabel>
                  <View className="gap-2">
                    {module.topics.map((topic) => (
                      <View key={topic} className="flex-row items-start gap-2.5">
                        <View className={`mt-1.5 h-1.5 w-1.5 rounded-full ${t.solid}`} />
                        <Text className="flex-1 text-sm leading-relaxed text-gray-600 dark:text-slate-400">
                          {topic}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
                <View>
                  <SectionLabel>Overview</SectionLabel>
                  <Text className="text-sm leading-relaxed text-gray-600 dark:text-slate-400">{module.summary}</Text>
                </View>
              </View>
            )}
            <View className="mt-6 items-center gap-1 rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
              <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">
                Done reading? Test yourself.
              </Text>
              <Text className="text-sm leading-relaxed text-gray-600 dark:text-slate-400">
                5 quick questions with instant feedback. No pass or fail.
              </Text>
              <Btn label="Start the quick check" onPress={() => setPhase('quiz')} className="mt-2.5 w-full" />
            </View>
          </>
        )}

        {phase === 'quiz' && (
          <>
            <View className="my-5 h-px bg-gray-100 dark:bg-slate-800" />
            <SectionLabel>Quick check</SectionLabel>
            <QuickCheck
              quiz={module.quiz}
              tone={t}
              onFinish={(correct) => {
                setScore(correct);
                setPhase('done');
                // Finishing the quick check IS completing the module — record
                // it right away (idempotent) so no extra tap is required.
                markComplete(module.id);
              }}
            />
          </>
        )}

        {phase === 'done' && (
          <View className="mt-6 items-center gap-2 rounded-[20px] border border-gray-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
            <View className={`h-16 w-16 items-center justify-center rounded-full ${t.bg}`}>
              <PartyPopper size={28} color={TONE_HEX[module.tone]} />
            </View>
            <Text className="text-xl font-extrabold text-gray-900 dark:text-slate-100">
              Module {module.number} complete! ✓
            </Text>
            <Text className="text-center text-sm leading-relaxed text-gray-600 dark:text-slate-400">
              You got {score} of {module.quiz.length} right on the quick check. That's just for fun, there's no pass
              or fail here — your progress is saved.
            </Text>
            <Btn
              label={module.number < 9 ? `Next: Module ${module.number + 1} →` : 'Continue to the Assessment →'}
              onPress={() => router.replace(`/module/m${module.number + 1}`)}
              className="mt-3 w-full"
            />
            <Btn label="Back to Academy" variant="ghost" onPress={() => router.back()} className="w-full" />
          </View>
        )}
      </ScrollView>
    </View>
  );
}
