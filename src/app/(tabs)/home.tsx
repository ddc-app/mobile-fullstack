import { PlaceholderScreen } from '@/components/placeholder-screen';

export default function HomeScreen() {
  return (
    <PlaceholderScreen
      title="Home"
      links={[
        { label: 'Mentor Connect', href: '/mentor-connect' },
        { label: 'Shift Check-In', href: '/shift-check-in' },
        { label: 'Reflection', href: '/reflection' },
      ]}
    />
  );
}
