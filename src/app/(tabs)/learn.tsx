import { PlaceholderScreen } from '@/components/placeholder-screen';

export default function LearnScreen() {
  return (
    <PlaceholderScreen
      title="Learn"
      note="Lesson and module list will live here."
      links={[
        { label: 'Open a lesson', href: '/lesson/sample-lesson' },
        { label: 'Take a module quiz', href: '/quiz/sample-module' },
      ]}
    />
  );
}
