/**
 * Account — sign-in details, ported from website/src/pages/Profile.tsx
 * (`AccountSettings`). Two cards: change email, change password.
 *
 * Both call the real endpoints. The email card shows the server's detail line
 * (the new address must re-verify — applying stays locked until then) and
 * clears + reloads the cached identity so every header shows the new address.
 * The password card runs the website's two client-side rules, then
 * POST /auth/change-password, which rotates this device's tokens and signs
 * out every other device.
 */
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Btn, Card, Field, PageTitle, SectionLabel } from '@/components/ui';
import { clearAccount, loadAccount, useAccount } from '@/constants/account-store';
import { ApiError, changeEmail, changePassword } from '@/lib/api';
import { stripEmojis } from '@/lib/strip-emoji';

interface Msg {
  ok: boolean;
  text: string;
}

function Message({ msg }: { msg: Msg | null }) {
  if (!msg) return null;
  return (
    <Text
      className={`text-center text-sm font-semibold ${msg.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}
    >
      {msg.text}
    </Text>
  );
}

export default function AccountScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const account = useAccount();

  // --- email ---
  const [newEmail, setNewEmail] = useState('');
  const [emailPw, setEmailPw] = useState('');
  const [emailMsg, setEmailMsg] = useState<Msg | null>(null);
  const [emailBusy, setEmailBusy] = useState(false);

  // --- password ---
  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwMsg, setPwMsg] = useState<Msg | null>(null);
  const [pwBusy, setPwBusy] = useState(false);

  const submitEmail = async () => {
    setEmailMsg(null);
    setEmailBusy(true);
    try {
      const { detail } = await changeEmail(emailPw, newEmail.trim());
      setEmailMsg({ ok: true, text: detail });
      setNewEmail('');
      setEmailPw('');
      // Reload the identity so headers show the new address, unverified again.
      clearAccount();
      void loadAccount();
    } catch (e) {
      setEmailMsg({
        ok: false,
        text: e instanceof ApiError ? e.message : 'Could not update your email. Try again.',
      });
    } finally {
      setEmailBusy(false);
    }
  };

  const submitPassword = async () => {
    setPwMsg(null);
    if (newPw.length < 8) {
      setPwMsg({ ok: false, text: 'New password must be at least 8 characters.' });
      return;
    }
    if (newPw !== confirmPw) {
      setPwMsg({ ok: false, text: 'New passwords do not match.' });
      return;
    }
    setPwBusy(true);
    try {
      await changePassword(curPw, newPw);
      setPwMsg({
        ok: true,
        text: 'Password updated. Other devices were signed out; this one stays signed in.',
      });
      setCurPw('');
      setNewPw('');
      setConfirmPw('');
    } catch (e) {
      setPwMsg({
        ok: false,
        text: e instanceof ApiError ? e.message : 'Could not update your password. Try again.',
      });
    } finally {
      setPwBusy(false);
    }
  };

  const emailReady = !emailBusy && newEmail.trim().length > 0 && emailPw.length > 0;
  const pwReady = !pwBusy && curPw.length > 0 && newPw.length > 0 && confirmPw.length > 0;

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader onBack={() => router.back()} />
      <ScrollView className="flex-1" contentContainerClassName="gap-5 px-5 py-4 pb-10">
        <PageTitle title="Account" sub="Your sign-in details. Changes here need your password." />

        <Card className="gap-4 p-6!">
          <SectionLabel className="mb-0">Email address</SectionLabel>
          <Text className="text-sm text-gray-500 dark:text-slate-400">
            Signed in as{' '}
            <Text className="font-semibold text-gray-900 dark:text-slate-100">
              {account?.email ?? '…'}
            </Text>
            . A new address gets a verification link — applying to shifts stays locked until you
            open it.
          </Text>
          <Field
            label="New Email"
            value={newEmail}
            onChangeText={(t) => setNewEmail(stripEmojis(t))}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Field
            label="Current Password"
            value={emailPw}
            onChangeText={(t) => setEmailPw(stripEmojis(t))}
            secureTextEntry
            autoCapitalize="none"
          />
          <Message msg={emailMsg} />
          <Btn
            label={emailBusy ? 'Updating…' : 'Update Email'}
            onPress={emailReady ? submitEmail : undefined}
            className={emailReady ? '' : 'opacity-40'}
          />
        </Card>

        <Card className="gap-4 p-6!">
          <SectionLabel className="mb-0">Password</SectionLabel>
          <Field
            label="Current Password"
            value={curPw}
            onChangeText={(t) => setCurPw(stripEmojis(t))}
            secureTextEntry
            autoCapitalize="none"
          />
          <View className="flex-row gap-4">
            <View className="flex-1">
              <Field
                label="New Password"
                value={newPw}
                onChangeText={(t) => setNewPw(stripEmojis(t))}
                secureTextEntry
                autoCapitalize="none"
              />
            </View>
            <View className="flex-1">
              <Field
                label="Confirm New"
                value={confirmPw}
                onChangeText={(t) => setConfirmPw(stripEmojis(t))}
                secureTextEntry
                autoCapitalize="none"
              />
            </View>
          </View>
          <Text className="text-xs text-gray-500 dark:text-slate-400">
            At least 8 characters. Changing it signs you out everywhere else.
          </Text>
          <Message msg={pwMsg} />
          <Btn
            label={pwBusy ? 'Updating…' : 'Update Password'}
            onPress={pwReady ? submitPassword : undefined}
            className={pwReady ? '' : 'opacity-40'}
          />
        </Card>

        <Text className="text-center text-xs text-gray-400 dark:text-slate-500">
          Forgot your current password? Log out and use “Forgot password” on the login screen.
        </Text>
      </ScrollView>
    </View>
  );
}
