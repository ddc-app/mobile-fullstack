/**
 * Student Ambassadors — native mirror of website/src/pages/Ambassadors.tsx.
 * Reached from the landing page's "Meet our student ambassadors" banner.
 */
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, Card, StoryVideo } from '@/components/ui';
import { AMBASSADORS } from '@/constants/ambassadors';

function initialsOf(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export default function AmbassadorsScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-white dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader title="Student Ambassadors" />
      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-4 px-5 py-4"
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
      >
        <Text className="text-sm leading-relaxed text-gray-600 dark:text-slate-400">
          Our ambassadors are the program&apos;s student liaisons. They connect shadow360 with their schools and are a familiar face to ask about the program.
        </Text>
        {AMBASSADORS.map((a) => (
          <Card key={a.name}>
            <View className="flex-row items-center gap-4">
              <Av size="2xl" initials={initialsOf(a.name)} photo={a.photo} />
              <View className="flex-1">
                <Text className="font-display font-bold text-gray-900 dark:text-slate-100">
                  {a.name}
                </Text>
                <Text className="text-sm text-gray-500 dark:text-slate-400">{a.school}</Text>
                {a.year ? (
                  <Text className="text-sm text-gray-500 dark:text-slate-400">{a.year}</Text>
                ) : null}
              </View>
            </View>
            {a.video ? (
              <View className="mt-4">
                <StoryVideo url={a.video} />
              </View>
            ) : null}
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}
