/**
 * Career pathways shown on the public landing page ("Explore Your Path") and
 * their detail screens. Native mirror of website/src/lib/careerPaths.ts.
 * Distinct from `TRACKS` in constants/tracks.ts, which drives the in-app
 * Learn/Onboarding flows.
 */
import {
  Activity,
  Cpu,
  HeartPulse,
  Microscope,
  Stethoscope,
  UserPlus,
  type LucideIcon,
} from 'lucide-react-native';

export type CareerPathId = 'doctor' | 'nurse' | 'pa' | 'ma' | 'technician' | 'healthit';

export interface CareerPath {
  id: CareerPathId;
  name: string;
  shortName: string;
  tagline: string;
  icon: LucideIcon;
  /** Custom illustrated icon (assets/images/newicons) — preferred over `icon`
   *  wherever an image fits; the lucide glyph stays as the vector fallback. */
  image: number;
  /** Day-in-the-life clips (streamed), played in order; empty = coming soon. */
  videos: string[];
  /** Tailwind classes. */
  text: string;
  bg: string;
  solid: string;
  summary: string;
  dayInLife: string[];
  education: string;
  roles: string[];
  /** Split page: one block per role family (the nurse path covers two). */
  subPaths?: { title: string; summary: string; dayInLife: string[]; education: string }[];
  skills: string[];
}

export const CAREER_PATHS: CareerPath[] = [
  {
    id: 'doctor',
    name: 'Doctor',
    shortName: 'Physician',
    tagline: 'Diagnose the problem. Build the plan. Lead the care.',
    icon: Stethoscope,
    image: require('../../assets/images/newicons/physician.png'),
    videos: [
      'https://shadow360.app/videos/doctor.mp4',
      'https://shadow360.app/videos/doctor-2.mp4',
      'https://shadow360.app/videos/doctor-3.mp4',
      'https://shadow360.app/videos/doctor-4.mp4',
    ],
    text: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-950/40',
    solid: 'bg-blue-600',
    summary:
      'Physicians (MD/DO) diagnose, treat, and manage patient care across every specialty in medicine. Shadowing a doctor shows you what it actually takes to run a clinic day, make fast calls, and stay calm when it matters most.',
    dayInLife: [
      'Reviewing charts and patient history before each visit',
      'Examining patients and discussing symptoms, tests, and treatment plans',
      'Coordinating with nurses, PAs, and specialists on next steps',
      'Documenting visits and following up on lab or imaging results',
    ],
    education:
      '4 years undergrad, then 4 years of medical school (MD/DO), then 3 to 7 years of residency, plus an optional fellowship for subspecialties.',
    roles: ['Primary Care Physician', 'Gastroenterologist', 'Surgeon', 'Pathologist', 'Cardiologist', 'Endocrinologist', 'Physical Medicine & Rehab (PM&R)'],
    skills: ['Clinical decision-making', 'Patient communication', 'Reading diagnostics', 'Working under pressure'],
  },
  {
    id: 'nurse',
    name: 'Nurse & Nurse Practitioner',
    shortName: 'Nurse & Nurse Practitioner',
    tagline: 'Monitor, treat, educate, and care for patients every step of the way.',
    icon: HeartPulse,
    image: require('../../assets/images/newicons/nurse.png'),
    videos: [
      'https://shadow360.app/videos/nurse.mp4',
      'https://shadow360.app/videos/nurse-2.mp4',
      'https://shadow360.app/videos/nurse-3.mp4',
      'https://shadow360.app/videos/nurse-4.mp4',
    ],
    text: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    solid: 'bg-emerald-500',
    summary:
      'Nurses (RNs) are the constant presence in patient care, administering treatment, monitoring vitals, and advocating for patients. Nurse Practitioners take it further, diagnosing and managing care with more independence.',
    dayInLife: [
      'Taking vitals and monitoring patients throughout their shift',
      'Administering medications and treatments ordered by physicians',
      'Educating patients and families on care plans',
      'Charting patient status and flagging changes to the care team',
    ],
    education:
      '2 to 4 year nursing degree (ADN or BSN), then the RN licensure exam (NCLEX). NPs go on to earn a Master’s or Doctorate (MSN/DNP) plus additional certification.',
    subPaths: [
      {
        title: "Nurse (RN)",
        summary:
          "Registered Nurses are the constant presence in patient care: they assess patients, administer medications and treatments, monitor progress, and advocate for patients and their families at every step.",
        dayInLife: [
          "Taking vitals and assessing patients throughout the shift",
          "Administering medications and treatments ordered by the care team",
          "Educating patients and families on care plans",
          "Charting patient status and flagging changes to the team",
        ],
        education:
          "2 to 4 year nursing degree (ADN or BSN), then the RN licensure exam (NCLEX-RN).",
      },
      {
        title: "Nurse Practitioner (NP)",
        summary:
          "Nurse Practitioners are advanced practice nurses who diagnose conditions, order and interpret tests, prescribe medications, and manage care plans, often with significant independence.",
        dayInLife: [
          "Seeing patients in their own visits, taking histories and examining",
          "Diagnosing conditions and prescribing medications",
          "Ordering and interpreting labs and imaging",
          "Collaborating with physicians on complex cases",
        ],
        education:
          "Become an RN first, then earn a Master's or Doctorate (MSN/DNP) and pass a national NP board certification.",
      },
    ],
    roles: ['Registered Nurse (RN)', 'Nurse Practitioner (NP)'],
    skills: ['Patient monitoring', 'Bedside manner', 'Multitasking under pressure', 'Care coordination'],
  },
  {
    id: 'pa',
    name: 'Physician Associate',
    shortName: 'Physician Associate',
    tagline: 'Evaluate, diagnose, and treat patients alongside the medical team.',
    icon: UserPlus,
    image: require('../../assets/images/newicons/physician-assistant.png'),
    videos: ['https://shadow360.app/videos/pa.mp4'],
    text: 'text-cyan-600 dark:text-cyan-400',
    bg: 'bg-cyan-50 dark:bg-cyan-950/40',
    solid: 'bg-cyan-500',
    summary:
      'Physician Associates practice medicine as part of a care team, examining patients, diagnosing illness, and creating treatment plans, often working closely alongside physicians and sometimes independently.',
    dayInLife: [
      'Conducting patient exams and taking histories',
      'Ordering and interpreting tests',
      'Diagnosing conditions and prescribing treatment',
      'Assisting in minor procedures alongside physicians',
    ],
    education:
      '4 years undergrad with clinical hours, then a 2 to 3 year PA program (Master’s level), then the national certification exam (PANCE).',
    roles: ['Primary Care PA', 'Surgical PA', 'Specialty PA'],
    skills: ['Diagnostic reasoning', 'Procedural skills', 'Team-based care', 'Patient education'],
  },
  {
    id: 'ma',
    name: 'Medical Assistant',
    shortName: 'Medical Assistant',
    tagline: 'Prepare patients, support clinicians, and keep every visit moving.',
    icon: Activity,
    image: require('../../assets/images/newicons/medical-assistant.png'),
    videos: [
      'https://shadow360.app/videos/med-assistant-1.mp4',
      'https://shadow360.app/videos/med-assistant-2.mp4',
      'https://shadow360.app/videos/med-assistant-3.mp4',
    ],
    text: 'text-rose-600 dark:text-rose-400',
    bg: 'bg-rose-50 dark:bg-rose-950/40',
    solid: 'bg-rose-500',
    summary:
      'Medical Assistants are often a patient’s first and last touchpoint in a visit: rooming patients, taking vitals, and handling the clinical and administrative work that keeps a practice moving.',
    dayInLife: [
      'Rooming patients and recording vitals before the provider visit',
      'Preparing exam rooms and assisting during exams',
      'Scheduling, insurance verification, and basic patient records work',
      'Drawing blood or prepping specimens depending on the practice',
    ],
    education:
      'Certificate or diploma program, typically several months to 1 year, plus an optional certification exam (CMA/RMA).',
    roles: ['Clinical Medical Assistant', 'Certified Nursing Assistant (CNA)', 'Patient Care Technician'],
    skills: ['Vitals & basic clinical tasks', 'Organization', 'Patient-facing communication', 'Front-office operations'],
  },
  {
    id: 'technician',
    name: 'Technician',
    shortName: 'Technician',
    tagline: 'Operate the tools and perform the tests behind critical clinical decisions.',
    icon: Microscope,
    image: require('../../assets/images/newicons/lab-technician.png'),
    videos: [
      'https://shadow360.app/videos/technician-1.mp4',
      'https://shadow360.app/videos/technician-2.mp4',
      'https://shadow360.app/videos/technician-3.mp4',
      'https://shadow360.app/videos/technician-4.mp4',
    ],
    text: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-50 dark:bg-amber-950/40',
    solid: 'bg-amber-500',
    summary:
      'This path covers the technical, hands-on side of healthcare: running labs, imaging equipment, and surgical instrumentation. It’s a wide field with fast, focused training and direct patient impact.',
    dayInLife: [
      'Collecting and processing specimens (bloodwork, cultures, samples)',
      'Operating diagnostic or imaging equipment',
      'Prepping instruments and assisting in procedures',
      'Running and reading EKGs or other diagnostic tests',
    ],
    education:
      'Varies by specialty. Phlebotomy certification takes a few months, surgical tech or EKG tech about a year, and sonography or lab science an associate degree, about 2 years.',
    roles: ['Surgical Technologist', 'Phlebotomist', 'EKG Technician', 'Medical Laboratory Scientist', 'Sonographer', 'GI Technician'],
    skills: ['Precision & attention to detail', 'Equipment operation', 'Sterile technique', 'Fast turnaround under pressure'],
  },
  {
    id: 'healthit',
    name: 'Health IT & Data',
    shortName: 'Health IT / Data',
    tagline: 'Keep healthcare systems running and turn data into better decisions.',
    icon: Cpu,
    image: require('../../assets/images/newicons/health-it.png'),
    videos: ['https://shadow360.app/videos/health-it.mp4'],
    text: 'text-violet-600 dark:text-violet-400',
    bg: 'bg-violet-50 dark:bg-violet-950/40',
    solid: 'bg-violet-500',
    summary:
      'Healthcare runs on data and systems as much as it runs on clinicians. This path covers electronic health records, healthcare cybersecurity, AI in medicine, and clinical data analysis: the tech side of patient care.',
    dayInLife: [
      'Maintaining and troubleshooting electronic health record (EHR) systems',
      'Protecting patient data and monitoring for security risks',
      'Analyzing clinical data to spot trends and improve outcomes',
      'Building or evaluating tools that support clinicians and patients',
    ],
    education:
      'Bachelor’s degree in health informatics, information technology, data science, or computer science. Certifications like CPHIMS or CHDA add credibility.',
    roles: ['Health IT Specialist', 'Health Data Analyst', 'Clinical Informatics Coordinator', 'Healthcare Cybersecurity Analyst'],
    skills: ['Data analysis', 'Systems thinking', 'HIPAA & data privacy', 'Cross-team problem solving'],
  },
];

export function careerPathById(id: string | undefined): CareerPath {
  return CAREER_PATHS.find((p) => p.id === id) ?? CAREER_PATHS[0];
}

/** lucide-react-native icons take a `color` prop, not a className. */
export const CAREER_PATH_HEX: Record<CareerPathId, string> = {
  doctor: '#2563eb',
  nurse: '#059669',
  pa: '#0891b2',
  ma: '#e11d48',
  technician: '#d97706',
  healthit: '#7c3aed',
};
