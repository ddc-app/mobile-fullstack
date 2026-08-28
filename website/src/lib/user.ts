/**
 * The logged-in user, loaded once from GET /me and cached for the session.
 * Replaces the hardcoded STUDENT persona everywhere identity is shown.
 */
import { useEffect, useState } from 'react';

import { getMe, getToken } from './api';

export interface AppUser {
  id: number;
  name: string;
  initials: string;
  email: string;
  role: string; // student | admin
  school: string;
  grade: string; // display label, e.g. "11th Grade" or "Year 2"
  // Server-computed eligibility (the authoritative flags).
  certified: boolean;
  modulesComplete: boolean;
  eligible: boolean;
  emailVerified: boolean;
  /** Tracks picked during onboarding (empty for accounts that skipped it). */
  tracks: string[];
}

let cached: AppUser | null = null;
let inflight: Promise<AppUser | null> | null = null;
const listeners = new Set<(u: AppUser | null) => void>();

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

export function loadUser(): Promise<AppUser | null> {
  if (cached) return Promise.resolve(cached);
  if (!getToken()) return Promise.resolve(null);
  inflight ??= getMe()
    .then((me) => {
      cached = {
        id: me.user.id,
        name: me.user.full_name,
        initials: initialsOf(me.user.full_name),
        email: me.user.email,
        role: me.user.role,
        school: me.profile?.school ?? '',
        grade: gradeLabel(me.profile?.education_level, me.profile?.grade_or_year),
        certified: me.eligibility.certified,
        modulesComplete: me.eligibility.modules_complete,
        eligible: me.eligibility.eligible,
        emailVerified: me.user.email_verified,
        tracks: me.onboarding?.tracks ?? [],
      };
      listeners.forEach((fn) => fn(cached));
      return cached;
    })
    .catch(() => null)
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

/** Synchronous cache access for non-React code (may be null before first load). */
export function currentUser(): AppUser | null {
  return cached;
}

/** Call on login/logout so a different account doesn't see stale identity. */
export function clearUser(): void {
  cached = null;
  listeners.forEach((fn) => fn(null));
}

/** The logged-in user, or null while loading / logged out. */
export function useUser(): AppUser | null {
  const [user, setUser] = useState<AppUser | null>(cached);
  useEffect(() => {
    const fn = (u: AppUser | null) => setUser(u);
    listeners.add(fn);
    if (!cached) void loadUser();
    return () => {
      listeners.delete(fn);
    };
  }, []);
  return user;
}
