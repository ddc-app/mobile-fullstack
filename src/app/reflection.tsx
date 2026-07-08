import { PlaceholderScreen } from '@/components/placeholder-screen';

export default function ReflectionScreen() {
  return (
    <PlaceholderScreen
      title="Reflection"
      note="Post-shift reflection journal."
      links={[{ label: 'Done → Home', href: '/(tabs)/home' }]}
    />
  );
}
