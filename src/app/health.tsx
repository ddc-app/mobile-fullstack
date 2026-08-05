import * as DocumentPicker from 'expo-document-picker';
import { CheckCircle2, FileText, Info, Trash2, Upload } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Card, PageTitle, ProgressBar, SectionLabel, Tag } from '@/components/ui';
import {
  ALL_HEALTH_REQUIREMENTS,
  HEALTH_GROUPS,
  recordHealthUpload,
  removeHealthUpload,
  useHealthDocs,
  type HealthRequirement,
} from '@/constants/health';
import { signDocument } from '@/lib/api';

function RequirementRow({
  req,
  onCompletedAll,
}: {
  req: HealthRequirement;
  /** Fired when this upload is the one that completes the whole checklist. */
  onCompletedAll: () => void;
}) {
  const docs = useHealthDocs();
  const [error, setError] = useState(false);
  const upload = docs[req.id];

  const pick = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
      copyToCacheDirectory: false,
    });
    const asset = result.assets?.[0];
    if (result.canceled || !asset) return;
    // The picker asks for PDFs, but Android providers can hand back anything.
    const isPdf =
      asset.mimeType === 'application/pdf' || asset.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setError(true);
      return;
    }
    setError(false);
    recordHealthUpload(req.id, { name: asset.name, size: asset.size ?? undefined });
    // When the last requirement lands, record the vaccination document
    // server-side (the backend's compliance flag for health records).
    const others = ALL_HEALTH_REQUIREMENTS.filter((r) => r.id !== req.id);
    if (others.every((r) => docs[r.id])) onCompletedAll();
  };

  return (
    <View className="flex-row items-start gap-3 py-4">
      <View
        className={`mt-0.5 h-8 w-8 items-center justify-center rounded-xl ${upload ? 'bg-emerald-50 dark:bg-emerald-950/40' : 'bg-gray-100 dark:bg-slate-800'}`}
      >
        {upload ? <CheckCircle2 size={17} color="#10b981" /> : <FileText size={16} color="#9ca3af" />}
      </View>
      <View className="flex-1">
        <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">{req.name}</Text>
        <Text className="mt-0.5 text-xs leading-relaxed text-gray-500 dark:text-slate-400">{req.desc}</Text>
        {upload && (
          <Text className="mt-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            {upload.fileName}{' '}
            <Text className="font-normal text-gray-400 dark:text-slate-500">
              · {upload.sizeKb} KB · uploaded {upload.uploadedAt}
            </Text>
          </Text>
        )}
        {error && (
          <Text className="mt-1.5 text-xs font-semibold text-red-500">PDF files only.</Text>
        )}
      </View>
      <View className="items-end gap-1.5">
        <Pressable
          onPress={pick}
          className={`flex-row items-center gap-1.5 rounded-xl px-2.5 py-2 ${upload ? 'bg-gray-100 dark:bg-slate-800' : 'bg-blue-600'}`}
        >
          <Upload size={12} color={upload ? '#4b5563' : '#ffffff'} />
          <Text className={`text-xs font-bold ${upload ? 'text-gray-600 dark:text-slate-300' : 'text-white'}`}>
            {upload ? 'Replace' : 'Upload'}
          </Text>
        </Pressable>
        {upload && (
          <Pressable onPress={() => removeHealthUpload(req.id)} className="p-1.5">
            <Trash2 size={14} color="#9ca3af" />
          </Pressable>
        )}
      </View>
    </View>
  );
}

export default function HealthScreen() {
  const insets = useSafeAreaInsets();
  const docs = useHealthDocs();
  const done = ALL_HEALTH_REQUIREMENTS.filter((r) => docs[r.id]).length;
  const total = ALL_HEALTH_REQUIREMENTS.length;
  const complete = done === total;

  // Recording the compliance flag is best-effort: the checklist stays local
  // either way, and a failed call just leaves a small retry line.
  const [syncFailed, setSyncFailed] = useState(false);
  const signVaccination = () => {
    setSyncFailed(false);
    signDocument('vaccination').catch(() => setSyncFailed(true));
  };

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader title="Health Requirements" />
      <ScrollView contentContainerClassName="gap-6 px-5 py-5">
        <PageTitle
          title="Health Requirements"
          sub="Before your first shift, upload proof of each item below as a PDF. Your care team can't host you until these are in."
        />

        <Card className="gap-1.5">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">
              {done} of {total} uploaded
            </Text>
            <Tag label={complete ? 'Complete' : `${total - done} remaining`} tone={complete ? 'green' : 'amber'} />
          </View>
          <ProgressBar pct={(done / total) * 100} />
          {syncFailed && (
            <Pressable onPress={signVaccination} className="mt-1 self-start">
              <Text className="text-xs font-semibold text-red-600 dark:text-red-400">
                Couldn&apos;t record your health clearance with the program — tap to retry.
              </Text>
            </Pressable>
          )}
        </Card>

        {HEALTH_GROUPS.map((group) => (
          <View key={group.id}>
            <SectionLabel>{group.title}</SectionLabel>
            {group.note && (
              <View className="mb-3 flex-row items-start gap-2.5 rounded-xl bg-amber-50 p-3 dark:bg-amber-950/30">
                <Info size={15} color="#d97706" style={{ marginTop: 2 }} />
                <Text className="flex-1 text-xs leading-relaxed text-amber-900 dark:text-amber-200">{group.note}</Text>
              </View>
            )}
            <Card className="!p-0 px-5">
              {group.items.map((req, i) => (
                <View key={req.id} className={i < group.items.length - 1 ? 'border-b border-gray-100 dark:border-slate-800' : ''}>
                  <RequirementRow req={req} onCompletedAll={signVaccination} />
                </View>
              ))}
            </Card>
          </View>
        ))}

        <Text className="text-center text-xs text-gray-400 dark:text-slate-500">
          Demo note: file contents aren&apos;t stored yet, only your checklist progress. Secure
          document storage arrives with student accounts.
        </Text>
      </ScrollView>
    </View>
  );
}
