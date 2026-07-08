import { useRouter } from 'expo-router';
import { CheckCircle, Clock } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

export default function ShiftCheckInScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <BackHeader title="" />
      <View style={styles.body}>
        <View style={styles.shiftCard}>
          <Text style={styles.shiftTitle}>ER Shadow Shift</Text>
          <Text style={styles.shiftSub}>St. Mary&apos;s Medical Center</Text>
          <View style={styles.shiftTimeRow}>
            <Clock size={11} color={C.gray400} />
            <Text style={styles.shiftTime}>9:00 AM – 1:00 PM · July 15, 2026</Text>
          </View>
        </View>
        <View style={styles.center}>
          <View style={styles.badge}>
            <CheckCircle size={60} color={C.green} />
          </View>
          <Text style={styles.title}>Ready to check in?</Text>
          <Text style={styles.sub}>
            Make sure you&apos;re physically at the facility before confirming.
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/reflection')}
          style={[styles.checkInBtn, { marginBottom: insets.bottom + 40 }]}
        >
          <Text style={styles.checkInText}>Check In</Text>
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
    marginBottom: 32,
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
  shiftTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  shiftTime: {
    fontSize: 12,
    color: C.gray400,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  badge: {
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.greenLight,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: C.gray900,
  },
  sub: {
    fontSize: 14,
    color: C.gray500,
    textAlign: 'center',
  },
  checkInBtn: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    backgroundColor: C.green,
  },
  checkInText: {
    fontWeight: '700',
    color: C.white,
    fontSize: 16,
  },
});
