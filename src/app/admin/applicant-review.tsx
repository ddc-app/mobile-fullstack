/**
 * Applications queue: approve or decline pending requests, resend the consent
 * packet on parked (awaiting-consent) placements. Mirrors the website's
 * /admin/applications with the same endpoints.
 */
import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, Card, Tag, statusTone } from '@/components/ui';
import { formatPickedDates } from '@/constants/dates';
import {
  adminSendPacket,
  ApiError,
  getAdminApplications,
  reviewApplication,
  type AdminApplication,
} from '@/lib/api';

const FILTERS = [
  { id: 'pending', label: 'Pending' },
  { id: 'awaiting_consent', label: 'Awaiting consent' },
  { id: 'approved', label: 'Approved' },
  { id: 'all', label: 'All' },
] as const;

const initialsOf = (name: string) =>
  name.split(/\s+/).map((w) => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase() || '?';

function AppCard({
  app,
  onChanged,
}: {
  app: AdminApplication;
  onChanged: (next: AdminApplication) => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [showAnswers, setShowAnswers] = useState(false);

  const act = async (fn: () => Promise<AdminApplication>, label: string, doneNote: string) => {
    setBusy(label);
    setNote(null);
    try {
      onChanged(await fn());
      setNote(doneNote);
    } catch (e) {
      setNote(e instanceof ApiError ? e.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(null);
    }
  };

  const when = app.shift.requested_dates.length
    ? formatPickedDates(app.shift.requested_dates)
    : (app.shift.date ?? 'Date on file');

  return (
    <Card className="!p-5">
      <View className="flex-row items-center gap-3">
        <Av initials={initialsOf(app.student.name)} />
        <View className="flex-1">
          <Text className="font-display font-bold text-gray-900 dark:text-slate-100">
            {app.student.name}
          </Text>
          <Text className="text-xs text-gray-500 dark:text-slate-400">
            {app.student.school ?? app.student.email}
          </Text>
        </View>
        <Tag label={app.status.replace('_', ' ')} tone={statusTone(app.status)} />
      </View>
      <Text className="mt-3 text-sm font-semibold text-gray-800 dark:text-slate-200">
        {app.shift.title}
      </Text>
      <Text className="mt-0.5 text-xs text-gray-500 dark:text-slate-400">{when}</Text>

      {app.answers.length > 0 && (
        <Pressable onPress={() => setShowAnswers((v) => !v)} className="mt-2 active:opacity-70">
          <Text className="text-xs font-bold text-blue-600 dark:text-blue-400">
            {showAnswers ? 'Hide answers' : `Answers (${app.answers.length})`}
          </Text>
        </Pressable>
      )}
      {showAnswers &&
        app.answers.map((a) => (
          <View key={a.q} className="mt-2 rounded-xl bg-gray-50 p-3 dark:bg-slate-800/60">
            <Text className="text-xs font-bold text-gray-500 dark:text-slate-400">{a.q}</Text>
            <Text className="mt-0.5 text-sm text-gray-800 dark:text-slate-200">{a.a}</Text>
          </View>
        ))}

      {note && (
        <Text className="mt-2 text-xs font-semibold text-gray-600 dark:text-slate-300">{note}</Text>
      )}

      {app.status === 'pending' && (
        <View className="mt-4 flex-row gap-2.5">
          <Pressable
            disabled={busy !== null}
            onPress={() =>
              void act(() => reviewApplication(app.id, 'approve'), 'approve', 'Approved.')
            }
            className={`flex-1 items-center rounded-xl bg-blue-600 py-2.5 ${busy ? 'opacity-40' : 'active:opacity-80'}`}
          >
            <Text className="text-sm font-bold text-white">
              {busy === 'approve' ? 'Approving…' : 'Approve'}
            </Text>
          </Pressable>
          <Pressable
            disabled={busy !== null}
            onPress={() =>
              void act(() => reviewApplication(app.id, 'decline'), 'decline', 'Declined.')
            }
            className={`flex-1 items-center rounded-xl border border-gray-200 py-2.5 dark:border-slate-700 ${busy ? 'opacity-40' : 'active:opacity-70'}`}
          >
            <Text className="text-sm font-bold text-gray-700 dark:text-slate-300">
              {busy === 'decline' ? 'Declining…' : 'Decline'}
            </Text>
          </Pressable>
        </View>
      )}

      {app.status === 'awaiting_consent' && (
        <Pressable
          disabled={busy !== null}
          onPress={() =>
            void act(
              () => adminSendPacket(app.id),
              'packet',
              'Packet sent — the signing email is on its way.',
            )
          }
          className={`mt-4 items-center rounded-xl bg-blue-600 py-2.5 ${busy ? 'opacity-40' : 'active:opacity-80'}`}
        >
          <Text className="text-sm font-bold text-white">
            {busy === 'packet' ? 'Sending…' : 'Resend consent packet'}
          </Text>
        </Pressable>
      )}
    </Card>
  );
}

export default function AdminApplicationsScreen() {
  const insets = useSafeAreaInsets();
  const [apps, setApps] = useState<AdminApplication[] | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('pending');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    () =>
      getAdminApplications()
        .then(setApps)
        .catch(() => setApps((a) => a ?? [])),
    [],
  );
  useEffect(() => {
    void load();
  }, [load]);

  const shown = (apps ?? []).filter((a) => filter === 'all' || a.status === filter);

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader title="Applications" />
      <View className="flex-row gap-2 bg-white px-4 py-3 dark:bg-slate-900">
        {FILTERS.map((f) => (
          <Pressable
            key={f.id}
            onPress={() => setFilter(f.id)}
            className={`rounded-full px-3 py-1.5 ${filter === f.id ? 'bg-blue-600' : 'bg-gray-100 dark:bg-slate-800'}`}
          >
            <Text
              className={`text-xs font-bold ${filter === f.id ? 'text-white' : 'text-gray-600 dark:text-slate-300'}`}
            >
              {f.label}
            </Text>
          </Pressable>
        ))}
      </View>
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
        ) : shown.length === 0 ? (
          <Card>
            <Text className="text-sm text-gray-500 dark:text-slate-400">
              Nothing here right now.
            </Text>
          </Card>
        ) : (
          shown.map((a) => (
            <AppCard
              key={a.id}
              app={a}
              onChanged={(next) =>
                setApps((cur) => (cur ?? []).map((x) => (x.id === next.id ? next : x)))
              }
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}
