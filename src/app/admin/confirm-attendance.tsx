import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

export default function ConfirmAttendanceScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <BackHeader title="" />
      <View style={styles.body}>
        <View style={styles.shiftCard}>
          <Text style={styles.shiftTitle}>ER Shadow Shift</Text>
          <Text style={styles.shiftSub}>St. Mary&apos;s Medical Center · Jul 15, 9:00 AM</Text>
        </View>
        <Text style={styles.sectionLabel}>STUDENT</Text>
        <View style={styles.studentCard}>
          <Av size={44} initials="MT" color={C.amber} />
          <View>
            <Text style={styles.studentName}>Maya Thompson</Text>
            <Text style={styles.studentSub}>10th Grade · Westside High</Text>
          </View>
        </View>
        <View style={styles.spacer} />
        <Pressable
          onPress={() => router.back()}
          style={[styles.confirmBtn, { marginBottom: insets.bottom + 40 }]}
        >
          <Text style={styles.confirmText}>Confirm Attendance</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.white,
  },
  body: {
    flex: 1,
    paddingHorizontal: 20,
  },
  shiftCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: C.primaryLight,
    marginBottom: 20,
  },
  shiftTitle: {
    fontWeight: '700',
    fontSize: 14,
    color: C.primary,
  },
  shiftSub: {
    fontSize: 12,
    color: C.gray600,
    marginTop: 4,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: C.gray400,
    letterSpacing: 2,
    marginBottom: 12,
  },
  studentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: C.gray50,
    borderWidth: 1.5,
    borderColor: C.gray200,
  },
  studentName: {
    fontWeight: '700',
    fontSize: 14,
    color: C.gray900,
  },
  studentSub: {
    fontSize: 12,
    color: C.gray500,
  },
  spacer: {
    flex: 1,
  },
  confirmBtn: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    backgroundColor: C.green,
  },
  confirmText: {
    fontWeight: '700',
    color: C.white,
    fontSize: 16,
  },
});
