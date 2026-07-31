/**
 * The logged-in student's applications from the local demo store, with each
 * row's status overlaid by the backend's verdict (matched by shift). Real
 * approvals/declines flow into Home, Schedule, and the shift-day screens
 * regardless of which browser the admin decided in.
 */
import { useEffect, useState } from 'react';

import { getMyApplications } from './api';
import { useApplications, type ShiftApplication } from './program';
import { useUser } from './user';

export function useMyApps(): ShiftApplication[] {
  const user = useUser();
  const [serverStatus, setServerStatus] = useState<Record<string, string>>({});

  useEffect(() => {
    getMyApplications()
      .then((list) => {
        const byShift: Record<string, string> = {};
        for (const a of list) byShift[a.shift.id] = a.status;
        setServerStatus(byShift);
      })
      .catch(() => {});
  }, []);

  return useApplications()
    .filter((a) => a.studentName === user?.name)
    .map((a) => {
      const remote = serverStatus[a.shiftId];
      const known: ShiftApplication['status'][] = ['pending', 'approved', 'awaiting_consent', 'declined'];
      return known.includes(remote as ShiftApplication['status'])
        ? { ...a, status: remote as ShiftApplication['status'] }
        : a;
    });
}
