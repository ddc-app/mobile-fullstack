import {
  BarChart3,
  HeartPulse,
  Microscope,
  MonitorCog,
  Stethoscope,
  type LucideIcon,
} from 'lucide-react-native';

import { Palette as C } from '@/constants/design';

export type TrackId = 'doctor' | 'nurse' | 'technician' | 'it' | 'data';

export interface Track {
  id: TrackId;
  name: string;
  desc: string;
  icon: LucideIcon;
  color: string;
  bg: string;
}

export const TRACKS: Track[] = [
  {
    id: 'doctor',
    name: 'Doctor',
    desc: 'Physician & pre-med path',
    icon: Stethoscope,
    color: C.primary,
    bg: C.primaryLight,
  },
  {
    id: 'nurse',
    name: 'Nurse',
    desc: 'RN, BSN & NP paths',
    icon: HeartPulse,
    color: C.green,
    bg: C.greenLight,
  },
  {
    id: 'technician',
    name: 'Technician',
    desc: 'Lab, imaging & EMT paths',
    icon: Microscope,
    color: C.amber,
    bg: C.amberLight,
  },
  {
    id: 'it',
    name: 'Health IT',
    desc: 'EHR systems, support & security',
    icon: MonitorCog,
    color: C.purple,
    bg: '#F5F3FF',
  },
  {
    id: 'data',
    name: 'Health Data',
    desc: 'Analytics, coding & informatics',
    icon: BarChart3,
    color: C.pink,
    bg: '#FDF2F8',
  },
];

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
