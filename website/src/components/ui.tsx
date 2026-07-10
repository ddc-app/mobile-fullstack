import { Star } from 'lucide-react';
import type { PropsWithChildren, ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function Logo({ dark }: { dark?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
        <Star size={18} className="fill-white text-white" />
      </span>
      <span className={`text-lg font-extrabold ${dark ? 'text-white' : 'text-gray-900'}`}>
        MediPropel
      </span>
    </Link>
  );
}

export function Av({
  initials,
  color = 'bg-blue-600',
  size = 'md',
}: {
  initials: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  const sizes = {
    sm: 'h-9 w-9 text-xs',
    md: 'h-11 w-11 text-sm',
    lg: 'h-14 w-14 text-base',
    xl: 'h-20 w-20 text-xl',
  };
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full font-bold text-white ${color} ${sizes[size]}`}
    >
      {initials}
    </span>
  );
}

const tagTones = {
  gray: 'bg-gray-100 text-gray-500',
  blue: 'bg-blue-50 text-blue-600',
  green: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-orange-50 text-amber-600',
  red: 'bg-red-50 text-red-600',
} as const;

export type TagTone = keyof typeof tagTones;

export function Tag({ label, tone = 'gray' }: { label: string; tone?: TagTone }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${tagTones[tone]}`}
    >
      {label}
    </span>
  );
}

export function Card({ className = '', children }: PropsWithChildren<{ className?: string }>) {
  return (
    <div className={`rounded-2xl border border-gray-100 bg-white p-5 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

export function SectionLabel({ children }: PropsWithChildren) {
  return (
    <p className="mb-2 text-xs font-extrabold tracking-widest text-gray-400 uppercase">{children}</p>
  );
}

export function PageTitle({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">{title}</h1>
        {sub && <p className="mt-1 text-sm text-gray-500">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function ProgressBar({ pct, color = 'bg-blue-600' }: { pct: number; color?: string }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
      <div className={`h-2 rounded-full ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

const btnVariants = {
  primary: 'bg-blue-600 text-white hover:bg-blue-700',
  secondary: 'border-2 border-gray-200 bg-white text-gray-700 hover:border-gray-300',
  ghost: 'text-blue-600 hover:bg-blue-50',
  danger: 'bg-red-50 text-red-600 hover:bg-red-100',
  success: 'bg-emerald-500 text-white hover:bg-emerald-600',
} as const;

export function Btn({
  label,
  onClick,
  to,
  variant = 'primary',
  className = '',
}: {
  label: string;
  onClick?: () => void;
  to?: string;
  variant?: keyof typeof btnVariants;
  className?: string;
}) {
  const cls = `inline-flex cursor-pointer items-center justify-center rounded-2xl px-5 py-3 text-sm font-bold transition-colors ${btnVariants[variant]} ${className}`;
  if (to) {
    return (
      <Link to={to} className={cls}>
        {label}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {label}
    </button>
  );
}

export function Field({
  label,
  type = 'text',
  placeholder,
  defaultValue,
}: {
  label: string;
  type?: string;
  placeholder?: string;
  defaultValue?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-bold tracking-wider text-gray-500 uppercase">{label}</span>
      <input
        type={type}
        placeholder={placeholder ?? label}
        defaultValue={defaultValue}
        className="rounded-xl bg-gray-100 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
      />
    </label>
  );
}

export function statusTone(status: string): TagTone {
  switch (status) {
    case 'Approved':
    case 'Confirmed':
      return 'green';
    case 'Pending':
    case 'In Progress':
      return 'amber';
    case 'Declined':
      return 'red';
    case 'New':
      return 'blue';
    default:
      return 'gray';
  }
}
