import type { PropsWithChildren, ReactNode } from 'react';
import { Link } from 'react-router-dom';

/** `lg` is for the site header, where the logo is the brand rather than a
 *  wayfinding label. The app and mentor/admin sidebars stay at `md` — they sit
 *  in fixed-height bars and a taller mark would push their nav around. */
export function Logo({ dark, size = 'md' }: { dark?: boolean; size?: 'md' | 'lg' }) {
  const lg = size === 'lg';
  return (
    <Link to="/" className={`flex shrink-0 items-center ${lg ? 'gap-2.5' : 'gap-2'}`}>
      <span
        className={`flex shrink-0 items-center justify-center bg-white ${
          lg
            ? 'h-9 w-9 rounded-xl p-1 lg:h-12 lg:w-12 lg:rounded-2xl lg:p-1.5'
            : 'h-9 w-9 rounded-xl p-1'
        }`}
      >
        <img src="/logo-mark.png" alt="shadow360" className="h-full w-full object-contain" />
      </span>
      <span
        className={`font-display font-extrabold tracking-tight ${lg ? 'text-lg lg:text-2xl' : 'text-lg'} ${dark ? 'text-white' : 'text-gray-900 dark:text-slate-100'}`}
      >
        shadow360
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
  gray: 'bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-400',
  blue: 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400',
  green: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400',
  amber: 'bg-orange-50 dark:bg-orange-950/40 text-amber-600 dark:text-amber-400',
  red: 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400',
  orange: 'bg-orange-100 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400',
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
    <div className={`rounded-2xl border border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

export function SectionLabel({ children }: PropsWithChildren) {
  return (
    <p className="mb-2 text-xs font-extrabold tracking-widest text-gray-400 dark:text-slate-500 uppercase">{children}</p>
  );
}

export function PageTitle({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 dark:text-slate-100">
          {title}
        </h1>
        {sub && <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function ProgressBar({ pct, color = 'bg-blue-600' }: { pct: number; color?: string }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-slate-700">
      <div className={`h-2 rounded-full ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

const btnVariants = {
  primary: 'bg-blue-600 text-white hover:bg-blue-700',
  secondary: 'border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-700 dark:text-slate-300 hover:border-gray-300 dark:hover:border-slate-500',
  ghost: 'text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40',
  danger: 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40',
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
  const cls = `inline-flex cursor-pointer items-center justify-center rounded-2xl px-5 py-3 text-sm font-bold transition-all duration-200 hover:-translate-y-px active:translate-y-0 active:scale-[0.99] ${btnVariants[variant]} ${className}`;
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
  value,
  onChange,
  name,
}: {
  label: string;
  type?: string;
  placeholder?: string;
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  name?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase">{label}</span>
      <input
        type={type}
        name={name}
        placeholder={placeholder ?? label}
        defaultValue={defaultValue}
        value={value}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        className="rounded-xl bg-gray-100 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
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
    case 'Approved — waiting on parent consent':
      return 'amber';
    case 'Declined':
    case 'Missed':
      return 'red';
    case 'Completed':
      return 'orange';
    case 'New':
      return 'blue';
    default:
      return 'gray';
  }
}
