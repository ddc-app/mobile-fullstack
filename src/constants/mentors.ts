/**
 * Mentor directory — a session cache over GET /mentors/directory.
 *
 * The real roster (name, credential, practice, site — no contact details;
 * emails are admin-only), fetched once and shared by the directory list, the
 * mentor profile, and the ask-a-question flow. Mirrors the rule in
 * website/src/pages/Mentors.tsx: everything shown is a fact the program
 * actually holds about a mentor. No invented years-of-experience, mentee
 * counts, ratings, or quotes — these are real clinicians.
 */
import { useEffect, useState } from 'react';

import { ApiError, getMentorDirectory, type DirectoryMentor } from '@/lib/api';

export type { DirectoryMentor };

let cached: DirectoryMentor[] | null = null;
let loadError: string | null = null;
let inflight: Promise<DirectoryMentor[] | null> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());

/** Fetch the roster once; every later call reuses the cache. */
export function loadMentorDirectory(): Promise<DirectoryMentor[] | null> {
  if (cached) return Promise.resolve(cached);
  inflight ??= getMentorDirectory()
    .then((mentors) => {
      cached = mentors;
      loadError = null;
      emit();
      return mentors as DirectoryMentor[] | null;
    })
    .catch((e) => {
      loadError =
        e instanceof ApiError && e.status === 401
          ? 'Log in to see the mentor directory.'
          : 'Could not load mentors — check your connection.';
      emit();
      return null;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

/** Synchronous cache lookup (undefined until the roster has loaded). */
export function mentorBySlug(slug: string | undefined): DirectoryMentor | undefined {
  return cached?.find((m) => m.id === slug);
}

/** The roster, loading it on first use. `mentors` is null while loading. */
export function useMentorDirectory(): {
  mentors: DirectoryMentor[] | null;
  error: string | null;
  retry: () => void;
} {
  const [, force] = useState(0);
  useEffect(() => {
    const listener = () => force((n) => n + 1);
    listeners.add(listener);
    if (!cached) void loadMentorDirectory();
    return () => {
      listeners.delete(listener);
    };
  }, []);
  return {
    mentors: cached,
    error: loadError,
    retry: () => {
      loadError = null;
      emit();
      void loadMentorDirectory();
    },
  };
}

// ── Presentation helpers (ported from website/src/pages/Mentors.tsx) ────────

/** Initials from a full name, skipping the "Dr." honorific. */
export const mentorInitials = (name: string) =>
  name
    .replace(/^Dr\.?\s+/i, '')
    .split(/[\s,]+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase() || '?';

/** Stable per-mentor color so a card looks the same on every visit. */
const PALETTE = [
  { solid: 'bg-blue-600', text: 'text-blue-600 dark:text-blue-400' },
  { solid: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400' },
  { solid: 'bg-violet-500', text: 'text-violet-600 dark:text-violet-400' },
  { solid: 'bg-amber-500', text: 'text-amber-600 dark:text-amber-400' },
  { solid: 'bg-rose-500', text: 'text-rose-600 dark:text-rose-400' },
  { solid: 'bg-cyan-500', text: 'text-cyan-600 dark:text-cyan-400' },
];

export function mentorColor(slug: string): { solid: string; text: string } {
  let hash = 0;
  for (const ch of slug) hash = (hash * 31 + ch.charCodeAt(0)) % 997;
  return PALETTE[hash % PALETTE.length];
}

/** "MD" -> "Physician" etc., so a student isn't left decoding initials. */
const CREDENTIAL_LABEL: Record<string, string> = {
  MD: 'Physician',
  DO: 'Physician (DO)',
  PA: 'Physician Assistant',
  NP: 'Nurse Practitioner',
  RN: 'Registered Nurse',
};
export const describeRole = (role: string) => CREDENTIAL_LABEL[role.toUpperCase()] ?? role;
