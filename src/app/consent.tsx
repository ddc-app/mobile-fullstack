import * as DocumentPicker from 'expo-document-picker';
import { CheckCircle2, FileSignature, FileText, Trash2, Upload } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Tag } from '@/components/ui-kit';
import {
  AGREEMENT_FORMS,
  recordAgreementUpload,
  removeAgreementUpload,
  useAgreementUploads,
  type AgreementForm,
} from '@/constants/agreements';
import { Palette as C } from '@/constants/design';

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
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={[styles.icon, upload && { backgroundColor: C.greenLight }]}>
          {upload ? (
            <CheckCircle2 size={18} color={C.green} />
          ) : (
            <FileSignature size={17} color={C.primary} />
          )}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>{form.name}</Text>
          <Text style={styles.cardDesc}>{form.desc}</Text>
          {upload && (
            <View style={styles.uploadRow}>
              <FileText size={11} color={C.green} />
              <Text style={styles.uploadInfo}>
                {upload.fileName} · {upload.sizeKb} KB · uploaded {upload.uploadedAt}
              </Text>
            </View>
          )}
        </View>
        <Tag
          label={upload ? 'Uploaded' : 'Needed'}
          bg={upload ? C.greenLight : C.amberLight}
          color={upload ? C.green : C.amber}
        />
      </View>
      <View style={styles.cardActions}>
        <Pressable onPress={pick} style={[styles.uploadBtn, upload && { backgroundColor: C.gray100 }]}>
          <Upload size={12} color={upload ? C.gray600 : C.white} />
          <Text style={[styles.uploadBtnText, upload && { color: C.gray600 }]}>
            {upload ? 'Replace signed PDF' : 'Upload signed PDF'}
          </Text>
        </Pressable>
        {upload && (
          <Pressable onPress={() => removeAgreementUpload(form.id)} style={styles.trashBtn}>
            <Trash2 size={14} color={C.gray400} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

export default function AgreementsScreen() {
  const insets = useSafeAreaInsets();
  const uploads = useAgreementUploads();
  const done = AGREEMENT_FORMS.filter((f) => uploads[f.id]).length;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <BackHeader title="Agreements" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sub}>
          Two documents must be signed and on file before your first shift. Download each form,
          review it with your parent or guardian, sign it, and upload the signed copy back as a PDF.
        </Text>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>HOW IT WORKS</Text>
          {STEPS.map((step, i) => (
            <View key={step} style={styles.stepRow}>
              <View style={styles.stepNum}>
                <Text style={styles.stepNumText}>{i + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>

        <View style={styles.statusRow}>
          <Text style={styles.sectionLabel}>YOUR AGREEMENTS</Text>
          <Tag
            label={done === AGREEMENT_FORMS.length ? 'All signed' : `${done} of ${AGREEMENT_FORMS.length} uploaded`}
            bg={done === AGREEMENT_FORMS.length ? C.greenLight : C.amberLight}
            color={done === AGREEMENT_FORMS.length ? C.green : C.amber}
          />
        </View>
        {AGREEMENT_FORMS.map((form) => (
          <AgreementRow key={form.id} form={form} />
        ))}

        <Text style={styles.footNote}>
          Demo note: file contents aren't stored yet, only your checklist progress. Secure document
          storage and countersigning by the practice arrive with student accounts.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.screenBg,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
    gap: 14,
  },
  sub: {
    fontSize: 13,
    lineHeight: 18,
    color: C.gray500,
  },
  card: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: C.gray400,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  stepNum: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: C.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: {
    color: C.white,
    fontSize: 11,
    fontWeight: '700',
  },
  stepText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: C.gray600,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  cardTop: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: C.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: C.gray900,
    lineHeight: 18,
  },
  cardDesc: {
    fontSize: 11,
    lineHeight: 16,
    color: C.gray500,
    marginTop: 2,
  },
  uploadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  uploadInfo: {
    flex: 1,
    fontSize: 11,
    fontWeight: '600',
    color: C.green,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: C.gray100,
    paddingTop: 10,
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.primary,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  uploadBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: C.white,
  },
  trashBtn: {
    padding: 8,
  },
  footNote: {
    fontSize: 11,
    color: C.gray400,
    textAlign: 'center',
  },
});
