/**
 * Manual light/dark override, mirroring website/src/components/ThemeToggle.tsx
 * (a plain two-state toggle, not a three-state system/light/dark picker).
 * `null` = never toggled, follow the OS. Once toggled, the choice sticks
 * across restarts via AsyncStorage.
 */
import { useEffect } from 'react';
import { Appearance, useColorScheme as useSystemColorScheme } from 'react-native';
import { colorScheme as cssColorScheme } from 'react-native-css';

import { createStore } from '@/constants/store';

type ThemePref = 'light' | 'dark' | null;

const themeStore = createStore<ThemePref>('shadow360-theme', () => null);

/** Pushes the override into both the OS-level Appearance API (native) and
 *  react-native-css's own reactive signal (what `dark:` classes key off). */
function applyOverride(pref: ThemePref) {
  Appearance.setColorScheme(pref);
  cssColorScheme.set(pref ?? undefined);
}

export function useIsDark(): boolean {
  const pref = themeStore.use();
  const system = useSystemColorScheme();

  // Re-apply whenever the persisted preference changes (including the async
  // hydration from disk on first mount) so dark: classes stay in sync.
  useEffect(() => {
    if (pref !== null) applyOverride(pref);
  }, [pref]);

  return pref === null ? system === 'dark' : pref === 'dark';
}

export function useToggleTheme() {
  const pref = themeStore.use();
  const system = useSystemColorScheme();
  const dark = pref === null ? system === 'dark' : pref === 'dark';
  return () => {
    const next: ThemePref = dark ? 'light' : 'dark';
    applyOverride(next);
    themeStore.set(() => next);
  };
}
