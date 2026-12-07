import akashPhoto from '../assets/ambassadors/akash-rao.jpg';
import ananeahPhoto from '../assets/ambassadors/ananeah-dhanamjay.jpg';
import aryanPhoto from '../assets/ambassadors/aryan-verma.jpg';
import atharvPhoto from '../assets/ambassadors/atharv-modi.jpg';
import jadenPhoto from '../assets/ambassadors/jaden-chung.jpg';
import mehreenPhoto from '../assets/ambassadors/mehreen-hunjan.jpg';
import somPhoto from '../assets/ambassadors/som-bablani.jpg';
import srihithPhoto from '../assets/ambassadors/srihith-chennareddy.jpg';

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
  // Ananeah stays first by request; keep the rest roughly alphabetical.
  {
    name: 'Ananeah Dhanamjay',
    school: 'Syosset High School',
    year: '11th Grade',
    video: '/videos/ananeah-dhanamjay.mp4',
    photo: ananeahPhoto,
  },
  { name: 'Akash Rao', school: 'Smithtown High School East', photo: akashPhoto },
  { name: 'Atharv Modi', school: 'The Stony Brook School', photo: atharvPhoto },
  { name: 'Aryan Verma', school: 'Jericho High School', photo: aryanPhoto },
  { name: 'Jaden Chung', school: 'Smithtown High School East', photo: jadenPhoto },
  { name: 'Mehreen Hunjan', school: 'Half Hollow Hills High School East', photo: mehreenPhoto },
  { name: 'Som Bablani', school: 'Stony Brook University', year: '1st Year, Pre-Med', photo: somPhoto },
  { name: 'Srihith Chennareddy', school: 'Bellevue High School', photo: srihithPhoto },
];
