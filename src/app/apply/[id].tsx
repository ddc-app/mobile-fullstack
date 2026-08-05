import { useLocalSearchParams, useRouter } from 'expo-router';
import { Calendar, Check, Clock, Users } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DatePicker } from '@/components/date-picker';
import { BackHeader, Card, PageTitle, SectionLabel } from '@/components/ui';
import { formatPickedDates } from '@/constants/dates';
import { APPLICATION_QUESTIONS, liveShiftById, submitApplication, useApplications } from '@/constants/program';
import { experienceById, timeBlockById } from '@/constants/shifts';

const ANSWER_MAX = 280;

const CONFIRMATIONS = [
  "I'll follow the dress code and wear closed-toe shoes",
  "I'll bring photo ID on the day",
  "The parent/guardian contact I provide is real and reachable (if I'm under 18)",
];

export default function ApplyScreen() {
  const { id, dates } = useLocalSearchParams<{ id: string; dates?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const shift = liveShiftById(id);
  const exp = experienceById(shift.experience);
  const block = timeBlockById(shift.block);
  const alreadyApplied = useApplications().some((a) => a.shiftId === shift.id);

  // The days chosen on the shift detail screen, carried across as a param so a
  // deep link into this form keeps them.
  const [pickedDates, setPickedDates] = useState<string[]>(() =>
    (dates ?? '').split(',').filter(Boolean).sort(),
  );
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [confirmed, setConfirmed] = useState<boolean[]>(CONFIRMATIONS.map(() => false));
  const [showErrors, setShowErrors] = useState(false);
  // Submitting is not instant-looking on a phone; without this a double-tap
  // fires submit twice and pushes the confirmation screen twice.
  const [busy, setBusy] = useState(false);

  const missingAnswers = APPLICATION_QUESTIONS.filter((q) => q.required && !(answers[q.id] ?? '').trim());
  const allConfirmed = confirmed.every(Boolean);
  const needsDate = pickedDates.length === 0;
  const ready = missingAnswers.length === 0 && allConfirmed && !needsDate;

  const submit = () => {
    if (busy) return;
    if (!ready) {
      setShowErrors(true);
      return;
    }
    setBusy(true);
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
        date: pickedDates.length
          ? `${formatPickedDates(pickedDates)} · ${block.hours}`
          : `${shift.day} · ${shift.date}`,
      },
    });
  };

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950">
      <View style={{ paddingTop: insets.top }}>
        <BackHeader title="Apply" />
      </View>
      <ScrollView contentContainerClassName="gap-4 px-5 py-5">
        <PageTitle title="Apply" sub="A few short questions, honest answers beat polished ones. No essay needed." />

        {/* Shift summary */}
        <Card>
          <View className={`self-start rounded-full px-2.5 py-1 ${exp.bg}`}>
            <Text className={`text-xs font-bold ${exp.text}`}>{exp.name}</Text>
          </View>
          <Text className="mt-2 font-bold text-gray-900 dark:text-slate-100">{shift.title}</Text>
          <Text className="text-xs text-gray-500 dark:text-slate-400">
            {shift.practice} · {shift.location} · with {shift.mentor}
          </Text>
          <View className="mt-3 flex-row flex-wrap gap-x-4 gap-y-1">
            {pickedDates.length === 0 && (
              <View className="flex-row items-center gap-1">
                <Calendar size={11} color="#9ca3af" />
                <Text className="text-xs text-gray-400 dark:text-slate-500">
                  {shift.day} · {shift.date}
                </Text>
              </View>
            )}
            <View className="flex-row items-center gap-1">
              <Clock size={11} color="#9ca3af" />
              <Text className="text-xs text-gray-400 dark:text-slate-500">{block.hours}</Text>
            </View>
            <View className="flex-row items-center gap-1">
              <Users size={11} color="#9ca3af" />
              <Text className="text-xs text-gray-400 dark:text-slate-500">
                {shift.spots} spot{shift.spots > 1 ? 's' : ''}
              </Text>
            </View>
          </View>

          {/* The chosen days, or the picker when we arrived without any. */}
          {pickedDates.length > 0 ? (
            <View className="mt-4 flex-row flex-wrap items-center justify-between gap-2 rounded-xl bg-blue-50 px-4 py-3 dark:bg-blue-950/30">
              <View className="flex-1 flex-row items-center gap-2">
                <Calendar size={15} color="#1e40af" />
                <Text className="flex-1 text-sm font-bold text-blue-800 dark:text-blue-200">
                  {formatPickedDates(pickedDates)}
                </Text>
              </View>
              <Pressable onPress={() => setPickedDates([])} className="active:opacity-70">
                <Text className="text-xs font-bold text-blue-700 underline dark:text-blue-300">
                  Change dates
                </Text>
              </Pressable>
            </View>
          ) : (
            !alreadyApplied && (
              <View className="mt-4">
                <SectionLabel>Pick your dates</SectionLabel>
                <DatePicker
                  slug={shift.id}
                  spotsTotal={shift.spots}
                  value={pickedDates}
                  onChange={setPickedDates}
                />
                <Text className="mt-2 text-xs text-gray-500 dark:text-slate-400">
                  Or go back to{' '}
                  <Text
                    className="font-bold text-blue-600 underline dark:text-blue-400"
                    onPress={() => router.push({ pathname: '/opportunity/[id]', params: { id: shift.id } })}
                  >
                    the shift details
                  </Text>
                  .
                </Text>
              </View>
            )
          )}
        </Card>

        {alreadyApplied ? (
          <Card>
            <Text className="text-sm text-gray-600 dark:text-slate-300">
              You already applied to this shift. Track it in{' '}
              <Text
                className="font-bold text-blue-600 underline dark:text-blue-400"
                onPress={() => router.push('/applications')}
              >
                My Requests
              </Text>
              .
            </Text>
          </Card>
        ) : (
          <>
            {/* Questions */}
            <Card className="gap-5">
              <SectionLabel className="mb-0">Your answers</SectionLabel>
              {APPLICATION_QUESTIONS.map((q) => {
                const value = answers[q.id] ?? '';
                const missing = showErrors && q.required && !value.trim();
                return (
                  <View key={q.id} className="gap-1">
                    <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">{q.label}</Text>
                    <Text className="text-xs text-gray-500 dark:text-slate-400">{q.hint}</Text>
                    <TextInput
                      value={value}
                      onChangeText={(t) => setAnswers((a) => ({ ...a, [q.id]: t.slice(0, ANSWER_MAX) }))}
                      multiline
                      placeholder="A sentence or two is plenty"
                      placeholderTextColor="#9ca3af"
                      className={`mt-1 min-h-[76px] rounded-2xl border-2 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 dark:bg-slate-800/50 dark:text-slate-100 ${missing ? 'border-red-300 dark:border-red-900' : 'border-gray-200 dark:border-slate-700'}`}
                      style={{ textAlignVertical: 'top' }}
                    />
                    <Text className={`text-right text-xs font-medium ${missing ? 'text-red-500' : 'text-gray-400 dark:text-slate-500'}`}>
                      {missing ? 'Required' : `${value.length}/${ANSWER_MAX}`}
                    </Text>
                  </View>
                );
              })}
            </Card>

            {/* Confirmations */}
            <Card className="gap-3">
              <SectionLabel className="mb-0">Before you submit</SectionLabel>
              {CONFIRMATIONS.map((c, i) => {
                const on = confirmed[i];
                const missing = showErrors && !on;
                return (
                  <Pressable
                    key={c}
                    onPress={() => setConfirmed((arr) => arr.map((v, idx) => (idx === i ? !v : v)))}
                    className="flex-row items-start gap-2.5"
                  >
                    <View
                      className={`mt-0.5 h-4 w-4 items-center justify-center rounded border-2 ${on ? 'border-blue-600 bg-blue-600' : missing ? 'border-red-400' : 'border-gray-300 dark:border-slate-600'}`}
                    >
                      {on && <Check size={11} color="#ffffff" strokeWidth={3.5} />}
                    </View>
                    <Text className={`flex-1 text-sm ${missing ? 'text-red-600 dark:text-red-400' : 'text-gray-600 dark:text-slate-400'}`}>
                      {c}
                    </Text>
                  </Pressable>
                );
              })}
            </Card>

            {showErrors && !ready && (
              <Text className="text-center text-sm font-semibold text-red-500">
                {missingAnswers.length > 0
                  ? 'Answer the required questions above, a sentence is enough.'
                  : needsDate
                    ? 'Pick at least one date above to submit.'
                    : 'Please confirm the items above to submit.'}
              </Text>
            )}

            <Pressable
              onPress={submit}
              disabled={busy}
              className={`items-center rounded-2xl py-3.5 ${ready && !busy ? 'bg-blue-600 active:opacity-90' : 'bg-gray-300 dark:bg-slate-700'}`}
            >
              <Text className="text-sm font-bold text-white">
                {busy ? 'Submitting…' : 'Submit application'}
              </Text>
            </Pressable>
            <Text className="text-center text-xs text-gray-400 dark:text-slate-500">
              Your answers go to the program admin and your mentor, {shift.mentor}.
            </Text>
          </>
        )}
      </ScrollView>
    </View>
  );
}
