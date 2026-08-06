import { useLocalSearchParams, useRouter } from 'expo-router';
import { Calendar, Check, Clock, MapPin, Users } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DatePicker } from '@/components/date-picker';
import { BackHeader, Btn, Card, PageTitle, SectionLabel } from '@/components/ui';
import { formatPickedDates } from '@/constants/dates';
import { APPLICATION_QUESTIONS, submitApplication } from '@/constants/program';
import {
  experienceById,
  timeBlockById,
  visitBoundsFor,
  type ExperienceId,
  type TimeBlockId,
} from '@/constants/shifts';
import { ApiError, getShiftDetail, shiftHasPassed, type ApiShiftDetail } from '@/lib/api';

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

  const [detail, setDetail] = useState<ApiShiftDetail | null>(null);
  const [loadError, setLoadError] = useState(false);
  // The days chosen on the shift detail screen, carried across as a param so a
  // deep link into this form keeps them.
  const [pickedDates, setPickedDates] = useState<string[]>(() =>
    (dates ?? '').split(',').filter(Boolean).sort(),
  );
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [confirmed, setConfirmed] = useState<boolean[]>(CONFIRMATIONS.map(() => false));
  const [showErrors, setShowErrors] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  // Set when the server rejects the submit for the whole-offering roster cap
  // (message mentions "students" / "maximum of") rather than a stale date —
  // that's not fixable by re-picking dates, the opportunity is just closed.
  const [rosterClosed, setRosterClosed] = useState(false);
  // Submitting is a real network round-trip; without this a double-tap fires
  // submit twice and pushes the confirmation screen twice.
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    getShiftDetail(id ?? '')
      .then((d) => {
        if (live) setDetail(d);
      })
      .catch(() => {
        if (live) setLoadError(true);
      });
    return () => {
      live = false;
    };
  }, [id]);

  const missingAnswers = APPLICATION_QUESTIONS.filter((q) => q.required && !(answers[q.id] ?? '').trim());
  const allConfirmed = confirmed.every(Boolean);
  // Visit-count rules per tier (server-enforced at apply — see VISIT_BOUNDS):
  // intro/standard need exactly one date, longitudinal needs 3-5.
  const { min: minVisits, max: maxVisits } = visitBoundsFor(
    (detail?.experience ?? 'intro') as ExperienceId,
  );
  // A site shift can't be submitted without enough dates for its tier — the
  // server would 422.
  const needsDate = detail?.site != null && pickedDates.length < minVisits;
  const ready = missingAnswers.length === 0 && allConfirmed && !needsDate;

  const submit = async () => {
    if (busy || !detail) return;
    if (!ready) {
      setShowErrors(true);
      return;
    }
    setServerError(null);
    setBusy(true);
    try {
      // The server-gated application (re-checks eligibility, caps, and date
      // availability) is the only record; the short answers ride along for
      // the admin's review.
      await submitApplication(
        detail.id,
        APPLICATION_QUESTIONS.filter((q) => (answers[q.id] ?? '').trim()).map((q) => ({
          q: q.label,
          a: (answers[q.id] ?? '').trim(),
        })),
        pickedDates,
      );
      router.replace({
        pathname: '/application-confirmation',
        params: {
          title: detail.title,
          location: detail.site
            ? `${detail.site.name} · ${detail.site.address}, ${detail.site.city}`
            : [detail.practice, detail.location].filter(Boolean).join(' · '),
          date: pickedDates.length
            ? `${formatPickedDates(pickedDates)} · ${
                detail.site
                  ? `${detail.site.opens_at}–${detail.site.closes_at}`
                  : timeBlockById((detail.block ?? 'morning') as TimeBlockId).hours
              }`
            : `${detail.day ?? ''} · ${detail.date ?? ''}`,
        },
      });
    } catch (e) {
      const message =
        e instanceof ApiError ? e.message : 'Could not submit. Check your connection and try again.';
      setServerError(message);
      if (e instanceof ApiError && (e.status === 409 || e.status === 422) && detail.site) {
        // The roster cap (whole-offering headcount, distinct from per-day
        // seats): the backend's message names it ("...maximum of N
        // students..."). That's not a stale-calendar problem — the whole
        // opportunity is closed, so don't invite a retry with different
        // dates, just point the student back to Explore.
        if (/\bstudents\b|\bmaximum of\b/i.test(message)) {
          setRosterClosed(true);
        } else {
          // Otherwise a date itself went stale (filled up, or the window
          // moved). Clear it so the student re-picks from a fresh calendar
          // instead of resubmitting the same dead day.
          setPickedDates([]);
        }
      }
    } finally {
      setBusy(false);
    }
  };

  if (loadError) {
    return (
      <View className="flex-1 bg-canvas dark:bg-slate-950">
        <View style={{ paddingTop: insets.top }}>
          <BackHeader title="Apply" />
        </View>
        <View className="px-5 pt-6">
          <Card className="items-center p-8">
            <Text className="text-sm font-bold text-gray-700 dark:text-slate-300">
              This shift isn't available anymore.
            </Text>
          </Card>
        </View>
      </View>
    );
  }
  if (!detail) {
    return (
      <View className="flex-1 bg-canvas dark:bg-slate-950">
        <View style={{ paddingTop: insets.top }}>
          <BackHeader title="Apply" />
        </View>
        <View className="px-5 pt-6">
          <Card className="items-center p-8">
            <Text className="text-sm font-semibold text-gray-500 dark:text-slate-400">Loading…</Text>
          </Card>
        </View>
      </View>
    );
  }
  if (shiftHasPassed(detail)) {
    // Backend would 409 the submit anyway; don't render a form that can't succeed.
    return (
      <View className="flex-1 bg-canvas dark:bg-slate-950">
        <View style={{ paddingTop: insets.top }}>
          <BackHeader title="Apply" />
        </View>
        <View className="px-5 pt-6">
          <Card className="items-center gap-1.5 p-8">
            <Text className="text-sm font-bold text-gray-700 dark:text-slate-300">
              This shift has already taken place
            </Text>
            <Text className="text-center text-xs text-gray-500 dark:text-slate-400">
              New shifts open all the time — keep an eye on Explore.
            </Text>
            <Btn
              label="Back to Explore"
              variant="secondary"
              onPress={() => router.push('/(tabs)/explore')}
              className="mt-2 w-full"
            />
          </Card>
        </View>
      </View>
    );
  }

  const exp = experienceById((detail.experience ?? 'intro') as ExperienceId);
  const block = timeBlockById((detail.block ?? 'morning') as TimeBlockId);
  const site = detail.site;
  const spots = detail.spots_remaining;
  const alreadyApplied = detail.already_applied;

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
          <Text className="mt-2 font-bold text-gray-900 dark:text-slate-100">{detail.title}</Text>
          <Text className="text-xs text-gray-500 dark:text-slate-400">
            {site
              ? site.name
              : [
                  [detail.practice, detail.location].filter(Boolean).join(' · '),
                  detail.mentor ? `with ${detail.mentor}` : '',
                ]
                  .filter(Boolean)
                  .join(' · ')}
          </Text>
          <View className="mt-3 flex-row flex-wrap gap-x-4 gap-y-1">
            {site && (
              <View className="flex-row items-center gap-1">
                <MapPin size={11} color="#9ca3af" />
                <Text className="text-xs text-gray-400 dark:text-slate-500">
                  {site.address}, {site.city}
                </Text>
              </View>
            )}
            <View className="flex-row items-center gap-1">
              <Clock size={11} color="#9ca3af" />
              <Text className="text-xs text-gray-400 dark:text-slate-500">
                {site ? `${site.opens_at}–${site.closes_at}` : block.hours}
              </Text>
            </View>
            <View className="flex-row items-center gap-1">
              <Users size={11} color="#9ca3af" />
              <Text className="text-xs text-gray-400 dark:text-slate-500">
                {spots} spot{spots > 1 ? 's' : ''}
                {detail.spots_are_per_day ? ' per day' : ''}
              </Text>
            </View>
            {!site && (
              <View className="flex-row items-center gap-1">
                <Calendar size={11} color="#9ca3af" />
                <Text className="text-xs text-gray-400 dark:text-slate-500">
                  {detail.day ?? 'TBD'} · {detail.date ?? 'TBD'}
                </Text>
              </View>
            )}
          </View>

          {/* The chosen days (once there are enough for this tier), or the
              picker when we arrived without any / without enough yet. */}
          {site && pickedDates.length >= minVisits && (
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
          )}
          {site && pickedDates.length < minVisits && !alreadyApplied && (
            <View className="mt-4">
              <SectionLabel>Pick your dates</SectionLabel>
              <DatePicker
                slug={detail.id}
                value={pickedDates}
                onChange={setPickedDates}
                minVisits={minVisits}
                maxVisits={maxVisits}
              />
              <Text className="mt-2 text-xs text-gray-500 dark:text-slate-400">
                Or go back to{' '}
                <Text
                  className="font-bold text-blue-600 underline dark:text-blue-400"
                  onPress={() => router.push({ pathname: '/opportunity/[id]', params: { id: detail.id } })}
                >
                  the shift details
                </Text>
                .
              </Text>
            </View>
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

            {rosterClosed ? (
              <Card className="items-center gap-1.5">
                <Text className="text-center text-sm font-bold text-gray-700 dark:text-slate-300">
                  {serverError}
                </Text>
                <Btn
                  label="Back to Explore"
                  variant="secondary"
                  onPress={() => router.push('/(tabs)/explore')}
                  className="mt-1 w-full"
                />
              </Card>
            ) : (
              <>
                {showErrors && !ready && (
                  <Text className="text-center text-sm font-semibold text-red-500">
                    {needsDate
                      ? maxVisits > 1
                        ? `Pick ${minVisits} to ${maxVisits} dates to shadow.`
                        : 'Pick a date to shadow.'
                      : missingAnswers.length > 0
                        ? 'Answer the required questions above, a sentence is enough.'
                        : 'Please confirm the items above to submit.'}
                  </Text>
                )}
                {serverError && (
                  <Text className="text-center text-sm font-semibold text-red-500">{serverError}</Text>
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
                  {detail.mentor
                    ? `Your answers go to the program admin and your mentor, ${detail.mentor}.`
                    : 'Your answers go to the program admin and the team hosting you.'}
                </Text>
              </>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}
