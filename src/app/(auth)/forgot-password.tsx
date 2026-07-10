import { useRouter } from 'expo-router';
import { Mail } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Btn, Field } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <View style={[styles.container, styles.sentContainer, { paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.sentBadge}>
          <Mail size={44} color={C.primary} />
        </View>
        <Text style={styles.sentTitle}>Check your email</Text>
        <Text style={styles.sentSub}>
          We sent a password reset link to your email address. It may take a couple of minutes to
          arrive.
        </Text>
        <View style={styles.spacer} />
        <View style={styles.sentActions}>
          <Btn label="Back to Log In" onPress={() => router.back()} />
          <Btn label="Resend Email" variant="ghost" onPress={() => {}} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <BackHeader title="" />
      <View style={styles.body}>
        <Text style={styles.title}>Forgot Password</Text>
        <Text style={styles.subtitle}>
          Enter the email you signed up with and we&apos;ll send you a reset link.
        </Text>
        <Field label="Email" keyboardType="email-address" autoCapitalize="none" />
        <Btn label="Send Reset Link" onPress={() => setSent(true)} />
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
    paddingHorizontal: 20,
    gap: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: C.gray900,
  },
  subtitle: {
    fontSize: 14,
    color: C.gray500,
    lineHeight: 22,
    marginTop: -8,
  },
  sentContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 96,
  },
  sentActions: {
    width: '100%',
    gap: 12,
  },
  sentBadge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.primaryLight,
    marginBottom: 20,
  },
  sentTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: C.gray900,
  },
  sentSub: {
    fontSize: 14,
    color: C.gray500,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 22,
  },
  spacer: {
    flex: 1,
  },
});
