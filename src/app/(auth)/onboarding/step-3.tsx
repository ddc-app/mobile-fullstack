import { PlaceholderScreen } from '@/components/placeholder-screen';

export default function OnboardingStepThreeScreen() {
  return (
    <PlaceholderScreen
      title="Onboarding · Step 3"
      links={[{ label: 'Finish', href: '/(tabs)/home', replace: true }]}
    />
  );
}
