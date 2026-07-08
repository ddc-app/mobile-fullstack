import { useRouter } from 'expo-router';
import { Star } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

export default function SplashScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.center}>
        <View style={styles.logo}>
          <Star size={44} color={C.white} fill={C.white} />
        </View>
        <View style={styles.titleWrap}>
          <Text style={styles.title}>MentorConnect</Text>
          <Text style={styles.subtitle}>Your path to a healthcare career{'\n'}starts here.</Text>
        </View>
      </View>
      <View style={styles.actions}>
        <Btn label="Sign Up" onPress={() => router.push('/sign-up')} />
        <Btn label="Log In" onPress={() => router.push('/log-in')} variant="secondary" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.white,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 24,
  },
  logo: {
    width: 96,
    height: 96,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.primary,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  titleWrap: {
    alignItems: 'center',
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: C.gray900,
  },
  subtitle: {
    color: C.gray500,
    marginTop: 8,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
  },
  actions: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    gap: 12,
  },
});
