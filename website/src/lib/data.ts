/** Shared mock data, mirroring the Figma prototype and the mobile app. */

export const MENTORS = [
  {
    id: 'ps',
    name: 'Dr. Priya Sharma',
    role: 'Emergency Physician',
    initials: 'PS',
    color: 'bg-blue-600',
    text: 'text-blue-600',
    org: "St. Mary's Medical Center",
    tags: ['Emergency', 'Trauma', 'Pre-Med Advising'],
    desc: "10+ years in emergency medicine at St. Mary's. Passionate about mentoring aspiring doctors.",
    about:
      "10+ years in emergency medicine at St. Mary's. Passionate about mentoring aspiring doctors and showing students what a career in acute care really looks like — the highs, the hard days, and everything in between.",
    stats: { years: 12, mentees: 34, rating: 4.9 },
    quote:
      'The best students are the curious ones. You don’t need to know everything — you need to want to know everything.',
  },
  {
    id: 'jo',
    name: 'James Okafor, RN',
    role: 'Pediatric Nurse',
    initials: 'JO',
    color: 'bg-emerald-500',
    text: 'text-emerald-600',
    org: "Children's Hospital",
    tags: ['Pediatrics', 'Nursing', 'Patient Care'],
    desc: 'Specialist in pediatric care, dedicated to nurturing the next generation of nurses.',
    about:
      'Specialist in pediatric care, dedicated to nurturing the next generation of nurses. I help students understand the many paths into nursing — RN, BSN, NP — and which fits their goals.',
    stats: { years: 9, mentees: 21, rating: 4.8 },
    quote: 'Nursing is the art of noticing. Everything else can be taught.',
  },
  {
    id: 'lc',
    name: 'Dr. Lisa Chen',
    role: 'Cardiothoracic Surgeon',
    initials: 'LC',
    color: 'bg-amber-500',
    text: 'text-amber-600',
    org: 'University Hospital',
    tags: ['Surgery', 'Cardiology', 'Research'],
    desc: 'Focused on healthcare equity and active student mentorship across the city.',
    about:
      'Focused on healthcare equity and active student mentorship across the city. I mentor students interested in surgical careers and the long — but worth it — road through med school and residency.',
    stats: { years: 15, mentees: 18, rating: 5.0 },
    quote: 'Surgery rewards preparation. So does everything else in life.',
  },
] as const;

export const LESSONS = [
  { id: 'module-1', title: 'Intro to Emergency Care', sub: 'Module 1', badge: 'New', tone: 'blue' },
  { id: 'module-2', title: 'Vital Signs 101', sub: 'Module 2', badge: 'In Progress', tone: 'amber' },
  { id: 'module-3', title: 'Patient Communication', sub: 'Module 3', badge: 'Locked', tone: 'gray' },
  { id: 'module-4', title: 'Anatomy Basics', sub: 'Module 4', badge: 'Locked', tone: 'gray' },
  { id: 'module-5', title: 'Medical Ethics', sub: 'Module 5', badge: 'Locked', tone: 'gray' },
  { id: 'module-6', title: 'Healthcare Careers Map', sub: 'Module 6', badge: 'Locked', tone: 'gray' },
] as const;

export const OPPORTUNITIES = [
  {
    id: 'er-shadow-shift',
    title: 'ER Shadow Shift',
    org: "St. Mary's Medical Center",
    tags: ['Emergency', 'In-person'],
    match: 95,
    locked: false,
    date: 'Jul 15, 2026',
    time: '9:00 AM – 1:00 PM',
    spots: 2,
  },
  {
    id: 'pediatrics-observation',
    title: 'Pediatrics Observation',
    org: "Children's Hospital",
    tags: ['Pediatrics', 'Beginner'],
    match: 88,
    locked: false,
    date: 'Jul 24, 2026',
    time: '1:00 PM – 4:00 PM',
    spots: 1,
  },
  {
    id: 'surgery-suite-tour',
    title: 'Surgery Suite Tour',
    org: 'University Hospital',
    tags: ['Surgery', 'Advanced'],
    match: 76,
    locked: false,
    date: 'Aug 2, 2026',
    time: '10:00 AM – 12:00 PM',
    spots: 3,
  },
  {
    id: 'nursing-practicum',
    title: 'Nursing Practicum',
    org: 'Community Health Clinic',
    tags: ['Nursing', 'Weekly'],
    match: 62,
    locked: true,
    date: 'Aug 10, 2026',
    time: '3:00 PM – 6:00 PM',
    spots: 4,
  },
] as const;

export const QUESTIONS = [
  {
    id: 'jr',
    name: 'Jordan Rivera',
    initials: 'JR',
    color: 'bg-blue-600',
    grade: '11th Grade · Lincoln High School',
    preview: "What's a typical day like for an ER physician?",
    time: '2h ago',
    status: 'New',
    replies: [] as string[],
  },
  {
    id: 'cv',
    name: 'Carlos Vega',
    initials: 'CV',
    color: 'bg-emerald-500',
    grade: '11th Grade · Westside High',
    preview: 'Do I need research experience before applying to med school?',
    time: '5h ago',
    status: 'New',
    replies: [],
  },
  {
    id: 'aw',
    name: 'Aisha Williams',
    initials: 'AW',
    color: 'bg-amber-500',
    grade: '12th Grade · Lincoln High School',
    preview: 'How do I decide between NP and MD?',
    time: '1d ago',
    status: 'Replied',
    replies: [
      'Great question! Think about how much autonomy you want, how long you can commit to training, and whether you prefer a nursing or medical model of care. Happy to talk through specifics.',
    ],
  },
  {
    id: 'sp',
    name: 'Sam Park',
    initials: 'SP',
    color: 'bg-violet-500',
    grade: '10th Grade · Westside High',
    preview: 'What specialties offer the best work-life balance?',
    time: '2d ago',
    status: 'Replied',
    replies: [
      'It varies a lot by practice setting, but dermatology, psychiatry, and family medicine are commonly cited. That said — pick what energizes you first.',
    ],
  },
];

export const PIPELINE = [
  { name: 'Jordan Rivera', initials: 'JR', color: 'bg-blue-600', year: 2027, hours: 12, tags: ['Emergency', 'Pediatrics'] },
  { name: 'Maya Thompson', initials: 'MT', color: 'bg-amber-500', year: 2028, hours: 8, tags: ['Surgery'] },
  { name: 'Carlos Vega', initials: 'CV', color: 'bg-emerald-500', year: 2027, hours: 15, tags: ['Research', 'Internal Med'] },
  { name: 'Aisha Williams', initials: 'AW', color: 'bg-violet-500', year: 2026, hours: 20, tags: ['Nursing', 'Mental Health'] },
  { name: 'Sam Park', initials: 'SP', color: 'bg-pink-500', year: 2028, hours: 5, tags: ['Pediatrics'] },
];

export const APPLICATIONS = [
  { title: 'ER Shadow Shift', org: "St. Mary's Medical Center", date: 'Jul 15, 2026', applied: 'Applied Jul 2', status: 'Approved' },
  { title: 'Pediatrics Observation', org: "Children's Hospital", date: 'Jul 24, 2026', applied: 'Applied Jul 8', status: 'Pending' },
  { title: 'Surgery Suite Tour', org: 'University Hospital', date: 'Aug 2, 2026', applied: 'Applied Jul 9', status: 'Waitlisted' },
  { title: 'Radiology Lab Visit', org: 'City Imaging Center', date: 'Jun 12, 2026', applied: 'Applied May 30', status: 'Declined' },
] as const;

export const EXPERIENCE = [
  { title: 'ER Shadow Shift', org: "St. Mary's Medical Center", date: 'Jun 20, 2026', hours: '4 hrs' },
  { title: 'Pediatrics Observation', org: "Children's Hospital", date: 'May 10, 2026', hours: '3 hrs' },
  { title: 'Anatomy Seminar', org: 'University Hospital', date: 'Apr 5, 2026', hours: '2 hrs' },
] as const;

export const STUDENT = {
  name: 'Jordan Rivera',
  initials: 'JR',
  school: 'Lincoln High School',
  grade: '11th Grade',
  hours: 12,
  shifts: 3,
  modules: 8,
  streak: '5d',
  interests: ['Emergency Med', 'Pediatrics', 'First Aid'],
  completedModules: ['EM Module 1', 'Vital Signs', 'Ethics 101'],
  trackPct: 60,
};
