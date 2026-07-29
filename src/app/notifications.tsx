import { useRouter } from 'expo-router';
import { Bell } from 'lucide-react-native';
import { useEffect, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader } from '@/components/ui-kit';
import { Palette as C } from '@/constants/design';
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
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <BackHeader title="Notifications" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {all.length === 0 ? (
          <View style={styles.empty}>
            <Bell size={22} color={C.gray300} />
            <Text style={styles.emptyText}>
              Nothing yet. When something needs your attention, it shows up here.
            </Text>
          </View>
        ) : (
          all.map((n) => {
            const wasUnread = unreadAtMount.current?.has(n.id);
            return (
              <Pressable
                key={n.id}
                onPress={() => n.to && router.push(n.to as never)}
                style={[styles.card, wasUnread && styles.cardUnread]}
              >
                <View style={styles.cardTop}>
                  <View style={styles.titleRow}>
                    {wasUnread && <View style={styles.dot} />}
                    <Text style={styles.cardTitle}>{n.title}</Text>
                  </View>
                  <Text style={styles.time}>{when(n.at)}</Text>
                </View>
                {n.body ? <Text style={styles.cardBody}>{n.body}</Text> : null}
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.screenBg,
  },
  scrollContent: {
    padding: 20,
    gap: 10,
  },
  empty: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    gap: 10,
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 19,
    color: C.gray500,
    textAlign: 'center',
  },
  card: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 14,
    gap: 4,
    borderWidth: 1,
    borderColor: C.gray100,
  },
  cardUnread: {
    borderColor: C.blue100,
    backgroundColor: '#F5F9FF',
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    alignItems: 'flex-start',
  },
  titleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: C.primary,
  },
  cardTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: C.gray900,
  },
  time: {
    fontSize: 11,
    color: C.gray400,
  },
  cardBody: {
    fontSize: 13,
    lineHeight: 19,
    color: C.gray600,
  },
});
