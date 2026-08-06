import * as DocumentPicker from 'expo-document-picker';
import { AlertCircle, CheckCircle2, Clock, FileText, Info, Trash2, Upload } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Card, PageTitle, ProgressBar, SectionLabel, Tag, type TagTone } from '@/components/ui';
import { HEALTH_GROUPS, syncHealthDocs, type HealthRequirement } from '@/constants/health';
import {
  ApiError,
  confirmHealthUpload,
  createHealthUploadTicket,
  deleteHealthUpload,
  getHealthStatus,
  uploadFileToDrive,
  type HealthRequirementStatus,
  type HealthStatus,
  type HealthUploadRecord,
} from '@/lib/api';

const errorText = (e: unknown, fallback: string) =>
  e instanceof ApiError && e.message ? e.message : e instanceof Error && e.message ? e.message : fallback;

const mb = (bytes: number) => {
  const n = bytes / (1024 * 1024);
  return n < 0.1 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${n.toFixed(1)} MB`;
};

/** Android providers can hand back a null mimeType; fall back to the name. */
const EXT_MIME: Record<string, string> = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  heic: 'image/heic',
  heif: 'image/heif',
};

function guessMime(name: string): string | null {
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  return EXT_MIME[ext] ?? null;
}

/** "PDF, JPG, PNG" — built from what the server said it accepts, not a guess. */
function typeLabel(types: string[]): string {
  const seen: string[] = [];
  for (const t of types) {
    const label = t === 'application/pdf' ? 'PDF' : t.split('/')[1]?.toUpperCase();
    if (label && !seen.includes(label)) seen.push(label);
  }
  return seen.join(', ');
}

function statusOf(upload: HealthUploadRecord | null): { label: string; tone: TagTone } {
  if (!upload) return { label: 'Not uploaded', tone: 'gray' };
  if (upload.status === 'accepted') return { label: 'Accepted', tone: 'green' };
  if (upload.status === 'rejected') return { label: 'Rejected', tone: 'red' };
  return { label: 'In review', tone: 'amber' };
}

function StatusIcon({ upload }: { upload: HealthUploadRecord | null }) {
  const boxes: Record<string, string> = {
    accepted: 'bg-emerald-50 dark:bg-emerald-950/40',
    rejected: 'bg-red-50 dark:bg-red-950/40',
    pending: 'bg-orange-50 dark:bg-orange-950/40',
  };
  const box = upload ? boxes[upload.status] : 'bg-gray-100 dark:bg-slate-800';
  return (
    <View className={`mt-0.5 h-8 w-8 items-center justify-center rounded-xl ${box ?? 'bg-gray-100 dark:bg-slate-800'}`}>
      {!upload && <FileText size={16} color="#9ca3af" />}
      {upload?.status === 'accepted' && <CheckCircle2 size={17} color="#10b981" />}
      {upload?.status === 'pending' && <Clock size={16} color="#d97706" />}
      {upload?.status === 'rejected' && <AlertCircle size={17} color="#ef4444" />}
    </View>
  );
}

function RequirementRow({
  req,
  server,
  accepted,
  maxBytes,
  busyStep,
  disabled,
  error,
  onUpload,
  onRemove,
}: {
  /** Display copy (grouping + description) — the server sends neither. */
  req: Pick<HealthRequirement, 'id' | 'name' | 'desc'>;
  server: HealthRequirementStatus;
  accepted: string[];
  maxBytes: number;
  /** Non-empty while THIS item is moving through the three upload steps. */
  busyStep: string;
  disabled: boolean;
  error: string;
  onUpload: () => void;
  onRemove: () => void;
}) {
  const [confirmRemove, setConfirmRemove] = useState(false);
  const upload = server.upload;
  const { label, tone } = statusOf(upload);
  const busy = busyStep !== '';

  return (
    <View className="flex-row items-start gap-3 py-4">
      <StatusIcon upload={upload} />
      <View className="flex-1">
        <View className="flex-row items-start justify-between gap-2">
          <Text className="flex-1 text-sm font-bold text-gray-900 dark:text-slate-100">{req.name}</Text>
          <Tag label={label} tone={tone} />
        </View>
        <Text className="mt-0.5 text-xs leading-relaxed text-gray-500 dark:text-slate-400">{req.desc}</Text>

        {upload && (
          <Text className="mt-1.5 text-xs font-semibold text-gray-700 dark:text-slate-300">
            {upload.file_name}{' '}
            <Text className="font-normal text-gray-400 dark:text-slate-500">· {mb(upload.size_bytes)}</Text>
          </Text>
        )}
        {upload?.status === 'pending' && (
          <Text className="mt-1 text-xs text-amber-600 dark:text-amber-400">
            Sent for review. A coordinator has to read it before it counts.
          </Text>
        )}
        {upload?.status === 'rejected' && (
          <View className="mt-1.5 rounded-xl bg-red-50 p-2.5 dark:bg-red-950/30">
            <Text className="text-xs font-semibold text-red-700 dark:text-red-300">
              Rejected{upload.review_note ? ':' : ''}{' '}
              <Text className="font-normal">{upload.review_note ?? 'No reason was recorded — upload a new copy.'}</Text>
            </Text>
          </View>
        )}

        {busy && (
          <View className="mt-1.5 flex-row items-center gap-2">
            <ActivityIndicator size="small" />
            <Text className="text-xs font-semibold text-blue-600 dark:text-blue-400">{busyStep}</Text>
          </View>
        )}
        {error !== '' && !busy && (
          <Text className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">{error}</Text>
        )}
        {confirmRemove && !busy && (
          <View className="mt-2 flex-row items-center gap-3">
            <Text className="text-xs text-gray-500 dark:text-slate-400">Remove this record?</Text>
            <Pressable
              onPress={() => {
                setConfirmRemove(false);
                onRemove();
              }}
            >
              <Text className="text-xs font-bold text-red-600 dark:text-red-400">Remove</Text>
            </Pressable>
            <Pressable onPress={() => setConfirmRemove(false)}>
              <Text className="text-xs font-bold text-gray-500 dark:text-slate-400">Cancel</Text>
            </Pressable>
          </View>
        )}
        {upload && !busy && !confirmRemove && (
          <Text className="mt-1.5 text-[11px] text-gray-400 dark:text-slate-500">
            Replacing this file sends it back for review.
          </Text>
        )}
        {!upload && !busy && (
          <Text className="mt-1.5 text-[11px] text-gray-400 dark:text-slate-500">
            {typeLabel(accepted)} · up to {mb(maxBytes)}
          </Text>
        )}
      </View>

      <View className="items-end gap-1.5">
        <Pressable
          onPress={onUpload}
          disabled={disabled || busy}
          className={`flex-row items-center gap-1.5 rounded-xl px-2.5 py-2 ${
            disabled || busy ? 'bg-gray-100 opacity-60 dark:bg-slate-800' : upload ? 'bg-gray-100 dark:bg-slate-800' : 'bg-blue-600'
          }`}
        >
          <Upload size={12} color={upload || disabled || busy ? '#4b5563' : '#ffffff'} />
          <Text
            className={`text-xs font-bold ${
              upload || disabled || busy ? 'text-gray-600 dark:text-slate-300' : 'text-white'
            }`}
          >
            {upload ? 'Replace' : 'Upload'}
          </Text>
        </Pressable>
        {upload && !busy && (
          <Pressable onPress={() => setConfirmRemove(true)} disabled={disabled} className="p-1.5">
            <Trash2 size={14} color="#9ca3af" />
          </Pressable>
        )}
      </View>
    </View>
  );
}

export default function HealthScreen() {
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<HealthStatus | null>(null);
  const [load, setLoad] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadError, setLoadError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  /** Only one upload at a time: the picker is modal and the steps are chatty. */
  const [busyId, setBusyId] = useState<string | null>(null);
  const [busyStep, setBusyStep] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const fetchStatus = useCallback(async (silent = false) => {
    if (!silent) setLoad('loading');
    try {
      const data = await getHealthStatus();
      setStatus(data);
      // Keep the shared mirror honest for the screens that only need a count.
      syncHealthDocs(data.requirements.map((r) => r.upload).filter((u): u is HealthUploadRecord => u !== null));
      setLoad('ready');
      setLoadError('');
      return true;
    } catch (e) {
      if (!silent) {
        setLoad('error');
        setLoadError(errorText(e, "Couldn't load your health records."));
      }
      return false;
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchStatus(status !== null).finally(() => setRefreshing(false));
  };

  const setError = (id: string, message: string) => setErrors((prev) => ({ ...prev, [id]: message }));

  const upload = async (id: string) => {
    if (!status || busyId) return;
    setError(id, '');

    const picked = await DocumentPicker.getDocumentAsync({
      type: status.accepted_types,
      copyToCacheDirectory: true,
      multiple: false,
    });
    if (picked.canceled) return;
    const asset = picked.assets?.[0];
    if (!asset) return;

    // The picker filters by type, but Android providers can return anything.
    const mimeType = asset.mimeType ?? guessMime(asset.name);
    if (!mimeType || !status.accepted_types.includes(mimeType)) {
      setError(id, `That file type isn't accepted. Upload one of: ${typeLabel(status.accepted_types)}.`);
      return;
    }
    if (asset.size != null && asset.size > status.max_bytes) {
      setError(id, `That file is ${mb(asset.size)} — the limit is ${mb(status.max_bytes)}. Try a smaller scan or photo.`);
      return;
    }

    setBusyId(id);
    try {
      setBusyStep('Preparing upload…');
      const ticket = await createHealthUploadTicket(id, asset.name, mimeType);
      // Step 2 goes straight to Google — the bytes never touch our API.
      setBusyStep('Uploading…');
      const fileId = await uploadFileToDrive(ticket.upload_url, { uri: asset.uri, mimeType });
      setBusyStep('Finishing up…');
      await confirmHealthUpload(id, fileId);
      setBusyStep('Refreshing…');
      const ok = await fetchStatus(true);
      if (!ok) setError(id, 'Uploaded — but the checklist did not refresh. Pull down to reload.');
    } catch (e) {
      setError(id, errorText(e, "That upload didn't go through. Try again."));
    } finally {
      setBusyId(null);
      setBusyStep('');
    }
  };

  const remove = async (id: string) => {
    if (busyId) return;
    setError(id, '');
    setBusyId(id);
    setBusyStep('Removing…');
    try {
      await deleteHealthUpload(id);
      const ok = await fetchStatus(true);
      if (!ok) setError(id, 'Removed — but the checklist did not refresh. Pull down to reload.');
    } catch (e) {
      setError(id, errorText(e, "Couldn't remove that record. Try again."));
    } finally {
      setBusyId(null);
      setBusyStep('');
    }
  };

  const byId = new Map((status?.requirements ?? []).map((r) => [r.id, r]));
  const knownIds = new Set(HEALTH_GROUPS.flatMap((g) => g.items).map((i) => i.id));
  // A requirement the server added since this build shipped still has to be
  // uploadable — it just shows without a description.
  const extras = (status?.requirements ?? []).filter((r) => !knownIds.has(r.id));

  const accepted = status?.accepted_count ?? 0;
  const total = status?.total_count ?? 0;
  const pending = (status?.requirements ?? []).filter((r) => r.upload?.status === 'pending').length;
  const rejected = (status?.requirements ?? []).filter((r) => r.upload?.status === 'rejected').length;
  const missing = (status?.requirements ?? []).filter((r) => !r.upload).length;

  const summaryTag: { label: string; tone: TagTone } = status?.all_accepted
    ? { label: 'All accepted', tone: 'green' }
    : rejected > 0
      ? { label: `${rejected} to redo`, tone: 'red' }
      : pending > 0
        ? { label: `${pending} in review`, tone: 'amber' }
        : { label: `${missing} to upload`, tone: 'gray' };

  const renderRow = (
    display: Pick<HealthRequirement, 'id' | 'name' | 'desc'>,
    server: HealthRequirementStatus,
  ) => (
    <RequirementRow
      req={display}
      server={server}
      accepted={status?.accepted_types ?? []}
      maxBytes={status?.max_bytes ?? 0}
      busyStep={busyId === server.id ? busyStep : ''}
      disabled={busyId !== null && busyId !== server.id}
      error={errors[server.id] ?? ''}
      onUpload={() => upload(server.id)}
      onRemove={() => remove(server.id)}
    />
  );

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader title="Health Requirements" />
      <ScrollView
        contentContainerClassName="gap-6 px-5 py-5"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <PageTitle
          title="Health Requirements"
          sub="Before your first shift, upload proof of each item below. A coordinator reviews every record — uploading isn't the same as being cleared."
        />

        {load === 'loading' && (
          <Card className="flex-row items-center gap-3">
            <ActivityIndicator size="small" />
            <Text className="text-sm text-gray-500 dark:text-slate-400">Loading your records…</Text>
          </Card>
        )}

        {load === 'error' && (
          <Card className="gap-2">
            <Text className="text-sm text-gray-600 dark:text-slate-300">{loadError}</Text>
            <Pressable onPress={() => fetchStatus()} className="self-start rounded-xl bg-blue-600 px-3 py-2">
              <Text className="text-xs font-bold text-white">Try again</Text>
            </Pressable>
          </Card>
        )}

        {load === 'ready' && status && (
          <>
            <Card className="gap-1.5">
              <View className="flex-row items-center justify-between">
                <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">
                  {accepted} of {total} accepted
                </Text>
                <Tag label={summaryTag.label} tone={summaryTag.tone} />
              </View>
              <ProgressBar pct={total > 0 ? (accepted / total) * 100 : 0} />
              <Text className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                {status.all_accepted
                  ? 'Every record has been accepted. Nothing else is needed here.'
                  : 'Only accepted records count. Anything in review still has to be read by a coordinator.'}
              </Text>
            </Card>

            {HEALTH_GROUPS.map((group) => {
              const items = group.items
                .map((item) => ({ item, server: byId.get(item.id) }))
                .filter((row): row is { item: HealthRequirement; server: HealthRequirementStatus } => !!row.server);
              if (items.length === 0) return null;
              return (
                <View key={group.id}>
                  <SectionLabel>{group.title}</SectionLabel>
                  {group.note && (
                    <View className="mb-3 flex-row items-start gap-2.5 rounded-xl bg-amber-50 p-3 dark:bg-amber-950/30">
                      <Info size={15} color="#d97706" style={{ marginTop: 2 }} />
                      <Text className="flex-1 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
                        {group.note}
                      </Text>
                    </View>
                  )}
                  <Card className="!p-0 px-5">
                    {items.map(({ item, server }, i) => (
                      <View
                        key={item.id}
                        className={i < items.length - 1 ? 'border-b border-gray-100 dark:border-slate-800' : ''}
                      >
                        {renderRow(item, server)}
                      </View>
                    ))}
                  </Card>
                </View>
              );
            })}

            {extras.length > 0 && (
              <View>
                <SectionLabel>Also required</SectionLabel>
                <Card className="!p-0 px-5">
                  {extras.map((server, i) => (
                    <View
                      key={server.id}
                      className={i < extras.length - 1 ? 'border-b border-gray-100 dark:border-slate-800' : ''}
                    >
                      {renderRow({ id: server.id, name: server.name, desc: server.group }, server)}
                    </View>
                  ))}
                </Card>
              </View>
            )}

            <Text className="text-center text-xs text-gray-400 dark:text-slate-500">
              Files go straight to the program&apos;s secure Drive — they never pass through the app&apos;s
              servers. Only program staff can open them.
            </Text>
          </>
        )}
      </ScrollView>
    </View>
  );
}
