import {
  BarChart3,
  HeartPulse,
  Microscope,
  MonitorCog,
  Stethoscope,
  type LucideIcon,
} from 'lucide-react-native';

export type TrackId = 'doctor' | 'nurse' | 'technician' | 'it' | 'data';

export interface Track {
  id: TrackId;
  name: string;
  desc: string;
  icon: LucideIcon;
  /** Tailwind classes, matching website/src/lib/data.ts. */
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

/** lucide-react-native icons take a `color` prop, not a className. */
export const TRACK_HEX: Record<TrackId, string> = {
  doctor: '#2563eb',
  nurse: '#059669',
  technician: '#d97706',
  it: '#7c3aed',
  data: '#db2777',
};

export type LessonBadge = 'New' | 'In Progress' | 'Locked';

export interface TrackLesson {
  id: string;
  title: string;
  sub: string;
  track: TrackId;
  badge: LessonBadge;
}

export const TRACK_LESSONS: TrackLesson[] = [
  // Doctor
  { id: 'doc-1', title: 'Intro to Emergency Care', sub: 'Module 1', track: 'doctor', badge: 'New' },
  { id: 'doc-2', title: 'Vital Signs 101', sub: 'Module 2', track: 'doctor', badge: 'In Progress' },
  { id: 'doc-3', title: 'Patient Communication', sub: 'Module 3', track: 'doctor', badge: 'Locked' },
  { id: 'doc-4', title: 'Medical Ethics', sub: 'Module 4', track: 'doctor', badge: 'Locked' },
  // Nurse
  { id: 'nur-1', title: 'Fundamentals of Nursing Care', sub: 'Module 1', track: 'nurse', badge: 'New' },
  { id: 'nur-2', title: 'Patient Safety & Hygiene', sub: 'Module 2', track: 'nurse', badge: 'Locked' },
  { id: 'nur-3', title: 'Medication Basics', sub: 'Module 3', track: 'nurse', badge: 'Locked' },
  { id: 'nur-4', title: 'Intro to Pediatric Nursing', sub: 'Module 4', track: 'nurse', badge: 'Locked' },
  // Technician
  { id: 'tec-1', title: 'Lab Safety Essentials', sub: 'Module 1', track: 'technician', badge: 'New' },
  { id: 'tec-2', title: 'Specimen Collection Basics', sub: 'Module 2', track: 'technician', badge: 'Locked' },
  { id: 'tec-3', title: 'Imaging & X-Ray Fundamentals', sub: 'Module 3', track: 'technician', badge: 'Locked' },
  { id: 'tec-4', title: 'EKG Fundamentals', sub: 'Module 4', track: 'technician', badge: 'Locked' },
  // Health IT
  { id: 'it-1', title: 'Intro to Health IT', sub: 'Module 1', track: 'it', badge: 'New' },
  { id: 'it-2', title: 'EHR Systems 101', sub: 'Module 2', track: 'it', badge: 'Locked' },
  { id: 'it-3', title: 'HIPAA & Data Privacy', sub: 'Module 3', track: 'it', badge: 'Locked' },
  { id: 'it-4', title: 'Healthcare Cybersecurity Basics', sub: 'Module 4', track: 'it', badge: 'Locked' },
  // Health Data
  { id: 'dat-1', title: 'Intro to Health Data', sub: 'Module 1', track: 'data', badge: 'New' },
  { id: 'dat-2', title: 'Medical Coding Basics', sub: 'Module 2', track: 'data', badge: 'Locked' },
  { id: 'dat-3', title: 'Spreadsheets for Health Data', sub: 'Module 3', track: 'data', badge: 'Locked' },
  { id: 'dat-4', title: 'Intro to Clinical Analytics', sub: 'Module 4', track: 'data', badge: 'Locked' },
];

export function trackById(id: TrackId): Track {
  return TRACKS.find((t) => t.id === id)!;
}
