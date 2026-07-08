import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Btn } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

export default function LessonViewScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <BackHeader title="Intro to Emergency Care" />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.para}>
          Emergency medicine is one of the most dynamic fields in healthcare. Providers must make
          rapid, high-stakes decisions while maintaining composure under pressure.
        </Text>
        <View style={styles.imagePlaceholder}>
          <Text style={styles.imageText}>Emergency Room Overview</Text>
        </View>
        <Text style={styles.para}>
          The emergency department (ED) serves as the frontline for acute care. From trauma
          patients to sudden illness, the ED handles cases requiring immediate attention.
        </Text>
        <View style={styles.insight}>
          <Text style={styles.insightLabel}>KEY INSIGHT</Text>
          <Text style={styles.para}>
            About 1 in 5 Americans visits an ED each year. The average visit lasts 2.5 hours.
          </Text>
        </View>
        <Text style={styles.para}>
          Roles include emergency physicians, nurses, paramedics, PAs, and support staff. Each
          plays a critical part in patient outcomes.
        </Text>
        <View style={styles.imagePlaceholder}>
          <Text style={styles.imageText}>Healthcare Team Collaboration</Text>
        </View>
        <Text style={styles.para}>
          As a shadowing student, you&apos;ll observe how the team communicates and prioritizes
          patients in real time.
        </Text>
        <Btn label="Mark as Complete" onPress={() => router.push('/quiz/module-1')} />
      </ScrollView>
      <View style={styles.readingBar}>
        <View style={styles.readingFill} />
      </View>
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
    paddingVertical: 20,
    gap: 16,
    paddingBottom: 80,
  },
  para: {
    fontSize: 14,
    color: C.gray700,
    lineHeight: 22,
  },
  imagePlaceholder: {
    width: '100%',
    height: 144,
    borderRadius: 16,
    backgroundColor: C.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageText: {
    color: C.gray400,
    fontSize: 12,
    fontWeight: '500',
  },
  insight: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: C.primaryLight,
    borderLeftWidth: 4,
    borderLeftColor: C.primary,
  },
  insightLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: C.primary,
    marginBottom: 4,
  },
  readingBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 6,
    backgroundColor: C.gray100,
  },
  readingFill: {
    height: 6,
    width: '65%',
    backgroundColor: C.primary,
    borderTopRightRadius: 999,
    borderBottomRightRadius: 999,
  },
});
