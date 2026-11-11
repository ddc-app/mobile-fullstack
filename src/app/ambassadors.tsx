/**
 * Student Ambassadors — native mirror of website/src/pages/Ambassadors.tsx.
 * Reached from the landing page's "Meet our student ambassadors" banner.
 */
import { Play } from 'lucide-react-native';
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
              <Av size="xl" initials={initialsOf(a.name)} photo={a.photo} />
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
            ) : (
              <View className="mt-4 aspect-video items-center justify-center gap-2 rounded-2xl border border-gray-200 bg-gray-50 dark:border-slate-800 dark:bg-slate-900/60">
                <View className="h-11 w-11 items-center justify-center rounded-full bg-blue-600">
                  <Play size={16} color="#ffffff" fill="#ffffff" />
                </View>
                <Text className="text-sm font-bold text-gray-700 dark:text-slate-300">
                  {a.name.split(' ')[0]}&apos;s story
                </Text>
                <Text className="text-xs font-medium text-gray-400 dark:text-slate-500">
                  Video coming soon
                </Text>
              </View>
            )}
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}
