import { useLocalSearchParams, useRouter } from 'expo-router';
import { Calendar, CheckCircle, Circle, Clock, MapPin, Users } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DatePicker, UPCOMING_CAP, shiftAvailability } from '@/components/date-picker';
import { ScheduleFab } from '@/components/schedule-fab';
import { useScheduleEntries } from '@/app/schedule';
import { BackHeader, Btn, Card, SectionLabel } from '@/components/ui';
import { markModulesComplete } from '@/constants/academy';
import { setDemoResult } from '@/constants/assessment';
import { formatPickedDate, formatPickedDates } from '@/constants/dates';
import { demoCertify, liveShiftById, useApplications, useLiveShifts } from '@/constants/program';
import { STATIC_REQUIREMENTS, experienceById, timeBlockById } from '@/constants/shifts';
import { useEligibility } from '@/hooks/use-eligibility';

/** Applications that still occupy one of the 10 rolling slots. */
const HOLDS_A_SLOT = ['pending', 'approved', 'awaiting_consent'];

export default function OpportunityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  useLiveShifts(); // re-render when live shift data changes
  const shift = liveShiftById(id);
  const exp = experienceById(shift.experience);
  const block = timeBlockById(shift.block);
  const { modulesDone, assessmentPassed, eligible } = useEligibility();
  const applications = useApplications();
  const booked = useScheduleEntries();

  // The days the student tapped (multi-select). Carried to the apply form as a
  // `dates` param rather than component state, so the two screens agree even
  // after a deep link.
  const [pickedDates, setPickedDates] = useState<string[]>([]);

  const availability = useMemo(
    () => shiftAvailability(shift.id, shift.spots),
    [shift.id, shift.spots],
  );
  const openDays = Object.values(availability.days).filter((d) => d.available);

  const alreadyApplied = applications.some((a) => a.shiftId === shift.id);
  const heldShifts = applications.filter((a) => HOLDS_A_SLOT.includes(a.status)).length;
  const atShiftLimit = heldShifts >= UPCOMING_CAP;
  const hasPassed = shift.status === 'closed';
  const isFull = openDays.length === 0;
  const canApply = eligible && !isFull;

  const autoRequirements = [
    { label: 'Completed Shadow360 modules', done: modulesDone },
    { label: 'Passed readiness assessment', done: assessmentPassed },
  ];

  const applyLabel =
    pickedDates.length === 0
      ? 'Apply Now'
      : pickedDates.length === 1
        ? `Apply for ${formatPickedDate(pickedDates[0])}`
        : `Apply for ${pickedDates.length} days`;

  const goApply = () =>
    router.push({
      pathname: '/apply/[id]',
      params: { id: shift.id, ...(pickedDates.length ? { dates: pickedDates.join(',') } : {}) },
    });

  return (
    <View className="flex-1 bg-white dark:bg-slate-950">
      <View style={{ paddingTop: insets.top }}>
        <BackHeader />
      </View>
      <ScrollView contentContainerClassName="px-5 pb-10">
        {/* Hero */}
        <View className="gap-1.5 rounded-3xl bg-blue-800 p-[22px]">
          <Text className="self-start rounded-full bg-white/25 px-2.5 py-1 text-xs font-bold text-white">
            {exp.name} Experience
          </Text>
          <Text className="mt-1.5 text-2xl font-extrabold text-white">{shift.title}</Text>
          <Text className="text-sm text-blue-100">
            {shift.practice} · {shift.location}
          </Text>
          <View className="mt-2.5 flex-row flex-wrap gap-x-3 gap-y-2">
            <View className="flex-row items-center gap-1.5">
              <Calendar size={14} color="#dbeafe" />
              <Text className="text-xs text-blue-50">
                {shift.day} · {shift.date}
              </Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <Clock size={14} color="#dbeafe" />
              <Text className="text-xs text-blue-50">{block.hours}</Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <Users size={14} color="#dbeafe" />
              <Text className="text-xs text-blue-50">
                {shift.spots} spot{shift.spots > 1 ? 's' : ''}
              </Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <MapPin size={14} color="#dbeafe" />
              <Text className="text-xs text-blue-50">{shift.location}</Text>
            </View>
          </View>
        </View>

        <Card className="mt-6 gap-5">
          <View>
            <SectionLabel>About this experience</SectionLabel>
            <Text className="text-sm leading-relaxed text-gray-700 dark:text-slate-300">{shift.about}</Text>
            <Text className="mt-1.5 text-sm text-gray-500 dark:text-slate-400">
              {exp.duration}. {exp.desc}
            </Text>
          </View>

          <View>
            <SectionLabel>Your mentor</SectionLabel>
            <Text className="text-sm text-gray-700 dark:text-slate-300">
              <Text className="font-bold text-gray-900 dark:text-slate-100">{shift.mentor}</Text> · {shift.mentorRole}
            </Text>
          </View>

          {!alreadyApplied && !atShiftLimit && !hasPassed && (
            <View>
              <SectionLabel>Pick your dates</SectionLabel>
              <Text className="mb-3 text-sm text-gray-600 dark:text-slate-400">
                Choose one or more days you'd like to shadow. {shift.practice} takes {shift.spots}{' '}
                student{shift.spots > 1 ? 's' : ''} per day — greyed-out days are weekends,
                holidays, or already taken.
              </Text>
              <Text className="mb-3 text-sm text-gray-500 dark:text-slate-400">
                Dates open about three months ahead — right now you can book through{' '}
                <Text className="font-semibold text-gray-700 dark:text-slate-300">
                  {formatPickedDate(availability.windowEnd)}
                </Text>
                , and a new day opens every day after that.
              </Text>
              <DatePicker
                slug={shift.id}
                spotsTotal={shift.spots}
                value={pickedDates}
                onChange={setPickedDates}
                heldShifts={heldShifts}
              />
              {pickedDates.length > 0 && (
                <View className="mt-3 flex-row items-center gap-2">
                  <Calendar size={15} color="#1d4ed8" />
                  <Text className="flex-1 text-sm font-semibold text-blue-700 dark:text-blue-300">
                    {formatPickedDates(pickedDates)} · {block.hours}
                  </Text>
                </View>
              )}
            </View>
          )}

          <View>
            <SectionLabel>Requirements</SectionLabel>
            <View className="gap-2.5">
              {autoRequirements.map((r) => (
                <View key={r.label} className="flex-row items-center gap-2.5">
                  {r.done ? <CheckCircle size={17} color="#10b981" /> : <Circle size={17} color="#d1d5db" />}
                  <Text className={`flex-1 text-sm ${r.done ? 'text-gray-700 dark:text-slate-300' : 'text-gray-500 dark:text-slate-400'}`}>
                    {r.label}
                  </Text>
                  {!r.done && (
                    <Pressable onPress={() => router.push('/(tabs)/learn')}>
                      <Text className="text-xs font-bold text-blue-600 underline dark:text-blue-400">Finish this</Text>
                    </Pressable>
                  )}
                </View>
              ))}
              {STATIC_REQUIREMENTS.map((r) => (
                <View key={r} className="flex-row items-center gap-2.5">
                  <CheckCircle size={17} color="#d1d5db" />
                  <Text className="flex-1 text-sm text-gray-500 dark:text-slate-400">{r}</Text>
                </View>
              ))}
            </View>
            <Text className="mt-2.5 text-xs text-gray-400 dark:text-slate-500">
              Nothing to print or upload before applying — the agreements are e-signed by email
              after your application is approved, and health records are uploaded before your first
              shift.
            </Text>
          </View>

          {/* The apply states are mutually exclusive and strictly ordered —
              `canApply` is false at the shift limit, so the limit must be
              checked FIRST or the student lands on a misleading "get
              certified" message. */}
          {hasPassed ? (
            <View className="items-center gap-1.5 rounded-2xl bg-gray-50 p-4 dark:bg-slate-800/50">
              <Text className="text-sm font-bold text-gray-700 dark:text-slate-300">
                This shift has already taken place
              </Text>
              {alreadyApplied ? (
                <>
                  <Text className="text-center text-xs text-gray-500 dark:text-slate-400">
                    You applied to this one — see where it ended up in My Requests.
                  </Text>
                  <Btn
                    label="My Requests"
                    variant="secondary"
                    onPress={() => router.push('/applications')}
                    className="mt-1 w-full"
                  />
                </>
              ) : (
                <>
                  <Text className="text-center text-xs text-gray-500 dark:text-slate-400">
                    New shifts open all the time — keep an eye on Explore.
                  </Text>
                  <Btn
                    label="Back to Explore"
                    variant="secondary"
                    onPress={() => router.push('/(tabs)/explore')}
                    className="mt-1 w-full"
                  />
                </>
              )}
            </View>
          ) : alreadyApplied ? (
            <View className="items-center gap-1.5 rounded-2xl bg-emerald-50 p-4 dark:bg-emerald-950/30">
              <Text className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                You've applied to this shift
              </Text>
              <Btn
                label="Track in My Requests"
                variant="secondary"
                onPress={() => router.push('/applications')}
                className="mt-1 w-full"
              />
            </View>
          ) : atShiftLimit ? (
            <View className="items-center gap-1.5 rounded-2xl bg-amber-50 p-4 dark:bg-amber-950/30">
              <Text className="text-sm font-bold text-amber-800 dark:text-amber-200">
                You're holding the maximum of 10 upcoming shifts
              </Text>
              <Text className="text-center text-xs text-amber-700 dark:text-amber-300">
                A slot frees up whenever one of your shifts finishes (or is declined) — check My
                Applications to see where things stand.
              </Text>
              <Btn
                label="Go to My Requests"
                variant="secondary"
                onPress={() => router.push('/applications')}
                className="mt-1 w-full"
              />
            </View>
          ) : canApply ? (
            /* A shift can't be applied to without dates — don't offer a button
               that the gate would only reject. */
            pickedDates.length === 0 ? (
              <View className="items-center gap-1.5 rounded-2xl bg-blue-50 p-4 dark:bg-blue-950/30">
                <Text className="text-sm font-bold text-blue-800 dark:text-blue-200">
                  Pick at least one date above to continue
                </Text>
                <Text className="text-center text-xs text-blue-700 dark:text-blue-300">
                  You'll confirm them on the next screen — nothing is booked yet.
                </Text>
              </View>
            ) : (
              <Btn label={applyLabel} onPress={goApply} />
            )
          ) : isFull ? (
            <View className="items-center gap-1.5 rounded-2xl bg-gray-50 p-4 dark:bg-slate-800/50">
              <Text className="text-sm font-bold text-gray-700 dark:text-slate-300">
                Every date on this shift is taken
              </Text>
              <Text className="text-center text-xs text-gray-500 dark:text-slate-400">
                New shifts open all the time — keep an eye on Explore.
              </Text>
              <Btn
                label="Back to Explore"
                variant="secondary"
                onPress={() => router.push('/(tabs)/explore')}
                className="mt-1 w-full"
              />
            </View>
          ) : (
            <View className="items-center gap-1.5 rounded-2xl bg-gray-50 p-4 dark:bg-slate-800/50">
              <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">
                Applying unlocks when you're certified
              </Text>
              <Text className="text-center text-sm leading-relaxed text-gray-600 dark:text-slate-400">
                Complete the Academy modules and pass the readiness assessment, then come back to apply.
              </Text>
              <Btn
                label="Go to the Academy"
                variant="secondary"
                onPress={() => router.push('/(tabs)/learn')}
                className="mt-1 w-full"
              />
              <Pressable onPress={() => demoCertify(markModulesComplete, setDemoResult)}>
                <Text className="mt-1 text-[11px] font-bold text-gray-400 underline dark:text-slate-500">
                  Demo: skip ahead, certify me instantly
                </Text>
              </Pressable>
            </View>
          )}
        </Card>
      </ScrollView>

      {/* Floating schedule toggle: the picked days ring blue on the calendar,
          so a clash with an existing booking is visible before applying. */}
      <ScheduleFab bookings={booked} highlight={pickedDates} />
    </View>
  );
}
