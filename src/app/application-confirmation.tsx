import { useLocalSearchParams, useRouter } from 'expo-router';
import { CheckCircle, HeartPulse } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';
import { ALL_HEALTH_REQUIREMENTS, useHealthDocs } from '@/constants/health';

export default function ApplicationConfirmationScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ title?: string; location?: string; date?: string }>();
  const ROWS = [
    { label: 'Opportunity', value: params.title ?? 'Shadowing shift' },
    { label: 'Location', value: params.location ?? 'Partner practice' },
    { label: 'Date', value: params.date ?? 'To be confirmed' },
  ];
  return (
    <View
      style={[styles.container, { paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24 }]}
    >
      <View style={styles.top}>
        <View style={styles.badge}>
          <CheckCircle size={52} color={C.green} />
        </View>
        <Text style={styles.title}>Application Sent!</Text>
        <Text style={styles.sub}>You&apos;ll hear back within 48 hours.</Text>
      </View>
      <View style={styles.table}>
        {ROWS.map((r, i) => (
          <View key={r.label} style={[styles.row, i < ROWS.length - 1 && styles.rowBorder]}>
            <Text style={styles.rowLabel}>{r.label}</Text>
            <Text style={styles.rowValue}>{r.value}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.note}>
        Confirm attendance once approved. You&apos;ll receive a notification with next steps.
      </Text>
      <HealthNextStep />
      <View style={styles.spacer} />
      <Btn label="Back to Explore" onPress={() => router.dismissTo('/(tabs)/explore')} />
    </View>
  );
}

function HealthNextStep() {
  const router = useRouter();
  const docs = useHealthDocs();
  const done = ALL_HEALTH_REQUIREMENTS.filter((r) => docs[r.id]).length;
  const total = ALL_HEALTH_REQUIREMENTS.length;
  const complete = done === total;
  return (
    <Pressable
      onPress={() => router.push('/health')}
      style={[
        styles.healthCard,
        complete
          ? { borderColor: '#A7F3D0', backgroundColor: '#ECFDF5' }
          : { borderColor: '#FDE68A', backgroundColor: '#FFFBEB' },
      ]}
    >
      <View style={styles.healthTitleRow}>
        <HeartPulse size={15} color={complete ? '#059669' : '#D97706'} />
        <Text style={styles.healthTitle}>
          {complete ? 'Health requirements complete' : 'Next step: health requirements'}
        </Text>
      </View>
      <Text style={styles.healthSub}>
        {complete
          ? `All ${total} documents are in. You're clear for your first shift.`
          : `${done} of ${total} documents uploaded. Your physical, titers, and vaccine records must be in before your first shift, tap to upload them.`}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.white,
    paddingHorizontal: 20,
  },
  top: {
    alignItems: 'center',
    marginBottom: 32,
  },
  badge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.greenLight,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: C.gray900,
  },
  sub: {
    fontSize: 14,
    color: C.gray500,
    marginTop: 8,
    textAlign: 'center',
  },
  table: {
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: C.gray200,
    overflow: 'hidden',
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: C.gray200,
  },
  rowLabel: {
    fontSize: 14,
    color: C.gray500,
  },
  rowValue: {
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
  },
  note: {
    fontSize: 14,
    color: C.gray500,
    lineHeight: 22,
    textAlign: 'center',
  },
  spacer: {
    flex: 1,
  },
  healthCard: {
    marginTop: 16,
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 4,
  },
  healthTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  healthTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: C.gray900,
  },
  healthSub: {
    fontSize: 12,
    lineHeight: 17,
    color: C.gray600,
  },
});
