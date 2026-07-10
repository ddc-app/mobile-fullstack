import { ArrowLeft, BarChart2, FileText, LayoutDashboard, PlusCircle } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';

import { Logo } from '../components/ui';

const NAV = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/post-slot', icon: PlusCircle, label: 'Post a Slot' },
  { to: '/admin/questions', icon: FileText, label: 'Student Questions' },
  { to: '/admin/pipeline', icon: BarChart2, label: 'Talent Pipeline' },
];

export function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-gray-200 bg-white px-4 py-6 md:flex">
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
        <Link
          to="/app"
          className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-500 hover:bg-gray-50"
        >
          <ArrowLeft size={16} />
          Back to student app
        </Link>
      </aside>

      <div className="fixed inset-x-0 top-0 z-20 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 md:hidden">
        <Logo />
        <Link to="/app" className="text-sm font-semibold text-blue-600">
          Student app
        </Link>
      </div>

      <main className="min-w-0 flex-1 px-4 pt-20 pb-12 md:ml-64 md:px-10 md:pt-10">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
