import { useRouter } from 'expo-router';
import { Bell } from 'lucide-react-native';
import { useEffect, useRef } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MenuButton } from '@/components/sidebar';
import { BackToHomeButton, Card, PageTitle } from '@/components/ui';
import { markAllNotificationsRead, useNotifications } from '@/constants/program';

const when = (iso: string) =>
  new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

export default function NotificationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const all = useNotifications();

  // Remember which were unread on open (so they stay highlighted), then mark read.
  const unreadAtMount = useRef<Set<string> | null>(null);
  if (unreadAtMount.current === null) {
    unreadAtMount.current = new Set(all.filter((n) => !n.read).map((n) => n.id));
  }
  useEffect(() => {
    markAllNotificationsRead();
  }, []);

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <ScrollView contentContainerClassName="px-5 py-5">
        <PageTitle title="Notifications" sub="Approvals, schedule changes, and verified hours land here." left={<View className="flex-row items-center gap-2"><BackToHomeButton /><MenuButton /></View>} />
        {all.length === 0 ? (
          <Card className="items-center gap-2 !p-10">
            <Bell size={22} color="#d1d5db" />
            <Text className="text-center text-sm text-gray-500 dark:text-slate-400">
              Nothing yet. When something needs your attention, it shows up here.
            </Text>
          </Card>
        ) : (
          <View className="gap-2">
            {all.map((n) => {
              const wasUnread = unreadAtMount.current?.has(n.id);
              return (
                <Pressable
                  key={n.id}
                  onPress={() => n.to && router.push(n.to as never)}
                  className={`rounded-2xl border p-4 ${wasUnread ? 'border-blue-200 bg-blue-50/60 dark:border-blue-900/60 dark:bg-blue-950/20' : 'border-gray-100 bg-white dark:border-slate-800 dark:bg-slate-900'}`}
                >
                  <View className="flex-row items-start justify-between gap-3">
                    <View className="flex-1 flex-row items-center gap-2">
                      {wasUnread && <View className="h-2 w-2 rounded-full bg-blue-600" />}
                      <Text className="flex-1 text-sm font-bold text-gray-900 dark:text-slate-100">{n.title}</Text>
                    </View>
                    <Text className="shrink-0 text-xs text-gray-400 dark:text-slate-500">{when(n.at)}</Text>
                  </View>
                  {n.body ? (
                    <Text className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-slate-400">{n.body}</Text>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
