import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Btn, Field } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

export default function LogInScreen() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.title}>Log In</Text>
        <Text style={styles.subtitle}>Welcome back!</Text>
      </View>
      <View style={styles.fields}>
        <Field label="Email" keyboardType="email-address" autoCapitalize="none" />
        <Field label="Password" secureTextEntry />
        <Text style={styles.forgot} onPress={() => router.push('/forgot-password')}>
          Forgot password?
        </Text>
      </View>
      <Btn label="Log In" onPress={() => router.replace('/(tabs)/home')} />
      <Text style={styles.footer}>
        No account?{' '}
        <Text style={styles.link} onPress={() => router.push('/sign-up')}>
          Sign Up
        </Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.white,
    paddingHorizontal: 20,
    justifyContent: 'center',
    gap: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: C.gray900,
  },
  subtitle: {
    fontSize: 14,
    color: C.gray500,
    marginTop: 4,
  },
  fields: {
    gap: 16,
  },
  forgot: {
    color: C.primary,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right',
    marginTop: -4,
  },
  footer: {
    textAlign: 'center',
    fontSize: 14,
    color: C.gray500,
  },
  link: {
    color: C.primary,
    fontWeight: '600',
  },
});
