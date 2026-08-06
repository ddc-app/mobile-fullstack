import { useLocalSearchParams, useRouter } from 'expo-router';
import { Calendar, CheckCircle, Circle, Clock, MapPin, Users } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatDays, formatWindow } from '@/app/(tabs)/explore';
import { useScheduleEntries } from '@/app/schedule';
import { DatePicker } from '@/components/date-picker';
import { ScheduleFab } from '@/components/schedule-fab';
import { BackHeader, Btn, Card, SectionLabel } from '@/components/ui';
import { markModulesComplete } from '@/constants/academy';
import { setDemoResult } from '@/constants/assessment';
import { formatPickedDate, formatPickedDates } from '@/constants/dates';
import { APPLICATION_STATUS_LABEL, demoCertify } from '@/constants/program';
import {
  STATIC_REQUIREMENTS,
  experienceById,
  timeBlockById,
  visitBoundsFor,
  type ExperienceId,
  type TimeBlockId,
} from '@/constants/shifts';
import { getShiftDetail, shiftHasPassed, type ApiShiftDetail } from '@/lib/api';

export default function OpportunityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const booked = useScheduleEntries();

  // The server's verdict on this shift for THIS student: requirements,
  // already-applied, load caps, fullness. No local re-derivation.
  const [detail, setDetail] = useState<ApiShiftDetail | null>(null);
  const [loadError, setLoadError] = useState(false);
  // The days the student tapped (multi-select). Carried to the apply form as a
  // `dates` param rather than component state, so the two screens agree even
  // after a deep link.
  const [pickedDates, setPickedDates] = useState<string[]>([]);

  useEffect(() => {
    let live = true;
    setDetail(null);
    setLoadError(false);
    setPickedDates([]); // navigating to another shift must not carry dates over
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

  // A bad or retired slug is a fact to render, never a reason to show some
  // other shift.
  if (loadError) {
    return (
      <View className="flex-1 bg-white dark:bg-slate-950">
        <View style={{ paddingTop: insets.top }}>
          <BackHeader />
        </View>
        <View className="px-5 pt-6">
          <Card className="items-center gap-1.5 p-8">
            <Text className="text-sm font-bold text-gray-700 dark:text-slate-300">
              This shift isn't available anymore.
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
  if (!detail) {
    return (
      <View className="flex-1 bg-white dark:bg-slate-950">
        <View style={{ paddingTop: insets.top }}>
          <BackHeader />
        </View>
        <View className="px-5 pt-6">
          <Card className="items-center p-8">
            <Text className="text-sm font-semibold text-gray-500 dark:text-slate-400">Loading…</Text>
          </Card>
        </View>
      </View>
    );
  }

  const tierId = (detail.experience ?? 'intro') as ExperienceId;
  const exp = experienceById(tierId);
  const block = timeBlockById((detail.block ?? 'morning') as TimeBlockId);
  const site = detail.site;
  const reqs = detail.requirements;
  const hasPassed = shiftHasPassed(detail);
  // Visit-count rules per tier (server-enforced at apply — see VISIT_BOUNDS):
  // intro/standard are single-visit, longitudinal needs a run of 3-5 dates.
  const { min: minVisits, max: maxVisits } = visitBoundsFor(tierId);
  const isLongitudinal = tierId === 'longitudinal';
  // A roster-full shift (whole-offering headcount cap) never opens again for
  // THIS offering, unlike a per-day-full one which might open tomorrow — the
  // student needs to know which kind of "full" they're looking at.
  const rosterFull = detail.students_enrolled >= detail.students_max;
  // Booking releases on a rolling basis, so show the date a student can
  // actually book through rather than the offering's far-off end.
  const window = detail.booking_open_through
    ? `Booking open through ${formatPickedDate(detail.booking_open_through, { noWeekday: true })}`
    : formatWindow(detail.available_from, detail.available_until);
  const spots = detail.spots_remaining;

  const autoRequirements = [
    { label: 'Completed Shadow360 modules', done: reqs.modules_complete },
    { label: 'Passed readiness assessment', done: reqs.certified },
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
      params: { id: detail.id, ...(pickedDates.length ? { dates: pickedDates.join(',') } : {}) },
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
          <Text className="mt-1.5 text-2xl font-extrabold text-white">{detail.title}</Text>
          <Text className="text-sm text-blue-100">
            {site ? site.name : [detail.practice, detail.location].filter(Boolean).join(' · ')}
          </Text>
          <View className="mt-2.5 flex-row flex-wrap gap-x-3 gap-y-2">
            {site ? (
              <>
                <View className="flex-row items-center gap-1.5">
                  <MapPin size={14} color="#dbeafe" />
                  <Text className="text-xs text-blue-50">
                    {site.address}, {site.city}, {site.state}
                    {site.postal_code ? ` ${site.postal_code}` : ''}
                  </Text>
                </View>
                <View className="flex-row items-center gap-1.5">
                  <Clock size={14} color="#dbeafe" />
                  <Text className="text-xs text-blue-50">
                    {formatDays(site.days)} · {site.opens_at}–{site.closes_at}
                  </Text>
                </View>
              </>
            ) : (
              <>
                <View className="flex-row items-center gap-1.5">
                  <Calendar size={14} color="#dbeafe" />
                  <Text className="text-xs text-blue-50">
                    {detail.day ?? 'TBD'} · {detail.date ?? 'TBD'}
                  </Text>
                </View>
                <View className="flex-row items-center gap-1.5">
                  <Clock size={14} color="#dbeafe" />
                  <Text className="text-xs text-blue-50">{block.hours}</Text>
                </View>
                {detail.location ? (
                  <View className="flex-row items-center gap-1.5">
                    <MapPin size={14} color="#dbeafe" />
                    <Text className="text-xs text-blue-50">{detail.location}</Text>
                  </View>
                ) : null}
              </>
            )}
            {window && (
              <View className="flex-row items-center gap-1.5">
                <Calendar size={14} color="#dbeafe" />
                <Text className="text-xs text-blue-50">{window}</Text>
              </View>
            )}
            <View className="flex-row items-center gap-1.5">
              <Users size={14} color="#dbeafe" />
              <Text className="text-xs text-blue-50">
                {spots} spot{spots > 1 ? 's' : ''}
                {detail.spots_are_per_day ? ' per day' : ''}
              </Text>
            </View>
          </View>
        </View>

        <Card className="mt-6 gap-5">
          <View>
            <SectionLabel>About this experience</SectionLabel>
            <Text className="text-sm leading-relaxed text-gray-700 dark:text-slate-300">{detail.about}</Text>
            <Text className="mt-1.5 text-sm text-gray-500 dark:text-slate-400">
              {exp.duration}. {exp.desc}
            </Text>
          </View>

          {site && (
            <View>
              <SectionLabel>Where you'll be</SectionLabel>
              <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">{site.name}</Text>
              <Text className="text-sm text-gray-700 dark:text-slate-300">
                {site.address}
                {'\n'}
                {site.city}, {site.state}
                {site.postal_code ? ` ${site.postal_code}` : ''}
              </Text>
              <View className="mt-3 gap-2">
                <View>
                  <Text className="text-sm text-gray-500 dark:text-slate-400">Open</Text>
                  <Text className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                    {formatDays(site.days)} · {site.opens_at} – {site.closes_at}
                  </Text>
                </View>
                <View>
                  <Text className="text-sm text-gray-500 dark:text-slate-400">Booking open</Text>
                  <Text className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                    {detail.booking_open_through
                      ? `Through ${formatPickedDate(detail.booking_open_through)}`
                      : (formatWindow(detail.available_from, detail.available_until) ??
                        'Dates to be confirmed')}
                  </Text>
                  {detail.available_until && (
                    <Text className="mt-0.5 text-xs text-gray-500 dark:text-slate-400">
                      This shift runs through{' '}
                      {formatPickedDate(detail.available_until, { noWeekday: true })}
                    </Text>
                  )}
                </View>
                <View>
                  <Text className="text-sm text-gray-500 dark:text-slate-400">You may shadow</Text>
                  <Text className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                    {site.roles.join(' · ')}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {detail.mentor ? (
            <View>
              <SectionLabel>Your mentor</SectionLabel>
              <Text className="text-sm text-gray-700 dark:text-slate-300">
                <Text className="font-bold text-gray-900 dark:text-slate-100">{detail.mentor}</Text>
                {detail.mentor_role ? ` · ${detail.mentor_role}` : ''}
              </Text>
            </View>
          ) : null}

          {site && !detail.already_applied && !detail.at_shift_limit && !hasPassed && (
            <View>
              <SectionLabel>Pick your dates</SectionLabel>
              <Text className="mb-3 text-sm text-gray-600 dark:text-slate-400">
                {isLongitudinal
                  ? `This is a placement — pick ${minVisits} to ${maxVisits} days you'll return for continuity of care. `
                  : "Choose the day you'd like to shadow. "}
                {site.short_name} takes {detail.spots_total} student
                {detail.spots_total > 1 ? 's' : ''} per day — greyed-out days are weekends,
                holidays, or already taken.
              </Text>
              {detail.booking_open_through && (
                <Text className="mb-3 text-sm text-gray-500 dark:text-slate-400">
                  Dates open about three months ahead — right now you can book through{' '}
                  <Text className="font-semibold text-gray-700 dark:text-slate-300">
                    {formatPickedDate(detail.booking_open_through)}
                  </Text>
                  , and a new day opens every day after that.
                </Text>
              )}
              <DatePicker
                slug={detail.id}
                value={pickedDates}
                onChange={setPickedDates}
                minVisits={minVisits}
                maxVisits={maxVisits}
              />
              {pickedDates.length > 0 && (
                <View className="mt-3 flex-row items-center gap-2">
                  <Calendar size={15} color="#1d4ed8" />
                  <Text className="flex-1 text-sm font-semibold text-blue-700 dark:text-blue-300">
                    {formatPickedDates(pickedDates)} · {site.opens_at}–{site.closes_at}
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
              `can_apply` is false at the shift limit, so the limit must be
              checked FIRST or the student lands on a misleading "get
              certified" message. */}
          {hasPassed ? (
            /* Direct links and bookmarks still resolve past shifts — render
               the fact rather than an apply button that would 409. */
            <View className="items-center gap-1.5 rounded-2xl bg-gray-50 p-4 dark:bg-slate-800/50">
              <Text className="text-sm font-bold text-gray-700 dark:text-slate-300">
                This shift has already taken place
              </Text>
              {detail.already_applied ? (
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
          ) : detail.already_applied ? (
            <View className="items-center gap-1.5 rounded-2xl bg-emerald-50 p-4 dark:bg-emerald-950/30">
              <Text className="text-center text-sm font-bold text-emerald-700 dark:text-emerald-300">
                You've applied to this shift
                {detail.application_status
                  ? ` — ${APPLICATION_STATUS_LABEL[detail.application_status] ?? detail.application_status}`
                  : ''}
              </Text>
              <Btn
                label="Track in My Requests"
                variant="secondary"
                onPress={() => router.push('/applications')}
                className="mt-1 w-full"
              />
            </View>
          ) : detail.at_shift_limit ? (
            <View className="items-center gap-1.5 rounded-2xl bg-amber-50 p-4 dark:bg-amber-950/30">
              <Text className="text-sm font-bold text-amber-800 dark:text-amber-200">
                You're holding the maximum of 10 upcoming shifts
              </Text>
              <Text className="text-center text-xs text-amber-700 dark:text-amber-300">
                A slot frees up whenever one of your shifts finishes (or is declined) — check My
                Requests to see where things stand.
              </Text>
              <Btn
                label="Go to My Requests"
                variant="secondary"
                onPress={() => router.push('/applications')}
                className="mt-1 w-full"
              />
            </View>
          ) : detail.can_apply ? (
            /* A site shift can't be applied to without enough dates for its
               tier — don't offer a button that would 422 at the gate. */
            site && pickedDates.length < minVisits ? (
              <View className="items-center gap-1.5 rounded-2xl bg-blue-50 p-4 dark:bg-blue-950/30">
                <Text className="text-sm font-bold text-blue-800 dark:text-blue-200">
                  {isLongitudinal
                    ? `Pick ${minVisits} to ${maxVisits} dates to continue`
                    : 'Pick at least one date above to continue'}
                </Text>
                <Text className="text-center text-xs text-blue-700 dark:text-blue-300">
                  You'll confirm them on the next screen — nothing is booked yet.
                </Text>
              </View>
            ) : (
              <Btn label={applyLabel} onPress={goApply} />
            )
          ) : detail.is_full ? (
            rosterFull ? (
              <View className="items-center gap-1.5 rounded-2xl bg-gray-50 p-4 dark:bg-slate-800/50">
                <Text className="text-sm font-bold text-gray-700 dark:text-slate-300">
                  Full — {detail.students_max} students already enrolled
                </Text>
                <Text className="text-center text-xs text-gray-500 dark:text-slate-400">
                  This opportunity has reached its student cap for good — new shifts open all the
                  time, so keep an eye on Explore.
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
                <Text className="text-sm font-bold text-gray-700 dark:text-slate-300">
                  {site ? 'Every date on this shift is taken' : 'This shift is full'}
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
            )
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
