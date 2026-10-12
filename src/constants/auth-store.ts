/**
 * "Stay logged in" persistence for the demo login (there's no real backend
 * session — see log-in.tsx). Checked: the flag survives app restarts and
 * index.tsx skips straight to Home. Unchecked: nothing is persisted, so a
 * fresh launch lands back on the landing page.
 */
import { createStore } from '@/constants/store';
import { onSessionDead } from '@/lib/api';

const authStore = createStore<boolean>('shadow360-stay-logged-in', () => false);

export const useIsLoggedIn = authStore.use;

export function setLoggedIn(value: boolean) {
  authStore.set(() => value);
}

// The flag must never outlive the session. A dead refresh token clears the
// tokens; if the flag stayed true, the next cold launch would wait forever
// for an account that can never load (the TestFlight build 22/23 hang).
onSessionDead(() => setLoggedIn(false));
