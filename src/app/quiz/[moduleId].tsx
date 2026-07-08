import { useLocalSearchParams } from 'expo-router';

import { PlaceholderScreen } from '@/components/placeholder-screen';

export default function ModuleQuizScreen() {
  const { moduleId } = useLocalSearchParams<{ moduleId: string }>();

  return (
    <PlaceholderScreen
      title="Module Quiz"
      note={`Module id: ${moduleId}`}
      links={[{ label: 'Back to Learn', href: '/(tabs)/learn' }]}
    />
  );
}
