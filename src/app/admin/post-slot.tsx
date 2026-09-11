/**
 * Shifts: the offerings students see on Explore. Post a site shift (site +
 * session type + booking window + seats per day) and close existing ones.
 * The richer editing lives on the website admin; this covers the on-the-go
 * cases.
 */
import { Trash2 } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Card, SectionLabel } from '@/components/ui';
import { EXPERIENCES, type ExperienceId } from '@/constants/shifts';
import {
  adminDeleteShift,
  adminPostShift,
  ApiError,
  getShifts,
  getSites,
  type ApiShift,
  type ApiSite,
} from '@/lib/api';

const iso = (d: Date) => d.toISOString().slice(0, 10);

export default function AdminShiftsScreen() {
  const insets = useSafeAreaInsets();
  const [sites, setSites] = useState<ApiSite[]>([]);
  const [shifts, setShifts] = useState<ApiShift[] | null>(null);
  const [siteId, setSiteId] = useState<string | null>(null);
  const [experience, setExperience] = useState<ExperienceId>('intro');
  const [spots, setSpots] = useState(2);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    () =>
      Promise.all([getSites(), getShifts()])
        .then(([st, sh]) => {
          setSites(st);
          setShifts(sh);
          setSiteId((cur) => cur ?? st[0]?.id ?? null);
        })
        .catch(() => setShifts((s) => s ?? [])),
    [],
  );
  useEffect(() => {
    void load();
  }, [load]);

  const post = async () => {
    if (!siteId) return;
    setBusy(true);
    setNote(null);
    try {
      // 90-day rolling window from today — matches how the program posts.
      const from = new Date();
      const until = new Date();
      until.setDate(until.getDate() + 90);
      await adminPostShift({
        site_id: siteId,
        experience,
        spots,
        available_from: iso(from),
        available_until: iso(until),
      });
      setNote('Posted. Students can see it on Explore now.');
      await load();
    } catch (e) {
      setNote(e instanceof ApiError ? e.message : 'Could not post. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (slug: string) => {
    setNote(null);
    try {
      const res = await adminDeleteShift(slug);
      setNote(
        res.canceled_bookings > 0
          ? `Closed — ${res.canceled_bookings} open booking${res.canceled_bookings === 1 ? '' : 's'} canceled.`
          : 'Closed.',
      );
      await load();
    } catch (e) {
      setNote(e instanceof ApiError ? e.message : 'Could not close it. Try again.');
    }
  };

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader title="Shifts" />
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
        <Card className="!p-5">
          <SectionLabel>Post a shift</SectionLabel>

          <Text className="mt-1 text-xs font-bold tracking-wider text-gray-500 uppercase dark:text-slate-400">
            Site
          </Text>
          <View className="mt-2 gap-2">
            {sites.map((s) => (
              <Pressable
                key={s.id}
                onPress={() => setSiteId(s.id)}
                className={`rounded-xl border-2 px-3.5 py-2.5 ${
                  siteId === s.id
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40'
                    : 'border-transparent bg-gray-100 dark:bg-slate-800'
                }`}
              >
                <Text
                  className={`text-sm font-semibold ${siteId === s.id ? 'text-blue-700 dark:text-blue-300' : 'text-gray-700 dark:text-slate-300'}`}
                >
                  {s.short_name || s.name}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text className="mt-4 text-xs font-bold tracking-wider text-gray-500 uppercase dark:text-slate-400">
            Session type
          </Text>
          <View className="mt-2 flex-row gap-2">
            {EXPERIENCES.map((e) => (
              <Pressable
                key={e.id}
                onPress={() => setExperience(e.id)}
                className={`flex-1 items-center rounded-xl border-2 px-2 py-2.5 ${
                  experience === e.id
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40'
                    : 'border-transparent bg-gray-100 dark:bg-slate-800'
                }`}
              >
                <Text
                  className={`text-center text-xs font-bold ${experience === e.id ? 'text-blue-700 dark:text-blue-300' : 'text-gray-600 dark:text-slate-300'}`}
                >
                  {e.name}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text className="mt-4 text-xs font-bold tracking-wider text-gray-500 uppercase dark:text-slate-400">
            Seats per day
          </Text>
          <View className="mt-2 flex-row gap-2">
            {[1, 2, 3].map((n) => (
              <Pressable
                key={n}
                onPress={() => setSpots(n)}
                className={`flex-1 items-center rounded-xl border-2 py-2.5 ${
                  spots === n
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40'
                    : 'border-transparent bg-gray-100 dark:bg-slate-800'
                }`}
              >
                <Text
                  className={`text-sm font-bold ${spots === n ? 'text-blue-700 dark:text-blue-300' : 'text-gray-600 dark:text-slate-300'}`}
                >
                  {n}
                </Text>
              </Pressable>
            ))}
          </View>

          {note && (
            <Text className="mt-3 text-xs font-semibold text-gray-600 dark:text-slate-300">
              {note}
            </Text>
          )}

          <Pressable
            disabled={busy || !siteId}
            onPress={() => void post()}
            className={`mt-4 items-center rounded-xl bg-blue-600 py-3 ${busy || !siteId ? 'opacity-40' : 'active:opacity-80'}`}
          >
            <Text className="text-sm font-bold text-white">
              {busy ? 'Posting…' : 'Post shift (next 90 days)'}
            </Text>
          </Pressable>
        </Card>

        <SectionLabel className="mt-2">Open shifts</SectionLabel>
        {shifts === null ? (
          <Card>
            <Text className="text-sm text-gray-500 dark:text-slate-400">Loading…</Text>
          </Card>
        ) : shifts.length === 0 ? (
          <Card>
            <Text className="text-sm text-gray-500 dark:text-slate-400">No open shifts.</Text>
          </Card>
        ) : (
          shifts.map((s) => (
            <Card key={s.id} className="flex-row items-center gap-3 !p-4">
              <View className="flex-1">
                <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">
                  {s.title}
                </Text>
                <Text className="mt-0.5 text-xs text-gray-500 dark:text-slate-400">
                  {s.location ?? ''}
                </Text>
              </View>
              <Pressable
                onPress={() => void remove(s.id)}
                className="rounded-xl bg-red-50 p-2.5 active:opacity-70 dark:bg-red-950/40"
                accessibilityLabel={`Close ${s.title}`}
              >
                <Trash2 size={16} color="#dc2626" />
              </Pressable>
            </Card>
          ))
        )}
      </ScrollView>
    </View>
  );
}
