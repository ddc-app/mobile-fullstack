import { useRouter } from 'expo-router';
import { Award, CheckCircle } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, Btn } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

const ROWS = [
  { label: 'Shift', value: 'ER Shadow Shift' },
  { label: 'Hours logged', value: '4 hrs' },
  { label: 'Supervisor', value: 'Dr. Priya Sharma' },
];

export default function ShiftCompleteScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[styles.container, { paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24 }]}
    >
      <View style={styles.top}>
        <View style={styles.badge}>
          <CheckCircle size={52} color={C.green} />
        </View>
        <Text style={styles.title}>Shift Complete!</Text>
        <Text style={styles.sub}>
          Your reflection was submitted and 4 hours were added to your portfolio.
        </Text>
      </View>
      <View style={styles.table}>
        {ROWS.map((r, i) => (
          <View key={r.label} style={[styles.row, i < ROWS.length - 1 && styles.rowBorder]}>
            <Text style={styles.rowLabel}>{r.label}</Text>
            <Text style={styles.rowValue}>{r.value}</Text>
          </View>
        ))}
      </View>
      <View style={styles.lorCard}>
        <View style={styles.lorHeader}>
          <View style={styles.lorIcon}>
            <Award size={18} color={C.primary} />
          </View>
          <Text style={styles.lorTitle}>Make it count</Text>
        </View>
        <Text style={styles.lorText}>
          You worked with <Text style={styles.lorName}>Dr. Priya Sharma</Text> today. Students who
          request a letter of recommendation right after a shift are far more likely to get one.
        </Text>
        <View style={styles.lorSupervisor}>
          <Av size={36} initials="PS" color={C.primary} />
          <View>
            <Text style={styles.supName}>Dr. Priya Sharma</Text>
            <Text style={styles.supRole}>Emergency Physician · Shift Supervisor</Text>
          </View>
        </View>
      </View>
      <View style={styles.spacer} />
      <View style={styles.actions}>
        <Btn
          label="Request Letter of Recommendation"
          onPress={() => router.push('/request-letter')}
        />
        <Btn label="Back to Home" variant="ghost" onPress={() => router.dismissTo('/(tabs)/home')} />
      </View>
    </View>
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
    marginBottom: 24,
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
    lineHeight: 22,
  },
  table: {
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: C.gray200,
    overflow: 'hidden',
    marginBottom: 16,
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
  lorCard: {
    borderRadius: 16,
    backgroundColor: C.primaryLight,
    padding: 16,
  },
  lorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  lorIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: C.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lorTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: C.primary,
  },
  lorText: {
    fontSize: 13,
    color: C.gray700,
    lineHeight: 20,
  },
  lorName: {
    fontWeight: '700',
  },
  lorSupervisor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
    backgroundColor: C.white,
    borderRadius: 12,
    padding: 10,
  },
  supName: {
    fontSize: 13,
    fontWeight: '700',
    color: C.gray900,
  },
  supRole: {
    fontSize: 11,
    color: C.gray500,
  },
  spacer: {
    flex: 1,
  },
  actions: {
    gap: 12,
  },
});
