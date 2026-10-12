import {
  ArrowLeft,
  BarChart2,
  CalendarDays,
  ClipboardCheck,
  FileText,
  Inbox,
  LayoutDashboard,
  PlusCircle,
  Users,
} from 'lucide-react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';

import { ThemeToggle } from '../components/ThemeToggle';
import { Logo } from '../components/ui';

const NAV = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/applications', icon: ClipboardCheck, label: 'Applications' },
  { to: '/admin/schedule', icon: CalendarDays, label: 'Schedule' },
  { to: '/admin/approvals', icon: Inbox, label: 'Approvals' },
  { to: '/admin/mentors', icon: Users, label: 'Mentors' },
  { to: '/admin/slots', icon: PlusCircle, label: 'Edit Slots' },
  { to: '/admin/questions', icon: FileText, label: 'Student Questions' },
  { to: '/admin/pipeline', icon: BarChart2, label: 'Talent Pipeline' },
];

export function AdminLayout() {
  const location = useLocation();
  return (
    <div className="flex min-h-screen bg-canvas dark:bg-slate-950">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-6 md:flex">
        <div className="px-2">
          <Logo />
          <span className="mt-1 ml-11 block text-xs font-bold tracking-widest text-amber-500 uppercase">
            Admin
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
                    ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 shadow-sm shadow-blue-500/5'
                    : 'text-gray-500 dark:text-slate-400 hover:translate-x-0.5 hover:bg-gray-50 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mb-1 flex justify-end">
          <ThemeToggle />
        </div>
        <Link
          to="/app"
          className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800"
        >
          <ArrowLeft size={16} />
          Back to student app
        </Link>
      </aside>

      <div className="fixed inset-x-0 top-0 z-20 flex items-center justify-between border-b border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 md:hidden">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link to="/app" className="text-sm font-semibold text-blue-600 dark:text-blue-400">
            Student app
          </Link>
        </div>
      </div>

      <main className="min-w-0 flex-1 px-4 pt-20 pb-12 md:ml-64 md:px-10 md:pt-10">
        <div key={location.pathname} className="animate-enter mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
