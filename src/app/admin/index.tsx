/**
 * Admin dashboard — live counts of everything waiting on a human, each card
 * opening the queue it counts. The phone version of the website's /admin:
 * built for the between-patients minute, not the desk session.
 */
import { useRouter } from 'expo-router';
import {
  CalendarCheck,
  ClipboardList,
  HeartPulse,
  LogOut,
  MessageCircle,
  PlusCircle,
  Users,
} from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/ui';
import { logout, useAccount } from '@/constants/account-store';
import {
  getAdminApplications,
  getAdminHealthQueue,
  getAdminQuestions,
  shiftHasPassed,
  type AdminApplication,
} from '@/lib/api';

function lastDate(app: AdminApplication): string | null {
  if (app.shift.requested_dates.length) return app.shift.requested_dates.at(-1) ?? null;
  return null;
}

/** Approved and every attended day is behind us — awaiting confirm/missed. */
function needsAttendance(app: AdminApplication): boolean {
  if (app.status !== 'approved') return false;
  const iso = lastDate(app);
  if (iso) return iso < new Date().toISOString().slice(0, 10);
  return shiftHasPassed({ shift_date: null });
}

export default function AdminDashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const account = useAccount();
  const [counts, setCounts] = useState<{
    pending: number;
    awaiting: number;
    attendance: number;
    health: number;
    questions: number;
  } | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    try {
      const [apps, health, questions] = await Promise.all([
        getAdminApplications(),
        getAdminHealthQueue(true),
        getAdminQuestions(),
      ]);
      setCounts({
        pending: apps.filter((a) => a.status === 'pending').length,
        awaiting: apps.filter((a) => a.status === 'awaiting_consent').length,
        attendance: apps.filter(needsAttendance).length,
        health: health.length,
        questions: questions.filter((q) => !q.answer).length,
      });
      setError(false);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const QUEUES = [
    {
      icon: ClipboardList,
      tint: '#2563eb',
      chip: 'bg-blue-50 dark:bg-blue-950/50',
      title: 'Applications',
      sub: counts
        ? `${counts.pending} pending · ${counts.awaiting} awaiting consent`
        : 'Review, approve, resend packets',
      href: '/admin/applicant-review' as const,
      badge: counts ? counts.pending + counts.awaiting : 0,
    },
    {
      icon: HeartPulse,
      tint: '#059669',
      chip: 'bg-emerald-50 dark:bg-emerald-950/50',
      title: 'Health records',
      sub: counts ? `${counts.health} waiting for review` : 'Accept or reject uploads',
      href: '/admin/health-queue' as const,
      badge: counts?.health ?? 0,
    },
    {
      icon: CalendarCheck,
      tint: '#d97706',
      chip: 'bg-amber-50 dark:bg-amber-950/50',
      title: 'Attendance',
      sub: counts
        ? `${counts.attendance} past shift${counts.attendance === 1 ? '' : 's'} to confirm`
        : 'Confirm attended or missed',
      href: '/admin/confirm-attendance' as const,
      badge: counts?.attendance ?? 0,
    },
    {
      icon: MessageCircle,
      tint: '#7c3aed',
      chip: 'bg-violet-50 dark:bg-violet-950/50',
      title: 'Student questions',
      sub: counts ? `${counts.questions} unanswered` : 'Answer as the program',
      href: '/admin/mentor-questions' as const,
      badge: counts?.questions ?? 0,
    },
    {
      icon: Users,
      tint: '#0891b2',
      chip: 'bg-cyan-50 dark:bg-cyan-950/50',
      title: 'Student pipeline',
      sub: 'Progress, certification, hours',
      href: '/admin/talent-pipeline' as const,
      badge: 0,
    },
    {
      icon: PlusCircle,
      tint: '#dc2626',
      chip: 'bg-red-50 dark:bg-red-950/50',
      title: 'Shifts',
      sub: 'Post a site shift, close one down',
      href: '/admin/post-slot' as const,
      badge: 0,
    },
  ];

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950">
      <View
        className="flex-row items-center justify-between border-b border-gray-100 bg-white px-5 pb-4 dark:border-slate-800 dark:bg-slate-900"
        style={{ paddingTop: insets.top + 12 }}
      >
        <View>
          <Text className="font-display text-xl font-extrabold text-gray-900 dark:text-slate-100">
            Admin
          </Text>
          <Text className="text-xs text-gray-500 dark:text-slate-400">
            {account?.email ?? ''}
          </Text>
        </View>
        <Pressable
          onPress={() => void logout()}
          className="flex-row items-center gap-1.5 rounded-xl bg-gray-100 px-3 py-2 active:opacity-70 dark:bg-slate-800"
        >
          <LogOut size={14} color="#6b7280" />
          <Text className="text-xs font-bold text-gray-600 dark:text-slate-300">Log out</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerClassName="gap-3.5 px-5 py-4"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void load().finally(() => setRefreshing(false));
            }}
          />
        }
      >
        {error && (
          <Card>
            <Text className="text-sm text-gray-500 dark:text-slate-400">
              Could not load the queues. Pull down to retry.
            </Text>
          </Card>
        )}
        {QUEUES.map(({ icon: Icon, tint, chip, title, sub, href, badge }) => (
          <Pressable key={title} onPress={() => router.push(href)}>
            <Card className="flex-row items-center gap-4 !p-5">
              <View className={`h-11 w-11 items-center justify-center rounded-2xl ${chip}`}>
                <Icon size={20} color={tint} />
              </View>
              <View className="flex-1">
                <Text className="font-display font-bold text-gray-900 dark:text-slate-100">
                  {title}
                </Text>
                <Text className="mt-0.5 text-xs text-gray-500 dark:text-slate-400">{sub}</Text>
              </View>
              {badge > 0 && (
                <View className="h-7 min-w-7 items-center justify-center rounded-full bg-blue-600 px-2">
                  <Text className="text-xs font-extrabold text-white">{badge}</Text>
                </View>
              )}
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
