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
import { useEvent } from 'expo';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { ArrowLeft, Pause, Play, RotateCcw, RotateCw } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { Pressable, Text, TextInput, View, type TextInputProps } from 'react-native';

import { useIsDark } from '@/constants/theme-store';

export function Logo({ dark, big }: { dark?: boolean; big?: boolean }) {
  return (
    <View className="flex-row items-center gap-2">
      <View className={`items-center justify-center rounded-xl bg-white p-1 ${big ? 'h-11 w-11' : 'h-9 w-9'}`}>
        <Image
          source={require('@/assets/images/logo-mark.png')}
          style={{ width: '100%', height: '100%' }}
          contentFit="contain"
        />
      </View>
      <Text
        className={`font-display font-extrabold tracking-tight ${big ? 'text-xl' : 'text-lg'} ${dark ? 'text-white' : 'text-gray-900 dark:text-slate-100'}`}
      >
        shadow360
      </Text>
    </View>
  );
}

/** Mobile-only chrome: web pages don't need a back button (the SPA nav
 *  handles that), but every pushed native screen does. `light` is for
 *  screens with a colored/gradient hero behind the header.
 *
 *  Defaults to returning to Home rather than a true back() — every screen in
 *  the authenticated app is "one away from Home" by design (see the sidebar's
 *  dismissAll+replace nav). The three pre-login auth screens are the
 *  exception: pass `onBack` there to get real back-in-the-flow navigation. */
export function BackHeader({
  title,
  light,
  onBack,
}: {
  title?: string;
  light?: boolean;
  onBack?: () => void;
}) {
  const router = useRouter();
  const dark = useIsDark();
  const iconColor = light ? '#ffffff' : dark ? '#cbd5e1' : '#111827';
  return (
    <View
      className={`flex-row items-center gap-3 px-4 py-4 ${light ? '' : 'border-b border-gray-100 bg-white dark:border-slate-800 dark:bg-slate-900'}`}
    >
      <Pressable
        // Default: actually go back; with no history, land on "/" — the
        // public landing when logged out, which itself redirects to Home
        // when logged in. The old hardcoded "/(tabs)/home" dropped
        // logged-out visitors (e.g. parent FAQ readers) into the portal.
        onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))}
        className={`rounded-xl p-2 active:opacity-70 ${light ? 'bg-white/20' : 'bg-gray-100 dark:bg-slate-800'}`}
      >
        <ArrowLeft size={18} color={iconColor} />
      </Pressable>
      {title ? (
        <Text className={`text-base font-bold ${light ? 'text-white' : 'text-gray-900 dark:text-slate-100'}`}>
          {title}
        </Text>
      ) : null}
    </View>
  );
}

/** For the primary sidebar screens (Overview, Learn, Explore, ...), which
 *  otherwise only offer the hamburger — a direct one-tap way back to Home,
 *  no drawer required. Sized to match MenuButton so the two sit evenly. */
export function BackToHomeButton({ className = '' }: { className?: string }) {
  const router = useRouter();
  const dark = useIsDark();
  return (
    <Pressable
      onPress={() => router.replace('/(tabs)/home')}
      className={`h-10 w-10 items-center justify-center rounded-xl bg-gray-100 active:opacity-70 dark:bg-slate-800 ${className}`}
    >
      <ArrowLeft size={19} color={dark ? '#cbd5e1' : '#374151'} />
    </Pressable>
  );
}

export function Card({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <View
      className={`rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 ${className}`}
    >
      {children}
    </View>
  );
}

export function SectionLabel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <Text className={`mb-2 text-xs font-extrabold tracking-widest text-gray-400 uppercase dark:text-slate-500 ${className}`}>
      {children}
    </Text>
  );
}

/** `left` is a mobile-only addition (the website has no equivalent slot) —
 *  it's where the sidebar hamburger goes, kept on the left on every screen. */
export function PageTitle({
  title,
  sub,
  left,
  right,
}: {
  title: string;
  sub?: string;
  left?: ReactNode;
  right?: ReactNode;
}) {
  return (
    <View className="mb-6 flex-row items-end justify-between gap-4">
      {left}
      <View className="flex-1">
        {/* One line always: squeezed between header buttons on a phone, a
            title must shrink slightly rather than wrap mid-word ("Profil/e"). */}
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          className="font-display text-2xl font-extrabold tracking-tight text-gray-900 dark:text-slate-100"
        >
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
  orange: { box: 'bg-orange-100 dark:bg-orange-950/50', text: 'text-orange-600 dark:text-orange-400' },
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
    case 'Missed':
      return 'red';
    case 'Completed':
      return 'orange';
    case 'Canceled':
      return 'gray';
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
  photo,
}: {
  initials: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  /** Profile photo (require(...) source). Takes precedence over initials. */
  photo?: number;
}) {
  const box = { sm: 'h-9 w-9', md: 'h-11 w-11', lg: 'h-14 w-14', xl: 'h-20 w-20', '2xl': 'h-28 w-28' }[size];
  const type = { sm: 'text-xs', md: 'text-sm', lg: 'text-base', xl: 'text-xl', '2xl': 'text-3xl' }[size];
  if (photo) {
    // Explicit pixel style: NativeWind className sizing does not reach
    // expo-image's Image, so a className-only Image renders at 0x0.
    const px = { sm: 36, md: 44, lg: 56, xl: 80, '2xl': 112 }[size];
    return <Image source={photo} style={{ width: px, height: px, borderRadius: px / 2 }} />;
  }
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

/** A single streamed testimonial clip with native playback controls. */
function fmtTime(secs: number): string {
  if (!Number.isFinite(secs) || secs < 0) secs = 0;
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/** Inline video player with its own controls (play/pause, a draggable
 *  scrubber, and 10-second skips). iOS native inline controls offer only
 *  play/pause, which is why these are custom. */
export function StoryVideo({ url, className = '' }: { url: string; className?: string }) {
  const player = useVideoPlayer(url, (p) => {
    p.timeUpdateEventInterval = 0.25;
  });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const { currentTime } = useEvent(player, 'timeUpdate', {
    currentTime: 0,
    currentLiveTimestamp: null,
    currentOffsetFromLive: null,
    bufferedPosition: 0,
  });
  const [trackW, setTrackW] = useState(0);

  const duration = player.duration;
  const pct = duration > 0 ? Math.min(Math.max(currentTime / duration, 0), 1) * 100 : 0;

  const togglePlay = () => (isPlaying ? player.pause() : player.play());
  const seekToX = (x: number) => {
    if (duration > 0 && trackW > 0) {
      player.currentTime = Math.min(Math.max(x / trackW, 0), 1) * duration;
    }
  };

  return (
    <View className={`overflow-hidden rounded-2xl bg-black ${className}`}>
      <View>
        <VideoView
          player={player}
          nativeControls={false}
          style={{ width: '100%', aspectRatio: 16 / 9 }}
          contentFit="contain"
        />
        <Pressable
          onPress={togglePlay}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? 'Pause video' : 'Play video'}
        >
          {!isPlaying && (
            <View className="flex-1 items-center justify-center">
              <View className="h-16 w-16 items-center justify-center rounded-full bg-white/90">
                <Play size={28} color="#111827" fill="#111827" style={{ marginLeft: 3 }} />
              </View>
            </View>
          )}
        </Pressable>
      </View>
      <View className="gap-1 px-3 pb-2.5 pt-1.5">
        <View
          className="h-7 justify-center"
          onLayout={(e) => setTrackW(e.nativeEvent.layout.width)}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          onResponderGrant={(e) => seekToX(e.nativeEvent.locationX)}
          onResponderMove={(e) => seekToX(e.nativeEvent.locationX)}
        >
          <View className="h-1.5 w-full overflow-hidden rounded-full bg-white/25">
            <View className="h-1.5 rounded-full bg-white" style={{ width: `${pct}%` }} />
          </View>
          <View
            className="absolute h-3.5 w-3.5 rounded-full bg-white"
            style={{ left: `${pct}%`, marginLeft: -7 }}
          />
        </View>
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-6">
            <Pressable hitSlop={10} onPress={() => player.seekBy(-10)} accessibilityLabel="Back 10 seconds">
              <RotateCcw size={20} color="#ffffff" />
            </Pressable>
            <Pressable hitSlop={10} onPress={togglePlay} accessibilityLabel={isPlaying ? 'Pause' : 'Play'}>
              {isPlaying ? (
                <Pause size={24} color="#ffffff" fill="#ffffff" />
              ) : (
                <Play size={24} color="#ffffff" fill="#ffffff" />
              )}
            </Pressable>
            <Pressable hitSlop={10} onPress={() => player.seekBy(10)} accessibilityLabel="Forward 10 seconds">
              <RotateCw size={20} color="#ffffff" />
            </Pressable>
          </View>
          <Text className="text-xs font-semibold text-white/80">
            {fmtTime(currentTime)} / {fmtTime(duration)}
          </Text>
        </View>
      </View>
    </View>
  );
}

/** Native mirror of the web Field, extended with TextInputProps (multiline,
 *  keyboardType, secureTextEntry, ...) since RN forms need those. */
export function Field({
  label,
  placeholder,
  className = '',
  ...inputProps
}: { label: string; placeholder?: string; className?: string } & TextInputProps) {
  const dark = useIsDark();
  return (
    <View className="gap-1.5">
      <Text className="text-xs font-bold tracking-wider text-gray-500 uppercase dark:text-slate-400">{label}</Text>
      <TextInput
        placeholder={placeholder ?? label}
        placeholderTextColor={dark ? '#64748b' : '#9ca3af'}
        className={`rounded-xl bg-gray-100 px-4 py-3 text-sm text-gray-900 dark:bg-slate-800 dark:text-slate-100 ${className}`}
        {...inputProps}
      />
    </View>
  );
}
