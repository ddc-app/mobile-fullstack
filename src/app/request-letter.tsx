import { useLocalSearchParams, useRouter } from 'expo-router';
import { Mail } from 'lucide-react-native';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, Btn } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';
import { liveShiftById, useApplications } from '@/constants/program';

const initialsOf = (name: string) =>
  name
    .replace(/^Dr\.\s*/, '')
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

const MAX = 300;

export default function RequestLetterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);
  const { app: appParam } = useLocalSearchParams<{ app?: string }>();
  const apps = useApplications();
  const app =
    apps.find((a) => a.id === appParam) ?? [...apps].reverse().find((a) => a.completedAt);
  const shift = liveShiftById(app?.shiftId);

  if (sent) {
    return (
      <View style={[styles.container, styles.sentContainer, { paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.sentBadge}>
          <Mail size={44} color={C.primary} />
        </View>
        <Text style={styles.sentTitle}>Request Sent!</Text>
        <Text style={styles.sentSub}>
          {shift.mentor} has been notified. Once your letter is written, it will appear in your
          portfolio and you&apos;ll get a notification.
        </Text>
        <View style={styles.spacer} />
        <Btn label="Done" onPress={() => router.dismissTo('/(tabs)/home')} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <BackHeader title="Request a Letter" />
      <View style={styles.body}>
        <View style={styles.supervisorCard}>
          <Av size={44} initials={initialsOf(shift.mentor)} color={C.primary} />
          <View style={styles.supervisorBody}>
            <Text style={styles.supName}>{shift.mentor}</Text>
            <Text style={styles.supRole}>
              {shift.mentorRole} · {shift.practice}
            </Text>
          </View>
        </View>
        <View style={styles.shiftInfo}>
          <Text style={styles.shiftInfoText}>
            {shift.title} · {shift.date}
            {app?.hours ? ` · ${app.hours} hrs` : ''}
          </Text>
        </View>
        <Text style={styles.prompt}>Add a note (optional)</Text>
        <View>
          <TextInput
            value={note}
            onChangeText={(t) => setNote(t.slice(0, MAX))}
            placeholder="Remind them what you worked on together, or what the letter is for (college apps, a program, a scholarship)..."
            placeholderTextColor={C.gray400}
            multiline
            textAlignVertical="top"
            style={styles.textarea}
          />
          <Text style={styles.counter}>
            {note.length}/{MAX}
          </Text>
        </View>
        <View style={styles.hint}>
          <Text style={styles.hintText}>
            💡 Your reflection from this shift is shared with the request, so your supervisor can
            write a specific, detailed letter.
          </Text>
        </View>
      </View>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Btn label="Send Request" onPress={() => setSent(true)} />
      </View>
    </KeyboardAvoidingView>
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
    paddingVertical: 16,
    gap: 16,
  },
  supervisorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    backgroundColor: C.gray50,
    borderWidth: 1.5,
    borderColor: C.gray100,
  },
  supervisorBody: {
    flex: 1,
  },
  supName: {
    fontWeight: '700',
    fontSize: 14,
    color: C.gray900,
  },
  supRole: {
    fontSize: 12,
    color: C.gray500,
    marginTop: 1,
  },
  shiftInfo: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: C.primaryLight,
  },
  shiftInfoText: {
    fontSize: 12,
    fontWeight: '600',
    color: C.primary,
  },
  prompt: {
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
  },
  textarea: {
    minHeight: 140,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    fontSize: 14,
    backgroundColor: C.gray50,
    borderWidth: 1.5,
    borderColor: C.gray200,
    color: C.gray900,
  },
  counter: {
    fontSize: 12,
    color: C.gray400,
    textAlign: 'right',
    marginTop: 6,
    fontWeight: '500',
  },
  hint: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: C.gray50,
    borderWidth: 1,
    borderColor: C.gray200,
  },
  hintText: {
    fontSize: 12,
    color: C.gray600,
    lineHeight: 18,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: C.gray200,
  },
  sentContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 96,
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
