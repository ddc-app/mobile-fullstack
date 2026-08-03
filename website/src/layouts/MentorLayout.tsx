import {
  BadgeCheck,
  Bell,
  CalendarDays,
  FileEdit,
  LogOut,
  MessageCircle,
  UserRound,
  Users,
} from 'lucide-react';
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';

import { ThemeToggle } from '../components/ThemeToggle';
import { Av, Logo } from '../components/ui';
import { getToken, serverLogout } from '../lib/api';
import { useNotifications } from '../lib/program';
import { clearRole } from '../lib/session';
import { clearUser, useUser } from '../lib/user';

const NAV = [
  { to: '/mentor', icon: CalendarDays, label: 'My Shifts', end: true },
  { to: '/mentor/applicants', icon: Users, label: 'Applicants' },
  { to: '/mentor/students', icon: BadgeCheck, label: 'My Students' },
  { to: '/mentor/requests', icon: FileEdit, label: 'Requests' },
  { to: '/mentor/questions', icon: MessageCircle, label: 'Questions' },
  { to: '/mentor/notifications', icon: Bell, label: 'Notifications' },
  { to: '/mentor/profile', icon: UserRound, label: 'My Profile' },
];

export function MentorLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useUser();
  const unread = useNotifications().filter((n) => n.audience === 'mentor' && !n.read).length;

  // Mentor logins are real accounts now.
  if (!getToken()) return <Navigate to="/login" replace />;

  return (
    <div className="flex min-h-screen bg-canvas dark:bg-slate-950">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-6 md:flex">
        <div className="px-2">
          <Logo />
          <span className="mt-1 ml-11 block text-xs font-bold tracking-widest text-teal-600 uppercase dark:text-teal-400">
            Mentor
          </span>
        </div>
        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {NAV.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-400 shadow-sm shadow-teal-500/5'
                    : 'text-gray-500 dark:text-slate-400 hover:translate-x-0.5 hover:bg-gray-50 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
              {to === '/mentor/notifications' && unread > 0 && (
                <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-teal-600 px-1.5 text-[10px] font-bold text-white">
                  {unread}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="mb-2 flex justify-end">
          <ThemeToggle />
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
          <Av initials={user?.initials ?? 'M'} size="sm" color="bg-teal-600" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold text-gray-900 dark:text-slate-100">
              {user?.name ?? 'Mentor'}
            </span>
            <span className="block text-xs text-gray-500 dark:text-slate-400">{user?.email ?? ''}</span>
          </span>
          <button
            type="button"
            aria-label="Log out"
            onClick={() => {
              void serverLogout();
              clearUser();
              clearRole();
              navigate('/login');
            }}
            className="cursor-pointer rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
          >
            <LogOut size={15} />
          </button>
        </div>
      </aside>

      <div className="fixed inset-x-0 top-0 z-20 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 md:hidden dark:border-slate-700 dark:bg-slate-900">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <span className="text-xs font-bold tracking-widest text-teal-600 uppercase dark:text-teal-400">
            Mentor
          </span>
        </div>
      </div>

      <main className="min-w-0 flex-1 px-4 pt-20 pb-12 md:ml-64 md:px-10 md:pt-10">
        <div className="mx-auto mb-6 max-w-5xl rounded-2xl border border-teal-200 bg-teal-50/60 px-4 py-3 dark:border-teal-900/60 dark:bg-teal-950/20">
          <p className="text-sm text-teal-900 dark:text-teal-200">
            <span className="font-bold">Demo preview.</span> Your login is real, but this portal
            still shows sample students and shifts while the mentor experience is being built —
            real applications don't appear here yet.
          </p>
        </div>
        <div key={location.pathname} className="animate-enter mx-auto max-w-5xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
