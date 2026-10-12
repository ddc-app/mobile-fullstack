import { useRouter } from 'expo-router';
import { CheckCircle } from 'lucide-react-native';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MenuButton } from '@/components/sidebar';
import { Av, BackToHomeButton, Btn, Card, PageTitle, ProgressBar, SectionLabel, Tag } from '@/components/ui';
import { ACADEMY_MODULES, useAcademyProgress } from '@/constants/academy';
import { useAccount } from '@/constants/account-store';
import { formatPickedDates } from '@/constants/dates';
import { liveShiftById, useApplications, useApplicationsLoad } from '@/constants/program';
import { TRACKS } from '@/constants/tracks';

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const account = useAccount();
  const { progress } = useAcademyProgress();
  const modules = ACADEMY_MODULES.filter((m) => !m.assessment);
  const doneModules = modules.filter((m) => progress[m.id]);
  const trackPct = Math.round((doneModules.length / modules.length) * 100);
  const appsLoad = useApplicationsLoad();
  const completed = useApplications().filter((a) => a.completedAt);
  const verifiedHours = completed.filter((a) => a.hoursVerified).reduce((s, a) => s + (a.hours ?? 0), 0);
  const stats = [
    { label: 'Hours', v: String(verifiedHours) },
    { label: 'Shifts', v: String(completed.length) },
    { label: 'Modules', v: String(doneModules.length) },
  ];

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950">
      <View
        className="border-b border-gray-100 bg-white px-5 pb-4 dark:border-slate-800 dark:bg-slate-900"
        style={{ paddingTop: insets.top + 12 }}
      >
        <PageTitle
          title="Profile"
          left={<View className="flex-row items-center gap-2"><BackToHomeButton /><MenuButton /></View>}
          right={
            // Three buttons on a phone-width header: trim the horizontal padding
            // so "Account" fits beside Edit and Portfolio.
            <View className="flex-row items-center gap-1.5">
              <Btn label="Account" variant="secondary" className="px-2.5!" onPress={() => router.push('/account')} />
              <Btn label="Edit" variant="secondary" className="px-2.5!" onPress={() => router.push('/edit-profile')} />
              <Btn label="Portfolio" className="px-2.5!" onPress={() => router.push('/portfolio')} />
            </View>
          }
        />
      </View>

      <ScrollView className="flex-1" contentContainerClassName="gap-5 px-5 py-4">
        <Card className="items-center !p-6">
          <Av initials={account?.initials ?? '…'} size="xl" />
          <Text className="mt-3 text-xl font-extrabold text-gray-900 dark:text-slate-100">
            {account?.name ?? 'Loading…'}
          </Text>
          <Text className="text-sm font-medium text-gray-500 dark:text-slate-400">
            {[account?.grade, account?.school].filter(Boolean).join(' · ') || (account?.email ?? '')}
          </Text>
          <View className="mt-5 flex-row gap-7">
            {stats.map((s) => (
              <View key={s.label} className="items-center">
                <Text className="text-xl font-extrabold text-gray-900 dark:text-slate-100">{s.v}</Text>
                <Text className="text-xs font-medium text-gray-500 dark:text-slate-400">{s.label}</Text>
              </View>
            ))}
          </View>
          {account && account.tracks.length > 0 && (
            <View className="mt-4 flex-row flex-wrap justify-center gap-2">
              {account.tracks.map((t) => (
                <Tag key={t} label={TRACKS.find((tr) => tr.id === t)?.name ?? t} tone="blue" />
              ))}
            </View>
          )}
        </Card>

        <Card>
          <SectionLabel>Experience</SectionLabel>
          <View className="gap-2.5">
            {completed.length === 0 && (
              <Text className="text-sm text-gray-500 dark:text-slate-400">
                {appsLoad === 'loading'
                  ? 'Loading your shifts…'
                  : appsLoad === 'error'
                    ? 'Couldn’t load your shifts — check your connection.'
                    : 'Completed shifts will appear here.'}
              </Text>
            )}
            {completed.map((a) => {
              const shift = liveShiftById(a.shiftId);
              const when = a.requestedDates?.length
                ? formatPickedDates(a.requestedDates)
                : shift.date;
              return (
                <View key={a.id} className="flex-row items-center gap-3 rounded-2xl bg-gray-50 p-3 dark:bg-slate-800/50">
                  <CheckCircle size={16} color={a.hoursVerified ? '#10b981' : '#fbbf24'} />
                  <View className="flex-1">
                    <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">{shift.title}</Text>
                    <Text className="text-xs text-gray-500 dark:text-slate-400">
                      {[shift.practice || shift.location, when].filter(Boolean).join(' · ')} ·{' '}
                      {a.hours ?? 0}h {a.hoursVerified ? 'verified' : 'pending'}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </Card>

        <Card>
          <SectionLabel>Completed Modules</SectionLabel>
          <View className="flex-row flex-wrap gap-2">
            {doneModules.length === 0 && (
              <Text className="text-sm text-gray-500 dark:text-slate-400">None yet.</Text>
            )}
            {doneModules.map((m) => (
              <Tag key={m.id} label={m.title} tone="green" />
            ))}
          </View>
        </Card>

        <Card>
          <View className="mb-2 flex-row items-center justify-between">
            <SectionLabel className="mb-0">Healthcare Track Progress</SectionLabel>
            <Text className="text-sm font-bold text-blue-600 dark:text-blue-400">{trackPct}%</Text>
          </View>
          <ProgressBar pct={trackPct} />
        </Card>

        {/* Applications/Schedule/Mentors moved to the sidebar. These two aren't
            nav items on the website either — they're reached contextually
            (the Schedule health banner, the post-apply confirmation screen). */}
        <View className="gap-2.5 pb-4">
          <Btn label="Health Requirements" variant="ghost" onPress={() => router.push('/health')} />
          <Btn label="Agreements" variant="ghost" onPress={() => router.push('/consent')} />
          <Btn label="Help & Support" variant="ghost" onPress={() => router.push('/support')} />
        </View>
      </ScrollView>
    </View>
  );
}
