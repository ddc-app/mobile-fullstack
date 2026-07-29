/**
 * Program agreements: official documents students download (from the website),
 * sign with a parent/guardian when under 18, and upload back as signed PDFs.
 * Native mirror of website/src/lib/agreements.ts.
 */
import { createStore } from '@/constants/store';

export interface AgreementForm {
  id: string;
  name: string;
  desc: string;
}

export const AGREEMENT_FORMS: AgreementForm[] = [
  {
    id: 'consent',
    name: 'Parent / Guardian Consent, Assumption of Risk & Release of Liability',
    desc: 'Consent to participate, acknowledgment of risks, and release of liability. Signed by the student and, if under 18, a parent or legal guardian.',
  },
  {
    id: 'hipaa',
    name: 'Student Observer Confidentiality & HIPAA Agreement',
    desc: 'The confidentiality rules every observer signs before their first day: observation only, patient privacy, no photos, no records access.',
  },
];

export interface AgreementUpload {
  fileName: string;
  sizeKb: number;
  uploadedAt: string;
}

const agreementsStore = createStore<Record<string, AgreementUpload>>(
  'shadow360-agreement-uploads',
  () => ({}),
);

export const useAgreementUploads = agreementsStore.use;

export function recordAgreementUpload(id: string, file: { name: string; size?: number }) {
  agreementsStore.set((docs) => ({
    ...docs,
    [id]: {
      fileName: file.name,
      sizeKb: Math.max(1, Math.round((file.size ?? 1024) / 1024)),
      uploadedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    },
  }));
}

export function removeAgreementUpload(id: string) {
  agreementsStore.set((docs) => {
    const next = { ...docs };
    delete next[id];
    return next;
  });
}
