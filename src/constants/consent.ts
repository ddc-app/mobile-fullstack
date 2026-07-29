/**
 * Parental consent & liability waiver: signed-state store.
 * Demo persists a summary of the signed agreement; the backend will store the
 * full signed record (DOCUMENT table, kind: parent_consent) with an audit trail.
 */
import { createStore } from '@/constants/store';

export interface ConsentRecord {
  studentName: string;
  parentName?: string;
  photoConsent: boolean;
  appliesTo: 'this' | 'all';
  signedAt: string;
}

const consentStore = createStore<ConsentRecord | null>('shadow360-consent', () => null);

export const useConsent = consentStore.use;

export function saveConsent(record: Omit<ConsentRecord, 'signedAt'>) {
  consentStore.set(() => ({
    ...record,
    signedAt: new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }),
  }));
}

export function clearConsent() {
  consentStore.set(() => null);
}
