import ananeahPhoto from '../assets/ambassadors/ananeah-dhanamjay.jpg';
import atharvPhoto from '../assets/ambassadors/atharv-modi.jpg';
import mehreenPhoto from '../assets/ambassadors/mehreen-hunjan.jpg';
import somPhoto from '../assets/ambassadors/som-bablani.jpg';

/** Student Ambassadors — the program's student liaisons at their schools.
 *  Native mirror: src/constants/ambassadors.ts. */
export interface Ambassador {
  name: string;
  school: string;
  /** Grade/year label, e.g. "11th Grade" or "1st Year, Pre-Med". Omit if unknown. */
  year?: string;
  /** Path under /videos, e.g. '/videos/ananeah-dhanamjay.mp4'. Omit while coming soon. */
  video?: string;
  /** Profile photo. Omit to fall back to initials. */
  photo?: string;
}

export const AMBASSADORS: Ambassador[] = [
  {
    name: 'Ananeah Dhanamjay',
    school: 'Syosset High School',
    year: '11th Grade',
    video: '/videos/ananeah-dhanamjay.mp4',
    photo: ananeahPhoto,
  },
  { name: 'Atharv Modi', school: 'The Stony Brook School', photo: atharvPhoto },
  { name: 'Mehreen Hunjan', school: 'Jericho High School', photo: mehreenPhoto },
  { name: 'Som Bablani', school: 'Stony Brook University', year: '1st Year, Pre-Med', photo: somPhoto },
];
