/**
 * Program agreements: official documents students download, sign (with a
 * parent/guardian when under 18), and upload back as signed PDFs.
 * Replaces the earlier in-app e-sign flow; real document storage and
 * countersigning arrive with the backend.
 */
import { createStore } from './store';

export interface AgreementForm {
  id: string;
  name: string;
  desc: string;
  /** Route of the printable official document. */
  formPath: string;
}

export const AGREEMENT_FORMS: AgreementForm[] = [
  {
    id: 'consent',
    name: 'Parent / Guardian Consent, Assumption of Risk & Release of Liability',
    desc: 'Consent to participate, acknowledgment of risks, and release of liability. Signed by the student and, if under 18, a parent or legal guardian.',
    formPath: '/forms/consent',
  },
  {
    id: 'hipaa',
    name: 'Student Observer Confidentiality & HIPAA Agreement',
    desc: 'The confidentiality rules every observer signs before their first day: observation only, patient privacy, no photos, no records access.',
    formPath: '/forms/hipaa',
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

export function recordAgreementUpload(id: string, file: File) {
  agreementsStore.set((docs) => ({
    ...docs,
    [id]: {
      fileName: file.name,
      sizeKb: Math.max(1, Math.round(file.size / 1024)),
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
