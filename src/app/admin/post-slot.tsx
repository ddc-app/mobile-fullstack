import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Btn, Field, FieldLabel } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

export default function PostSlotScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <BackHeader title="Post a Slot" />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <Field label="Opportunity Title" />
        <Field label="Date" placeholder="MM/DD/YYYY" />
        <View style={styles.timeRow}>
          {['Start Time', 'End Time'].map((f) => (
            <View key={f} style={styles.timeField}>
              <FieldLabel label={f} />
              <TextInput
                placeholder="--:--"
                placeholderTextColor={C.gray400}
                style={styles.timeInput}
              />
            </View>
          ))}
        </View>
        <Field label="Max Students" placeholder="e.g. 3" keyboardType="number-pad" />
        {['Specialty', 'Location'].map((f) => (
          <View key={f} style={styles.selectWrap}>
            <FieldLabel label={f} />
            <Pressable style={styles.select}>
              <Text style={styles.selectText}>Select {f}</Text>
            </Pressable>
          </View>
        ))}
        {['Description', 'Student Requirements'].map((f) => (
          <View key={f} style={styles.selectWrap}>
            <FieldLabel label={f} />
            <TextInput
              placeholder={f}
              placeholderTextColor={C.gray400}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              style={styles.textarea}
            />
          </View>
        ))}
        <View style={styles.actions}>
          <Btn label="Save as Draft" variant="secondary" />
          <Btn label="Publish" onPress={() => router.back()} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.white,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 16,
    paddingBottom: 32,
  },
  timeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  timeField: {
    flex: 1,
    gap: 6,
  },
  timeInput: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    fontSize: 14,
    backgroundColor: C.gray100,
    color: C.gray900,
  },
  selectWrap: {
    gap: 6,
  },
  select: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: C.gray100,
  },
  selectText: {
    fontSize: 14,
    color: C.gray400,
  },
  textarea: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    fontSize: 14,
    minHeight: 84,
    backgroundColor: C.gray100,
    color: C.gray900,
  },
  actions: {
    gap: 12,
    marginTop: 8,
    paddingBottom: 16,
  },
});
