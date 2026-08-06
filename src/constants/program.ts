/**
 * The live student program world: shifts, applications, notifications.
 * Student-scoped native mirror of website/src/lib/program.ts (the website
 * additionally has the mentor/admin sides; the app is student-only).
 *
 * Shifts and applications are SERVER data now (GET /shifts, GET
 * /me/applications), held in module-level caches so `liveShiftById` stays
 * synchronous for every screen that already calls it. The only local state
 * left is the shift-day overlay (check-in / reflection / completion), which
 * has no backend yet and rides on top of the server rows by application id.
 */
import { useEffect, useState } from 'react';

import {
  applyToShift,
  getMyApplications,
  getShifts,
  type ApiShift,
  type ApiSite,
  type MyApplication,
} from '@/lib/api';
import { SHIFTS, type DayCode, type ExperienceId, type Shift, type TimeBlockId } from '@/constants/shifts';
import { createStore } from '@/constants/store';

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** The demo student persona (kept only for screens not yet wired to /me). */
export const STUDENT = {
  name: 'Ananeah Dhanamjay',
  initials: 'AD',
  school: 'Syosset High School',
  grade: '11th Grade',
  streak: '5d',
};

// ── Notifications ───────────────────────────────────────────────────────────

export interface AppNotification {
  id: string;
  title: string;
  body?: string;
  /** Route to open when tapped. */
  to?: string;
  at: string;
  read: boolean;
}

const notificationsStore = createStore<AppNotification[]>('shadow360-notifications', () => [
  {
    id: 'n-welcome',
    title: 'Welcome to shadow360 🎉',
    body: 'Approvals, schedule changes, and verified hours will land here. Start with the Readiness Academy.',
    to: '/(tabs)/learn',
    at: new Date().toISOString(),
    read: false,
  },
]);

export const useNotifications = notificationsStore.use;

export function markAllNotificationsRead() {
  notificationsStore.set((list) => list.map((n) => ({ ...n, read: true })));
}

// ── Demo helpers ────────────────────────────────────────────────────────────

/**
 * Demo shortcut: marks all nine Academy modules complete and the assessment
 * passed, so reviewers can reach the post-certification experience without
 * doing the full curriculum.
 */
export function demoCertify(
  markModulesComplete: (ids: string[]) => void,
  setDemoResult: (r: {
    pct: number;
    correct: number;
    total: number;
    passed: boolean;
    date: string;
    perModule: Record<string, { correct: number; total: number }>;
  }) => void,
) {
  markModulesComplete(['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9']);
  setDemoResult({
    pct: 92,
    correct: 46,
    total: 50,
    passed: true,
    date: new Date().toISOString(),
    perModule: {},
  });
}

// ── Server-cache plumbing ───────────────────────────────────────────────────

/** 'loading' until the first response, then 'ready'; 'error' only when a load
 *  failed AND there is nothing cached to show. */
export type ServerLoad = 'loading' | 'ready' | 'error';

const serverListeners = new Set<() => void>();
const emitServer = () => serverListeners.forEach((l) => l());

/** Subscribe this component to the shifts/applications caches. */
function useServerData(): void {
  const [, force] = useState(0);
  useEffect(() => {
    const listener = () => force((n) => n + 1);
    serverListeners.add(listener);
    return () => {
      serverListeners.delete(listener);
    };
  }, []);
}

// ── Shifts (live) ───────────────────────────────────────────────────────────

export interface LiveShift extends Shift {
  mentorId: string;
  /** 'open' = the server says it isn't full. */
  status: 'open' | 'closed';
  // Server extras, carried for richer display. Local fallbacks fill neutral
  // values so pre-integration consumers keep working unchanged.
  site: ApiSite | null;
  availableFrom: string | null;
  availableUntil: string | null;
  /** On a site shift `spots` is the per-day count, not the whole window. */
  spotsPerDay: boolean;
  nextDate: string | null;
  bookingOpenThrough: string | null;
  isFull: boolean;
  /** The whole-offering headcount cap — separate from and smaller than
   *  per-day seats, and permanent for this offering once reached (unlike a
   *  date filling up, which may reopen). */
  studentsEnrolled: number;
  studentsMax: number;
  /** Real ISO date for one-off shifts; `date` is display text. */
  shiftDate: string | null;
  recommended: boolean;
}

const NO_SERVER_EXTRAS = {
  site: null,
  availableFrom: null,
  availableUntil: null,
  spotsPerDay: false,
  nextDate: null,
  bookingOpenThrough: null,
  isFull: false,
  studentsEnrolled: 0,
  studentsMax: 0,
  shiftDate: null,
  recommended: false,
} as const;

/** Map a backend shift onto the UI shape (spots = spots remaining), same as
 *  the website's toShift. */
function toLiveShift(s: ApiShift): LiveShift {
  return {
    id: s.id,
    title: s.title,
    practice: s.practice ?? '',
    location: s.location ?? '',
    mentor: s.mentor ?? '',
    mentorRole: s.mentor_role ?? '',
    experience: (s.experience ?? 'intro') as ExperienceId,
    day: (s.day ?? 'Mon') as DayCode,
    block: (s.block ?? 'morning') as TimeBlockId,
    date: s.date ?? 'TBD',
    spots: s.spots_remaining,
    about: s.about,
    mentorId: slug(s.mentor ?? ''),
    status: s.is_full ? 'closed' : 'open',
    site: s.site,
    availableFrom: s.available_from,
    availableUntil: s.available_until,
    spotsPerDay: s.spots_are_per_day,
    nextDate: s.next_available_date,
    bookingOpenThrough: s.booking_open_through,
    isFull: s.is_full,
    studentsEnrolled: s.students_enrolled,
    studentsMax: s.students_max,
    shiftDate: s.shift_date,
    recommended: s.recommended,
  };
}

let shiftsCache: LiveShift[] | null = null;
let shiftsFailed = false;
let shiftsInFlight: Promise<void> | null = null;

/** Re-fetch the published shift list (deduped while a fetch is in flight).
 *  Never rejects: a failure only flips the load state. */
export function refreshShifts(): Promise<void> {
  shiftsInFlight ??= (async () => {
    try {
      const list = await getShifts();
      shiftsCache = list.map(toLiveShift);
      shiftsFailed = false;
    } catch {
      // Keep any stale cache; screens show the error only when there's nothing.
      shiftsFailed = true;
    } finally {
      shiftsInFlight = null;
      emitServer();
    }
  })();
  return shiftsInFlight;
}

function ensureShifts(): void {
  if (shiftsCache === null && !shiftsFailed) void refreshShifts();
}

export function useLiveShifts(): LiveShift[] {
  useServerData();
  useEffect(ensureShifts, []);
  return shiftsCache ?? [];
}

export function useShiftsLoad(): ServerLoad {
  useServerData();
  useEffect(ensureShifts, []);
  if (shiftsCache !== null) return 'ready';
  return shiftsFailed ? 'error' : 'loading';
}

/**
 * Synchronous lookup, resolution order:
 *  1. the live server list;
 *  2. the embedded shift facts on one of the student's own applications
 *     (a booked shift that has since left the open list must still render);
 *  3. the legacy local catalog, first entry as the final never-undefined
 *     fallback — the pre-integration contract older screens rely on.
 */
export function liveShiftById(id: string | undefined): LiveShift {
  const live = shiftsCache?.find((s) => s.id === id);
  if (live) return live;

  const fromApp = appsCache?.find((a) => a.shift.id === id)?.shift;
  if (fromApp) {
    return {
      id: fromApp.id,
      title: fromApp.title,
      practice: '',
      location: fromApp.location ?? '',
      mentor: '',
      mentorRole: '',
      experience: 'intro',
      day: (fromApp.day ?? 'Mon') as DayCode,
      block: (fromApp.block ?? 'morning') as TimeBlockId,
      date: fromApp.date ?? 'TBD',
      spots: 0,
      about: '',
      mentorId: '',
      ...NO_SERVER_EXTRAS,
      status: 'closed',
      isFull: true,
    };
  }

  const local = SHIFTS.find((s) => s.id === id) ?? SHIFTS[0];
  return { ...local, mentorId: slug(local.mentor), status: 'open', ...NO_SERVER_EXTRAS };
}

// ── Applications ────────────────────────────────────────────────────────────

/** Short-answer questions on the application form, instead of a formal SOP. */
export const APPLICATION_QUESTIONS = [
  {
    id: 'why',
    label: 'Why this shift?',
    hint: 'What made you pick this one in particular?',
    required: true,
  },
  {
    id: 'learn',
    label: 'What do you hope to see or learn?',
    hint: 'A procedure, a role, how the team works, anything specific.',
    required: true,
  },
  {
    id: 'exposure',
    label: 'Any healthcare exposure so far?',
    hint: '"None yet" is a perfectly good answer, this just helps your mentor meet you where you are.',
    required: true,
  },
  {
    id: 'notes',
    label: 'Anything we should know? (optional)',
    hint: 'Accommodations, allergies, scheduling notes, or questions for the team.',
    required: false,
  },
] as const;

export interface ApplicationAnswer {
  q: string;
  a: string;
}

/** Server-side booking states, mirrored from the website's api.ts. */
export type ApplicationStatus =
  | 'pending'
  | 'approved'
  | 'awaiting_consent'
  | 'declined'
  | 'canceled'
  | 'missed';

/** Student-facing wording for application states. `awaiting_consent` is a
 *  state, not a task — the parent signs from their own inbox, so the wording
 *  must not imply there's something here to click. */
export const APPLICATION_STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  approved: 'Approved',
  awaiting_consent: 'Approved — waiting on parent consent',
  declined: 'Declined',
  canceled: 'Canceled',
  missed: 'Missed',
};

/** Student-facing wording for consent-packet states. */
export const PACKET_STATUS_LABEL: Record<string, string> = {
  sent: 'Consent packet emailed to your parent',
  viewed: 'Your parent has opened the packet',
  partially_signed: 'Signatures in progress',
  completed: 'All signatures in',
  declined: 'Your parent declined — the program will follow up',
  voided: 'Packet withdrawn',
  expired: 'Packet expired — ask the program to resend',
};

export interface ShiftApplication {
  id: string;
  shiftId: string;
  status: ApplicationStatus;
  appliedAt: string;
  /** The specific days the student picked (ISO), sorted. Empty on one-offs. */
  requestedDates?: string[];
  /** Latest consent-packet state, or undefined when no packet was sent. */
  consentPacket?: string;
  answers?: ApplicationAnswer[];
  /** Shift-day lifecycle: check in, reflect, complete; mentor verifies later. */
  checkedInAt?: string;
  reflection?: string;
  completedAt?: string;
  hours?: number;
  hoursVerified?: boolean;
  mentorFeedback?: string;
}

/** Local-only shift-day state (no backend yet), keyed by application id. */
interface ShiftDayState {
  checkedInAt?: string;
  reflection?: string;
  completedAt?: string;
  hours?: number;
  hoursVerified?: boolean;
}

const shiftDayStore = createStore<Record<string, ShiftDayState>>(
  'shadow360-shift-days-v1',
  () => ({}),
);

let appsCache: MyApplication[] | null = null;
let appsFailed = false;
let appsInFlight: Promise<void> | null = null;

/** Re-fetch the student's applications (deduped in flight; never rejects). */
export function refreshApplications(): Promise<void> {
  appsInFlight ??= (async () => {
    try {
      appsCache = await getMyApplications();
      appsFailed = false;
    } catch {
      appsFailed = true;
    } finally {
      appsInFlight = null;
      emitServer();
    }
  })();
  return appsInFlight;
}

function ensureApplications(): void {
  if (appsCache === null && !appsFailed) void refreshApplications();
}

const fmtAppliedAt = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

function toApplication(a: MyApplication, local: ShiftDayState | undefined): ShiftApplication {
  return {
    id: String(a.id),
    shiftId: a.shift.id,
    // The server's verdict, always — including awaiting_consent.
    status: a.status as ApplicationStatus,
    appliedAt: fmtAppliedAt(a.applied_at),
    requestedDates: a.shift.requested_dates,
    consentPacket: a.consent_packet ?? undefined,
    checkedInAt: local?.checkedInAt,
    reflection: local?.reflection ?? a.reflection ?? undefined,
    completedAt: local?.completedAt,
    hours: local?.hours ?? a.hours_verified ?? undefined,
    hoursVerified: a.hours_verified != null,
  };
}

export function useApplications(): ShiftApplication[] {
  useServerData();
  const local = shiftDayStore.use();
  useEffect(ensureApplications, []);
  return (appsCache ?? []).map((a) => toApplication(a, local[String(a.id)]));
}

export function useApplicationsLoad(): ServerLoad {
  useServerData();
  useEffect(ensureApplications, []);
  if (appsCache !== null) return 'ready';
  return appsFailed ? 'error' : 'loading';
}

/**
 * Submit an application to the server-gated endpoint (which re-checks
 * eligibility, load caps, and date availability), then refresh My Requests.
 *
 * Throws ApiError upward on rejection — the apply screen shows the server's
 * own 409/422 message and clears stale picked dates.
 */
export async function submitApplication(
  shiftId: string,
  answers: ApplicationAnswer[],
  dates: string[],
): Promise<void> {
  const body: { dates?: string[]; answers?: ApplicationAnswer[] } = {};
  if (dates.length) body.dates = dates;
  if (answers.length) body.answers = answers;
  await applyToShift(shiftId, body);
  // The apply succeeded — a refresh hiccup must not read as a failed
  // application (refreshApplications never rejects). Await any fetch that was
  // already in flight first, so a stale concurrent response can't satisfy the
  // post-apply refresh.
  if (appsInFlight) await appsInFlight;
  await refreshApplications();
}

/** Hours a shift is worth, by experience tier (longitudinal counts one visit). */
export function hoursForShift(shift: LiveShift): number {
  return shift.experience === 'standard' ? 8 : 4;
}

export function checkInApplication(id: string) {
  shiftDayStore.set((m) => ({ ...m, [id]: { ...m[id], checkedInAt: new Date().toISOString() } }));
}

/** Student wraps the shift: reflection saved, hours logged pending mentor verification. */
export function completeApplication(id: string, reflection: string, hours: number) {
  shiftDayStore.set((m) => ({
    ...m,
    [id]: {
      ...m[id],
      reflection,
      hours,
      completedAt: new Date().toISOString(),
      hoursVerified: false,
    },
  }));
}
