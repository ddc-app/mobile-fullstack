/**
 * Health / immunization requirements students must upload before their first
 * shift. Item list adapted from the practice's requirements checklist (RSOM).
 *
 * The SERVER owns the list of what is required (`health_requirements.py`) and
 * the state of each record. This module owns only the display grouping and the
 * long descriptions, which the API does not send.
 */
import { useEffect, useState } from 'react';

import { getHealthStatus } from './api';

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

// ── Cleared requirements, server-backed ─────────────────────────────────────
// Other screens ask one question of this module: which requirements are DONE?
// "Done" means a reviewer accepted the record — an upload sitting in review
// still blocks the first shift, so it must not count here.

export interface AcceptedHealthDoc {
  fileName: string;
  /** ISO timestamp of the review that accepted it, when the server has one. */
  acceptedAt: string | null;
}

export type AcceptedHealthDocs = Record<string, AcceptedHealthDoc>;

const CHANGED = 'shadow360-health-docs-change';

let cache: AcceptedHealthDocs = {};
let inFlight: Promise<void> | null = null;
let loadedOnce = false;

/** Re-read the checklist from the server and notify every mounted consumer.
 * Call after any upload/delete so other screens stop showing stale counts. */
export function refreshHealthDocs(): Promise<void> {
  inFlight ??= getHealthStatus()
    .then((status) => {
      const next: AcceptedHealthDocs = {};
      for (const req of status.requirements) {
        if (req.upload?.status === 'accepted') {
          next[req.id] = { fileName: req.upload.file_name, acceptedAt: req.upload.reviewed_at };
        }
      }
      cache = next;
    })
    .catch(() => {
      // Logged out, offline, or a non-student account: keep the last known
      // map rather than inventing a cleared/uncleared answer.
    })
    .finally(() => {
      inFlight = null;
      loadedOnce = true;
      window.dispatchEvent(new Event(CHANGED));
    });
  return inFlight;
}

/** Requirements accepted by the program, keyed by requirement id. */
export function useHealthDocs(): AcceptedHealthDocs {
  const [docs, setDocs] = useState<AcceptedHealthDocs>(cache);
  useEffect(() => {
    const sync = () => setDocs(cache);
    window.addEventListener(CHANGED, sync);
    if (!loadedOnce) refreshHealthDocs();
    else sync();
    return () => window.removeEventListener(CHANGED, sync);
  }, []);
  return docs;
}

//add meningitis booster - Booster Dose: Given at 16 years of age for ongoing protection.