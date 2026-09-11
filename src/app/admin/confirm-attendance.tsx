/**
 * Attendance: approved placements whose days are behind us, waiting for a
 * human to say "attended" (hours land in the portfolio) or "missed".
 */
import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, Card } from '@/components/ui';
import { formatPickedDates } from '@/constants/dates';
import {
  ApiError,
  getAdminApplications,
  reviewApplication,
  type AdminApplication,
} from '@/lib/api';

const initialsOf = (name: string) =>
  name.split(/\s+/).map((w) => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase() || '?';

function isPastApproved(app: AdminApplication): boolean {
  if (app.status !== 'approved') return false;
  const last = app.shift.requested_dates.at(-1);
  if (!last) return false;
  return last < new Date().toISOString().slice(0, 10);
}

function Row({ app, onDone }: { app: AdminApplication; onDone: (id: number) => void }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const act = async (action: 'confirm' | 'missed') => {
    setBusy(action);
    setError(null);
    try {
      await reviewApplication(app.id, action);
      onDone(app.id);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong. Try again.');
      setBusy(null);
    }
  };

  return (
    <Card className="!p-5">
      <View className="flex-row items-center gap-3">
        <Av initials={initialsOf(app.student.name)} />
        <View className="flex-1">
          <Text className="font-display font-bold text-gray-900 dark:text-slate-100">
            {app.student.name}
          </Text>
          <Text className="text-xs text-gray-500 dark:text-slate-400">{app.shift.title}</Text>
        </View>
      </View>
      <Text className="mt-2 text-xs text-gray-500 dark:text-slate-400">
        {formatPickedDates(app.shift.requested_dates)}
      </Text>
      {error && <Text className="mt-2 text-xs font-semibold text-red-500">{error}</Text>}
      <View className="mt-3.5 flex-row gap-2.5">
        <Pressable
          disabled={busy !== null}
          onPress={() => void act('confirm')}
          className={`flex-1 items-center rounded-xl bg-emerald-600 py-2.5 ${busy ? 'opacity-40' : 'active:opacity-80'}`}
        >
          <Text className="text-sm font-bold text-white">
            {busy === 'confirm' ? 'Saving…' : 'Attended'}
          </Text>
        </Pressable>
        <Pressable
          disabled={busy !== null}
          onPress={() => void act('missed')}
          className={`flex-1 items-center rounded-xl border border-gray-200 py-2.5 dark:border-slate-700 ${busy ? 'opacity-40' : 'active:opacity-70'}`}
        >
          <Text className="text-sm font-bold text-gray-700 dark:text-slate-300">
            {busy === 'missed' ? 'Saving…' : 'Missed'}
          </Text>
        </Pressable>
      </View>
    </Card>
  );
}

export default function ConfirmAttendanceScreen() {
  const insets = useSafeAreaInsets();
  const [apps, setApps] = useState<AdminApplication[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    () =>
      getAdminApplications()
        .then((all) => setApps(all.filter(isPastApproved)))
        .catch(() => setApps((a) => a ?? [])),
    [],
  );
  useEffect(() => {
    void load();
  }, [load]);

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader title="Confirm Attendance" />
      <ScrollView
        contentContainerClassName="gap-3.5 px-5 py-4"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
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
        {apps === null ? (
          <Card>
            <Text className="text-sm text-gray-500 dark:text-slate-400">Loading…</Text>
          </Card>
        ) : apps.length === 0 ? (
          <Card>
            <Text className="text-sm text-gray-500 dark:text-slate-400">
              No past shifts waiting on confirmation.
            </Text>
          </Card>
        ) : (
          apps.map((a) => (
            <Row
              key={a.id}
              app={a}
              onDone={(id) => setApps((cur) => (cur ?? []).filter((x) => x.id !== id))}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}
