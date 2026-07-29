import * as DocumentPicker from 'expo-document-picker';
import { useRouter } from 'expo-router';
import { CheckCircle2, FileText, Info, PenLine, Trash2, Upload } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, ProgressBar, Tag } from '@/components/ui-kit';
import { useConsent } from '@/constants/consent';
import { Palette as C } from '@/constants/design';
import {
  ALL_HEALTH_REQUIREMENTS,
  HEALTH_GROUPS,
  recordHealthUpload,
  removeHealthUpload,
  useHealthDocs,
  type HealthRequirement,
} from '@/constants/health';

function RequirementRow({ req }: { req: HealthRequirement }) {
  const docs = useHealthDocs();
  const upload = docs[req.id];

  const pick = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
      copyToCacheDirectory: false,
    });
    const asset = result.assets?.[0];
    if (!result.canceled && asset) {
      recordHealthUpload(req.id, { name: asset.name, size: asset.size ?? undefined });
    }
  };

  return (
    <View style={styles.reqRow}>
      <View style={[styles.reqIcon, upload && { backgroundColor: C.greenLight }]}>
        {upload ? (
          <CheckCircle2 size={17} color={C.green} />
        ) : (
          <FileText size={16} color={C.gray400} />
        )}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.reqName}>{req.name}</Text>
        <Text style={styles.reqDesc}>{req.desc}</Text>
        {upload && (
          <Text style={styles.uploadInfo}>
            {upload.fileName} · {upload.sizeKb} KB · uploaded {upload.uploadedAt}
          </Text>
        )}
      </View>
      <View style={styles.reqActions}>
        <Pressable
          onPress={pick}
          style={[styles.uploadBtn, upload && { backgroundColor: C.gray100 }]}
        >
          <Upload size={12} color={upload ? C.gray600 : C.white} />
          <Text style={[styles.uploadBtnText, upload && { color: C.gray600 }]}>
            {upload ? 'Replace' : 'Upload'}
          </Text>
        </Pressable>
        {upload && (
          <Pressable onPress={() => removeHealthUpload(req.id)} style={styles.trashBtn}>
            <Trash2 size={14} color={C.gray400} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

export default function HealthScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const docs = useHealthDocs();
  const consent = useConsent();
  const done = ALL_HEALTH_REQUIREMENTS.filter((r) => docs[r.id]).length;
  const total = ALL_HEALTH_REQUIREMENTS.length;
  const complete = done === total;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <BackHeader title="Health Requirements" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sub}>
          Before your first shift, upload proof of each item below as a PDF. Your care team can't
          host you until these are in.
        </Text>

        {/* Consent & waiver */}
        <Pressable
          onPress={() => router.push('/consent')}
          style={[
            styles.consentCard,
            consent
              ? { borderColor: '#A7F3D0', backgroundColor: '#ECFDF5' }
              : { borderColor: '#FDE68A', backgroundColor: '#FFFBEB' },
          ]}
        >
          <PenLine size={18} color={consent ? C.green : '#D97706'} />
          <View style={{ flex: 1 }}>
            <Text style={styles.consentTitle}>Consent, assumption of risk & release of liability</Text>
            <Text style={styles.consentSub}>
              {consent
                ? `Signed by ${consent.studentName}${consent.parentName ? ` and ${consent.parentName}` : ''} on ${consent.signedAt}`
                : 'Not signed yet. You and your parent or guardian sign it electronically, tap to review and sign.'}
            </Text>
          </View>
          <Tag
            label={consent ? 'Signed' : 'Action needed'}
            bg={consent ? C.greenLight : C.amberLight}
            color={consent ? C.green : C.amber}
          />
        </Pressable>

        {/* Progress */}
        <View style={styles.progressCard}>
          <View style={styles.progressRow}>
            <Text style={styles.progressLabel}>
              {done} of {total} uploaded
            </Text>
            <Tag
              label={complete ? 'Complete' : `${total - done} remaining`}
              bg={complete ? C.greenLight : C.amberLight}
              color={complete ? C.green : C.amber}
            />
          </View>
          <ProgressBar pct={(done / total) * 100} />
        </View>

        {HEALTH_GROUPS.map((group) => (
          <View key={group.id} style={{ gap: 8 }}>
            <Text style={styles.groupTitle}>{group.title.toUpperCase()}</Text>
            {group.note && (
              <View style={styles.noteCard}>
                <Info size={14} color="#D97706" />
                <Text style={styles.noteText}>{group.note}</Text>
              </View>
            )}
            <View style={styles.groupCard}>
              {group.items.map((req, i) => (
                <View
                  key={req.id}
                  style={i < group.items.length - 1 && styles.reqDivider}
                >
                  <RequirementRow req={req} />
                </View>
              ))}
            </View>
          </View>
        ))}

        <Text style={styles.footNote}>
          Demo note: file contents aren't stored yet, only your checklist progress. Secure document
          storage arrives with student accounts.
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
    gap: 16,
  },
  sub: {
    fontSize: 13,
    lineHeight: 18,
    color: C.gray500,
  },
  consentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
  },
  consentTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: C.gray900,
  },
  consentSub: {
    fontSize: 11,
    lineHeight: 16,
    color: C.gray600,
    marginTop: 2,
  },
  progressCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: C.gray900,
  },
  groupTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: C.gray400,
  },
  noteCard: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#FFFBEB',
    borderRadius: 12,
    padding: 10,
    alignItems: 'flex-start',
  },
  noteText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
    color: '#92400E',
  },
  groupCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    paddingHorizontal: 14,
  },
  reqDivider: {
    borderBottomWidth: 1,
    borderBottomColor: C.gray100,
  },
  reqRow: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 14,
    alignItems: 'flex-start',
  },
  reqIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: C.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  reqName: {
    fontSize: 13,
    fontWeight: '700',
    color: C.gray900,
  },
  reqDesc: {
    fontSize: 11,
    lineHeight: 16,
    color: C.gray500,
    marginTop: 1,
  },
  uploadInfo: {
    fontSize: 11,
    fontWeight: '600',
    color: C.green,
    marginTop: 4,
  },
  reqActions: {
    alignItems: 'flex-end',
    gap: 6,
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: C.primary,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  uploadBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: C.white,
  },
  trashBtn: {
    padding: 6,
  },
  footNote: {
    fontSize: 11,
    color: C.gray400,
    textAlign: 'center',
  },
});
