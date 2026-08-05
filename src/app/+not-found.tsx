import { useRouter } from 'expo-router';
import { Compass } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn } from '@/components/ui';

export default function NotFoundScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View
      className="flex-1 items-center justify-center bg-canvas px-8 dark:bg-slate-950"
      style={{ paddingTop: insets.top }}
    >
      <Text className="text-6xl font-extrabold text-blue-600/15 dark:text-blue-400/15">404</Text>
      <View className="-mt-7 h-14 w-14 items-center justify-center rounded-[18px] bg-blue-50 dark:bg-blue-950/40">
        <Compass size={26} color="#2563eb" />
      </View>
      <Text className="mt-4 text-center text-xl font-extrabold text-gray-900 dark:text-slate-100">
        This page isn't on the schedule
      </Text>
      <Text className="mt-2 text-center text-sm leading-relaxed text-gray-500 dark:text-slate-400">
        The link may be old, or the page may have moved. Let's get you back somewhere useful.
      </Text>
      <Btn label="Back to Home" onPress={() => router.dismissTo('/(tabs)/home')} className="mt-6 w-[220px]" />
    </View>
  );
}
