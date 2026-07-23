/**
 * The live program world shared by students, mentors, and admins:
 * shifts, applications, and mentor change requests — all persisted in
 * localStorage stores so the three roles' actions actually affect each other.
 * Demo-grade; the backend replaces this layer with real APIs.
 */
import { STUDENT } from './data';
import { SHIFTS, type Shift } from './shifts';
import { createStore } from './store';

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// ── Personas (until real auth exists) ───────────────────────────────────────

/** The mentor the demo "logs in" as. Owns three of the seeded shifts. */
export const CURRENT_MENTOR = {
  id: 'dr-preeti-mehta',
  name: 'Dr. Preeti Mehta',
  role: 'Gastroenterologist',
  practice: 'Digestive Disease Care',
};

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

function notify(audience: AppNotification['audience'], title: string, body?: string, to?: string) {
  notificationsStore.set((list) => [
    {
      id: `n-${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
      audience,
      title,
      body,
      to,
      at: new Date().toISOString(),
      read: false,
    },
    ...list,
  ]);
}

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

/** Admin-side direct shift creation (Post a Slot). */
export function adminCreateShift(
  fields: Pick<Shift, 'title' | 'day' | 'block' | 'date' | 'spots' | 'about' | 'experience' | 'location'> & {
    mentor: string;
    mentorRole: string;
  },
) {
  shiftsStore.set((shifts) => [
    ...shifts,
    {
      ...fields,
      id: `${slug(fields.title)}-${Date.now() % 10000}`,
      practice: 'Digestive Disease Care',
      mentorId: slug(fields.mentor),
      status: 'open',
    },
  ]);
}

// ── Change requests (mentor proposes → admin approves) ──────────────────────

export type ChangeRequestType = 'create' | 'edit' | 'cancel';

export interface ChangeRequest {
  id: string;
  type: ChangeRequestType;
  mentorId: string;
  mentorName: string;
  /** Target shift for edit/cancel. */
  shiftId?: string;
  shiftTitle?: string;
  /** Proposed field changes (edit) or the new shift's fields (create). */
  proposal: Partial<Pick<Shift, 'title' | 'day' | 'block' | 'date' | 'spots' | 'about'>>;
  note: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNote?: string;
  createdAt: string;
}

const requestsStore = createStore<ChangeRequest[]>('shadow360-change-requests', () => []);

export const useChangeRequests = requestsStore.use;

export function submitChangeRequest(
  input: Omit<ChangeRequest, 'id' | 'status' | 'createdAt' | 'mentorId' | 'mentorName'>,
) {
  requestsStore.set((list) => [
    {
      ...input,
      id: `cr-${Date.now()}`,
      mentorId: CURRENT_MENTOR.id,
      mentorName: CURRENT_MENTOR.name,
      status: 'pending',
      createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    },
    ...list,
  ]);
}

/** Approve applies the change to the live shifts, then marks the request. */
export function resolveChangeRequest(id: string, approve: boolean, adminNote?: string) {
  const request = requestsStore.get().find((r) => r.id === id);
  if (!request || request.status !== 'pending') return;

  if (approve) {
    if (request.type === 'edit' && request.shiftId) {
      shiftsStore.set((shifts) =>
        shifts.map((s) => (s.id === request.shiftId ? { ...s, ...request.proposal } : s)),
      );
    } else if (request.type === 'cancel' && request.shiftId) {
      shiftsStore.set((shifts) =>
        shifts.map((s) => (s.id === request.shiftId ? { ...s, status: 'closed' as const } : s)),
      );
    } else if (request.type === 'create') {
      const p = request.proposal;
      shiftsStore.set((shifts) => [
        ...shifts,
        {
          id: `${slug(p.title ?? 'new-shift')}-${Date.now() % 10000}`,
          title: p.title ?? 'New shift',
          practice: CURRENT_MENTOR.practice,
          location: 'Lake Success, NY',
          mentor: request.mentorName,
          mentorRole: CURRENT_MENTOR.role,
          experience: 'intro',
          day: p.day ?? 'Mon',
          block: p.block ?? 'morning',
          date: p.date ?? 'TBD',
          spots: p.spots ?? 1,
          about: p.about ?? '',
          mentorId: request.mentorId,
          status: 'open',
        },
      ]);
    }
  }

  requestsStore.set((list) =>
    list.map((r) =>
      r.id === id ? { ...r, status: approve ? 'approved' : 'rejected', adminNote } : r,
    ),
  );

  // Tell the mentor how it went.
  const label =
    request.type === 'create'
      ? `propose "${request.proposal.title ?? 'a new shift'}"`
      : `${request.type} "${request.shiftTitle}"`;
  notify(
    'mentor',
    approve ? 'Request approved' : 'Request rejected',
    `Your request to ${label} was ${approve ? 'approved and applied' : 'rejected'}.${adminNote ? ` Admin: "${adminNote}"` : ''}`,
    '/mentor/requests',
  );

  // Tell affected students when an approved change touches their shift.
  if (approve && request.shiftId && (request.type === 'edit' || request.type === 'cancel')) {
    const affected = applicationsStore
      .get()
      .some(
        (a) =>
          a.shiftId === request.shiftId &&
          a.studentName === STUDENT.name &&
          a.status !== 'declined',
      );
    if (affected) {
      notify(
        'student',
        request.type === 'cancel' ? 'Shift cancelled' : 'Schedule change',
        request.type === 'cancel'
          ? `${request.shiftTitle} was cancelled. Check Explore for other openings, we'll help you rebook.`
          : `${request.shiftTitle} was updated. Double-check the day and time on your schedule.`,
        request.type === 'cancel' ? '/app/explore' : '/app/schedule',
      );
    }
  }
}

// ── Applications (student applies → admin decides → mentor sees roster) ─────

export interface ShiftApplication {
  id: string;
  shiftId: string;
  studentName: string;
  initials: string;
  color: string;
  grade: string;
  school: string;
  certified: boolean;
  status: 'pending' | 'approved' | 'declined';
  appliedAt: string;
  /** Shift-day lifecycle: student checks in, reflects, completes; mentor verifies. */
  checkedInAt?: string;
  reflection?: string;
  completedAt?: string;
  hours?: number;
  hoursVerified?: boolean;
  mentorFeedback?: string;
}

const applicationsStore = createStore<ShiftApplication[]>('shadow360-applications-v3', () => [
  {
    id: 'app-mine-1',
    shiftId: 'endoscopy-observation-jericho',
    studentName: 'Ananeah Dhanamjay',
    initials: 'AD',
    color: 'bg-blue-600',
    grade: '11th Grade',
    school: 'Syosset High School',
    certified: true,
    status: 'approved',
    appliedAt: 'Jul 10',
  },
  {
    id: 'app-mine-2',
    shiftId: 'longitudinal-gi-lake-success',
    studentName: 'Ananeah Dhanamjay',
    initials: 'AD',
    color: 'bg-blue-600',
    grade: '11th Grade',
    school: 'Syosset High School',
    certified: true,
    status: 'pending',
    appliedAt: 'Jul 14',
  },
  {
    id: 'app-1',
    shiftId: 'gi-clinic-lake-success',
    studentName: 'Stella Cho',
    initials: 'SC',
    color: 'bg-emerald-500',
    grade: '11th Grade',
    school: 'Westside High',
    certified: true,
    status: 'approved',
    appliedAt: 'Jul 12',
    checkedInAt: '2026-07-21T12:00:00.000Z',
    completedAt: '2026-07-21T16:00:00.000Z',
    hours: 4,
    hoursVerified: false,
    reflection:
      'I was surprised how much of the visit is listening. Dr. Mehta asked short questions and let patients talk, and the plan almost wrote itself. I also got to see how the MA and front desk keep the day moving.',
  },
  {
    id: 'app-2',
    shiftId: 'gi-clinic-lake-success',
    studentName: 'Elvis Coy',
    initials: 'EC',
    color: 'bg-amber-500',
    grade: '12th Grade',
    school: 'Syosset High School',
    certified: true,
    status: 'pending',
    appliedAt: 'Jul 14',
  },
  {
    id: 'app-3',
    shiftId: 'full-clinic-day-nhp',
    studentName: 'Vincent Eloy',
    initials: 'VE',
    color: 'bg-violet-500',
    grade: '10th Grade',
    school: 'Westside High',
    certified: true,
    status: 'pending',
    appliedAt: 'Jul 15',
  },
  {
    id: 'app-4',
    shiftId: 'nursing-full-day-babylon',
    studentName: 'Emma Medina',
    initials: 'EM',
    color: 'bg-pink-500',
    grade: '11th Grade',
    school: 'Syosset High School',
    certified: false,
    status: 'pending',
    appliedAt: 'Jul 15',
  },
]);

export const useApplications = applicationsStore.use;

export function submitApplication(shiftId: string, student: { name: string; initials: string; school: string; grade: string }) {
  applicationsStore.set((list) => {
    if (list.some((a) => a.shiftId === shiftId && a.studentName === student.name)) return list;
    return [
      {
        id: `app-${Date.now()}`,
        shiftId,
        studentName: student.name,
        initials: student.initials,
        color: 'bg-blue-600',
        grade: student.grade,
        school: student.school,
        certified: true,
        status: 'pending',
        appliedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      },
      ...list,
    ];
  });
}

export function setApplicationStatus(id: string, status: ShiftApplication['status']) {
  const app = applicationsStore.get().find((a) => a.id === id);
  applicationsStore.set((list) => list.map((a) => (a.id === id ? { ...a, status } : a)));

  if (app && app.studentName === STUDENT.name && (status === 'approved' || status === 'declined')) {
    const shift = liveShiftById(app.shiftId);
    if (status === 'approved') {
      notify(
        'student',
        'Application approved 🎉',
        `You're confirmed for ${shift.title} on ${shift.day}, ${shift.date}. See you there!`,
        '/app/schedule',
      );
    } else {
      notify(
        'student',
        'Application update',
        `Your application for ${shift.title} wasn't approved this time. More shifts open every week.`,
        '/app/explore',
      );
    }
  }
}

export function applicationById(id: string | undefined): ShiftApplication | undefined {
  return applicationsStore.get().find((a) => a.id === id);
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

/** Mentor attests the shift happened: hours become verified, feedback lands on the portfolio. */
export function verifyHours(id: string, hours: number, feedback: string) {
  const app = applicationsStore.get().find((a) => a.id === id);
  applicationsStore.set((list) =>
    list.map((a) =>
      a.id === id ? { ...a, hours, hoursVerified: true, mentorFeedback: feedback || undefined } : a,
    ),
  );

  if (app && app.studentName === STUDENT.name) {
    const shift = liveShiftById(app.shiftId);
    notify(
      'student',
      `${hours} hours verified ✅`,
      `${shift.mentor} verified your ${shift.title} shift.${feedback ? ` Their note: "${feedback}"` : ''} It's on your portfolio now.`,
      '/app/portfolio',
    );
  }
}
