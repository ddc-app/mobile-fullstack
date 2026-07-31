import {
  Bell,
  BookOpen,
  Calendar,
  ClipboardList,
  Compass,
  Home,
  LogOut,
  MessageCircle,
  User,
  Users,
} from 'lucide-react';
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';

import { ThemeToggle } from '../components/ThemeToggle';
import { Av, Logo } from '../components/ui';
import { getToken, serverLogout } from '../lib/api';
import { useNotifications } from '../lib/program';
import { clearUser, useUser } from '../lib/user';

const NAV = [
  { to: '/app', icon: Home, label: 'Home', end: true },
  { to: '/app/learn', icon: BookOpen, label: 'Learn' },
  { to: '/app/explore', icon: Compass, label: 'Explore' },
  { to: '/app/advisor', icon: MessageCircle, label: 'AI Advisor' },
  { to: '/app/mentors', icon: Users, label: 'Mentors' },
  { to: '/app/schedule', icon: Calendar, label: 'Schedule' },
  { to: '/app/applications', icon: ClipboardList, label: 'Applications' },
  { to: '/app/notifications', icon: Bell, label: 'Notifications' },
  { to: '/app/profile', icon: User, label: 'Profile' },
];

export function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const unread = useNotifications().filter((n) => n.audience === 'student' && !n.read).length;
  const user = useUser();

  // The student app requires a real login.
  if (!getToken()) return <Navigate to="/login" replace />;

  const logout = () => {
    void serverLogout(); // best-effort server-side revocation
    clearUser();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-canvas dark:bg-slate-950">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-6 md:flex">
        <div className="px-2">
          <Logo />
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
                    ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 shadow-sm shadow-blue-500/5'
                    : 'text-gray-500 dark:text-slate-400 hover:translate-x-0.5 hover:bg-gray-50 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
              {to === '/app/notifications' && unread > 0 && (
                <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-[10px] font-bold text-white">
                  {unread}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="mb-2 flex items-center justify-between">
          <button
            type="button"
            onClick={logout}
            title="Log out"
            className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-gray-400 hover:bg-gray-50 hover:text-gray-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-300"
          >
            <LogOut size={14} /> Log out
          </button>
          <ThemeToggle />
        </div>
        <button
          type="button"
          onClick={() => navigate('/app/profile')}
          className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/50 p-3 text-left hover:bg-gray-100 dark:hover:bg-slate-700"
        >
          <Av initials={user?.initials ?? '…'} size="sm" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold text-gray-900 dark:text-slate-100">
              {user?.name ?? 'Loading…'}
            </span>
            <span className="block text-xs text-gray-500 dark:text-slate-400">
              {user?.grade || user?.email || ''}
            </span>
          </span>
        </button>
      </aside>

      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-20 flex items-center justify-between border-b border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 md:hidden">
        <Logo />
        <nav className="flex items-center gap-1">
          <ThemeToggle />
          {NAV.slice(0, 4).map(({ to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `rounded-lg p-2 ${isActive ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400' : 'text-gray-400 dark:text-slate-500'}`
              }
            >
              <Icon size={20} />
            </NavLink>
          ))}
        </nav>
      </div>

      <main className="min-w-0 flex-1 px-4 pt-20 pb-12 md:ml-64 md:px-10 md:pt-10">
        <div key={location.pathname} className="animate-enter mx-auto max-w-5xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
