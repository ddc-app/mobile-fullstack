/**
 * The logged-in student, loaded once from GET /me and cached for the session —
 * the native mirror of website/src/lib/user.ts, kept under the store name the
 * screens already import.
 *
 * Identity, verification state, parent/guardian contact and the SERVER-computed
 * flags all come from here: `minor` is `me.profile.is_minor` (never derived
 * from a local DOB), and `certified` / `modulesComplete` / `eligible` are the
 * authoritative eligibility bits screens should gate on.
 *
 * Lifecycle: `loadAccount()` fetches once and dedupes concurrent callers;
 * `clearAccount()` drops the cache (call on login/logout so a different user
 * never sees stale identity); `primeAccount(me)` replaces the cache from an
 * endpoint that already returned the fresh /me payload (PUT /me/profile,
 * POST /me/onboarding) so no refetch is needed. Mounted `useAccount()` hooks
 * re-load themselves after a clear while a session still exists.
 */
import { useEffect, useState } from 'react';

import { setLoggedIn } from '@/constants/auth-store';
import {
  authReady,
  getMe,
  getToken,
  onSessionDead,
  serverLogout,
  type FocusCode,
  type Me,
  type TrackCode,
} from '@/lib/api';

export interface Account {
  id: number;
  name: string;
  initials: string;
  email: string;
  role: string; // student | mentor | admin
  school: string;
  grade: string; // display label, e.g. "11th Grade" or "College Second Year"
  /** Raw values behind `grade` — what the edit form round-trips. */
  educationLevel: string;
  gradeOrYear: number | null;
  emailVerified: boolean;
  /** Server-computed from DOB — drives the parent/guardian steps. */
  minor: boolean;
  /** Where consent packets are addressed (minors; '' when unset). */
  parentName: string;
  parentEmail: string;
  // Server-computed eligibility (the authoritative flags).
  certified: boolean;
  modulesComplete: boolean;
  eligible: boolean;
  /** False until the signup questionnaire was submitted. */
  onboardingCompleted: boolean;
  /** Tracks picked during onboarding (empty for accounts that skipped it). */
  tracks: string[];
}

let cached: Account | null = null;
let inflight: Promise<Account | null> | null = null;
const listeners = new Set<(a: Account | null) => void>();

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase() || '?';

const COLLEGE_YEARS = ['First Year', 'Second Year', 'Third Year', 'Fourth Year', 'Fifth Year'];

function gradeLabel(level: string | null | undefined, n: number | null | undefined): string {
  if (!n) return '';
  if (level === 'undergraduate') return `College ${COLLEGE_YEARS[n - 1] ?? `Year ${n}`}`;
  const suffix = n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th';
  return `${n}${suffix} Grade`;
}

function toAccount(me: Me): Account {
  return {
    id: me.user.id,
    name: me.user.full_name,
    initials: initialsOf(me.user.full_name),
    email: me.user.email,
    role: me.user.role,
    school: me.profile?.school ?? '',
    grade: gradeLabel(me.profile?.education_level, me.profile?.grade_or_year),
    educationLevel: me.profile?.education_level ?? '',
    gradeOrYear: me.profile?.grade_or_year ?? null,
    emailVerified: me.user.email_verified,
    minor: me.profile?.is_minor ?? false,
    parentName: me.profile?.parent_name ?? '',
    parentEmail: me.profile?.parent_email ?? '',
    certified: me.eligibility.certified,
    modulesComplete: me.eligibility.modules_complete,
    eligible: me.eligibility.eligible,
    onboardingCompleted: me.onboarding.completed,
    tracks: me.onboarding?.tracks ?? [],
  };
}

/** Fetch /me once and cache it; concurrent callers share the in-flight request. */
export function loadAccount(): Promise<Account | null> {
  if (cached) return Promise.resolve(cached);
  inflight ??= (async () => {
    try {
      // A cold launch may still be reading the saved session off disk.
      await authReady();
      if (!getToken()) return null;
      cached = toAccount(await getMe());
      listeners.forEach((fn) => fn(cached));
      return cached;
    } catch {
      return null;
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

/** Synchronous cache access for non-React code (null before the first load). */
export function currentAccount(): Account | null {
  return cached;
}

/** Replace the cache from an endpoint that already returned the fresh /me. */
export function primeAccount(me: Me): void {
  cached = toAccount(me);
  listeners.forEach((fn) => fn(cached));
}

/** Call on login/logout so a different account never sees stale identity. */
export function clearAccount(): void {
  cached = null;
  listeners.forEach((fn) => fn(null));
}

// A dead session (refresh token spent or revoked) must also drop the identity.
onSessionDead(clearAccount);

/** The logged-in account, or null while loading / logged out. */
export function useAccount(): Account | null {
  const [account, setAccount] = useState<Account | null>(cached);
  useEffect(() => {
    const fn = (a: Account | null) => {
      setAccount(a);
      // Cache cleared but the session lives (profile edit, email change):
      // re-load so screens still on the stack don't keep a null identity.
      if (!a && getToken()) void loadAccount();
    };
    listeners.add(fn);
    if (cached) setAccount(cached);
    else void loadAccount();
    return () => {
      listeners.delete(fn);
    };
  }, []);
  return account;
}

/** Server-computed minor flag (pass an account when you already hold one). */
export function isMinor(account?: Account | null): boolean {
  return (account ?? cached)?.minor ?? false;
}

/** Revoke the session server-side, then drop identity and the launch flag. */
export async function logout(): Promise<void> {
  await serverLogout();
  clearAccount();
  setLoggedIn(false);
}

// ── Onboarding draft ────────────────────────────────────────────────────────
// The step screens are separate routes, so the picks must survive the pushes;
// a module-level draft is the whole mechanism. step-3 submits it to the server.

export const onboardingDraft: { tracks: TrackCode[]; focus: FocusCode | null } = {
  tracks: [],
  focus: null,
};

export function resetOnboardingDraft(): void {
  onboardingDraft.tracks = [];
  onboardingDraft.focus = null;
}

// ── Signup date helpers ─────────────────────────────────────────────────────
// Client-side pre-checks only (the under-13 gate before the request is sent).
// Minor status itself always comes from the server's `is_minor`.

/** Age in whole years as of today. Mirrors Auth.tsx's `ageFrom`. */
export function ageFrom(dobISO: string): number {
  const dob = new Date(`${dobISO}T00:00:00`);
  if (Number.isNaN(dob.getTime())) return NaN;
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const beforeBirthday =
    now.getMonth() < dob.getMonth() ||
    (now.getMonth() === dob.getMonth() && now.getDate() < dob.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}

/** True when the three signup date fields make a real calendar date. */
export function isRealDate(y: string, m: string, d: string): boolean {
  const yy = Number(y);
  const mm = Number(m);
  const dd = Number(d);
  if (y.length !== 4 || !yy || !mm || !dd) return false;
  if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return false;
  const date = new Date(yy, mm - 1, dd);
  return date.getFullYear() === yy && date.getMonth() === mm - 1 && date.getDate() === dd;
}

/** `YYYY-MM-DD` from the three signup fields (no validation — call isRealDate). */
export function toISODate(y: string, m: string, d: string): string {
  return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
}
