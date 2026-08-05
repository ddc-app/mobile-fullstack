/**
 * Sign-in identity + the bits of the profile the consent flow depends on:
 * date of birth (which decides minor status) and the parent/guardian contact
 * the consent packet is emailed to.
 *
 * Native stand-in for the website's `/me` payload (website/src/lib/user.ts +
 * api.ts). There is no backend wired into the app yet, so the account screen,
 * signup, onboarding and edit-profile all read and write this store instead;
 * swapping it for real API calls later is a change in one file.
 *
 * Same shape as constants/auth-store.ts: a createStore() singleton with a
 * `use` hook and plain setter functions.
 */
import { createStore } from '@/constants/store';

export interface Account {
  email: string;
  /** ISO `YYYY-MM-DD`, or '' before signup collects it. */
  dob: string;
  parentName: string;
  parentEmail: string;
  /** Applying to shifts stays locked until the emailed link is opened. */
  emailVerified: boolean;
}

const accountStore = createStore<Account>('shadow360-account', () => ({
  email: 'ananeah.dhanamjay@syossetschools.org',
  dob: '2009-09-14',
  parentName: '',
  parentEmail: '',
  emailVerified: false,
}));

export const useAccount = accountStore.use;
export const getAccount = accountStore.get;

export function updateAccount(patch: Partial<Account>) {
  accountStore.set((a) => ({ ...a, ...patch }));
}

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

/** Under 18 on the date of birth captured at signup. Unknown DOB → not a minor,
 *  the same default the server uses before a profile exists. */
export function isMinor(dobISO: string): boolean {
  const age = ageFrom(dobISO);
  return !Number.isNaN(age) && age < 18;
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
