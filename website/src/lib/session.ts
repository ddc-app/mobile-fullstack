/**
 * Mock role session for the demo. One login, three roles; the backend will
 * replace this with real auth. Routes are intentionally NOT hard-gated yet so
 * review links keep working without an account.
 */
import { useEffect, useState } from 'react';

export type Role = 'student' | 'mentor' | 'admin';

const ROLE_KEY = 'shadow360-role';

export const ROLE_HOME: Record<Role, string> = {
  student: '/app',
  mentor: '/mentor',
  admin: '/admin',
};

export function getRole(): Role | null {
  const r = localStorage.getItem(ROLE_KEY);
  return r === 'student' || r === 'mentor' || r === 'admin' ? r : null;
}

export function setRole(role: Role) {
  localStorage.setItem(ROLE_KEY, role);
  window.dispatchEvent(new Event('shadow360-role-change'));
}

export function clearRole() {
  localStorage.removeItem(ROLE_KEY);
  window.dispatchEvent(new Event('shadow360-role-change'));
}

export function useSession() {
  const [role, set] = useState<Role | null>(() => getRole());
  useEffect(() => {
    const sync = () => set(getRole());
    window.addEventListener('shadow360-role-change', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('shadow360-role-change', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  return role;
}
