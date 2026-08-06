/**
 * Shadowing shifts for the Explore page.
 *
 * ── EDIT HERE ──
 * The shifts below are placeholders. When the real schedule arrives, edit the
 * `SHIFTS` array (and locations/mentors), the Explore page, recommendations,
 * and detail pages all render from this file.
 */
import { useEffect, useState } from 'react';

// Explicit .ts extension so Node can load this file directly (seed pipeline).
import { putAvailability } from './api.ts';

// ── Schedule vocabulary ─────────────────────────────────────────────────────

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
export type DayCode = (typeof DAYS)[number];

export type TimeBlockId = 'morning' | 'afternoon' | 'full';

export const TIME_BLOCKS: { id: TimeBlockId; label: string; hours: string }[] = [
  { id: 'morning', label: 'Mornings', hours: '8:00 AM – 12:00 PM' },
  { id: 'afternoon', label: 'Afternoons', hours: '1:00 PM – 5:00 PM' },
  { id: 'full', label: 'Full day', hours: '8:00 AM – 5:00 PM' },
];

export function timeBlockById(id: TimeBlockId) {
  return TIME_BLOCKS.find((b) => b.id === id)!;
}

// ── Experience tiers ────────────────────────────────────────────────────────

export type ExperienceId = 'intro' | 'standard' | 'longitudinal';

export interface Experience {
  id: ExperienceId;
  name: string;
  duration: string;
  desc: string;
  text: string;
  bg: string;
  solid: string;
}

export const EXPERIENCES: Experience[] = [
  {
    id: 'intro',
    name: 'Introductory',
    duration: '4-hour session',
    desc: 'Designed for students exploring healthcare for the first time.',
    text: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-950/40',
    solid: 'bg-blue-600',
  },
  {
    id: 'standard',
    name: 'Standard',
    duration: '8-hour session · full clinic day',
    desc: 'Observe patient flow, procedures, and provider interactions across a whole day.',
    text: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    solid: 'bg-emerald-500',
  },
  {
    id: 'longitudinal',
    name: 'Longitudinal',
    duration: '3–5 visits · about 24–40 hours',
    desc: 'Return to the same mentor for a deeper look at continuity of care and the real day-to-day.',
    text: 'text-violet-600 dark:text-violet-400',
    bg: 'bg-violet-50 dark:bg-violet-950/40',
    solid: 'bg-violet-500',
  },
];

export function experienceById(id: ExperienceId): Experience {
  return EXPERIENCES.find((e) => e.id === id)!;
}

// How many dates a single application must name, by tier — mirrors the
// server's SINGLE_VISIT_TIERS_DATE_COUNT / LONGITUDINAL_MIN_VISITS /
// LONGITUDINAL_MAX_VISITS (config.py), enforced server-side on apply. This is
// the ONE place those numbers live on the frontend; the date picker and the
// apply-button gating both read from here rather than hardcoding 1/3/5.
export const VISIT_BOUNDS: Record<ExperienceId, { min: number; max: number }> = {
  intro: { min: 1, max: 1 },
  standard: { min: 1, max: 1 },
  longitudinal: { min: 3, max: 5 },
};

// ── Shifts (placeholder data, edit freely) ─────────────────────────────────

export interface Shift {
  id: string;
  title: string;
  practice: string;
  location: string;
  mentor: string;
  mentorRole: string;
  experience: ExperienceId;
  day: DayCode;
  block: TimeBlockId;
  /** Display date, e.g. "Jul 28" or "Starts Aug 8 · 4 visits". */
  date: string;
  spots: number;
  about: string;
}

export const SHIFTS: Shift[] = [
  {
    id: 'gi-clinic-lake-success',
    title: 'GI Clinic Shadowing',
    practice: 'Digestive Disease Care',
    location: 'Lake Success, NY',
    mentor: 'Dr. Preeti Mehta',
    mentorRole: 'Gastroenterologist',
    experience: 'intro',
    day: 'Tue',
    block: 'morning',
    date: 'Jul 28',
    spots: 2,
    about:
      'Spend a morning in a busy GI clinic. Watch patient visits, see how a gastroenterologist works through a schedule, and get a feel for outpatient specialty care.',
  },
  {
    id: 'endoscopy-observation-jericho',
    title: 'Endoscopy Suite Observation',
    practice: 'Digestive Disease Care',
    location: 'Jericho, NY',
    mentor: 'Dr. R. Patel',
    mentorRole: 'Gastroenterologist',
    experience: 'intro',
    day: 'Thu',
    block: 'morning',
    date: 'Jul 30',
    spots: 1,
    about:
      'Observe the procedure side of GI care: scope prep, the endoscopy team in action, and how patients move through the suite safely.',
  },
  {
    id: 'front-office-massapequa',
    title: 'Front Office & Patient Flow',
    practice: 'Digestive Disease Care',
    location: 'Massapequa, NY',
    mentor: 'S. Sharma',
    mentorRole: 'Practice Manager',
    experience: 'intro',
    day: 'Sat',
    block: 'morning',
    date: 'Aug 1',
    spots: 3,
    about:
      'See the operations side: scheduling, check-in, insurance, and everything that keeps a practice running before a provider ever enters the room.',
  },
  {
    id: 'lab-diagnostics-mineola',
    title: 'Lab & Diagnostics Afternoon',
    practice: 'Digestive Disease Care',
    location: 'Mineola, NY',
    mentor: 'J. Skorki',
    mentorRole: 'Medical Laboratory Scientist',
    experience: 'intro',
    day: 'Mon',
    block: 'afternoon',
    date: 'Aug 3',
    spots: 2,
    about:
      'An afternoon with the lab team: specimen handling, running tests, and how results get back to providers to guide care.',
  },
  {
    id: 'health-it-riverhead',
    title: 'Health IT & Telehealth Morning',
    practice: 'Digestive Disease Care',
    location: 'Riverhead, NY',
    mentor: 'K. Patel',
    mentorRole: 'Health IT Specialist',
    experience: 'intro',
    day: 'Mon',
    block: 'morning',
    date: 'Aug 10',
    spots: 2,
    about:
      'Shadow the tech side of care: the EHR in daily use, telehealth visits, and how clinical software supports the whole team.',
  },
  {
    id: 'full-clinic-day-nhp',
    title: 'Full Clinic Day: Gastroenterology',
    practice: 'Digestive Disease Care',
    location: 'New Hyde Park, NY',
    mentor: 'Dr. Preeti Mehta',
    mentorRole: 'Gastroenterologist',
    experience: 'standard',
    day: 'Wed',
    block: 'full',
    date: 'Jul 29',
    spots: 1,
    about:
      'A complete clinic day, morning to close. Watch patient flow, procedures, charting, and how a provider paces a full schedule.',
  },
  {
    id: 'nursing-full-day-babylon',
    title: 'Nursing Team Full Day',
    practice: 'Digestive Disease Care',
    location: 'Babylon, NY',
    mentor: 'Uma Narayanan, RN',
    mentorRole: 'Nurse Practitioner',
    experience: 'standard',
    day: 'Thu',
    block: 'full',
    date: 'Aug 6',
    spots: 2,
    about:
      'Spend a full day alongside the nursing team: rooming, vitals, patient education, and the coordination that holds a clinic day together.',
  },
  {
    id: 'procedure-day-forest-hills',
    title: 'Procedure Day Observation',
    practice: 'Digestive Disease Care',
    location: 'Forest Hills, NY',
    mentor: 'Dr. R. Patel',
    mentorRole: 'Gastroenterologist',
    experience: 'standard',
    day: 'Fri',
    block: 'full',
    date: 'Aug 14',
    spots: 1,
    about:
      'A full day on the procedure schedule: pre-op prep, the procedure team at work, and recovery, the complete arc of a procedure visit.',
  },
  {
    id: 'longitudinal-gi-lake-success',
    title: 'Longitudinal Mentorship: Gastroenterology',
    practice: 'Digestive Disease Care',
    location: 'Lake Success, NY',
    mentor: 'Dr. Preeti Mehta',
    mentorRole: 'Gastroenterologist',
    experience: 'longitudinal',
    day: 'Sat',
    block: 'morning',
    date: 'Starts Aug 8 · 4 visits',
    spots: 1,
    about:
      'Return to the same mentor over four Saturday mornings. See patients come back, plans evolve, and what continuity of care really looks like.',
  },
  {
    id: 'longitudinal-primary-melville',
    title: 'Longitudinal Mentorship: Primary Care',
    practice: 'Northeast Primary Care',
    location: 'Melville, NY',
    mentor: 'Dr. A. Rivera',
    mentorRole: 'Primary Care Physician',
    experience: 'longitudinal',
    day: 'Wed',
    block: 'afternoon',
    date: 'Starts Aug 12 · 3–5 visits',
    spots: 2,
    about:
      'A recurring Wednesday-afternoon placement in primary care, the long view of medicine, from prevention to follow-up, with one mentor.',
  },
];

export function shiftById(id: string | undefined): Shift {
  return SHIFTS.find((s) => s.id === id) ?? SHIFTS[0];
}

// ── Requirements (shown on every shift's detail page) ───────────────────────

/** Static requirements confirmed during the application; the two auto items are checked live. */
export const STATIC_REQUIREMENTS = [
  'HIPAA agreement signed',
  'Parent consent (if under 18)',
  'Vaccination requirements (if applicable)',
  'Dress code followed',
  'Closed-toe shoes',
  'Photo ID',
];

// ── Availability preferences ────────────────────────────────────────────────

export interface ShiftPrefs {
  days: DayCode[];
  blocks: TimeBlockId[];
}

const PREFS_KEY = 'shadow360-shift-prefs';

function readPrefs(): ShiftPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) return JSON.parse(raw) as ShiftPrefs;
  } catch {
    // fall through to default
  }
  return { days: [], blocks: [] };
}

export function useShiftPrefs() {
  const [prefs, setPrefs] = useState<ShiftPrefs>(() => readPrefs());

  useEffect(() => {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    // Mirror to the backend so /me and server-side recommendations know it.
    putAvailability(prefs.days, prefs.blocks).catch(() => {});
  }, [prefs]);

  const toggleDay = (d: DayCode) =>
    setPrefs((p) => ({ ...p, days: p.days.includes(d) ? p.days.filter((x) => x !== d) : [...p.days, d] }));
  const toggleBlock = (b: TimeBlockId) =>
    setPrefs((p) => ({ ...p, blocks: p.blocks.includes(b) ? p.blocks.filter((x) => x !== b) : [...p.blocks, b] }));

  return { prefs, toggleDay, toggleBlock };
}

/**
 * What the backend seeds: ONE template shift showing the naming convention
 * ("<block label> with <credential>"). Every other shift is posted by admins
 * through Post a Slot, which picks a real mentor from the roster. The SHIFTS
 * array above is NOT seeded anymore — it only feeds the demo-labeled mentor
 * portal. Dumped by the backend's scripts/dump_shifts.mjs.
 */
/**
 * Production seeds NO shifts. The catalog is built from SITES (the real DDC
 * locations, seeded server-side) plus offerings an admin posts against them —
 * "Half day at <site>". The SHIFTS array above is demo-only display data and
 * is not seeded either.
 */
export const SEED_SHIFTS: Shift[] = [];

/** A shift is recommended when it fits both the preferred days and time blocks. */
export function matchesPrefs(shift: Shift, prefs: ShiftPrefs): boolean {
  if (prefs.days.length === 0 && prefs.blocks.length === 0) return false;
  const dayOk = prefs.days.length === 0 || prefs.days.includes(shift.day);
  const blockOk = prefs.blocks.length === 0 || prefs.blocks.includes(shift.block);
  return dayOk && blockOk;
}
