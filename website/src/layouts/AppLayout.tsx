import {
  BookOpen,
  Calendar,
  ClipboardList,
  Compass,
  Home,
  MessageCircle,
  User,
  Users,
} from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';

import { Av, Logo } from '../components/ui';
import { STUDENT } from '../lib/data';

const NAV = [
  { to: '/app', icon: Home, label: 'Home', end: true },
  { to: '/app/learn', icon: BookOpen, label: 'Learn' },
  { to: '/app/explore', icon: Compass, label: 'Explore' },
  { to: '/app/advisor', icon: MessageCircle, label: 'AI Advisor' },
  { to: '/app/mentors', icon: Users, label: 'Mentors' },
  { to: '/app/schedule', icon: Calendar, label: 'Schedule' },
  { to: '/app/applications', icon: ClipboardList, label: 'Applications' },
  { to: '/app/profile', icon: User, label: 'Profile' },
];

export function AppLayout() {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-gray-200 bg-white px-4 py-6 md:flex">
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
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                  isActive ? 'bg-blue-50 text-blue-600' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <button
          type="button"
          onClick={() => navigate('/app/profile')}
          className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3 text-left hover:bg-gray-100"
        >
          <Av initials={STUDENT.initials} size="sm" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold text-gray-900">{STUDENT.name}</span>
            <span className="block text-xs text-gray-500">{STUDENT.grade}</span>
          </span>
        </button>
      </aside>

      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-20 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 md:hidden">
        <Logo />
        <nav className="flex gap-1">
          {NAV.slice(0, 4).map(({ to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `rounded-lg p-2 ${isActive ? 'bg-blue-50 text-blue-600' : 'text-gray-400'}`
              }
            >
              <Icon size={20} />
            </NavLink>
          ))}
        </nav>
      </div>

      <main className="min-w-0 flex-1 px-4 pt-20 pb-12 md:ml-64 md:px-10 md:pt-10">
        <div className="mx-auto max-w-5xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
