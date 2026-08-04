/**
 * Native mirror of website/src/components/ui.tsx.
 *
 * Same names, same props, same Tailwind class strings — so a screen ported from
 * the web app reads almost identically and the two apps stay visually in step.
 * Both apps are on Tailwind 4 with shared tokens (shared/theme.css), so a class
 * like `bg-canvas` or `dark:bg-slate-900` means the same thing in both.
 *
 * Two things differ from the web original, because React Native differs:
 *  - Text does not inherit color from a parent View, so every Text carries its
 *    own colour class rather than relying on cascade.
 *  - `font-display` (Sora) falls back to the system face until the font files
 *    are bundled; see the note in SETUP.md.
 *
 * This lives beside the older components/ui-kit.tsx (StyleSheet + fixed light
 * mode). Screens are being moved across one at a time; ui-kit goes away once the
 * last one is converted.
 */
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

export function Card({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <View
      className={`rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 ${className}`}
    >
      {children}
    </View>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <Text className="mb-2 text-xs font-extrabold tracking-widest text-gray-400 uppercase dark:text-slate-500">
      {children}
    </Text>
  );
}

export function PageTitle({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <View className="mb-6 flex-row items-end justify-between gap-4">
      <View className="flex-1">
        <Text className="font-display text-2xl font-extrabold tracking-tight text-gray-900 dark:text-slate-100">
          {title}
        </Text>
        {sub ? <Text className="mt-1 text-sm text-gray-500 dark:text-slate-400">{sub}</Text> : null}
      </View>
      {right}
    </View>
  );
}

const tagTones = {
  gray: { box: 'bg-gray-100 dark:bg-slate-800', text: 'text-gray-500 dark:text-slate-400' },
  blue: { box: 'bg-blue-50 dark:bg-blue-950/40', text: 'text-blue-600 dark:text-blue-400' },
  green: { box: 'bg-emerald-50 dark:bg-emerald-950/40', text: 'text-emerald-600 dark:text-emerald-400' },
  amber: { box: 'bg-orange-50 dark:bg-orange-950/40', text: 'text-amber-600 dark:text-amber-400' },
  red: { box: 'bg-red-50 dark:bg-red-950/40', text: 'text-red-600 dark:text-red-400' },
} as const;

export type TagTone = keyof typeof tagTones;

export function Tag({ label, tone = 'gray' }: { label: string; tone?: TagTone }) {
  const t = tagTones[tone];
  return (
    <View className={`self-start rounded-full px-2.5 py-1 ${t.box}`}>
      <Text className={`text-xs font-semibold ${t.text}`}>{label}</Text>
    </View>
  );
}

/** Same mapping as the web app, including the parked-minor consent state. */
export function statusTone(status: string): TagTone {
  switch (status) {
    case 'Approved':
    case 'Confirmed':
      return 'green';
    case 'Pending':
    case 'In Progress':
    case 'Approved — waiting on parent consent':
      return 'amber';
    case 'Declined':
      return 'red';
    case 'New':
      return 'blue';
    default:
      return 'gray';
  }
}

export function Av({
  initials,
  color = 'bg-blue-600',
  size = 'md',
}: {
  initials: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  const box = { sm: 'h-9 w-9', md: 'h-11 w-11', lg: 'h-14 w-14', xl: 'h-20 w-20' }[size];
  const type = { sm: 'text-xs', md: 'text-sm', lg: 'text-base', xl: 'text-xl' }[size];
  return (
    <View className={`items-center justify-center rounded-full ${color} ${box}`}>
      <Text className={`font-bold text-white ${type}`}>{initials}</Text>
    </View>
  );
}

export function ProgressBar({ pct, color = 'bg-blue-600' }: { pct: number; color?: string }) {
  const clamped = Math.max(0, Math.min(100, pct));
  return (
    <View className="h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-slate-700">
      <View className={`h-2 rounded-full ${color}`} style={{ width: `${clamped}%` }} />
    </View>
  );
}

const btnVariants = {
  primary: { box: 'bg-blue-600', text: 'text-white' },
  secondary: {
    box: 'border-2 border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-900',
    text: 'text-gray-700 dark:text-slate-300',
  },
  ghost: { box: '', text: 'text-blue-600 dark:text-blue-400' },
  danger: { box: 'bg-red-50 dark:bg-red-950/40', text: 'text-red-600 dark:text-red-400' },
  success: { box: 'bg-emerald-500', text: 'text-white' },
} as const;

export function Btn({
  label,
  onPress,
  variant = 'primary',
  className = '',
}: {
  label: string;
  onPress?: () => void;
  variant?: keyof typeof btnVariants;
  className?: string;
}) {
  const v = btnVariants[variant];
  return (
    <Pressable
      onPress={onPress}
      className={`items-center justify-center rounded-2xl px-5 py-3 active:opacity-80 ${v.box} ${className}`}
    >
      <Text className={`text-sm font-bold ${v.text}`}>{label}</Text>
    </Pressable>
  );
}
