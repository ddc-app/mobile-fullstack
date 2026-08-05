/**
 * The logged-in student's applications, server-first.
 *
 * GET /me/applications is the record. The local store contributes only:
 *  - shift-day state (check-in / reflection / completion), which has no
 *    backend and is keyed to rows by id (`srv-<serverAppId>` for server rows),
 *  - legacy rows from before the dual-write was removed (matched by shift),
 *    so nothing a user could already see disappears.
 *
 * While the server list is loading, the local rows render as before — the
 * page fills in rather than flashing empty.
 */
import { useEffect, useState } from 'react';

import { getMyApplications, getShifts, type ApiShift, type MyApplication } from './api';
import { findLocalShift, useApplications, type ShiftApplication } from './program';
import { useUser } from './user';

/** Display facts about the shift a row belongs to (server-first, local twin fills gaps). */
export interface RowShift {
  title: string;
  practice: string;
  location: string;
  mentor: string;
  mentorRole: string;
  day: string;
  date: string;
  block: string;
  experience: string;
  /** The days the student picked (site shifts), sorted. Empty on one-offs. */
  requestedDates: string[];
}

export interface MyAppRow extends ShiftApplication {
  /** Numeric backend id when the row exists server-side (reflections need it). */
  serverAppId: number | null;
  /** Latest consent-packet status, when one was sent. */
  consentPacket: string | null;
  shift: RowShift;
}

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

function rowShift(
  slug: string,
  server: MyApplication['shift'] | undefined,
  listed: ApiShift | undefined,
): RowShift {
  const local = findLocalShift(slug);
  return {
    title: server?.title ?? listed?.title ?? local?.title ?? 'Shift',
    practice: listed?.practice ?? local?.practice ?? '',
    location: server?.location ?? listed?.location ?? local?.location ?? '',
    mentor: listed?.mentor ?? local?.mentor ?? '',
    mentorRole: listed?.mentor_role ?? local?.mentorRole ?? '',
    day: server?.day ?? listed?.day ?? local?.day ?? '',
    date: server?.date ?? listed?.date ?? local?.date ?? 'TBD',
    block: server?.block ?? listed?.block ?? local?.block ?? 'morning',
    experience: listed?.experience ?? local?.experience ?? 'intro',
    requestedDates: server?.requested_dates ?? [],
  };
}

export function useMyApps(): MyAppRow[] {
  const user = useUser();
  const localApps = useApplications();
  const [server, setServer] = useState<MyApplication[] | null>(null);
  const [listed, setListed] = useState<ApiShift[]>([]);

  useEffect(() => {
    getMyApplications().then(setServer).catch(() => {});
    // Open-shift list enriches rows with mentor/practice (absent for past shifts).
    getShifts().then(setListed).catch(() => {});
  }, []);

  const mine = localApps.filter((a) => a.studentName === user?.name);

  if (server === null) {
    // Server list still loading (or unreachable): legacy behavior.
    return mine.map((a) => ({
      ...a,
      serverAppId: null,
      consentPacket: null,
      shift: rowShift(a.shiftId, undefined, undefined),
    }));
  }

  const bySlug = new Map(listed.map((s) => [s.id, s]));
  const matchedLocalIds = new Set<string>();

  // Canceled rows stay VISIBLE: when an admin retires a slot, the student
  // should see "Canceled" in My Requests, not watch their request vanish.
  const rows: MyAppRow[] = server
    .map((a) => {
      const local =
        mine.find((l) => l.id === `srv-${a.id}`) ?? mine.find((l) => l.shiftId === a.shift.id);
      if (local) matchedLocalIds.add(local.id);
      return {
        id: local?.id ?? `srv-${a.id}`,
        serverAppId: a.id,
        consentPacket: a.consent_packet ?? null,
        shiftId: a.shift.id,
        studentName: user?.name ?? '',
        initials: user?.initials ?? '?',
        color: 'bg-blue-600',
        grade: user?.grade ?? '',
        school: user?.school ?? '',
        certified: user?.certified ?? false,
        // The server's verdict, always — including awaiting_consent.
        status: a.status as ShiftApplication['status'],
        appliedAt: fmtDate(a.applied_at),
        answers: local?.answers,
        checkedInAt: local?.checkedInAt,
        reflection: local?.reflection ?? a.reflection ?? undefined,
        completedAt: local?.completedAt,
        hours: local?.hours ?? a.hours_verified ?? undefined,
        hoursVerified: local?.hoursVerified ?? a.hours_verified != null,
        mentorFeedback: local?.mentorFeedback,
        shift: rowShift(a.shift.id, a.shift, bySlug.get(a.shift.id)),
      };
    });

  // Legacy local-only rows (pre-integration applies with no server booking).
  for (const a of mine) {
    if (!matchedLocalIds.has(a.id)) {
      rows.push({
        ...a,
        serverAppId: null,
        consentPacket: null,
        shift: rowShift(a.shiftId, undefined, bySlug.get(a.shiftId)),
      });
    }
  }
  return rows;
}
