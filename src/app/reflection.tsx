import { useLocalSearchParams, useRouter } from 'expo-router';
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

import { BackHeader, Btn } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';
import {
  completeApplication,
  hoursForShift,
  liveShiftById,
  useApplications,
} from '@/constants/program';

const MAX = 500;

export default function ReflectionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const { app: appParam } = useLocalSearchParams<{ app?: string }>();
  const apps = useApplications();
  const app =
    apps.find((a) => a.id === appParam) ?? apps.find((a) => a.checkedInAt && !a.completedAt);

  if (!app) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <BackHeader title="Post-Shift Reflection" />
        <View style={styles.body}>
          <View style={styles.shiftInfo}>
            <Text style={styles.shiftInfoText}>
              Check in to a shift first, then reflect on it here.
            </Text>
          </View>
        </View>
      </View>
    );
  }

  const s = liveShiftById(app.shiftId);
  const hours = hoursForShift(s);

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <BackHeader title="Post-Shift Reflection" />
      <View style={styles.body}>
        <View style={styles.shiftInfo}>
          <Text style={styles.shiftInfoText}>
            {s.title} · {s.date} · {hours} hrs
          </Text>
        </View>
        <Text style={styles.prompt}>What did you observe, learn, or find surprising today?</Text>
        <View style={styles.textareaWrap}>
          <TextInput
            value={text}
            onChangeText={(t) => setText(t.slice(0, MAX))}
            placeholder="Write your reflection here..."
            placeholderTextColor={C.gray400}
            multiline
            textAlignVertical="top"
            style={styles.textarea}
          />
          <Text style={styles.counter}>
            {text.length}/{MAX}
          </Text>
        </View>
      </View>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Btn
          label="Submit Reflection"
          onPress={() => {
            if (!text.trim()) return;
            completeApplication(app.id, text.trim(), hours);
            router.replace({ pathname: '/shift-complete', params: { app: app.id } });
          }}
        />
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
  shiftInfo: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: C.gray50,
    borderWidth: 1,
    borderColor: C.gray200,
  },
  shiftInfoText: {
    fontSize: 12,
    fontWeight: '600',
    color: C.gray600,
  },
  prompt: {
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
  },
  textareaWrap: {
    flex: 1,
  },
  textarea: {
    flex: 1,
    minHeight: 200,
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
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: C.gray200,
  },
});
