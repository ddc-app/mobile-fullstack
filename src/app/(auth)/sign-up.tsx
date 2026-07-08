import { PlaceholderScreen } from '@/components/placeholder-screen';

export default function SignUpScreen() {
  return (
    <PlaceholderScreen
      title="Sign Up"
      links={[
        { label: 'Create account', href: '/onboarding/step-1' },
        { label: 'Already have an account? Log in', href: '/log-in' },
      ]}
    />
  );
}
