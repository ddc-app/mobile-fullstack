import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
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
          <Image
            source={require('@/assets/images/logo-mark.png')}
            style={styles.logoMark}
            contentFit="contain"
          />
        </View>
        <View style={styles.titleWrap}>
          <Text style={styles.title}>shadow360</Text>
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
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.gray200,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  logoMark: {
    width: '100%',
    height: '100%',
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
