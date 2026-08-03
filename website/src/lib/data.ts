/** Shared mock data, mirroring the Figma prototype and the mobile app. */
import {
  BarChart3,
  HeartPulse,
  Microscope,
  MonitorCog,
  Stethoscope,
  type LucideIcon,
} from 'lucide-react';

export type TrackId = 'doctor' | 'nurse' | 'technician' | 'it' | 'data';

export interface Track {
  id: TrackId;
  name: string;
  desc: string;
  icon: LucideIcon;
  /** Tailwind classes */
  text: string;
  bg: string;
  solid: string;
}

export const TRACKS: Track[] = [
  {
    id: 'doctor',
    name: 'Doctor',
    desc: 'Physician & pre-med path',
    icon: Stethoscope,
    text: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-950/40',
    solid: 'bg-blue-600',
  },
  {
    id: 'nurse',
    name: 'Nurse',
    desc: 'RN, BSN & NP paths',
    icon: HeartPulse,
    text: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    solid: 'bg-emerald-500',
  },
  {
    id: 'technician',
    name: 'Technician',
    desc: 'Lab, imaging & EMT paths',
    icon: Microscope,
    text: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-orange-50 dark:bg-orange-950/40',
    solid: 'bg-amber-500',
  },
  {
    id: 'it',
    name: 'Health IT',
    desc: 'EHR systems, support & security',
    icon: MonitorCog,
    text: 'text-violet-600 dark:text-violet-400',
    bg: 'bg-violet-50 dark:bg-violet-950/40',
    solid: 'bg-violet-500',
  },
  {
    id: 'data',
    name: 'Health Data',
    desc: 'Analytics, coding & informatics',
    icon: BarChart3,
    text: 'text-pink-600 dark:text-pink-400',
    bg: 'bg-pink-50 dark:bg-pink-950/40',
    solid: 'bg-pink-500',
  },
];

export function trackById(id: TrackId): Track {
  return TRACKS.find((t) => t.id === id)!;
}
