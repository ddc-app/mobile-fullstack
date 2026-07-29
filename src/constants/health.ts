/**
 * Health / immunization requirements students must upload before their first
 * shift. Item list adapted from the practice's requirements checklist (RSOM).
 *
 * Demo note: the browser can't durably store PDFs, so we persist checklist
 * state (file name, size, date) only. Real file storage arrives with the
 * backend (S3 or similar) and maps to the DOCUMENT table in the schema plan.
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

export function recordHealthUpload(requirementId: string, file: { name: string; size?: number }) {
  healthStore.set((docs) => ({
    ...docs,
    [requirementId]: {
      fileName: file.name,
      sizeKb: Math.max(1, Math.round((file.size ?? 1024) / 1024)),
      uploadedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    },
  }));
}

export function removeHealthUpload(requirementId: string) {
  healthStore.set((docs) => {
    const next = { ...docs };
    delete next[requirementId];
    return next;
  });
}

//add meningitis booster - Booster Dose: Given at 16 years of age for ongoing protection.