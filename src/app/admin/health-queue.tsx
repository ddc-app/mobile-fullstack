/**
 * Health record review queue. Open the file (a Drive link, viewed under the
 * reviewer's own Workspace login — never proxied), then accept or reject.
 * A rejection requires a note the student can act on, same rule as the server.
 */
import { ExternalLink } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import {
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Card } from '@/components/ui';
import {
  ApiError,
  getAdminHealthQueue,
  reviewHealthUpload,
  type AdminHealthUpload,
} from '@/lib/api';

function UploadCard({ row, onDone }: { row: AdminHealthUpload; onDone: (id: number) => void }) {
  const [rejecting, setRejecting] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const review = async (accept: boolean) => {
    setBusy(true);
    setError(null);
    try {
      await reviewHealthUpload(row.id, accept, accept ? undefined : noteText.trim());
      onDone(row.id);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="!p-5">
      <Text className="font-display font-bold text-gray-900 dark:text-slate-100">
        {row.student_name}
      </Text>
      <Text className="mt-0.5 text-xs text-gray-500 dark:text-slate-400">
        {row.requirement_name} · {row.file_name}
      </Text>

      <Pressable
        onPress={() => void Linking.openURL(row.view_url)}
        className="mt-3 flex-row items-center justify-center gap-2 rounded-xl border border-gray-200 py-2.5 active:opacity-70 dark:border-slate-700"
      >
        <ExternalLink size={14} color="#2563eb" />
        <Text className="text-sm font-bold text-blue-600 dark:text-blue-400">Open the file</Text>
      </Pressable>

      {error && <Text className="mt-2 text-xs font-semibold text-red-500">{error}</Text>}

      {!rejecting ? (
        <View className="mt-3 flex-row gap-2.5">
          <Pressable
            disabled={busy}
            onPress={() => void review(true)}
            className={`flex-1 items-center rounded-xl bg-emerald-600 py-2.5 ${busy ? 'opacity-40' : 'active:opacity-80'}`}
          >
            <Text className="text-sm font-bold text-white">{busy ? 'Saving…' : 'Accept'}</Text>
          </Pressable>
          <Pressable
            disabled={busy}
            onPress={() => setRejecting(true)}
            className="flex-1 items-center rounded-xl border border-gray-200 py-2.5 active:opacity-70 dark:border-slate-700"
          >
            <Text className="text-sm font-bold text-gray-700 dark:text-slate-300">Reject…</Text>
          </Pressable>
        </View>
      ) : (
        <View className="mt-3 gap-2.5">
          <TextInput
            value={noteText}
            onChangeText={setNoteText}
            placeholder="Why is it rejected? The student sees this."
            placeholderTextColor="#9ca3af"
            multiline
            className="min-h-16 rounded-xl bg-gray-100 px-3 py-2.5 text-sm text-gray-900 dark:bg-slate-800 dark:text-slate-100"
          />
          <View className="flex-row gap-2.5">
            <Pressable
              disabled={busy || !noteText.trim()}
              onPress={() => void review(false)}
              className={`flex-1 items-center rounded-xl bg-red-600 py-2.5 ${busy || !noteText.trim() ? 'opacity-40' : 'active:opacity-80'}`}
            >
              <Text className="text-sm font-bold text-white">
                {busy ? 'Saving…' : 'Reject with note'}
              </Text>
            </Pressable>
            <Pressable
              disabled={busy}
              onPress={() => setRejecting(false)}
              className="flex-1 items-center rounded-xl border border-gray-200 py-2.5 active:opacity-70 dark:border-slate-700"
            >
              <Text className="text-sm font-bold text-gray-700 dark:text-slate-300">Cancel</Text>
            </Pressable>
          </View>
        </View>
      )}
    </Card>
  );
}

export default function AdminHealthQueueScreen() {
  const insets = useSafeAreaInsets();
  const [rows, setRows] = useState<AdminHealthUpload[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    () =>
      getAdminHealthQueue(true)
        .then(setRows)
        .catch(() => setRows((r) => r ?? [])),
    [],
  );
  useEffect(() => {
    void load();
  }, [load]);

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader title="Health Records" />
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
            <Text className="text-sm text-gray-500 dark:text-slate-400">
              The review queue is empty. Nothing waiting.
            </Text>
          </Card>
        ) : (
          rows.map((r) => (
            <UploadCard
              key={r.id}
              row={r}
              onDone={(id) => setRows((cur) => (cur ?? []).filter((x) => x.id !== id))}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}
