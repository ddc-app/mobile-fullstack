import { useLocalSearchParams, useRouter } from 'expo-router';
import { Calendar, CheckCircle, Circle, Clock, MapPin, Users } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Btn, Card, SectionLabel } from '@/components/ui';
import { markModulesComplete } from '@/constants/academy';
import { setDemoResult } from '@/constants/assessment';
import { demoCertify, liveShiftById, useLiveShifts } from '@/constants/program';
import { STATIC_REQUIREMENTS, experienceById, timeBlockById } from '@/constants/shifts';
import { useEligibility } from '@/hooks/use-eligibility';

export default function OpportunityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  useLiveShifts(); // re-render when live shift data changes
  const shift = liveShiftById(id);
  const exp = experienceById(shift.experience);
  const block = timeBlockById(shift.block);
  const { modulesDone, assessmentPassed, eligible } = useEligibility();

  const autoRequirements = [
    { label: 'Completed Shadow360 modules', done: modulesDone },
    { label: 'Passed readiness assessment', done: assessmentPassed },
  ];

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
              You'll confirm the remaining items during your application.
            </Text>
          </View>

          {eligible ? (
            <Btn label="Apply Now" onPress={() => router.push(`/apply/${shift.id}`)} />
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
    </View>
  );
}
