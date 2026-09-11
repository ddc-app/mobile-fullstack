/**
 * Student pipeline: every student's standing at a glance — modules,
 * certification, applications, verified hours.
 */
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, Card, Tag } from '@/components/ui';
import { getPipeline, type PipelineStudent } from '@/lib/api';

const initialsOf = (name: string) =>
  name.split(/\s+/).map((w) => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase() || '?';

export default function PipelineScreen() {
  const insets = useSafeAreaInsets();
  const [rows, setRows] = useState<PipelineStudent[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    () =>
      getPipeline()
        .then(setRows)
        .catch(() => setRows((r) => r ?? [])),
    [],
  );
  useEffect(() => {
    void load();
  }, [load]);

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader title="Student Pipeline" />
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
        {rows === null ? (
          <Card>
            <Text className="text-sm text-gray-500 dark:text-slate-400">Loading…</Text>
          </Card>
        ) : rows.length === 0 ? (
          <Card>
            <Text className="text-sm text-gray-500 dark:text-slate-400">No students yet.</Text>
          </Card>
        ) : (
          rows.map((s) => {
            const applied = Object.values(s.applications).reduce((a, b) => a + b, 0);
            return (
              <Card key={s.id} className="!p-5">
                <View className="flex-row items-center gap-3">
                  <Av initials={initialsOf(s.name)} />
                  <View className="flex-1">
                    <Text className="font-display font-bold text-gray-900 dark:text-slate-100">
                      {s.name}
                    </Text>
                    <Text className="text-xs text-gray-500 dark:text-slate-400">
                      {s.school ?? s.email}
                    </Text>
                  </View>
                  <Tag
                    label={s.certified ? 'Certified' : `${s.modules_completed}/9 modules`}
                    tone={s.certified ? 'green' : 'gray'}
                  />
                </View>
                <Text className="mt-2.5 text-xs text-gray-500 dark:text-slate-400">
                  {applied} application{applied === 1 ? '' : 's'} · {s.total_hours} verified hour
                  {s.total_hours === 1 ? '' : 's'}
                </Text>
              </Card>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}
