import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, Btn, Field, FieldLabel } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

const GRADES = ['9th Grade', '10th Grade', '11th Grade', '12th Grade'];
const INTERESTS = [
  'Emergency Medicine',
  'Pediatrics',
  'Surgery',
  'Nursing',
  'Mental Health',
  'Research',
];

export default function EditProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [grade, setGrade] = useState('11th Grade');
  const [gradeOpen, setGradeOpen] = useState(false);
  const [interests, setInterests] = useState<string[]>(['Emergency Medicine', 'Pediatrics']);

  const toggleInterest = (c: string) =>
    setInterests((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]));

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <BackHeader title="Edit Profile" />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.avatarWrap}>
          <Av size={76} initials="AD" color={C.primary} />
          <Pressable>
            <Text style={styles.changePhoto}>Change Photo</Text>
          </Pressable>
        </View>
        <Field label="First Name" defaultValue="Ananeah" />
        <Field label="Last Name" defaultValue="Dhanamjay" />
        <Field label="School Name" defaultValue="Syosset High School" />
        <View style={styles.gradeWrap}>
          <FieldLabel label="Grade" />
          <Pressable style={styles.gradeSelect} onPress={() => setGradeOpen((o) => !o)}>
            <Text style={styles.gradeText}>{grade}</Text>
          </Pressable>
          {gradeOpen && (
            <View style={styles.gradeMenu}>
              {GRADES.map((g) => (
                <Pressable
                  key={g}
                  style={styles.gradeOption}
                  onPress={() => {
                    setGrade(g);
                    setGradeOpen(false);
                  }}
                >
                  <Text style={styles.gradeText}>{g}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>
        <View style={styles.interestsWrap}>
          <FieldLabel label="Interests" />
          <View style={styles.chips}>
            {INTERESTS.map((c) => {
              const on = interests.includes(c);
              return (
                <Pressable
                  key={c}
                  onPress={() => toggleInterest(c)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: on ? C.primaryLight : C.gray50,
                      borderColor: on ? C.primary : C.gray200,
                    },
                  ]}
                >
                  <Text style={[styles.chipText, { color: on ? C.primary : C.gray700 }]}>{c}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        <View style={styles.actions}>
          <Btn label="Save Changes" onPress={() => router.back()} />
          <Btn label="Cancel" variant="secondary" onPress={() => router.back()} />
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
  avatarWrap: {
    alignItems: 'center',
    gap: 8,
  },
  changePhoto: {
    fontSize: 14,
    fontWeight: '600',
    color: C.primary,
  },
  gradeWrap: {
    gap: 6,
  },
  gradeSelect: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: C.gray100,
  },
  gradeText: {
    fontSize: 14,
    color: C.gray900,
  },
  gradeMenu: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.gray200,
    overflow: 'hidden',
  },
  gradeOption: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.gray200,
  },
  interestsWrap: {
    gap: 8,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 2,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actions: {
    gap: 12,
    marginTop: 8,
  },
});
