import { useLocalSearchParams, useRouter } from 'expo-router';
import { Calendar, Check, Clock, Users } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';
import {
  APPLICATION_QUESTIONS,
  liveShiftById,
  submitApplication,
  useApplications,
} from '@/constants/program';
import { experienceById, timeBlockById } from '@/constants/shifts';

const ANSWER_MAX = 280;

const CONFIRMATIONS = [
  "I'll follow the dress code and wear closed-toe shoes",
  "I'll bring photo ID on the day",
  'A parent or guardian consents to my participation (if under 18)',
];

export default function ApplyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const shift = liveShiftById(id);
  const exp = experienceById(shift.experience);
  const block = timeBlockById(shift.block);
  const alreadyApplied = useApplications().some((a) => a.shiftId === shift.id);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [confirmed, setConfirmed] = useState<boolean[]>(CONFIRMATIONS.map(() => false));
  const [showErrors, setShowErrors] = useState(false);

  const missingAnswers = APPLICATION_QUESTIONS.filter(
    (q) => q.required && !(answers[q.id] ?? '').trim(),
  );
  const allConfirmed = confirmed.every(Boolean);
  const ready = missingAnswers.length === 0 && allConfirmed;

  const submit = () => {
    if (!ready) {
      setShowErrors(true);
      return;
    }
    submitApplication(
      shift.id,
      APPLICATION_QUESTIONS.filter((q) => (answers[q.id] ?? '').trim()).map((q) => ({
        q: q.label,
        a: (answers[q.id] ?? '').trim(),
      })),
    );
    router.replace({
      pathname: '/application-confirmation',
      params: {
        title: shift.title,
        location: `${shift.practice} · ${shift.location}`,
        date: `${shift.day} · ${shift.date}`,
      },
    });
  };

  return (
    <View style={styles.container}>
      <View style={{ paddingTop: insets.top }}>
        <BackHeader title="Apply" />
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sub}>
          A few short questions, honest answers beat polished ones. No essay needed.
        </Text>

        {/* Shift summary */}
        <View style={styles.card}>
          <View style={[styles.tierChip, { backgroundColor: exp.bg }]}>
            <Text style={[styles.tierChipText, { color: exp.text }]}>{exp.name}</Text>
          </View>
          <Text style={styles.shiftTitle}>{shift.title}</Text>
          <Text style={styles.shiftSub}>
            {shift.practice} · {shift.location} · with {shift.mentor}
          </Text>
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Calendar size={11} color={C.gray400} />
              <Text style={styles.metaText}>
                {shift.day} · {shift.date}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Clock size={11} color={C.gray400} />
              <Text style={styles.metaText}>{block.hours}</Text>
            </View>
            <View style={styles.metaItem}>
              <Users size={11} color={C.gray400} />
              <Text style={styles.metaText}>
                {shift.spots} spot{shift.spots > 1 ? 's' : ''}
              </Text>
            </View>
          </View>
        </View>

        {alreadyApplied ? (
          <View style={styles.card}>
            <Text style={styles.bodyText}>
              You already applied to this shift. Track it in My Applications.
            </Text>
          </View>
        ) : (
          <>
            {/* Questions */}
            <View style={[styles.card, { gap: 16 }]}>
              <Text style={styles.sectionLabel}>YOUR ANSWERS</Text>
              {APPLICATION_QUESTIONS.map((q) => {
                const value = answers[q.id] ?? '';
                const missing = showErrors && q.required && !value.trim();
                return (
                  <View key={q.id} style={{ gap: 4 }}>
                    <Text style={styles.qLabel}>{q.label}</Text>
                    <Text style={styles.qHint}>{q.hint}</Text>
                    <TextInput
                      value={value}
                      onChangeText={(t) =>
                        setAnswers((a) => ({ ...a, [q.id]: t.slice(0, ANSWER_MAX) }))
                      }
                      multiline
                      placeholder="A sentence or two is plenty"
                      placeholderTextColor={C.gray400}
                      style={[styles.answerInput, missing && { borderColor: '#FCA5A5' }]}
                    />
                    <Text style={[styles.counter, missing && { color: '#EF4444' }]}>
                      {missing ? 'Required' : `${value.length}/${ANSWER_MAX}`}
                    </Text>
                  </View>
                );
              })}
            </View>

            {/* Confirmations */}
            <View style={[styles.card, { gap: 12 }]}>
              <Text style={styles.sectionLabel}>BEFORE YOU SUBMIT</Text>
              {CONFIRMATIONS.map((c, i) => {
                const on = confirmed[i];
                const missing = showErrors && !on;
                return (
                  <Pressable
                    key={c}
                    onPress={() =>
                      setConfirmed((arr) => arr.map((v, idx) => (idx === i ? !v : v)))
                    }
                    style={styles.confirmRow}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        on && { backgroundColor: C.primary, borderColor: C.primary },
                        missing && { borderColor: '#FCA5A5' },
                      ]}
                    >
                      {on && <Check size={11} color={C.white} strokeWidth={3.5} />}
                    </View>
                    <Text style={[styles.bodyText, { flex: 1 }, missing && { color: '#DC2626' }]}>
                      {c}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {showErrors && !ready && (
              <Text style={styles.errorText}>
                {missingAnswers.length > 0
                  ? 'Answer the required questions above, a sentence is enough.'
                  : 'Please confirm the items above to submit.'}
              </Text>
            )}

            <Pressable
              onPress={submit}
              style={[styles.submitBtn, { backgroundColor: ready ? C.primary : C.gray300 }]}
            >
              <Text style={styles.submitBtnText}>Submit application</Text>
            </Pressable>
            <Text style={styles.footNote}>
              Your answers go to the program admin and your mentor, {shift.mentor}.
            </Text>
          </>
        )}
      </ScrollView>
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
    gap: 16,
  },
  sub: {
    fontSize: 13,
    lineHeight: 18,
    color: C.gray500,
  },
  card: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    gap: 4,
  },
  tierChip: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  tierChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  shiftTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
    marginTop: 6,
  },
  shiftSub: {
    fontSize: 12,
    color: C.gray500,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    color: C.gray400,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: C.gray400,
  },
  qLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
  },
  qHint: {
    fontSize: 12,
    lineHeight: 17,
    color: C.gray500,
  },
  answerInput: {
    marginTop: 4,
    minHeight: 76,
    borderWidth: 2,
    borderColor: C.gray200,
    borderRadius: 14,
    backgroundColor: C.gray50,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    color: C.gray900,
    textAlignVertical: 'top',
  },
  counter: {
    fontSize: 11,
    color: C.gray400,
    textAlign: 'right',
  },
  confirmRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  checkbox: {
    marginTop: 2,
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: C.gray300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyText: {
    fontSize: 13,
    lineHeight: 19,
    color: C.gray600,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#EF4444',
    textAlign: 'center',
  },
  submitBtn: {
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  submitBtnText: {
    color: C.white,
    fontWeight: '700',
    fontSize: 14,
  },
  footNote: {
    fontSize: 11,
    color: C.gray400,
    textAlign: 'center',
  },
});
