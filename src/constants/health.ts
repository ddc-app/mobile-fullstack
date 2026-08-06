/**
 * Health / immunization requirements students must upload before their first
 * shift. Item list adapted from the practice's requirements checklist (RSOM).
 *
 * The SERVER owns which requirements exist and where each record stands
 * (`GET /me/health`). What lives here is what the server does not send: the
 * display grouping, the group notes, and the long per-item descriptions.
 * Item ids must stay identical to the backend's `health_requirements.py`.
 *
 * The store below is now only a MIRROR of accepted records, kept so screens
 * that just need a count (schedule, application-confirmation) don't each
 * refetch. `syncHealthDocs()` is the only thing that should write it.
 */
import { createStore } from '@/constants/store';

export interface HealthRequirement {
  id: string;
  name: string;
  desc: string;
}

export interface HealthGroup {
  id: string;
  title: string;
  note?: string;
  items: HealthRequirement[];
}

export const HEALTH_GROUPS: HealthGroup[] = [
  {
    id: 'physical-tb',
    title: 'Physical & TB screening',
    items: [
      {
        id: 'physical',
        name: 'New physical',
        desc: 'Health form signed, stamped, and dated by the physician. Incomplete forms are not accepted.',
      },
      {
        id: 'ppd',
        name: 'PPD or Quantiferon',
        desc: 'Proof of lab results. If a chest X-ray was needed, include that lab report too.',
      },
      {
        id: 'meningitis',
        name: 'Meningitis Booster',
        desc: 'Proof of meningitis vaccine and booster. The booster dose is given at age 16 for ongoing protection.',
      },
    ],
  },
  {
    id: 'titers',
    title: 'Titers (quantitative)',
    note: 'Lab results must show numerical values (quantitative titers). If your results say only reactive or nonreactive, the lab will need to repeat them, ask for quantitative values up front. If not immune, include proof of boosters.',
    items: [
      { id: 'measles', name: 'Measles titer', desc: 'Quantitative lab results showing immunity.' },
      { id: 'mumps', name: 'Mumps titer', desc: 'Quantitative lab results showing immunity.' },
      { id: 'rubella', name: 'Rubella titer', desc: 'Quantitative lab results showing immunity.' },
      { id: 'varicella', name: 'Varicella titer', desc: 'Quantitative lab results showing immunity.' },
      { id: 'hepb', name: 'Hepatitis B titer', desc: 'Quantitative lab results showing immunity.' },
    ],
  },
  {
    id: 'vaccines',
    title: 'Vaccinations',
    items: [
      { id: 'flu', name: 'Flu vaccine', desc: 'Proof of your most recent flu shot, with the date.' },
      { id: 'tdap', name: 'TDAP', desc: 'Proof of a TDAP within the last 10 years, with the date.' },
      {
        id: 'covid',
        name: 'COVID vaccines',
        desc: 'Proof showing the number of doses and the date of your last dose.',
      },
    ],
  },
];

export const ALL_HEALTH_REQUIREMENTS = HEALTH_GROUPS.flatMap((g) => g.items);

export interface HealthUpload {
  fileName: string;
  sizeKb: number;
  uploadedAt: string;
}

const healthStore = createStore<Record<string, HealthUpload>>('shadow360-health-docs', () => ({}));

export const useHealthDocs = healthStore.use;

/**
 * Replace the mirror with the server's ACCEPTED records only.
 *
 * Accepted-only is the honest reading: a record sitting in review has not
 * cleared the student, so the screens counting "documents remaining" must
 * still count it as remaining.
 */
export function syncHealthDocs(
  records: { requirement_id: string; file_name: string; size_bytes: number; status: string; uploaded_at: string }[],
) {
  const next: Record<string, HealthUpload> = {};
  for (const r of records) {
    if (r.status !== 'accepted') continue;
    const when = new Date(r.uploaded_at);
    next[r.requirement_id] = {
      fileName: r.file_name,
      sizeKb: Math.max(1, Math.round(r.size_bytes / 1024)),
      uploadedAt: Number.isNaN(when.getTime())
        ? ''
        : when.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    };
  }
  healthStore.set(() => next);
}

//add meningitis booster - Booster Dose: Given at 16 years of age for ongoing protection.