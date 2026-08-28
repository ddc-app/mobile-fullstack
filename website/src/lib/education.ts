/**
 * Education levels and their year choices — shared by signup and profile edit.
 *
 * Mirrors the backend's EducationLevel enum and grade_or_year semantics:
 * high school stores the grade number (9-12), undergrad stores the college
 * year (1-4). The display words live here so both forms and the profile
 * header say the same thing.
 */
export type EducationLevel = 'high_school' | 'undergraduate';

export const LEVELS: { value: EducationLevel; label: string }[] = [
  { value: 'high_school', label: 'High school student' },
  { value: 'undergraduate', label: 'Undergraduate (college)' },
];

export const YEAR_OPTIONS: Record<EducationLevel, { value: number; label: string }[]> = {
  high_school: [9, 10, 11, 12].map((n) => ({
    value: n,
    label: `${n}th Grade`,
  })),
  undergraduate: ['First Year', 'Second Year', 'Third Year', 'Fourth Year', 'Fifth Year'].map(
    (label, i) => ({ value: i + 1, label }),
  ),
};

export const YEAR_FIELD_LABEL: Record<EducationLevel, string> = {
  high_school: 'Grade',
  undergraduate: 'Year',
};

export const SCHOOL_FIELD_LABEL: Record<EducationLevel, string> = {
  high_school: 'High School Name',
  undergraduate: 'College / University Name',
};

/** The likelier level for a given age — a default only, never an override. */
export function guessLevel(age: number): EducationLevel {
  return age < 18 ? 'high_school' : 'undergraduate';
}
