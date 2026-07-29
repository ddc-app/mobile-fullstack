import { useRouter } from 'expo-router';
import { Compass } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

export default function NotFoundScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Text style={styles.code}>404</Text>
      <View style={styles.badge}>
        <Compass size={26} color={C.primary} />
      </View>
      <Text style={styles.title}>This page isn't on the schedule</Text>
      <Text style={styles.sub}>
        The link may be old, or the page may have moved. Let's get you back somewhere useful.
      </Text>
      <Btn
        label="Back to Home"
        onPress={() => router.dismissTo('/(tabs)/home')}
        style={{ marginTop: 24, width: 220 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.screenBg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  code: {
    fontSize: 64,
    fontWeight: '800',
    color: 'rgba(37, 99, 235, 0.15)',
  },
  badge: {
    marginTop: -28,
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: C.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: 18,
    fontSize: 20,
    fontWeight: '800',
    color: C.gray900,
    textAlign: 'center',
  },
  sub: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 19,
    color: C.gray500,
    textAlign: 'center',
  },
});
