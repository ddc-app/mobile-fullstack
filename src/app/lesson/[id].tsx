import { useLocalSearchParams } from 'expo-router';

import { PlaceholderScreen } from '@/components/placeholder-screen';

export default function LessonViewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <PlaceholderScreen
      title="Lesson View"
      note={`Lesson id: ${id}`}
      links={[{ label: 'Take module quiz', href: '/quiz/sample-module' }]}
    />
  );
}
