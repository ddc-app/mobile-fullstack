/**
 * Local stores for the two features that still have no backend: the
 * notification bell and the shift-day check-in flow. Everything else —
 * applications, shifts, the mentor portal, questions — lives on the server.
 * The fake seeded students/shifts that used to populate demo portals are
 * gone; these stores start empty.
 */
import { SHIFTS, type Shift } from './shifts';
import { createStore } from './store';

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// ── Notifications ───────────────────────────────────────────────────────────

export interface AppNotification {
  id: string;
  /** Which portal shows it (single demo persona per role). */
  audience: 'student' | 'mentor';
  title: string;
  body?: string;
  /** Route to open when tapped. */
  to?: string;
  at: string;
  read: boolean;
}

const notificationsStore = createStore<AppNotification[]>('shadow360-notifications', () => []);

export const useNotifications = notificationsStore.use;

export function markAllNotificationsRead(audience: AppNotification['audience']) {
  notificationsStore.set((list) =>
    list.map((n) => (n.audience === audience ? { ...n, read: true } : n)),
  );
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

/** Local twin of a shift if the store has one — no first-shift fallback. */
export function findLocalShift(id: string | undefined): LiveShift | undefined {
  return shiftsStore.get().find((s) => s.id === id);
}

// ── Applications (student applies → admin decides → mentor sees roster) ─────

/**
 * Short-answer questions on the application form — a few honest sentences
 * instead of a formal statement of purpose.
 */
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

export interface ShiftApplication {
  id: string;
  shiftId: string;
  studentName: string;
  initials: string;
  color: string;
  grade: string;
  school: string;
  certified: boolean;
  // 'awaiting_consent' is server-only (a minor approved without valid parent
  // consent on file); local writes never produce it, the /me overlay does.
  status: 'pending' | 'approved' | 'awaiting_consent' | 'declined' | 'missed' | 'canceled';
  appliedAt: string;
  /** Short-answer application responses (shown to admin and mentor). */
  answers?: ApplicationAnswer[];
  /** Shift-day lifecycle: student checks in, reflects, completes; mentor verifies. */
  checkedInAt?: string;
  reflection?: string;
  completedAt?: string;
  hours?: number;
  hoursVerified?: boolean;
  mentorFeedback?: string;
}

const applicationsStore = createStore<ShiftApplication[]>('shadow360-applications-v4', () => []);

export const useApplications = applicationsStore.use;

/** Hours a shift is worth, by experience tier (longitudinal counts one visit). */
export function hoursForShift(shift: { experience: string }): number {
  return shift.experience === 'standard' ? 8 : 4;
}

/**
 * Check-in is a local-only feature, but applications themselves now live on
 * the server — so the first shift-day action creates the local row it needs
 * (keyed by the caller's row id, `srv-<serverAppId>` for server applications).
 */
export function checkInFromRow(row: ShiftApplication) {
  const stamp = new Date().toISOString();
  applicationsStore.set((list) =>
    list.some((a) => a.id === row.id)
      ? list.map((a) => (a.id === row.id ? { ...a, checkedInAt: stamp } : a))
      : [
          {
            id: row.id,
            shiftId: row.shiftId,
            studentName: row.studentName,
            initials: row.initials,
            color: row.color,
            grade: row.grade,
            school: row.school,
            certified: row.certified,
            status: row.status,
            appliedAt: row.appliedAt,
            answers: row.answers,
            checkedInAt: stamp,
          },
          ...list,
        ],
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
