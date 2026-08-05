import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LandingContent } from '@/components/landing-content';
import { MenuButton } from '@/components/sidebar';
import { BackToHomeButton } from '@/components/ui';

/** The pre-login landing page, still reachable once you're signed in — same
 *  body as app/index.tsx (see components/landing-content.tsx), just with the
 *  app's usual hamburger header instead of the Log in / Get Started one. */
export default function OverviewScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-white dark:bg-slate-950">
      <View
        className="flex-row items-center gap-3 border-b border-gray-100 bg-white px-5 pb-4 dark:border-slate-800 dark:bg-slate-900"
        style={{ paddingTop: insets.top + 12 }}
      >
        <BackToHomeButton />
        <MenuButton />
        <Text className="text-base font-bold text-gray-900 dark:text-slate-100">Overview</Text>
      </View>
      <ScrollView className="flex-1">
        <LandingContent />
      </ScrollView>
    </View>
  );
}
