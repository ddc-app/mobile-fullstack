/**
 * Mentor portal — "My Shifts" home. The mobile app's first mentor-facing
 * screen (mirrors the stats + shift list half of website's MentorShifts in
 * website/src/pages/Mentor.tsx). The website's other 7 mentor-portal screens
 * (Applicants, Schedule, My Students, Requests, Questions, Notifications,
 * My Profile) don't have mobile equivalents yet — this is a starting point,
 * not full parity, so it says so below the shift list.
 */
import { Award, CalendarDays, LogOut, Users } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card, Tag } from '@/components/ui';
import { logout, useAccount } from '@/constants/account-store';
import { timeBlockById, type TimeBlockId } from '@/constants/shifts';
import {
  ApiError,
  getMentorApplicants,
  getMentorShifts,
  type MentorApplicant,
  type MentorShift,
} from '@/lib/api';

export default function MentorPortalHome() {
  const insets = useSafeAreaInsets();
  const account = useAccount();
  const [shifts, setShifts] = useState<MentorShift[] | null>(null);
  const [applicants, setApplicants] = useState<MentorApplicant[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [s, a] = await Promise.all([getMentorShifts(), getMentorApplicants()]);
      setShifts(s);
      setApplicants(a);
      setError(null);
    } catch (e) {
      setError(
        e instanceof ApiError && e.status === 403
          ? 'This page needs a mentor login.'
          : 'Could not reach the backend.',
      );
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const pending = applicants?.filter((a) => a.status === 'pending').length ?? 0;
  const hosted = applicants?.filter((a) => a.hours_verified).length ?? 0;

  const STATS = [
    { icon: CalendarDays, label: 'Your shifts', v: shifts?.length ?? 0 },
    { icon: Users, label: 'Pending applicants', v: pending },
    { icon: Award, label: 'Students hosted', v: hosted },
  ];

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950">
      <View
        className="flex-row items-center justify-between border-b border-gray-100 bg-white px-5 pb-4 dark:border-slate-800 dark:bg-slate-900"
        style={{ paddingTop: insets.top + 12 }}
      >
        <View>
          <Text className="font-display text-xl font-extrabold text-gray-900 dark:text-slate-100">
            Welcome back{account?.name ? `, ${account.name.split(' ')[0]}` : ''}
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
        contentContainerClassName="gap-4 px-5 py-4"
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
            <Text className="text-sm font-semibold text-red-600 dark:text-red-400">{error}</Text>
          </Card>
        )}

        <View className="flex-row gap-3">
          {STATS.map(({ icon: Icon, label, v }) => (
            <Card key={label} className="flex-1 items-center gap-1">
              <Icon size={16} color="#0d9488" />
              <Text className="text-2xl font-extrabold text-teal-700 dark:text-teal-400">{v}</Text>
              <Text className="text-center text-[11px] font-medium text-gray-500 dark:text-slate-400">
                {label}
              </Text>
            </Card>
          ))}
        </View>

        <View>
          <Text className="mb-2 text-xs font-extrabold tracking-widest text-gray-400 uppercase dark:text-slate-500">
            Your shifts
          </Text>
          {shifts && shifts.length === 0 && (
            <Card>
              <Text className="text-sm text-gray-500 dark:text-slate-400">
                No shifts are assigned to you yet. The program admin posts shifts and picks the
                mentor — yours will appear here.
              </Text>
            </Card>
          )}
          {shifts?.length ? (
            <View className="gap-3">
              {shifts.map((s) => (
                <Card key={s.slug} className="flex-row items-center justify-between gap-3">
                  <View className="min-w-0 flex-1">
                    <View className="flex-row items-center gap-2">
                      <Text
                        numberOfLines={1}
                        className="flex-shrink font-display font-bold text-gray-900 dark:text-slate-100"
                      >
                        {s.title}
                      </Text>
                      {s.status !== 'published' && <Tag label="Draft" tone="gray" />}
                    </View>
                    <Text className="mt-0.5 text-xs text-gray-500 dark:text-slate-400">
                      {[
                        s.day,
                        s.date,
                        s.block ? timeBlockById(s.block as TimeBlockId).hours : null,
                        s.location,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </Text>
                  </View>
                  <Text className="shrink-0 text-sm font-bold text-teal-700 dark:text-teal-400">
                    {s.seats_held}/{s.spots_total}
                    <Text className="text-xs font-medium text-gray-400 dark:text-slate-500">
                      {' '}
                      filled
                    </Text>
                  </Text>
                </Card>
              ))}
            </View>
          ) : null}
        </View>

        <Card className="border-blue-100! bg-blue-50/60! dark:border-blue-900/60! dark:bg-blue-950/20!">
          <Text className="text-sm font-semibold text-blue-800 dark:text-blue-300">
            More of your portal is coming to the app.
          </Text>
          <Text className="mt-1 text-xs text-blue-700 dark:text-blue-400">
            Applicants, Schedule, My Students, and Questions are available now on the website —
            log in there with the same account for the full mentor portal.
          </Text>
        </Card>
      </ScrollView>
    </View>
  );
}
