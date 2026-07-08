import { PlaceholderScreen } from '@/components/placeholder-screen';

export default function ProfileScreen() {
  return (
    <PlaceholderScreen
      title="Profile"
      links={[
        { label: 'Admin area', href: '/admin' },
        { label: 'Log out', href: '/', replace: true },
      ]}
    />
  );
}
