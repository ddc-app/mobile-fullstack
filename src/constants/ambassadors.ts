/** Student Ambassadors — the program's student liaisons at their schools.
 *  Native mirror of website/src/lib/ambassadors.ts. */
export interface Ambassador {
  name: string;
  school: string;
  /** Grade/year label, e.g. "11th Grade" or "1st Year, Pre-Med". Omit if unknown. */
  year?: string;
  /** Streamed from shadow360.app/videos. Omit while coming soon. */
  video?: string;
  /** Profile photo. Omit to fall back to initials. */
  photo?: number;
}

export const AMBASSADORS: Ambassador[] = [
  // Ananeah stays first by request; keep the rest roughly alphabetical.
  {
    name: 'Ananeah Dhanamjay',
    school: 'Syosset High School',
    year: '11th Grade',
    video: 'https://shadow360.app/videos/ananeah-dhanamjay.mp4',
    photo: require('../../assets/images/ambassadors/ananeah-dhanamjay.jpg'),
  },
  {
    name: 'Akash Rao',
    school: 'Smithtown High School East',
    photo: require('../../assets/images/ambassadors/akash-rao.jpg'),
  },
  {
    name: 'Atharv Modi',
    school: 'The Stony Brook School',
    photo: require('../../assets/images/ambassadors/atharv-modi.jpg'),
  },
  {
    name: 'Aryan Verma',
    school: 'Jericho High School',
    photo: require('../../assets/images/ambassadors/aryan-verma.jpg'),
  },
  {
    name: 'Jaden Chung',
    school: 'Smithtown High School East',
    photo: require('../../assets/images/ambassadors/jaden-chung.jpg'),
  },
  {
    name: 'Mehreen Hunjan',
    school: 'Half Hollow Hills High School East',
    photo: require('../../assets/images/ambassadors/mehreen-hunjan.jpg'),
  },
  {
    name: 'Som Bablani',
    school: 'Stony Brook University',
    year: '1st Year, Pre-Med',
    photo: require('../../assets/images/ambassadors/som-bablani.jpg'),
  },
  {
    name: 'Srihith Chennareddy',
    school: 'Bellevue High School',
    photo: require('../../assets/images/ambassadors/srihith-chennareddy.jpg'),
  },
];
