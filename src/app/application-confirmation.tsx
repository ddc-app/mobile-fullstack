import { PlaceholderScreen } from '@/components/placeholder-screen';

export default function ApplicationConfirmationScreen() {
  return (
    <PlaceholderScreen
      title="Application Confirmation"
      note="Shown after an application is submitted."
      links={[
        { label: 'Back to Explore', href: '/(tabs)/explore' },
        { label: 'Go Home', href: '/(tabs)/home' },
      ]}
    />
  );
}
