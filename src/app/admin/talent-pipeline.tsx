import { ChevronDown } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, Tag } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';

const STUDENTS = [
  { name: 'Jordan Rivera', year: '2027', hours: 12, tags: ['Emergency', 'Pediatrics'], color: C.primary },
  { name: 'Maya Thompson', year: '2028', hours: 8, tags: ['Surgery'], color: C.amber },
  { name: 'Carlos Vega', year: '2027', hours: 15, tags: ['Research', 'Internal Med'], color: C.green },
  { name: 'Aisha Williams', year: '2026', hours: 20, tags: ['Nursing', 'Mental Health'], color: C.purple },
  { name: 'Sam Park', year: '2028', hours: 5, tags: ['Pediatrics'], color: C.pink },
];

export default function TalentPipelineScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <BackHeader title="Talent Pipeline" />
      <View style={styles.filters}>
        {['Graduation Year', 'Specialty'].map((f) => (
          <Pressable key={f} style={styles.select}>
            <Text style={styles.selectText}>{f}</Text>
            <ChevronDown size={14} color={C.gray500} />
          </Pressable>
        ))}
      </View>
      <ScrollView style={styles.scroll}>
        {STUDENTS.map((s) => (
          <View key={s.name} style={styles.row}>
            <Av
              size={40}
              initials={s.name
                .split(' ')
                .map((n) => n[0])
                .join('')}
              color={s.color}
            />
            <View style={styles.rowBody}>
              <View style={styles.nameRow}>
                <Text style={styles.name}>{s.name}</Text>
                <Text style={styles.year}>&apos;{s.year.slice(2)}</Text>
                <Text style={styles.hours}>{s.hours}h</Text>
              </View>
              <View style={styles.tags}>
                {s.tags.map((t) => (
                  <Tag key={t} label={t} />
                ))}
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.white,
  },
  filters: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.gray200,
  },
  select: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: C.gray100,
  },
  selectText: {
    fontSize: 12,
    fontWeight: '600',
    color: C.gray700,
  },
  scroll: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: C.gray100,
  },
  rowBody: {
    flex: 1,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
  },
  year: {
    fontSize: 12,
    fontWeight: '600',
    color: C.gray400,
  },
  hours: {
    fontSize: 12,
    fontWeight: '700',
    color: C.primary,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
});
