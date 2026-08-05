import { useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MenuButton } from '@/components/sidebar';
import { Av, BackToHomeButton, Card, PageTitle } from '@/components/ui';
import { MENTORS } from '@/constants/mentors';

export default function MentorConnectScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <ScrollView className="flex-1" contentContainerClassName="gap-3 px-5 py-4">
        <PageTitle
          title="Mentors"
          sub="The clinicians and staff who host shadowing shifts at Digestive Disease Care."
          left={<View className="flex-row items-center gap-2"><BackToHomeButton /><MenuButton /></View>}
        />
        {Object.entries(MENTORS).map(([id, m]) => (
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
