import * as DocumentPicker from 'expo-document-picker';
import { CheckCircle2, FileSignature, FileText, Trash2, Upload } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Card, PageTitle, SectionLabel, Tag } from '@/components/ui';
import {
  AGREEMENT_FORMS,
  recordAgreementUpload,
  removeAgreementUpload,
  useAgreementUploads,
  type AgreementForm,
} from '@/constants/agreements';

const STEPS = [
  'Download each form from the shadow360 website (or ask your program admin for a copy).',
  'Read it carefully and fill it in. If you are under 18, your parent or guardian must sign too.',
  'Scan or photograph the signed form as a PDF and upload it back here.',
];

function AgreementRow({ form }: { form: AgreementForm }) {
  const uploads = useAgreementUploads();
  const upload = uploads[form.id];

  const pick = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
      copyToCacheDirectory: false,
    });
    const asset = result.assets?.[0];
    if (!result.canceled && asset) {
      recordAgreementUpload(form.id, { name: asset.name, size: asset.size ?? undefined });
    }
  };

  return (
    <Card className="gap-4">
      <View className="flex-row items-start gap-3">
        <View
          className={`h-10 w-10 items-center justify-center rounded-xl ${upload ? 'bg-emerald-50 dark:bg-emerald-950/40' : 'bg-blue-50 dark:bg-blue-950/40'}`}
        >
          {upload ? (
            <CheckCircle2 size={19} color="#10b981" />
          ) : (
            <FileSignature size={18} color="#2563eb" />
          )}
        </View>
        <View className="flex-1">
          <View className="flex-row items-start justify-between gap-2.5">
            <Text className="flex-1 text-sm leading-snug font-bold text-gray-900 dark:text-slate-100">
              {form.name}
            </Text>
            <Tag label={upload ? 'Uploaded' : 'Needed'} tone={upload ? 'green' : 'amber'} />
          </View>
          <Text className="mt-1 text-xs leading-relaxed text-gray-500 dark:text-slate-400">{form.desc}</Text>
          {upload && (
            <Text className="mt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              {upload.fileName}{' '}
              <Text className="font-normal text-gray-400 dark:text-slate-500">
                · {upload.sizeKb} KB · uploaded {upload.uploadedAt}
              </Text>
            </Text>
          )}
        </View>
      </View>
      <View className="flex-row items-center gap-2 border-t border-gray-100 pt-3 dark:border-slate-800">
        <Pressable
          onPress={pick}
          className={`flex-row items-center gap-1.5 rounded-xl px-3.5 py-2 ${upload ? 'bg-gray-100 dark:bg-slate-800' : 'bg-blue-600'}`}
        >
          <Upload size={12} color={upload ? '#4b5563' : '#ffffff'} />
          <Text className={`text-xs font-bold ${upload ? 'text-gray-600 dark:text-slate-300' : 'text-white'}`}>
            {upload ? 'Replace signed PDF' : 'Upload signed PDF'}
          </Text>
        </Pressable>
        {upload && (
          <Pressable onPress={() => removeAgreementUpload(form.id)} className="p-2">
            <Trash2 size={14} color="#9ca3af" />
          </Pressable>
        )}
      </View>
    </Card>
  );
}

export default function AgreementsScreen() {
  const insets = useSafeAreaInsets();
  const uploads = useAgreementUploads();
  const done = AGREEMENT_FORMS.filter((f) => uploads[f.id]).length;

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader title="Agreements" />
      <ScrollView contentContainerClassName="gap-4 px-5 py-5">
        <PageTitle
          title="Agreements"
          sub="Two documents must be signed and on file before your first shift. Download each form, review it with your parent or guardian, sign it, and upload the signed copy back as a PDF."
        />

        <Card className="gap-2.5">
          <SectionLabel className="mb-0">How it works</SectionLabel>
          {STEPS.map((step, i) => (
            <View key={step} className="flex-row items-start gap-2.5">
              <View className="h-[22px] w-[22px] items-center justify-center rounded-full bg-blue-600">
                <Text className="text-[11px] font-bold text-white">{i + 1}</Text>
              </View>
              <Text className="flex-1 text-sm leading-relaxed text-gray-600 dark:text-slate-300">{step}</Text>
            </View>
          ))}
        </Card>

        <View className="flex-row items-center justify-between">
          <SectionLabel className="mb-0">Your agreements</SectionLabel>
          <Tag
            label={done === AGREEMENT_FORMS.length ? 'All signed' : `${done} of ${AGREEMENT_FORMS.length} uploaded`}
            tone={done === AGREEMENT_FORMS.length ? 'green' : 'amber'}
          />
        </View>
        {AGREEMENT_FORMS.map((form) => (
          <AgreementRow key={form.id} form={form} />
        ))}

        <Text className="text-center text-xs text-gray-400 dark:text-slate-500">
          Demo note: file contents aren't stored yet, only your checklist progress. Secure document storage and
          countersigning by the practice arrive with student accounts.
        </Text>
      </ScrollView>
    </View>
  );
}
