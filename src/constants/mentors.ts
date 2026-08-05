/**
 * Demo mentor directory — the app has no backend yet, so this stands in for
 * GET /mentors/directory. Mirrors website/src/pages/Mentors.tsx's rule: real
 * facts only (name, credential, practice, tags). No invented years of
 * experience, mentee counts, ratings, or quotes about a named person.
 */

export const MENTORS = {
  ps: {
    name: 'Dr. Preeti Mehta',
    role: 'Gastroenterologist',
    initials: 'PM',
    solid: 'bg-blue-600',
    text: 'text-blue-600 dark:text-blue-400',
    org: 'Digestive Disease Care',
    tags: ['Gastroenterology', 'Surgery', 'Pre-Med Advising'],
  },
  jo: {
    name: 'Uma Narayanan, RN',
    role: 'Nurse Practitioner',
    initials: 'UN',
    solid: 'bg-emerald-500',
    text: 'text-emerald-600 dark:text-emerald-400',
    org: 'Digestive Disease Care',
    tags: ['Gastroenterology', 'Nursing', 'Patient Care'],
  },
  lc: {
    name: 'Anusha Seshadri',
    role: 'Data Scientist',
    initials: 'AS',
    solid: 'bg-amber-500',
    text: 'text-amber-600 dark:text-amber-400',
    org: 'Northeast Health Practice Enterprises',
    tags: ['Data Science', 'AI', 'Software Development'],
  },
} as const;

export type MentorId = keyof typeof MENTORS;
