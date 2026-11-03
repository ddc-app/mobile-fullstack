/** Student Ambassadors — the program's student liaisons at their schools.
 *  Native mirror of website/src/lib/ambassadors.ts. */
export interface Ambassador {
  name: string;
  school: string;
  /** Grade/year label, e.g. "11th Grade" or "1st Year, Pre-Med". Omit if unknown. */
  year?: string;
  /** Streamed from shadow360.app/videos. Omit while coming soon. */
  video?: string;
}

export const AMBASSADORS: Ambassador[] = [
  {
    name: 'Ananeah Dhanamjay',
    school: 'Syosset High School',
    year: '11th Grade',
    video: 'https://shadow360.app/videos/ananeah-dhanamjay.mp4',
  },
  { name: 'Atharv Modi', school: 'The Stony Brook School' },
  { name: 'Mehreen Hunjan', school: 'Jericho High School' },
  { name: 'Som Bablani', school: 'Stony Brook University', year: '1st Year, Pre-Med' },
];
