import { useRouter } from 'expo-router';
import { BadgeCheck, Bell, Calendar, ChevronRight, Clock, Users } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MenuButton } from '@/components/sidebar';
import { Card, ProgressBar, SectionLabel, Tag } from '@/components/ui';
import { ACADEMY_MODULES, useAcademyProgress } from '@/constants/academy';
import { useAccount } from '@/constants/account-store';
import { useAssessmentResult } from '@/constants/assessment';
import {
  liveShiftById,
  useApplications,
  useApplicationsLoad,
  useNotifications,
} from '@/constants/program';
import { timeBlockById } from '@/constants/shifts';
import { useIsDark } from '@/constants/theme-store';
import { resendVerification } from '@/lib/api';

/** Icon tints, since lucide takes a color prop rather than a className. */
const ICON = { light: '#9ca3af', dark: '#64748b' } as const;

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const dark = useIsDark();
  const muted = dark ? ICON.dark : ICON.light;

  const account = useAccount();
  const { progress } = useAcademyProgress();
  const modules = ACADEMY_MODULES.filter((m) => !m.assessment);
  const modulesDone = modules.filter((m) => progress[m.id]).length;
  // Server verdict first; the local result covers the moment before /me loads.
  const { result } = useAssessmentResult();
  const certified = account?.certified || (result?.passed ?? false);

  const apps = useApplications();
  const appsLoad = useApplicationsLoad();
  const hours = apps.reduce((sum, a) => sum + (a.completedAt ? (a.hours ?? 0) : 0), 0);
  const upcomingApp = apps.find((a) => a.status === 'approved' && !a.completedAt);
  const upcoming = upcomingApp ? liveShiftById(upcomingApp.shiftId) : null;

  const unread = useNotifications().filter((n) => !n.read).length;

  // Verification banner — the resend button walks sending → sent/failed on the
  // real POST /auth/resend-verification.
  const [resent, setResent] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const resendLabel =
    resent === 'sent'
      ? 'Sent — check your inbox ✓'
      : resent === 'sending'
        ? 'Sending…'
        : resent === 'failed'
          ? "Couldn't send — tap to retry"
          : 'Resend the email';
  const resend = () => {
    if (resent === 'sending' || resent === 'sent') return;
    setResent('sending');
    resendVerification()
      .then(() => setResent('sent'))
      .catch(() => setResent('failed'));
  };

  const academyCta = certified
    ? { label: 'Explore shadowing shifts', to: '/(tabs)/explore' as const }
    : modulesDone === modules.length
      ? { label: 'Take the readiness assessment', to: '/module/m10' as const }
      : { label: 'Continue learning', to: '/(tabs)/learn' as const };

  const pct = Math.round((modulesDone / modules.length) * 100);
  const left = modules.length - modulesDone;

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950">
      <View
        className="flex-row items-end gap-3 border-b border-gray-100 bg-white px-5 pb-5 dark:border-slate-800 dark:bg-slate-900"
        style={{ paddingTop: insets.top + 12 }}
      >
        <MenuButton />
        <View className="flex-1">
          <Text className="font-display text-2xl font-extrabold tracking-tight text-gray-900 dark:text-slate-100">
            Good morning, {account?.name.split(' ')[0] ?? 'there'} 👋
          </Text>
          <Text className="mt-0.5 text-sm text-gray-500 dark:text-slate-400">
            Here&apos;s where you left off.
          </Text>
        </View>
        <Pressable
          className="rounded-2xl bg-gray-100 p-2.5 active:opacity-70 dark:bg-slate-800"
          onPress={() => router.push('/notifications')}
        >
          <Bell size={20} color={dark ? '#cbd5e1' : '#4b5563'} />
          {unread > 0 && (
            <View className="absolute top-1 right-1 h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1">
              <Text className="text-[9px] font-extrabold text-white">{unread}</Text>
            </View>
          )}
        </Pressable>
      </View>

      <ScrollView className="flex-1" contentContainerClassName="gap-5 px-5 py-4">
        {account && account.role === 'student' && !account.emailVerified && (
          <View className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-900/60 dark:bg-amber-950/20">
            <Text className="text-sm text-gray-700 dark:text-slate-300">
              <Text className="font-bold text-gray-700 dark:text-slate-300">
                Verify your email to unlock applying.
              </Text>{' '}
              We sent a link to {account.email} — learning and the assessment work without it, but
              shift applications need a verified address.
            </Text>
            <Pressable
              className="mt-2 self-start"
              disabled={resent === 'sending' || resent === 'sent'}
              onPress={resend}
            >
              <Text
                className={`text-sm font-bold text-blue-600 dark:text-blue-400 ${resent === 'sending' || resent === 'sent' ? 'opacity-60' : ''}`}
              >
                {resendLabel}
              </Text>
            </Pressable>
          </View>
        )}

        {/* Stats — same three the web app shows */}
        <View className="flex-row gap-3">
          {[
            { label: 'Modules', value: `${modulesDone}/${modules.length}` },
            {
              label: 'Upcoming shifts',
              value: String(apps.filter((a) => a.status === 'approved' && !a.completedAt).length),
            },
            { label: 'Shadowing hours', value: `${hours}h` },
          ].map((s) => (
            <Card key={s.label} className="flex-1 items-center gap-1 !p-3">
              <Text className="font-display text-2xl font-extrabold text-blue-600 dark:text-blue-400">
                {s.value}
              </Text>
              <Text className="text-center text-xs font-medium text-gray-500 dark:text-slate-400">
                {s.label}
              </Text>
            </Card>
          ))}
        </View>

        {/* Readiness Academy */}
        <Card>
          <View className="flex-row items-center justify-between">
            <SectionLabel>Readiness Academy</SectionLabel>
            {certified && (
              <View className="mb-2 flex-row items-center gap-1">
                <BadgeCheck size={14} color="#10b981" />
                <Text className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  Shadow360 Ready
                </Text>
              </View>
            )}
          </View>
          <View className="mb-1.5 flex-row justify-between gap-3">
            <Text className="flex-1 text-sm font-medium text-gray-600 dark:text-slate-400">
              {modulesDone === modules.length
                ? certified
                  ? 'Academy complete. You are certified!'
                  : 'Modules done, pass the assessment to get certified'
                : `${left} module${left === 1 ? '' : 's'} to go`}
            </Text>
            <Text className="text-sm font-bold text-blue-600 dark:text-blue-400">{pct}%</Text>
          </View>
          <ProgressBar pct={pct} />
          <Pressable className="mt-4 flex-row items-center gap-1" onPress={() => router.push(academyCta.to)}>
            <Text className="text-sm font-semibold text-blue-600 dark:text-blue-400">
              {academyCta.label}
            </Text>
            <ChevronRight size={14} color="#2563eb" />
          </Pressable>
        </Card>

        {/* Upcoming shift */}
        <View>
          <View className="flex-row items-center justify-between">
            <SectionLabel>Upcoming Shift</SectionLabel>
            <Pressable onPress={() => router.push('/schedule')}>
              <Text className="mb-2 text-xs font-semibold text-blue-600 dark:text-blue-400">
                See all →
              </Text>
            </Pressable>
          </View>
          {upcoming && upcomingApp ? (
            <Pressable onPress={() => router.push(`/opportunity/${upcomingApp.shiftId}`)}>
              <Card>
                <View className="flex-row items-start justify-between gap-2">
                  <View className="flex-1">
                    <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">
                      {upcoming.title}
                    </Text>
                    {[upcoming.practice, upcoming.location].filter(Boolean).length > 0 && (
                      <Text className="text-xs text-gray-500 dark:text-slate-400">
                        {[upcoming.practice, upcoming.location].filter(Boolean).join(' · ')}
                      </Text>
                    )}
                  </View>
                  <Tag label="Confirmed" tone="green" />
                </View>
                <View className="mt-3 flex-row flex-wrap gap-x-4 gap-y-1">
                  <View className="flex-row items-center gap-1">
                    <Calendar size={11} color={muted} />
                    <Text className="text-xs text-gray-400 dark:text-slate-500">
                      {upcoming.day} · {upcoming.date}
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-1">
                    <Clock size={11} color={muted} />
                    <Text className="text-xs text-gray-400 dark:text-slate-500">
                      {timeBlockById(upcoming.block).hours}
                    </Text>
                  </View>
                  {upcoming.mentor && (
                    <View className="flex-row items-center gap-1">
                      <Users size={11} color={muted} />
                      <Text className="text-xs text-gray-400 dark:text-slate-500">
                        with {upcoming.mentor}
                      </Text>
                    </View>
                  )}
                </View>
              </Card>
            </Pressable>
          ) : appsLoad === 'loading' ? (
            <Card>
              <Text className="text-sm text-gray-500 dark:text-slate-400">
                Loading your schedule…
              </Text>
            </Card>
          ) : appsLoad === 'error' ? (
            <Card>
              <Text className="text-sm text-gray-500 dark:text-slate-400">
                Couldn&apos;t load your schedule — check your connection.
              </Text>
            </Card>
          ) : (
            <Pressable onPress={() => router.push('/(tabs)/explore')}>
              <Card>
                <Text className="text-sm text-gray-500 dark:text-slate-400">
                  Nothing scheduled yet.{' '}
                  <Text className="font-bold text-blue-600 underline dark:text-blue-400">
                    Explore open shifts
                  </Text>
                </Text>
              </Card>
            </Pressable>
          )}
        </View>

        {/* AI Advisor — matches the web app's Home card */}
        <Card className="border-blue-100! bg-blue-50 dark:border-blue-900! dark:bg-blue-950/40">
          <Text className="text-sm font-bold text-blue-700 dark:text-blue-300">
            💬 Ask your AI Advisor
          </Text>
          <Text className="mt-1 text-sm text-gray-600 dark:text-slate-400">
            Not sure if emergency medicine or pediatrics fits you better? Talk it through.
          </Text>
          <Pressable
            className="mt-3 flex-row items-center gap-1"
            onPress={() => router.push('/(tabs)/advisor')}
          >
            <Text className="text-sm font-semibold text-blue-600 dark:text-blue-400">
              Open advisor
            </Text>
            <ChevronRight size={14} color="#2563eb" />
          </Pressable>
        </Card>
      </ScrollView>
    </View>
  );
}
