/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function useTheme() {
  // useColorScheme returns null/undefined before the OS preference resolves —
  // never the string 'unspecified' an earlier version of this guard tested for,
  // which left `theme` nullable and made Colors[theme] an invalid index.
  const scheme = useColorScheme();

  return Colors[scheme ?? 'light'];
}
