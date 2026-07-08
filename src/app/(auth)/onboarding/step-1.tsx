import { PlaceholderScreen } from '@/components/placeholder-screen';

export default function OnboardingStepOneScreen() {
  return (
    <PlaceholderScreen
      title="Onboarding · Step 1"
      links={[{ label: 'Continue', href: '/onboarding/step-2' }]}
    />
  );
}
