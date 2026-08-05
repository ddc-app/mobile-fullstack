/**
 * Program agreements: the documents inside the e-signature packet.
 *
 * There is nothing to download, print, or upload. When a shadowing request is
 * approved, the packet is emailed for electronic signature — parent or
 * guardian first when the student is under 18, then the student, then the
 * practice. This file is now just the names and descriptions used to explain
 * what's in that packet.
 */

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

/** The order signatures are collected in — shown on the Agreements screen. */
export const SIGNING_ORDER = [
  {
    who: 'Your parent or guardian',
    when: 'if you are under 18',
    what: 'signs first, from their own inbox. One signature covers all your shifts for the year.',
  },
  { who: 'You', when: '', what: 'sign next, by email.' },
  { who: 'The practice', when: '', what: 'countersigns, and your spot is confirmed.' },
];
