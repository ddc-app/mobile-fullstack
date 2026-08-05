/**
 * "Stay logged in" persistence for the demo login (there's no real backend
 * session — see log-in.tsx). Checked: the flag survives app restarts and
 * index.tsx skips straight to Home. Unchecked: nothing is persisted, so a
 * fresh launch lands back on the landing page.
 */
import { createStore } from '@/constants/store';

const authStore = createStore<boolean>('shadow360-stay-logged-in', () => false);

export const useIsLoggedIn = authStore.use;

export function setLoggedIn(value: boolean) {
  authStore.set(() => value);
}
