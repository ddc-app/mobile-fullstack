import { PlaceholderScreen } from '@/components/placeholder-screen';

export default function ExploreScreen() {
  return (
    <PlaceholderScreen
      title="Explore"
      note="Browse healthcare career opportunities."
      links={[{ label: 'View an opportunity', href: '/opportunity/sample-opportunity' }]}
    />
  );
}
