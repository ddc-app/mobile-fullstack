import { PlaceholderScreen } from '@/components/placeholder-screen';

export default function SplashScreen() {
  return (
    <PlaceholderScreen
      title="Splash"
      note="App entry point. Will auto-redirect to log in or home based on auth state."
      links={[
        { label: 'Log in', href: '/log-in' },
        { label: 'Sign up', href: '/sign-up' },
      ]}
    />
  );
}
