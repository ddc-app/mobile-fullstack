/**
 * The live student program world: shifts, applications, notifications.
 * Student-scoped native mirror of website/src/lib/program.ts (the website
 * additionally has the mentor/admin sides; the app is student-only).
 */
import { SHIFTS, type Shift } from '@/constants/shifts';
import { createStore } from '@/constants/store';

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** The demo student persona (until real auth exists). */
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

// ── Shifts (live) ───────────────────────────────────────────────────────────

export interface LiveShift extends Shift {
  mentorId: string;
  status: 'open' | 'closed';
}

const shiftsStore = createStore<LiveShift[]>('shadow360-live-shifts', () =>
  SHIFTS.map((s) => ({ ...s, mentorId: slug(s.mentor), status: 'open' as const })),
);

export const useLiveShifts = shiftsStore.use;

export function liveShiftById(id: string | undefined): LiveShift {
  const all = shiftsStore.get();
  return all.find((s) => s.id === id) ?? all[0];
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

const applicationsStore = createStore<ShiftApplication[]>('shadow360-applications-v4', () => [
  {
    id: 'app-mine-1',
    shiftId: 'endoscopy-observation-jericho',
    status: 'approved',
    appliedAt: 'Jul 10',
    answers: [
      { q: 'Why this shift?', a: 'I want to see the procedure side of GI, not just office visits, and this is the only endoscopy shift open.' },
      { q: 'What do you hope to see or learn?', a: 'How the team keeps a scope procedure safe and calm for the patient.' },
      { q: 'Any healthcare exposure so far?', a: 'I volunteered at a community health fair and finished all nine Academy modules.' },
    ],
  },
  {
    id: 'app-mine-2',
    shiftId: 'longitudinal-gi-lake-success',
    status: 'pending',
    appliedAt: 'Jul 14',
    answers: [
      { q: 'Why this shift?', a: 'I want to see the same patients more than once, continuity of care is the part of medicine I am most curious about.' },
      { q: 'What do you hope to see or learn?', a: 'How treatment plans change between visits.' },
      { q: 'Any healthcare exposure so far?', a: 'One endoscopy observation shift coming up, plus the Academy.' },
    ],
  },
]);

export const useApplications = applicationsStore.use;

export function submitApplication(shiftId: string, answers: ApplicationAnswer[]) {
  applicationsStore.set((list) => {
    if (list.some((a) => a.shiftId === shiftId)) return list;
    return [
      {
        id: `app-${Date.now()}`,
        shiftId,
        status: 'pending' as const,
        appliedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        answers,
      },
      ...list,
    ];
  });
}

/** Hours a shift is worth, by experience tier (longitudinal counts one visit). */
export function hoursForShift(shift: LiveShift): number {
  return shift.experience === 'standard' ? 8 : 4;
}

export function checkInApplication(id: string) {
  applicationsStore.set((list) =>
    list.map((a) => (a.id === id ? { ...a, checkedInAt: new Date().toISOString() } : a)),
  );
}

/** Student wraps the shift: reflection saved, hours logged pending mentor verification. */
export function completeApplication(id: string, reflection: string, hours: number) {
  applicationsStore.set((list) =>
    list.map((a) =>
      a.id === id
        ? { ...a, reflection, hours, completedAt: new Date().toISOString(), hoursVerified: false }
        : a,
    ),
  );
}
