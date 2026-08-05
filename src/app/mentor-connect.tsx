import { useRouter } from 'expo-router';
import { ChevronRight, MapPin, Search } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FilterSheet, toggleIn } from '@/components/filter-sheet';
import { MenuButton } from '@/components/sidebar';
import { Av, BackToHomeButton, Card, PageTitle } from '@/components/ui';
import {
  describeRole,
  mentorColor,
  mentorInitials,
  useMentorDirectory,
} from '@/constants/mentors';

export default function MentorConnectScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { mentors, error, retry } = useMentorDirectory();
  const [query, setQuery] = useState('');
  const [locs, setLocs] = useState<string[]>([]);
  const [credential, setCredential] = useState('all');

  // The dropdown lists the roster's real locations. Filtering fails open: a
  // mentor with no location on record is never hidden by a location filter.
  const locationOptions = useMemo(
    () =>
      [...new Set((mentors ?? []).map((m) => m.location).filter((l): l is string => !!l))]
        .sort()
        .map((l) => ({ id: l, name: l })),
    [mentors],
  );

  // Credential chips with counts, most common first (website parity).
  const credentials = useMemo(() => {
    const counts = new Map<string, number>();
    for (const m of mentors ?? []) {
      const key = m.role_title.toUpperCase();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [mentors]);

  const shown = (mentors ?? []).filter((m) => {
    if (credential !== 'all' && m.role_title.toUpperCase() !== credential) return false;
    if (locs.length && m.location && !locs.includes(m.location)) return false;
    const q = query.trim().toLowerCase();
    return (
      !q ||
      m.full_name.toLowerCase().includes(q) ||
      m.role_title.toLowerCase().includes(q) ||
      (m.location ?? '').toLowerCase().includes(q)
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

        {error && (
          <Card>
            <Text className="text-sm font-semibold text-red-600 dark:text-red-400">{error}</Text>
            <Pressable onPress={retry} className="mt-2 self-start">
              <Text className="text-sm font-bold text-blue-600 dark:text-blue-400">Try again</Text>
            </Pressable>
          </Card>
        )}
        {!mentors && !error && (
          <Card>
            <Text className="text-sm text-gray-500 dark:text-slate-400">Loading mentors…</Text>
          </Card>
        )}

        {mentors && (
          <>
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

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2"
            >
              {[['all', mentors.length] as [string, number], ...credentials].map(
                ([code, count]) => (
                  <Pressable
                    key={code}
                    onPress={() => setCredential(code)}
                    className={`rounded-full px-3.5 py-1.5 ${credential === code ? 'bg-blue-600' : 'bg-gray-100 dark:bg-slate-800'}`}
                  >
                    <Text
                      className={`text-xs font-bold ${credential === code ? 'text-white' : 'text-gray-700 dark:text-slate-300'}`}
                    >
                      {code === 'all' ? 'All' : code} ({count})
                    </Text>
                  </Pressable>
                ),
              )}
            </ScrollView>

            <View className="flex-row items-center justify-between">
              <FilterSheet
                label="Location"
                options={locationOptions}
                selected={locs}
                onToggle={toggleIn(setLocs)}
                onClear={() => setLocs([])}
              />
              <Text className="text-xs font-semibold text-gray-400 dark:text-slate-500">
                {shown.length} of {mentors.length}
              </Text>
            </View>

            {shown.length === 0 && (
              <Card>
                <Text className="text-sm text-gray-500 dark:text-slate-400">
                  No mentors match — clear the search or filters to see everyone.
                </Text>
              </Card>
            )}
            {shown.map((m) => {
              const color = mentorColor(m.id);
              return (
                <Pressable key={m.id} onPress={() => router.push(`/mentor/${m.id}`)}>
                  <Card className="flex-row items-center gap-3.5">
                    <Av size="lg" initials={mentorInitials(m.full_name)} color={color.solid} />
                    <View className="flex-1">
                      <Text className="font-bold text-gray-900 dark:text-slate-100">
                        {m.full_name}
                      </Text>
                      <Text className={`text-xs font-semibold ${color.text}`}>
                        {describeRole(m.role_title)}
                      </Text>
                      {m.location && (
                        <View className="mt-0.5 flex-row items-center gap-1">
                          <MapPin size={11} color="#9ca3af" />
                          <Text className="text-xs text-gray-500 dark:text-slate-400">
                            {m.location}
                          </Text>
                        </View>
                      )}
                    </View>
                    <ChevronRight size={16} color="#d1d5db" />
                  </Card>
                </Pressable>
              );
            })}
          </>
        )}
      </ScrollView>
    </View>
  );
}
