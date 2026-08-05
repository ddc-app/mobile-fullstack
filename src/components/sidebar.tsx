/**
 * Primary nav drawer — native mirror of website/src/layouts/AppLayout.tsx's
 * <aside> sidebar, condensed into a toggleable drawer since a permanently
 * docked 256px rail doesn't fit a phone. Replaces the old bottom tab bar:
 * this is the only primary-nav surface now.
 */
import { useRouter, type Href } from 'expo-router';
import {
  Bell,
  BookOpen,
  Calendar,
  ClipboardList,
  Compass,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Sun,
  User,
  Users,
  type LucideIcon,
} from 'lucide-react-native';
import { useEffect, useRef } from 'react';
import { Animated, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, Logo } from '@/components/ui';
import { logout, useAccount } from '@/constants/account-store';
import { useNotifications } from '@/constants/program';
import { useIsDark, useToggleTheme } from '@/constants/theme-store';
import { useSidebar } from '@/hooks/use-sidebar';

/** The hamburger that opens the drawer — drop into any primary screen's header. */
export function MenuButton({ className = '' }: { className?: string }) {
  const { show } = useSidebar();
  const dark = useIsDark();
  return (
    <Pressable
      onPress={show}
      className={`h-10 w-10 items-center justify-center rounded-xl bg-gray-100 active:opacity-70 dark:bg-slate-800 ${className}`}
    >
      <Menu size={19} color={dark ? '#cbd5e1' : '#374151'} />
    </Pressable>
  );
}

const NAV: { to: Href; icon: LucideIcon; label: string }[] = [
  { to: '/(tabs)/overview', icon: LayoutDashboard, label: 'Overview' },
  { to: '/(tabs)/home', icon: Home, label: 'Home' },
  { to: '/(tabs)/learn', icon: BookOpen, label: 'Learn' },
  { to: '/(tabs)/explore', icon: Compass, label: 'Explore' },
  { to: '/(tabs)/advisor', icon: MessageCircle, label: 'AI Advisor' },
  { to: '/mentor-connect', icon: Users, label: 'Mentors' },
  { to: '/schedule', icon: Calendar, label: 'Schedule' },
  { to: '/applications', icon: ClipboardList, label: 'My Requests' },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
  { to: '/(tabs)/profile', icon: User, label: 'Profile' },
];

const WIDTH = 272;

export function Sidebar({ active }: { active: string }) {
  const { open, hide } = useSidebar();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const dark = useIsDark();
  const toggleTheme = useToggleTheme();
  const unread = useNotifications().filter((n) => !n.read).length;
  const account = useAccount();

  const x = useRef(new Animated.Value(-WIDTH)).current;
  useEffect(() => {
    Animated.timing(x, {
      toValue: open ? 0 : -WIDTH,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [open, x]);

  const go = (to: Href) => {
    hide();
    // Sidebar items are top-level destinations, not a drill-down flow — push()
    // would stack them, so "Home" after five taps needs five backs to reach.
    // Collapse whatever's on the stack first, then land on just the target.
    if (router.canGoBack()) router.dismissAll();
    router.replace(to);
  };

  return (
    <View pointerEvents={open ? 'auto' : 'none'} className="absolute inset-0 z-50">
      <Pressable
        onPress={hide}
        className="absolute inset-0 bg-black/40"
        style={{ opacity: open ? 1 : 0 }}
      />
      <Animated.View
        style={{ width: WIDTH, transform: [{ translateX: x }], paddingTop: insets.top + 16, paddingBottom: insets.bottom + 12 }}
        className="h-full bg-white px-4 dark:bg-slate-900"
      >
        <View className="px-2">
          <Logo />
        </View>

        <ScrollView className="mt-6 flex-1" contentContainerClassName="gap-1">
          {NAV.map(({ to, icon: Icon, label }) => {
            // usePathname() strips route groups, e.g. "/(tabs)/home" -> "/home".
            const isActive = active === String(to).replace('(tabs)/', '');
            return (
              <Pressable
                key={String(to)}
                onPress={() => go(to)}
                className={`flex-row items-center gap-3 rounded-xl px-3 py-2.5 ${isActive ? 'bg-blue-50 dark:bg-blue-950/40' : 'active:bg-gray-50 dark:active:bg-slate-800'}`}
              >
                <Icon size={18} color={isActive ? '#2563eb' : dark ? '#94a3b8' : '#6b7280'} />
                <Text className={`flex-1 text-sm font-semibold ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-slate-400'}`}>
                  {label}
                </Text>
                {to === '/notifications' && unread > 0 && (
                  <View className="h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5">
                    <Text className="text-[10px] font-bold text-white">{unread}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </ScrollView>

        <View className="mb-2 flex-row items-center justify-between">
          <Pressable
            onPress={() => {
              hide();
              void logout(); // revokes server-side, clears identity + the flag
              router.replace('/');
            }}
            className="flex-row items-center gap-2 rounded-xl px-3 py-2 active:bg-gray-50 dark:active:bg-slate-800"
          >
            <LogOut size={14} color="#9ca3af" />
            <Text className="text-xs font-bold text-gray-400 dark:text-slate-500">Log out</Text>
          </Pressable>
          <Pressable
            onPress={toggleTheme}
            className="h-9 w-9 items-center justify-center rounded-xl active:bg-gray-100 dark:active:bg-slate-800"
          >
            {dark ? <Sun size={17} color="#94a3b8" /> : <Moon size={17} color="#9ca3af" />}
          </Pressable>
        </View>

        <Pressable
          onPress={() => go('/(tabs)/profile')}
          className="flex-row items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3 active:bg-gray-100 dark:border-slate-800 dark:bg-slate-800/50 dark:active:bg-slate-700"
        >
          <Av initials={account?.initials ?? '…'} size="sm" />
          <View className="flex-1">
            <Text className="text-sm font-bold text-gray-900 dark:text-slate-100" numberOfLines={1}>
              {account?.name ?? 'Loading…'}
            </Text>
            <Text className="text-xs text-gray-500 dark:text-slate-400">
              {account?.grade || account?.email || ''}
            </Text>
          </View>
        </Pressable>
      </Animated.View>
    </View>
  );
}
