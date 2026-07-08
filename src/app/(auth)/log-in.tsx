import { PlaceholderScreen } from '@/components/placeholder-screen';

export default function LogInScreen() {
  return (
    <PlaceholderScreen
      title="Log In"
      links={[
        { label: 'Log in', href: '/(tabs)/home', replace: true },
        { label: 'Need an account? Sign up', href: '/sign-up' },
      ]}
    />
  );
}
