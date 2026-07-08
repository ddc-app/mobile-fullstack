import { useRouter } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Btn, Field, FieldLabel } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

const GRADES = ['9th Grade', '10th Grade', '11th Grade', '12th Grade'];

export default function SignUpScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [agreed, setAgreed] = useState(false);
  const [grade, setGrade] = useState<string | null>(null);
  const [gradeOpen, setGradeOpen] = useState(false);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 32 }}
    >
      <BackHeader title="" />
      <View style={styles.body}>
        <Text style={styles.title}>Sign Up</Text>
        {['First Name', 'Last Name', 'Email', 'Password', 'Confirm Password', 'School Name'].map(
          (l) => (
            <Field key={l} label={l} secureTextEntry={l.includes('Password')} />
          ),
        )}
        <View style={styles.gradeWrap}>
          <FieldLabel label="Grade" />
          <Pressable style={styles.gradeSelect} onPress={() => setGradeOpen((o) => !o)}>
            <Text style={[styles.gradeText, !grade && { color: C.gray400 }]}>
              {grade ?? 'Select grade'}
            </Text>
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
        <Pressable style={styles.agreeRow} onPress={() => setAgreed((a) => !a)}>
          <View style={[styles.checkbox, agreed && styles.checkboxOn]}>
            {agreed && <Check size={12} color={C.white} strokeWidth={3} />}
          </View>
          <Text style={styles.agreeText}>
            I agree to the <Text style={styles.link}>Terms of Service</Text> and{' '}
            <Text style={styles.link}>Privacy Policy</Text>
          </Text>
        </Pressable>
        <Btn label="Create Account" onPress={() => router.push('/onboarding/step-1')} />
        <Text style={styles.footer}>
          Already have an account?{' '}
          <Text style={styles.link} onPress={() => router.push('/log-in')}>
            Log In
          </Text>
        </Text>
      </View>
    </ScrollView>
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
  agreeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  checkbox: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: C.gray300,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },
  agreeText: {
    fontSize: 14,
    color: C.gray600,
    flex: 1,
  },
  link: {
    color: C.primary,
    fontWeight: '600',
  },
  footer: {
    textAlign: 'center',
    fontSize: 14,
    color: C.gray500,
  },
});
