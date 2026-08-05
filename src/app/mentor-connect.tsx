import { useRouter } from 'expo-router';
import { ChevronRight, Search } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FilterSheet, toggleIn } from '@/components/filter-sheet';
import { MenuButton } from '@/components/sidebar';
import { Av, BackToHomeButton, Card, PageTitle } from '@/components/ui';
import { MENTORS } from '@/constants/mentors';
import { SHIFTS } from '@/constants/shifts';

export default function MentorConnectScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [locs, setLocs] = useState<string[]>([]);

  const all = Object.entries(MENTORS);

  // Clinic locations drive the dropdown. The demo mentor rows carry no
  // location yet (real facts only — none is on record), so filtering fails
  // open: a mentor without a location is never hidden by it.
  const locationOptions = useMemo(
    () => [...new Set(SHIFTS.map((s) => s.location))].sort().map((l) => ({ id: l, name: l })),
    [],
  );

  const shown = all.filter(([, m]) => {
    const loc = (m as { location?: string }).location;
    if (locs.length && loc && !locs.includes(loc)) return false;
    const q = query.trim().toLowerCase();
    return (
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.role.toLowerCase().includes(q) ||
      m.org.toLowerCase().includes(q) ||
      (loc ?? '').toLowerCase().includes(q) ||
      m.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <ScrollView className="flex-1" contentContainerClassName="gap-3 px-5 py-4">
        <PageTitle
          title="Mentors"
          sub="The clinicians and staff who host shadowing shifts at Digestive Disease Care."
          left={<View className="flex-row items-center gap-2"><BackToHomeButton /><MenuButton /></View>}
        />

        <View className="flex-row items-center gap-2 rounded-xl bg-gray-100 px-3.5 dark:bg-slate-800">
          <Search size={15} color="#9ca3af" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search by name, role, or location"
            placeholderTextColor="#9ca3af"
            className="flex-1 py-2.5 text-sm text-gray-900 dark:text-slate-100"
          />
        </View>
        <View className="flex-row items-center justify-between">
          <FilterSheet
            label="Location"
            options={locationOptions}
            selected={locs}
            onToggle={toggleIn(setLocs)}
            onClear={() => setLocs([])}
          />
          <Text className="text-xs font-semibold text-gray-400 dark:text-slate-500">
            {shown.length} of {all.length}
          </Text>
        </View>

        {shown.length === 0 && (
          <Card>
            <Text className="text-sm text-gray-500 dark:text-slate-400">
              No mentors match — clear the search or filters to see everyone.
            </Text>
          </Card>
        )}
        {shown.map(([id, m]) => (
          <Pressable key={id} onPress={() => router.push(`/mentor/${id}`)}>
            <Card className="flex-row items-center gap-3.5">
              <Av size="lg" initials={m.initials} color={m.solid} />
              <View className="flex-1">
                <Text className="font-bold text-gray-900 dark:text-slate-100">{m.name}</Text>
                <Text className={`text-xs font-semibold ${m.text}`}>{m.role}</Text>
              </View>
              <ChevronRight size={16} color="#d1d5db" />
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
