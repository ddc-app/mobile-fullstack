/**
 * Shadowing eligibility — the SERVER's verdict, never a local computation.
 * The backend recomputes eligibility on every application regardless of what
 * the client shows; these flags mirror GET /me's `eligibility` block, cached
 * in the account store, so UI gates match what the server will enforce.
 * Locked (all false) while logged out or before the first /me load.
 */
import { primeAccount, useAccount } from '@/constants/account-store';
import { getMe, getToken } from '@/lib/api';

/**
 * Re-fetch the server verdict — call after any action that changes it
 * (module completion, assessment submit). Replaces the shared /me cache, so
 * every mounted account-store consumer re-renders with the fresh flags.
 */
export function refreshEligibility(): Promise<void> {
  return getMe()
    .then((me) => {
      // Guard against a response landing after a logout mid-flight.
      if (getToken()) primeAccount(me);
    })
    .catch(() => {
      // Offline or signed out — keep the last known verdict.
    });
}

export function useEligibility() {
  const account = useAccount();
  return {
    modulesDone: account?.modulesComplete ?? false,
    assessmentPassed: account?.certified ?? false,
    eligible: account?.eligible ?? false,
  };
}
