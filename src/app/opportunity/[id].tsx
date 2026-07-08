import { useLocalSearchParams } from 'expo-router';

import { PlaceholderScreen } from '@/components/placeholder-screen';

export default function OpportunityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <PlaceholderScreen
      title="Opportunity Detail"
      note={`Opportunity id: ${id}`}
      links={[{ label: 'Apply', href: '/application-confirmation' }]}
    />
  );
}
