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
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LessonBlocks } from '@/components/lesson-blocks';
import { BackHeader, Btn } from '@/components/ui-kit';
import {
  TONES,
  academyModuleById,
  useAcademyProgress,
  type AcademyModule,
  type QuizQuestion,
} from '@/constants/academy';
import { EXAM_MINUTES, useAssessmentResult } from '@/constants/assessment';
import { Palette as C } from '@/constants/design';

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
    <View style={{ gap: 14 }}>
      {/* progress dots */}
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {quiz.map((_, i) => (
          <View
            key={i}
            style={[
              qcStyles.dot,
              { backgroundColor: i < qi || (i === qi && answered) ? tone.solid : C.gray200 },
            ]}
          />
        ))}
      </View>
      <Text style={qcStyles.counter}>
        Question {qi + 1} of {quiz.length}
      </Text>
      <Text style={qcStyles.question}>{question.question}</Text>
      <View style={{ gap: 8 }}>
        {question.options.map((opt, idx) => {
          const isCorrect = idx === question.correct;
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
              onPress={() => pick(idx)}
              style={[qcStyles.option, { borderColor: border, backgroundColor: bg }]}
            >
              <Text style={[qcStyles.optionText, { color }]}>{opt}</Text>
              {answered && isCorrect && <Check size={16} color="#059669" strokeWidth={3} />}
              {answered && isChosen && !isCorrect && <X size={16} color="#EF4444" strokeWidth={3} />}
            </Pressable>
          );
        })}
      </View>
      {answered && (
        <View style={[qcStyles.explain, { backgroundColor: tone.bg }]}>
          <Text style={[qcStyles.explainTitle, { color: tone.text }]}>
            {selected === question.correct ? 'Nice, correct!' : 'Good try.'}
          </Text>
          <Text style={qcStyles.explainBody}>{question.explanation}</Text>
        </View>
      )}
      {answered && (
        <Btn label={isLast ? 'See my results' : 'Next question'} onPress={next} />
      )}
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
  const t = TONES[module.tone];
  const Icon = module.icon;

  return (
    <View style={styles.container}>
      <View style={{ paddingTop: insets.top }}>
        <BackHeader title="Readiness Academy" />
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.hero, { backgroundColor: t.bg }]}>
          <Icon size={44} color={t.text} />
        </View>
        <Text style={[styles.moduleEyebrow, { color: t.text }]}>CERTIFICATION</Text>
        <Text style={styles.moduleTitle}>{module.title}</Text>
        <Text style={styles.moduleObjective}>{module.objective}</Text>

        <Text style={styles.sectionLabel}>BEFORE YOU START</Text>
        <View style={{ gap: 10 }}>
          {ASSESSMENT_STEPS.map(({ icon: StepIcon, text }) => (
            <View key={text} style={styles.stepRow}>
              <View style={styles.stepIcon}>
                <StepIcon size={15} color="#059669" />
              </View>
              <Text style={[styles.bodyText, { flex: 1 }]}>{text}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionLabel}>WHAT YOU'LL EARN</Text>
        <View style={{ gap: 10 }}>
          {ASSESSMENT_REWARDS.map(({ icon: RewardIcon, title, desc }) => (
            <View key={title} style={styles.rewardCard}>
              <View style={styles.stepIcon}>
                <RewardIcon size={18} color="#059669" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rewardTitle}>{title}</Text>
                <Text style={styles.bodyText}>{desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {result && (
          <View style={styles.lastAttempt}>
            <View style={{ flex: 1 }}>
              <Text style={styles.lastAttemptLabel}>LAST ATTEMPT</Text>
              <Text style={styles.lastAttemptScore}>
                {result.pct}% · {result.correct}/{result.total} correct
              </Text>
            </View>
            <View
              style={[
                styles.passChip,
                { backgroundColor: result.passed ? '#ECFDF5' : '#FFFBEB' },
              ]}
            >
              <Text style={{ fontSize: 11, fontWeight: '700', color: result.passed ? '#059669' : '#D97706' }}>
                {result.passed ? 'Passed' : 'Not passed yet'}
              </Text>
            </View>
          </View>
        )}

        <View style={styles.launchCard}>
          <Text style={styles.launchTitle}>Ready to prove it?</Text>
          <Text style={styles.bodyText}>
            {EXAM_MINUTES} minutes on the clock. You can retake the assessment if you don't pass the
            first time.
          </Text>
          <Pressable style={styles.launchBtn} onPress={() => router.push('/assessment')}>
            <Rocket size={16} color={C.white} />
            <Text style={styles.launchBtnText}>
              {result ? 'Retake Assessment' : 'Launch Assessment'}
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
  const { progress, markComplete } = useAcademyProgress();
  const [phase, setPhase] = useState<'content' | 'quiz' | 'done'>('content');
  const [score, setScore] = useState(0);

  if (module.assessment) {
    return <AssessmentScreen module={module} />;
  }

  const t = TONES[module.tone];
  const Icon = module.icon;

  return (
    <View style={styles.container}>
      <View style={{ paddingTop: insets.top }}>
        <BackHeader title="Readiness Academy" />
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.hero, { backgroundColor: t.bg }]}>
          <Icon size={44} color={t.text} />
        </View>
        <Text style={[styles.moduleEyebrow, { color: t.text }]}>MODULE {module.number}</Text>
        <Text style={styles.moduleTitle}>{module.title}</Text>
        <Text style={styles.moduleObjective}>{module.objective}</Text>

        {phase === 'content' && (
          <>
            <View style={styles.divider} />
            {module.lesson ? (
              <LessonBlocks blocks={module.lesson} />
            ) : (
              <View style={{ gap: 18 }}>
                <View>
                  <Text style={styles.sectionLabel}>WHAT YOU'LL COVER</Text>
                  <View style={{ gap: 8 }}>
                    {module.topics.map((topic) => (
                      <View key={topic} style={styles.topicRow}>
                        <View style={[styles.topicDot, { backgroundColor: t.solid }]} />
                        <Text style={[styles.bodyText, { flex: 1 }]}>{topic}</Text>
                      </View>
                    ))}
                  </View>
                </View>
                <View>
                  <Text style={styles.sectionLabel}>OVERVIEW</Text>
                  <Text style={styles.bodyText}>{module.summary}</Text>
                </View>
              </View>
            )}
            <View style={styles.quizPrompt}>
              <Text style={styles.launchTitle}>Done reading? Test yourself.</Text>
              <Text style={styles.bodyText}>
                5 quick questions with instant feedback. No pass or fail.
              </Text>
              <Btn label="Start the quick check" onPress={() => setPhase('quiz')} style={{ marginTop: 10 }} />
            </View>
          </>
        )}

        {phase === 'quiz' && (
          <>
            <View style={styles.divider} />
            <Text style={styles.sectionLabel}>QUICK CHECK</Text>
            <QuickCheck
              quiz={module.quiz}
              tone={t}
              onFinish={(correct) => {
                setScore(correct);
                setPhase('done');
              }}
            />
          </>
        )}

        {phase === 'done' && (
          <View style={styles.doneCard}>
            <View style={[styles.doneIcon, { backgroundColor: t.bg }]}>
              <PartyPopper size={28} color={t.text} />
            </View>
            <Text style={styles.doneTitle}>Nice work!</Text>
            <Text style={[styles.bodyText, { textAlign: 'center' }]}>
              You got {score} of {module.quiz.length} right on the quick check. That's just for fun,
              there's no pass or fail here.
            </Text>
            <Btn
              label={progress[module.id] ? 'Module complete' : 'Mark module complete'}
              onPress={() => {
                markComplete(module.id);
                router.back();
              }}
              style={{ marginTop: 12 }}
            />
            <Btn label="Back to Academy" variant="ghost" onPress={() => router.back()} />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const qcStyles = StyleSheet.create({
  dot: {
    flex: 1,
    height: 5,
    borderRadius: 999,
  },
  counter: {
    fontSize: 12,
    fontWeight: '700',
    color: C.gray400,
  },
  question: {
    fontSize: 16,
    fontWeight: '800',
    color: C.gray900,
    lineHeight: 23,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    borderWidth: 2,
    borderRadius: 14,
    padding: 14,
  },
  optionText: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
    lineHeight: 18,
  },
  explain: {
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  explainTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  explainBody: {
    fontSize: 13,
    lineHeight: 19,
    color: C.gray600,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.white,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  hero: {
    height: 120,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  moduleEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
  moduleTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: C.gray900,
    marginTop: 4,
  },
  moduleObjective: {
    fontSize: 14,
    lineHeight: 21,
    color: C.gray600,
    marginTop: 8,
  },
  divider: {
    height: 1,
    backgroundColor: C.gray100,
    marginVertical: 20,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: C.gray400,
    marginTop: 20,
    marginBottom: 10,
  },
  bodyText: {
    fontSize: 13,
    lineHeight: 19,
    color: C.gray600,
  },
  topicRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  topicDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
  },
  quizPrompt: {
    marginTop: 24,
    backgroundColor: C.gray50,
    borderWidth: 1,
    borderColor: C.gray200,
    borderRadius: 16,
    padding: 16,
    gap: 4,
    alignItems: 'center',
  },
  doneCard: {
    marginTop: 24,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.gray200,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  doneIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: C.gray900,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  stepIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rewardCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.gray200,
    borderRadius: 16,
    padding: 14,
    alignItems: 'flex-start',
  },
  rewardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: C.gray900,
  },
  lastAttempt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.gray200,
    borderRadius: 16,
    padding: 14,
    marginTop: 20,
  },
  lastAttemptLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: C.gray400,
  },
  lastAttemptScore: {
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
    marginTop: 2,
  },
  passChip: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  launchCard: {
    marginTop: 20,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 16,
    padding: 18,
    gap: 6,
    alignItems: 'center',
  },
  launchTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
  },
  launchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#10B981',
    borderRadius: 16,
    paddingVertical: 14,
    width: '100%',
    marginTop: 10,
  },
  launchBtnText: {
    color: C.white,
    fontWeight: '700',
    fontSize: 14,
  },
});
