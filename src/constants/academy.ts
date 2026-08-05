/**
 * Shadow360 Readiness Academy — native data layer.
 * PORTED from website/src/lib/academy.ts (keep content in sync with the website).
 * Differences from the web version: lucide-react-native icons, hex color tones
 * instead of Tailwind classes, AsyncStorage instead of localStorage.
 */
import {
  Award,
  Building2,
  ClipboardList,
  Compass,
  Dna,
  Handshake,
  HeartHandshake,
  Microscope,
  MonitorSmartphone,
  Scale,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Syringe,
  Users,
  type LucideIcon,
} from 'lucide-react-native';
import { useCallback, useEffect } from 'react';

import type { SpotArtName, StepArtName } from '@/components/academy-art';
import { createStore } from '@/constants/store';
import { refreshEligibility } from '@/hooks/use-eligibility';
import { completeModule, getAcademyProgress } from '@/lib/api';


export interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

/** Named colors used by lesson content blocks; mapped to Tailwind classes in the UI. */
export type LessonTone =
  | 'blue'
  | 'emerald'
  | 'amber'
  | 'violet'
  | 'rose'
  | 'cyan'
  | 'indigo'
  | 'teal'
  | 'orange'
  | 'fuchsia';

export interface CareerRole {
  name: string;
  education: string;
  overview: string;
  duties: string;
}

export interface CareerGroup {
  label: string;
  blurb: string;
  icon: LucideIcon;
  tone: LessonTone;
  roles: CareerRole[];
}

export interface ScenarioItem {
  situation: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

/** A block of teaching content, rendered in order before the module's quick check. */
export type LessonBlock =
  | { kind: 'text'; heading?: string; body: string }
  | { kind: 'facts'; items: { stat: string; label: string }[] }
  | { kind: 'callout'; tone: LessonTone; title: string; body: string; art?: SpotArtName }
  | {
      kind: 'terms';
      title: string;
      intro?: string;
      tone: LessonTone;
      items: { term: string; def: string }[];
    }
  | { kind: 'careers'; groups: CareerGroup[] }
  | { kind: 'journey'; title: string; intro: string; steps: { role: string; action: string }[] }
  | {
      kind: 'steps';
      title: string;
      intro?: string;
      tone: LessonTone;
      steps: { label: string; detail: string }[];
    }
  | {
      kind: 'visualsteps';
      title: string;
      intro?: string;
      tone: LessonTone;
      steps: { label: string; detail: string; art: StepArtName }[];
    }
  | {
      kind: 'visualgrid';
      title: string;
      intro?: string;
      tone: LessonTone;
      items: { label: string; detail: string; art: SpotArtName }[];
    }
  | {
      kind: 'rules';
      tone: LessonTone;
      dosLabel?: string;
      dontsLabel?: string;
      art?: SpotArtName;
      dos: string[];
      donts: string[];
    }
  | {
      kind: 'compare';
      title: string;
      intro: string;
      tone: LessonTone;
      pairs: { worse: string; better: string }[];
    }
  | { kind: 'scenarios'; title: string; intro: string; tone: LessonTone; items: ScenarioItem[] }
  | { kind: 'takeaways'; items: string[] };

export interface AcademyModule {
  id: string;
  number: number;
  title: string;
  objective: string;
  topics: string[];
  summary: string;
  icon: LucideIcon;
  tone: LessonTone;
  /** Rich teaching content shown before the quick check. Added per-module over time. */
  lesson?: LessonBlock[];
  quiz: QuizQuestion[];
  /** The capstone: rendered as the certification screen, not a teaching module. */
  assessment?: boolean;
}

const MODULE_1_LESSON: LessonBlock[] = [
  {
    kind: 'text',
    heading: 'Healthcare is bigger than you think',
    body: "When most people picture a healthcare career, they picture a doctor in a white coat. But for every physician, there's a whole team making care possible, nurses, technicians, lab scientists, IT specialists, and more. In this module you'll meet seven big families of healthcare careers: what each one does, and how much school each one takes. The goal isn't to pick one today. It's to see just how many doors are open to you.",
  },
  {
    kind: 'facts',
    items: [
      { stat: '17M+', label: 'healthcare workers in the U.S.' },
      { stat: '7', label: 'career families in this module' },
      { stat: 'under 1 yr', label: 'to start some of these careers' },
    ],
  },
  {
    kind: 'callout',
    tone: 'blue',
    title: 'Why this matters for shadowing',
    body: "Knowing who's who helps you make the most of your shift. When you can tell a medical assistant from a nurse from a PA, you'll actually understand what you're watching, and ask much sharper questions.",
  },
  {
    kind: 'text',
    heading: 'Explore the seven career families',
    body: 'Tap any role to see what they do, the education it takes, and their day-to-day responsibilities.',
  },
  {
    kind: 'careers',
    groups: [
      {
        label: 'Direct Patient Care',
        blurb: 'The people who diagnose, treat, and care for patients face to face.',
        icon: Stethoscope,
        tone: 'blue',
        roles: [
          {
            name: 'Physician (MD/DO)',
            education: '4 yrs college + 4 yrs medical school + 3–7 yrs residency',
            overview: 'The most extensively trained members of the team, physicians diagnose illness and lead treatment decisions.',
            duties: 'Examine patients, order and interpret tests, prescribe treatment, perform procedures, and lead the care team.',
          },
          {
            name: 'Physician Assistant (PA)',
            education: "4 yrs college + a 2–3 yr master's PA program",
            overview: 'PAs practice medicine as part of a care team, often with a great deal of independence.',
            duties: 'Take histories, examine patients, diagnose, prescribe, and assist in procedures alongside physicians.',
          },
          {
            name: 'Nurse Practitioner (NP)',
            education: 'Nursing degree + RN license + a master’s or doctorate',
            overview: 'Advanced practice nurses who can diagnose conditions and manage treatment.',
            duties: 'Examine and diagnose patients, order and interpret tests, prescribe medications, and manage care plans.',
          },
          {
            name: 'Registered Nurse (RN)',
            education: '2–4 yr nursing degree + licensing exam',
            overview: 'Nurses are the constant presence at the bedside.',
            duties: 'Monitor patients, give medications and treatments, educate families, and coordinate care.',
          },
          {
            name: 'Medical Assistant (MA)',
            education: 'Certificate or diploma program, often under a year',
            overview: "MAs keep a clinic moving and are often a patient's first and last contact of a visit.",
            duties: 'Room patients, take vitals, prep exam rooms, and handle scheduling and records.',
          },
          {
            name: 'Certified Nursing Assistant (CNA)',
            education: 'State-approved program, a few weeks to a few months',
            overview:
              'CNAs provide hands-on daily care, helping patients with bathing, dressing, eating, mobility, and other essential activities.',
            duties: 'Monitor vital signs, report changes to nurses, and support patients’ safety, comfort, and dignity.',
          },
        ],
      },
      {
        label: 'Healthcare Operations',
        blurb: 'The professionals who keep the organization running so care can happen.',
        icon: Building2,
        tone: 'indigo',
        roles: [
          {
            name: 'Practice Manager',
            education: "Bachelor's, often in healthcare administration",
            overview: 'Runs the business side of a clinic or practice.',
            duties: 'Manage staff, budgets, scheduling, and day-to-day operations.',
          },
          {
            name: 'Patient Experience Manager',
            education: "Bachelor's in healthcare admin or a related field",
            overview: "Focuses on making the patient's journey smooth and positive.",
            duties: 'Gather feedback, resolve concerns, and improve service quality.',
          },
          {
            name: 'Healthcare Finance',
            education: "Bachelor's or master's in finance or accounting",
            overview: 'Keeps the organization financially healthy.',
            duties: 'Manage budgets, oversee billing, and handle financial planning.',
          },
          {
            name: 'Medical Billing & Coding',
            education: 'Certificate or associate degree',
            overview: 'Translates care into the standardized codes insurers use to pay for it.',
            duties: 'Assign codes to diagnoses and procedures, and process insurance claims.',
          },
        ],
      },
      {
        label: 'Laboratory & Diagnostic Medicine',
        blurb: 'The detectives who diagnose disease by studying samples under the microscope.',
        icon: Microscope,
        tone: 'teal',
        roles: [
          {
            name: 'Medical Laboratory Scientist',
            education: "Bachelor's in medical or clinical laboratory science",
            overview: 'Runs the tests that guide most medical decisions.',
            duties: 'Analyze blood, urine, and tissue samples and report results to providers.',
          },
          {
            name: 'Pathologist',
            education: 'Medical school + 3–4 yr residency in pathology',
            overview: 'A physician who diagnoses disease from tissue and lab results.',
            duties: 'Examine biopsies, interpret lab data, and confirm diagnoses like cancer.',
          },
          {
            name: 'Cytotechnologist',
            education: "Bachelor's degree + specialized training",
            overview:
              'Cytotechnologists examine cells under a microscope to identify abnormalities such as cancer.',
            duties: 'Screen cell samples for abnormal cells — work that helps physicians detect diseases and make accurate diagnoses.',
          },
          {
            name: 'Histotechnologist',
            education: "Associate or bachelor's degree",
            overview: 'Prepares tissue so it can be examined under a microscope.',
            duties: 'Process, slice, and stain tissue samples for pathologists to review.',
          },
          {
            name: 'Cytogenetic Technologist',
            education: "Bachelor's in a life science",
            overview: 'Studies chromosomes to find genetic conditions.',
            duties: 'Analyze chromosomes to help diagnose genetic disorders and some cancers.',
          },
        ],
      },
      {
        label: 'Imaging & Diagnostic Technology',
        blurb: 'The pros who let doctors see inside the body without surgery.',
        icon: ScanLine,
        tone: 'cyan',
        roles: [
          {
            name: 'Diagnostic Sonographer (Ultrasound)',
            education: "Associate or bachelor's degree in sonography",
            overview: 'Uses sound waves to create real-time images of the body.',
            duties: 'Operate ultrasound equipment, capture images, and work with radiologists.',
          },
          {
            name: 'Radiologic Technologist',
            education: 'Associate degree + certification',
            overview: 'Performs X-rays, CT scans, and other imaging exams.',
            duties: 'Position patients, run imaging machines, and keep everyone safe from radiation.',
          },
        ],
      },
      {
        label: 'Surgical & Procedural Careers',
        blurb: 'The hands-on team members who assist during procedures and tests.',
        icon: Syringe,
        tone: 'rose',
        roles: [
          {
            name: 'Surgical Technologist',
            education: 'Certificate or associate degree',
            overview: 'Keeps the operating room sterile and ready.',
            duties: 'Prepare instruments, maintain the sterile field, and hand tools to surgeons.',
          },
          {
            name: 'Endoscopy Technician',
            education: 'Certificate or on-the-job training',
            overview: 'Assists during scope procedures like colonoscopies.',
            duties: 'Prep and clean scopes, assist the physician, and support the patient.',
          },
          {
            name: 'Phlebotomist',
            education: 'Certificate program, often a few months',
            overview: 'The specialists who draw blood for testing.',
            duties: 'Collect blood samples safely, label them, and keep patients at ease.',
          },
        ],
      },
      {
        label: 'Digital Health & Innovation',
        blurb: 'The tech minds transforming how modern medicine works.',
        icon: MonitorSmartphone,
        tone: 'violet',
        roles: [
          {
            name: 'Health IT Specialist',
            education: "Bachelor's in health informatics or IT",
            overview: 'Keeps the digital backbone of healthcare running.',
            duties: 'Maintain electronic health record systems and support clinical staff.',
          },
          {
            name: 'AI in Healthcare',
            education: 'Advanced degree in CS, data science, or a related field',
            overview: 'Builds and applies AI tools that support diagnosis and care.',
            duties: 'Develop and test algorithms that help detect disease and predict outcomes.',
          },
          {
            name: 'Health Data Scientist',
            education: "Bachelor's or master's in data science or statistics",
            overview: 'Finds patterns in health data that improve care.',
            duties: 'Analyze large datasets to spot trends and guide clinical decisions.',
          },
        ],
      },
      {
        label: 'Research & Biotechnology',
        blurb: "The innovators developing tomorrow's treatments.",
        icon: Dna,
        tone: 'emerald',
        roles: [
          {
            name: 'Clinical Research Coordinator',
            education: "Bachelor's in a health or science field",
            overview: 'Runs the day-to-day of clinical trials.',
            duties: 'Enroll participants, follow protocols, and keep trials safe and organized.',
          },
          {
            name: 'Physician-Scientist',
            education: 'Medical school + PhD (MD-PhD), 7–10+ yrs of training',
            overview: 'Both a doctor and a researcher, bridging the lab and the clinic.',
            duties: 'Treat patients and run research that turns discoveries into new treatments.',
          },
        ],
      },
    ],
  },
  {
    kind: 'journey',
    title: 'One patient, a whole team',
    intro: 'Say someone comes in with stomach pain. Watch how many careers touch a single visit:',
    steps: [
      { role: 'Medical Assistant', action: 'Rooms the patient and takes their vitals.' },
      { role: 'Physician', action: 'Examines them and suspects a GI issue.' },
      { role: 'Phlebotomist', action: 'Draws blood to send to the lab.' },
      { role: 'Medical Laboratory Scientist', action: 'Runs the bloodwork and flags a result.' },
      { role: 'Sonographer', action: 'Performs an ultrasound to look closer.' },
      { role: 'Pathologist', action: 'Reviews a biopsy and confirms the diagnosis.' },
      { role: 'Nurse', action: 'Explains the treatment plan and next steps.' },
      { role: 'Biller & Coder', action: 'Makes sure the visit is properly recorded and covered.' },
    ],
  },
  {
    kind: 'takeaways',
    items: [
      'Healthcare is a team, dozens of careers work together around every patient.',
      'Not every path runs through medical school; some start in under a year.',
      'Direct patient care is just one of seven big families of healthcare careers.',
      'Knowing who does what makes you a sharper, more prepared observer.',
    ],
  },
];

const MODULE_2_LESSON: LessonBlock[] = [
  {
    kind: 'text',
    heading: 'The one rule that comes before everything',
    body: "Before you learn a single medical term, you have to learn this: what happens in a clinic stays in the clinic. Patients trust the people around them with some of their most private information. As a shadowing student, that trust extends to you the moment you walk in. This module is about how to earn it and never break it.",
  },
  {
    kind: 'facts',
    items: [
      { stat: '1996', label: 'the year HIPAA became law' },
      { stat: '18', label: 'kinds of info that count as PHI' },
      { stat: 'You', label: 'must follow it as an observer' },
    ],
  },
  {
    kind: 'text',
    heading: 'So what is HIPAA?',
    body: "HIPAA, the Health Insurance Portability and Accountability Act, is a federal law that protects patients' health information. It sets the rules for who can see a patient's information and how it must be kept private. In a clinic it applies to everyone in the building: doctors, nurses, front-desk staff, and yes, shadowing students. The moment you step into a clinical space, you're trusted with private information, and protecting it becomes your responsibility too.",
  },
  {
    kind: 'callout',
    tone: 'rose',
    title: 'The simple test for PHI',
    body: "Protected Health Information (PHI) is any detail that could identify a patient, their name, birth date, address, photo, or medical condition. Rule of thumb: if it could point back to a specific person, treat it as private.",
  },
  {
    kind: 'text',
    heading: 'What that looks like day to day',
    body: 'Most of protecting privacy comes down to a short list of habits. Here are the ones that matter most while you shadow.',
  },
  {
    kind: 'rules',
    tone: 'rose',
    dos: [
      'Keep everything you see and hear strictly confidential',
      "Ask a supervisor whenever you're unsure if something is allowed",
      'Report it immediately if private information is accidentally exposed',
      'Only view information you are directly shown',
    ],
    donts: [
      'Take photos, videos, or screen recordings in clinical areas',
      'Post about patients online, even with no names',
      'Discuss patients with friends or family',
      "Look up records of patients you aren't observing",
    ],
  },
  {
    kind: 'text',
    heading: 'Test your judgment',
    body: 'HIPAA makes the most sense in real situations. Read each one and pick what you would actually do.',
  },
  {
    kind: 'scenarios',
    title: 'Clinical scenarios',
    intro: 'There are no trick questions here, just think about what protects the patient.',
    tone: 'rose',
    items: [
      {
        situation: 'A week after your shift, a patient you observed recognizes you at the grocery store and waves hello.',
        question: 'Later, is it okay to tell your friends you saw them at their appointment?',
        options: [
          'No, even the fact that they were a patient is private',
          "Yes, since you wouldn't mention their condition",
          'Yes, they greeted you first',
        ],
        correct: 0,
        explanation: 'Even knowing that someone is a patient is protected information. A friendly wave in public does not change that.',
      },
      {
        situation: 'Your shadowing day was incredible and you want to share it on social media.',
        question: 'Which post keeps you on the right side of HIPAA?',
        options: [
          '"Learned so much shadowing today!" with no patient details',
          'A photo from inside the exam room',
          'The story of the unusual case you watched',
        ],
        correct: 0,
        explanation: 'Keep posts general. No photos from clinical areas, and no patient cases, even when you leave out names.',
      },
      {
        situation: "A physician is showing you a fascinating scan on the monitor and says it's a great teaching example.",
        question: 'Can you snap a quick photo for your own notes?',
        options: [
          'No, no photos in clinical areas, period',
          "Yes, as long as the patient's name isn't on screen",
          "Yes, since it's just for learning",
        ],
        correct: 0,
        explanation: 'Photography and recording are off-limits in clinical areas, even for educational notes. Write it down instead.',
      },
    ],
  },
  {
    kind: 'takeaways',
    items: [
      "If a detail could identify a patient, it's protected, including the fact that they're a patient at all.",
      'No photos, no recordings, and no posting about patients online.',
      'When in doubt, ask a supervisor before you share or do anything.',
      'Report accidental exposures right away instead of ignoring them.',
    ],
  },
];

const MODULE_3_LESSON: LessonBlock[] = [
  {
    kind: 'text',
    heading: 'Professionalism is how you earn trust',
    body: "You don't need a medical degree to make a great impression, you need to be reliable, respectful, and easy to have around. Professionalism is the set of small habits that tell a busy care team, \"You can trust me near your patients.\" Get these right and doors open. This module walks through what that looks like from the moment you arrive.",
  },
  {
    kind: 'facts',
    items: [
      { stat: '7 sec', label: 'to make a first impression' },
      { stat: '5 min', label: 'early is "on time"' },
      { stat: '100%', label: 'of it is in your control' },
    ],
  },
  {
    kind: 'text',
    heading: 'Look the part',
    body: 'When you look prepared, people treat you like you belong there. Follow whatever dress code the practice gives you, and when in doubt, dress a notch more conservatively than you think you need to.',
  },
  {
    kind: 'rules',
    tone: 'amber',
    dosLabel: 'Wear',
    dontsLabel: 'Skip',
    dos: [
      "Neat, modest clothing that follows the practice's dress code",
      'Closed-toe shoes you can stand and walk in all day',
      'Your ID or badge, kept visible',
      'Hair clean, neat, and professional — long hair tied back while in the medical office',
      'Nails clean and short',
    ],
    donts: [
      "Jeans, shorts, or graphic tees, unless you're told they're fine",
      'Strong perfume or cologne, some patients are sensitive',
      'Artificial nails, long extensions, or heavy nail decorations',
      'Flashy jewelry or anything distracting',
      "Anything you'd wear to hang out with friends",
    ],
  },
  {
    kind: 'text',
    heading: 'The first thirty seconds',
    body: 'A quick, warm introduction sets the tone for your whole shift. You don\'t need a speech, just a friendly line that tells people who you are and why you\'re there.',
  },
  {
    kind: 'callout',
    tone: 'amber',
    title: 'An intro that always works',
    body: '"Hi, I\'m [your name], a Shadow360 student, thank you for letting me observe today." Say it to the provider you\'re shadowing, and to patients when it feels appropriate. Warm, brief, done.',
  },
  {
    kind: 'compare',
    title: 'Small shifts, big difference',
    intro: 'Same situation, two ways to handle it. The difference is what people remember.',
    tone: 'amber',
    pairs: [
      { worse: 'Showing up right at the start time', better: 'Arriving 5–10 minutes early and ready to go' },
      { worse: 'Glancing at your phone when things get slow', better: 'Phone away and silent, stay present and keep observing' },
      { worse: 'Leaning in to get a better view', better: 'Hanging back and asking where you should stand' },
      { worse: 'Answering with "yeah" or "what?"', better: 'Answering with "yes," "thank you," or "could you repeat that?"' },
      { worse: 'Getting defensive when a mentor corrects you', better: 'Saying "thank you" and actually applying the feedback' },
    ],
  },
  {
    kind: 'text',
    heading: 'Read the room',
    body: 'Professionalism is really just paying attention to the people around you. Try these situations.',
  },
  {
    kind: 'scenarios',
    title: 'Clinical scenarios',
    intro: 'Think about what keeps you respectful, useful, and easy to trust.',
    tone: 'amber',
    items: [
      {
        situation: "A patient turns to you mid-visit and asks, \"So what do you think is wrong with me?\"",
        question: "What's the right move?",
        options: [
          "Kindly say you're a student here to observe, and let the care team answer",
          'Offer your best guess to be helpful',
          "Pretend you didn't hear the question",
        ],
        correct: 0,
        explanation: "You're there to observe, not to give medical opinions. Gently redirecting to the care team is both honest and safe.",
      },
      {
        situation: 'The shadowing coordinator emails you to confirm next week\'s shift.',
        question: "What's the professional way to reply?",
        options: [
          'A prompt, polite reply that confirms, with a greeting and your name',
          'A quick "k"',
          "Nothing, you'll just show up",
        ],
        correct: 0,
        explanation: 'Clear, timely, polite email replies are part of professionalism, and they make you easy to work with.',
      },
      {
        situation: "A nurse you're shadowing seems stressed and answers you a little sharply.",
        question: 'How do you handle it?',
        options: [
          "Stay polite, give them space, and don't take it personally",
          'Match their tone so they know you noticed',
          'Go complain to the physician',
        ],
        correct: 0,
        explanation: 'Clinical days get intense. Staying gracious under pressure is exactly the professionalism this module is about.',
      },
    ],
  },
  {
    kind: 'takeaways',
    items: [
      'Professionalism is a set of small, learnable habits, not a personality type.',
      'Show up early, dressed right, phone away, and ready to observe.',
      'A warm introduction and polite communication build instant trust.',
      'Feedback is a gift: thank people for it and apply it.',
    ],
  },
];

const MODULE_4_LESSON: LessonBlock[] = [
  {
    kind: 'text',
    heading: 'Safety first, for everyone in the room',
    body: "Clinical spaces carry real risks: germs spread, sharp tools are everywhere, and blood and body fluids can pass on infection. The good news? A handful of simple habits protect you and every patient around you. This module covers the essentials so you can walk in confident, not nervous.",
  },
  {
    kind: 'facts',
    items: [
      { stat: '#1', label: 'way to stop the spread of germs' },
      { stat: '20 sec', label: 'of scrubbing to clean your hands' },
      { stat: '1 in 31', label: 'hospital patients has an infection at any time' },
    ],
  },
  {
    kind: 'text',
    heading: 'Clean hands are your superpower',
    body: "It sounds almost too simple, but hand hygiene is the single most effective thing anyone in healthcare does to prevent infection. Do it right and do it often.",
  },
  {
    kind: 'visualsteps',
    title: 'Wash your hands like a pro',
    intro: 'The whole thing takes about 30 seconds. Here it is, step by step.',
    tone: 'orange',
    steps: [
      { label: 'Wet', art: 'wet', detail: 'Wet your hands with clean running water and apply soap.' },
      { label: 'Lather', art: 'lather', detail: 'Backs of hands, between fingers, and under the nails.' },
      { label: 'Scrub', art: 'scrub', detail: 'Scrub for at least 20 seconds, about two "Happy Birthday"s.' },
      { label: 'Rinse', art: 'rinse', detail: 'Rinse well under clean, running water.' },
      { label: 'Dry', art: 'dry', detail: 'Dry with a clean towel or air dry. No sink? Use sanitizer.' },
    ],
  },
  {
    kind: 'callout',
    tone: 'orange',
    title: 'Clean them at these moments',
    body: 'Before and after any patient contact, before and after putting on gloves, and after touching anything in the room. When in doubt, wash, nobody has ever gotten in trouble for having clean hands.',
  },
  {
    kind: 'text',
    heading: 'Your protective gear (PPE)',
    body: "PPE stands for Personal Protective Equipment, the gear that puts a barrier between you and germs. As a shadowing student you'll mostly deal with gloves and masks, but here's the full kit.",
  },
  {
    kind: 'visualgrid',
    title: 'The four pieces of PPE',
    tone: 'orange',
    items: [
      { label: 'Gloves', art: 'gloves', detail: 'Protect your hands from fluids and germs.' },
      { label: 'Mask', art: 'mask', detail: 'Covers your nose and mouth.' },
      { label: 'Gown', art: 'gown', detail: 'Shields your clothes and skin.' },
      { label: 'Eye protection', art: 'goggles', detail: 'Guards against splashes.' },
    ],
  },
  {
    kind: 'rules',
    tone: 'orange',
    dosLabel: 'Do',
    dontsLabel: "Don't",
    art: 'gloves',
    dos: [
      'Put on fresh gloves when a supervisor asks, and for any contact with fluids',
      'Wear a mask wherever the practice requires one',
      'Change gloves between tasks or patients',
      'Wash your hands right after taking gloves off',
    ],
    donts: [
      'Touch your face, phone, or hair while gloved',
      'Reuse gloves or a disposable mask',
      'Pull your mask down to talk',
      'Assume gloves replace handwashing',
    ],
  },
  {
    kind: 'text',
    heading: 'Handling the serious stuff',
    body: 'Two situations call for extra care every time: sharp objects and anything involving blood or an emergency.',
  },
  {
    kind: 'callout',
    tone: 'rose',
    title: 'Never handle a sharp',
    art: 'sharps',
    body: "Needles, scalpels, and other sharp tools are handled only by trained staff. Never pick one up or move it, even to be helpful. If you see one out of place, tell a staff member right away. And treat all blood and body fluids as if they carry infection, that habit is what \"bloodborne pathogen safety\" really means.",
  },
  {
    kind: 'callout',
    tone: 'orange',
    title: 'In an emergency, step back',
    body: "If a patient suddenly needs urgent care, the most helpful thing you can do is get out of the way. Stay calm, step back so the team has room, and follow their instructions exactly. Know where the exits are, and if you ever feel faint, say so and sit down.",
  },
  {
    kind: 'text',
    heading: 'Put it to the test',
    body: 'Quick judgment calls you might actually face on a shift.',
  },
  {
    kind: 'scenarios',
    title: 'Clinical scenarios',
    intro: 'Pick the choice that keeps you and the patient safe.',
    tone: 'orange',
    items: [
      {
        situation: "You're wearing gloves during a procedure and your nose starts to itch.",
        question: 'What do you do?',
        options: [
          "Leave it, never touch your face with gloves on; handle it after you remove and wash",
          'Give it a quick scratch',
          'Rub it with your sleeve',
        ],
        correct: 0,
        explanation: 'Gloves pick up germs fast. Touching your face with them defeats the purpose, deal with the itch after removing them and washing.',
      },
      {
        situation: 'While shadowing, you notice a used needle on a tray after a procedure.',
        question: 'What should you do?',
        options: [
          'Leave it alone and immediately notify the medical staff',
          'Pick it up carefully and place it in the sharps container',
          "Cover it with a tissue so no one sees it",
        ],
        correct: 0,
        explanation: 'Never touch or attempt to dispose of a used needle. Immediately alert a staff member so it can be handled safely and placed in an approved sharps container.',
      },
      {
        situation: 'During a blood draw, a drop of blood lands on the outside of your glove.',
        question: 'Best response?',
        options: [
          'Tell your supervisor and follow their guidance to remove the gloves and wash',
          'Wipe it on a paper towel and keep going',
          "Ignore it since it didn't touch your skin",
        ],
        correct: 0,
        explanation: 'Any contact with blood is worth flagging. Your supervisor will walk you through removing gloves safely and washing up.',
      },
    ],
  },
  {
    kind: 'takeaways',
    items: [
      'Clean hands, done the right way, are the best defense against infection.',
      "Treat every patient's blood and body fluids as potentially infectious.",
      'Gloves and masks only work if you use and remove them properly.',
      'Never touch sharps, and in an emergency, step back and follow staff.',
    ],
  },
];

const MODULE_5_LESSON: LessonBlock[] = [
  {
    kind: 'text',
    heading: 'Behind every chart is a person',
    body: "The patients you'll observe are often having one of the harder days of their lives. You don't need to say the perfect thing, most of empathy is quiet: paying attention, respecting space, and treating people with dignity. This module is about how to be a warm, calm presence in the room without ever overstepping.",
  },
  {
    kind: 'facts',
    items: [
      { stat: '#1', label: 'thing patients remember is how you made them feel' },
      { stat: '2:1', label: 'listen about twice as much as you speak' },
      { stat: '100%', label: 'of patients deserve dignity, every time' },
    ],
  },
  {
    kind: 'text',
    heading: 'Listening is the whole job',
    body: "As an observer, your most powerful tool is attention. Active listening means fully focusing on the person in front of you, eyes up, phone away, no interrupting, no rehearsing your next question. People can feel the difference between being heard and being waited out.",
  },
  {
    kind: 'compare',
    title: 'Small things patients notice',
    intro: 'None of these are dramatic. They just add up to feeling respected or not.',
    tone: 'fuchsia',
    pairs: [
      { worse: 'Staring during a private or vulnerable moment', better: 'Softening your gaze or looking away to give space' },
      { worse: 'Interrupting to ask a question mid-exam', better: 'Holding your questions until the provider is free' },
      { worse: 'Reacting with "ew" or surprise at a wound', better: 'Keeping a calm, neutral, kind expression' },
      { worse: 'Referring to "the diabetic in room 3"', better: 'Remembering they\'re a person first: "the patient in room 3"' },
      { worse: 'Glancing at the clock while someone opens up', better: 'Giving them your full, unhurried attention' },
    ],
  },
  {
    kind: 'callout',
    tone: 'fuchsia',
    title: 'Warmth, with boundaries',
    body: "Being kind doesn't mean being a friend, a counselor, or a second opinion. Keep the relationship professional: don't give medical advice or reassurance, don't ask probing personal questions, and don't promise anything about a patient's care or outcome. Warm and appropriate is the sweet spot.",
  },
  {
    kind: 'text',
    heading: 'Observing with empathy',
    body: 'A short list of habits that keep you respectful, present, and easy to have in the room.',
  },
  {
    kind: 'rules',
    tone: 'fuchsia',
    dosLabel: 'Do',
    dontsLabel: "Don't",
    dos: [
      "Greet patients warmly and introduce yourself when it's appropriate",
      'Listen fully, eyes up, phone away, no interrupting',
      'Follow the patient and provider on how close to stand',
      'Keep a calm, kind expression, even in hard moments',
    ],
    donts: [
      'Offer opinions, reassurance, or medical advice',
      'Ask patients probing or personal questions',
      "React visibly to a patient's condition or appearance",
      'Assume everyone shares your background or beliefs',
    ],
  },
  {
    kind: 'text',
    heading: 'Read the room',
    body: 'Empathy is really just paying attention to what a person needs. Try these.',
  },
  {
    kind: 'scenarios',
    title: 'Clinical scenarios',
    intro: 'Pick the response that puts the patient first.',
    tone: 'fuchsia',
    items: [
      {
        situation: 'A patient declines a handshake and avoids eye contact, which reads as standoffish to you.',
        question: 'How do you interpret it?',
        options: [
          'It may reflect their culture or comfort, respect it without judgment',
          "They're being rude to you",
          "They don't want you in the room",
        ],
        correct: 0,
        explanation: 'Eye contact and touch norms vary widely across cultures and individuals. Meeting people where they are is cultural competence in action.',
      },
      {
        situation: 'A friendly patient asks for your phone number so you can stay in touch after the shift.',
        question: 'What do you do?',
        options: [
          'Kindly decline and keep the relationship professional',
          "Give it to them so you're not rude",
          'Give them a fake number to avoid the awkwardness',
        ],
        correct: 0,
        explanation: 'Warmth is great; personal relationships with patients cross a professional boundary. A kind, honest decline is the right call.',
      },
      {
        situation: 'A patient is quiet and withdrawn, giving only one-word answers.',
        question: "What's the most empathetic response?",
        options: [
          'Give them space and keep a gentle, calm presence',
          'Try to cheer them up with a few jokes',
          'Ask them why they seem upset',
        ],
        correct: 0,
        explanation: 'Reading that someone needs quiet, not conversation, is emotional intelligence. Presence matters more than words.',
      },
    ],
  },
  {
    kind: 'takeaways',
    items: [
      'Most of empathy is quiet: attention, space, and dignity.',
      'Listen more than you talk, and never interrupt a patient.',
      'Stay warm but keep clear professional boundaries.',
      "Respect that people's norms and comfort levels differ from yours.",
    ],
  },
];

const MODULE_6_LESSON: LessonBlock[] = [
  {
    kind: 'text',
    heading: 'The rules behind the rules',
    body: "Every choice a care team makes runs on a set of ethical principles, ideas about what's right, fair, and respectful for a patient. You won't be making these calls as an observer, but understanding them helps you see why providers act the way they do, and how to carry yourself with the same integrity.",
  },
  {
    kind: 'facts',
    items: [
      { stat: '2,400 yrs', label: 'of "first, do no harm"' },
      { stat: '4', label: 'core principles behind the decisions' },
      { stat: '100%', label: 'informed consent, never optional' },
    ],
  },
  {
    kind: 'terms',
    title: 'The principles that guide care',
    intro: "Four ideas come up again and again in medicine. Learn the words and you'll start to spot them everywhere.",
    tone: 'indigo',
    items: [
      {
        term: 'Autonomy',
        def: "The patient's right to make their own decisions about their body and care, even when the team disagrees.",
      },
      {
        term: 'Informed consent',
        def: 'A patient agreeing to care only after they truly understand the risks, benefits, and alternatives.',
      },
      {
        term: 'Beneficence',
        def: "Acting in the patient's best interest, doing what genuinely helps them.",
      },
      {
        term: 'Non-maleficence',
        def: '"First, do no harm." Avoiding treatments that could hurt more than they help.',
      },
    ],
  },
  {
    kind: 'callout',
    tone: 'indigo',
    title: 'Confidentiality is an ethical duty, too',
    body: "You met this in the HIPAA module as a law, it's also a core ethical promise. Protecting what a patient shares isn't just about avoiding penalties; it's about being worthy of their trust.",
  },
  {
    kind: 'text',
    heading: 'When principles collide',
    body: "Real dilemmas happen when good principles pull in different directions, like a patient refusing care that would help them (autonomy vs. beneficence). Carefully weighing those trade-offs is ethical decision-making. As a student, your job isn't to solve the dilemma or take sides; it's to observe respectfully and keep your opinions to yourself.",
  },
  {
    kind: 'text',
    heading: 'Your role as an ethical observer',
    body: 'You hold yourself to the same standards as the team, in the ways that apply to you.',
  },
  {
    kind: 'rules',
    tone: 'indigo',
    dosLabel: 'Do',
    dontsLabel: "Don't",
    dos: [
      "Respect that a patient's decisions are theirs to make",
      'Keep everything you see and hear confidential',
      'Defer to the care team on every clinical and ethical call',
      "Hold questions about a decision until you're privately with your mentor",
    ],
    donts: [
      'Judge a patient for the choices they make',
      'Share your opinion on their care with them',
      "Interfere with or try to influence a patient's decision",
      'Assume you know the full story behind a decision',
    ],
  },
  {
    kind: 'text',
    heading: 'Think it through',
    body: 'A few situations where the right move is quieter than it feels.',
  },
  {
    kind: 'scenarios',
    title: 'Clinical scenarios',
    intro: 'Pick the response that respects the patient and your role.',
    tone: 'indigo',
    items: [
      {
        situation: 'A patient decides to refuse a treatment the doctor strongly recommends.',
        question: "As an observer, what's the right mindset?",
        options: [
          'Respect their autonomy, the decision is theirs to make',
          'Hope the doctor talks them out of it',
          "Decide they're making a mistake",
        ],
        correct: 0,
        explanation: "Autonomy means competent patients get to make their own choices, even ones the team wouldn't. Your role is to respect that.",
      },
      {
        situation: "A provider is getting a patient's consent for a procedure, and you're not sure the patient fully understood.",
        question: "What's appropriate for you to do?",
        options: [
          'Let the provider handle consent, ensuring understanding is their job, not yours',
          'Step in and explain the procedure yourself',
          "Tell the patient they shouldn't sign",
        ],
        correct: 0,
        explanation: 'Obtaining informed consent is the provider\'s responsibility. If something genuinely worries you, raise it privately with your mentor afterward, never in the room.',
      },
      {
        situation: 'A grateful patient tries to give you a small gift at the end of your shift.',
        question: 'How do you respond?',
        options: [
          "Politely decline and explain you're not able to accept gifts",
          "Accept it so you don't seem rude",
          "Take it quietly and don't mention it",
        ],
        correct: 0,
        explanation: 'Declining gifts keeps the relationship professional and free of any sense of obligation. A warm "thank you, but I can\'t" is perfect.',
      },
    ],
  },
  {
    kind: 'takeaways',
    items: [
      'Care runs on ethical principles: autonomy, beneficence, non-maleficence, and more.',
      'Competent patients have the right to make their own decisions.',
      'Confidentiality is both a law and an ethical promise.',
      'As an observer, respect every decision and keep your opinions to yourself.',
    ],
  },
];

const MODULE_7_LESSON: LessonBlock[] = [
  {
    kind: 'text',
    heading: 'How the place actually runs',
    body: "A clinic can look like controlled chaos from the outside, but there's a rhythm to it: patients flow through predictable steps, a team hands off to one another, and a shared record keeps everyone in sync. Once you can see the pattern, a shadowing shift makes a lot more sense, and you'll know exactly where you fit.",
  },
  {
    kind: 'facts',
    items: [
      { stat: '≈15 min', label: 'the average primary-care visit' },
      { stat: '5+', label: 'roles behind a single appointment' },
      { stat: '1', label: 'shared record: the EMR' },
    ],
  },
  {
    kind: 'text',
    heading: 'A visit, step by step',
    body: 'Most outpatient visits follow the same path. Watch for these stages during your shift.',
  },
  {
    kind: 'steps',
    title: 'The flow of a clinic visit',
    tone: 'cyan',
    steps: [
      { label: 'Check-in', detail: "Front-desk staff verify the patient's details and insurance and let the team know they've arrived." },
      { label: 'Rooming', detail: 'A medical assistant takes vitals and updates the chart before the provider comes in.' },
      { label: 'The visit', detail: 'The provider examines the patient, talks through the plan, and documents it as they go.' },
      { label: 'Orders', detail: 'Any tests, prescriptions, or referrals are entered and sent out.' },
      { label: 'Check-out', detail: 'Staff schedule follow-ups and make sure the patient leaves knowing the next steps.' },
    ],
  },
  {
    kind: 'callout',
    tone: 'cyan',
    title: 'Hospitals run around the clock',
    body: 'A clinic is usually 9-to-5 and outpatient. A hospital is bigger, open 24/7, and split into many departments, so you\'ll see more handoffs, shift changes, and specialists working together on one patient.',
  },
  {
    kind: 'terms',
    title: "Words you'll hear a lot",
    intro: "You don't need to memorize these, but recognizing them helps you follow what's happening.",
    tone: 'cyan',
    items: [
      { term: 'EMR / EHR', def: "Electronic Medical (or Health) Record, the digital chart holding a patient's history." },
      { term: 'Vitals', def: 'Basic body measurements: temperature, blood pressure, pulse, and breathing rate.' },
      { term: 'Referral', def: 'When a provider sends a patient to a specialist for further care.' },
      { term: 'Chart / documentation', def: 'The written record of everything done and decided during a visit.' },
      { term: 'Rx', def: 'Shorthand for a prescription.' },
    ],
  },
  {
    kind: 'callout',
    tone: 'cyan',
    title: 'The chart is how the team talks',
    body: "All that typing you'll see isn't busywork. Clear documentation is how a nurse, a doctor, and a specialist stay on the same page about one patient, and it's what keeps care safe and efficient.",
  },
  {
    kind: 'text',
    heading: 'See it in action',
    body: 'A few things you might notice on a real shift.',
  },
  {
    kind: 'scenarios',
    title: 'Clinical scenarios',
    intro: 'Pick the move that fits the flow and your role in it.',
    tone: 'cyan',
    items: [
      {
        situation: 'You notice the clinic is running about 30 minutes behind schedule.',
        question: "What's the professional way to handle the wait?",
        options: [
          'Stay patient and use the time to observe how the team works',
          "Ask the staff why they're so slow",
          "Let them know you're getting bored",
        ],
        correct: 0,
        explanation: 'Delays are normal in a busy clinic. Waiting gracefully, and watching the workflow, is exactly what a good observer does.',
      },
      {
        situation: "A provider uses a medical term you've never heard during a visit.",
        question: 'What should you do?',
        options: [
          'Jot it down and ask your mentor about it later, between patients',
          'Interrupt to ask what it means',
          "Nod along and hope it wasn't important",
        ],
        correct: 0,
        explanation: 'Curiosity is great; timing is everything. Save your questions for a natural break so you don\'t disrupt the visit.',
      },
      {
        situation: "You can't tell whether the person taking vitals is a nurse or a medical assistant.",
        question: "What's the best move?",
        options: [
          'Observe quietly and ask your mentor to clarify roles afterward',
          'Ask the person directly in front of the patient',
          "Assume they're the nurse",
        ],
        correct: 0,
        explanation: 'Roles can be hard to tell apart at first. Asking your mentor later is a respectful way to learn who does what.',
      },
    ],
  },
  {
    kind: 'takeaways',
    items: [
      'Most visits follow a predictable flow: check-in, rooming, visit, orders, check-out.',
      'A team, not just a doctor, makes every appointment happen.',
      'The EMR and clear documentation keep everyone on the same page.',
      'Learn to recognize common terms and roles, and ask your mentor to fill the gaps.',
    ],
  },
];

const MODULE_8_LESSON: LessonBlock[] = [
  {
    kind: 'text',
    heading: "You're almost ready",
    body: "You've learned the rules, the safety, and the ethics. This module is about the shift itself: what shadowing actually is, how to make the most of it, and the small habits that leave a great impression. Get these right and you'll get invited back.",
  },
  {
    kind: 'facts',
    items: [
      { stat: 'Observe', label: 'the whole point, watch and learn' },
      { stat: '0', label: 'clinical tasks you perform yourself' },
      { stat: '5 min', label: 'of reflection makes the day stick' },
    ],
  },
  {
    kind: 'text',
    heading: "What it is, and what it isn't",
    body: 'Being clear on this keeps you safe and sets the right expectations for your day.',
  },
  {
    kind: 'rules',
    tone: 'teal',
    dosLabel: 'Shadowing is',
    dontsLabel: 'Shadowing is not',
    dos: [
      'Watching professionals work and learning from them',
      'Asking thoughtful questions at the right moment',
      'Observing real clinical, research, or administrative settings',
      'A chance to see whether a career fits you',
    ],
    donts: [
      'Performing any hands-on patient care yourself',
      'Filling in for staff or running errands',
      'Interviewing or examining patients',
      'A guarantee of a job or a recommendation',
    ],
  },
  {
    kind: 'text',
    heading: 'Make the most of every minute',
    body: 'The difference between a forgettable shift and a great one is a handful of small habits.',
  },
  {
    kind: 'compare',
    title: 'Small habits, big impression',
    intro: 'Same shift, two kinds of student. Aim to be the second one.',
    tone: 'teal',
    pairs: [
      { worse: 'Blurting out a question mid-procedure', better: 'Saving it for a natural pause or after the visit' },
      { worse: 'Head down, scribbling notes nonstop', better: 'Jotting brief notes while staying present and attentive' },
      { worse: 'Crowding in for a better view', better: "Asking where to stand so you're never in the way" },
      { worse: 'Assuming you can linger past your time', better: "Respecting the schedule and the team's workflow" },
    ],
  },
  {
    kind: 'callout',
    tone: 'teal',
    title: 'Take notes the right way',
    body: 'Notes are great for remembering terms, lessons, and questions. Just keep them general, never write down a patient\'s name or anything that could identify them. What you learned, yes; who you saw, no.',
  },
  {
    kind: 'callout',
    tone: 'teal',
    title: 'End the day with five minutes',
    body: 'Before you leave, take a moment to reflect: What surprised you? What did you learn? Did this feel like a fit? A quick end-of-day reflection turns a day of watching into real insight, and it\'s often part of logging your hours.',
  },
  {
    kind: 'text',
    heading: 'Try it out',
    body: 'A few judgment calls from a normal shift.',
  },
  {
    kind: 'scenarios',
    title: 'Clinical scenarios',
    intro: 'Pick the move that makes you a student people want back.',
    tone: 'teal',
    items: [
      {
        situation: 'You want to remember an interesting case you saw for later.',
        question: 'How do you take notes on it?',
        options: [
          'Note the medical lesson, with no names or identifying details',
          "Write down the patient's name and details so you remember",
          'Take a quick photo of the chart',
        ],
        correct: 0,
        explanation: 'Capture what you learned, never who you saw. Keeping notes free of patient details is part of protecting privacy.',
      },
      {
        situation: 'Your shift is ending, but a fascinating case just came through the door.',
        question: 'What do you do?',
        options: [
          'Thank your mentor and leave on time, unless they invite you to stay',
          'Stay as long as you want to see it through',
          'Slip out quietly without saying goodbye',
        ],
        correct: 0,
        explanation: "Respecting the schedule respects the team. If they want you to stay, they'll say so, otherwise, a gracious goodbye is right.",
      },
      {
        situation: "There's a lull and nothing much is happening.",
        question: "What's the best use of the downtime?",
        options: [
          "Observe quietly, review your notes, or ask a thoughtful question if the moment's right",
          'Pull out your phone to pass the time',
          'Wander off to explore on your own',
        ],
        correct: 0,
        explanation: 'Downtime is still shadowing time. Staying engaged, and staying put, shows you take the opportunity seriously.',
      },
    ],
  },
  {
    kind: 'takeaways',
    items: [
      'Shadowing is observing and learning, never performing care.',
      'Time your questions well and keep notes brief and free of patient details.',
      "Respect the schedule, the workflow, and where you're asked to stand.",
      'End each shift with a few minutes of reflection.',
    ],
  },
];

const MODULE_9_LESSON: LessonBlock[] = [
  {
    kind: 'text',
    heading: 'So many ways in',
    body: "In Module 1 you met the big families of healthcare careers. Now it's about going deeper: the specialties, the pathways, and how long each takes, so you can start picturing which one might actually be yours. There's no wrong answer here, only exploration.",
  },
  {
    kind: 'facts',
    items: [
      { stat: '100+', label: 'healthcare careers to choose from' },
      { stat: '1–15 yrs', label: 'of training, depending on the path' },
      { stat: 'Fit', label: 'matters more than prestige' },
    ],
  },
  {
    kind: 'text',
    heading: 'Specialties and pathways',
    body: "Within each career are dozens of directions. Here are some of the big ones you'll hear about.",
  },
  {
    kind: 'terms',
    title: 'A few paths to explore',
    tone: 'violet',
    items: [
      {
        term: 'Medical specialties',
        def: 'Fields like pediatrics, cardiology, or dermatology, where doctors diagnose and treat without operating.',
      },
      {
        term: 'Surgical specialties',
        def: 'Fields like orthopedics or general surgery, centered on the operating room and procedures.',
      },
      {
        term: 'Nursing pathways',
        def: 'From RN to BSN to Nurse Practitioner, many entry points and levels to grow into.',
      },
      {
        term: 'Physician Assistant',
        def: "Practicing medicine on a care team after a master's program; a faster route than becoming a physician.",
      },
      {
        term: 'Clinical research',
        def: 'Running the trials and studies that turn discoveries into new treatments.',
      },
      {
        term: 'Public health',
        def: 'Improving the health of whole communities and populations, not just individual patients.',
      },
    ],
  },
  {
    kind: 'steps',
    title: 'Training paths, shortest to longest',
    intro: "Roughly how long each takes after high school. Shorter isn't lesser, it's just a different door in.",
    tone: 'violet',
    steps: [
      { label: 'Medical Assistant / CNA', detail: 'A few months to about a year.' },
      { label: 'Registered Nurse (RN)', detail: 'A 2–4 year degree, plus the licensing exam.' },
      { label: 'Physician Assistant (PA)', detail: "About 6 years total: college plus a master's PA program." },
      { label: 'Physician (MD/DO)', detail: '11–15 years: college, medical school, and residency.' },
    ],
  },
  {
    kind: 'callout',
    tone: 'violet',
    title: "Timeline isn't everything",
    body: "A shorter path isn't a lesser one, and the most prestigious specialty isn't automatically the best. Think about the life you want, the hours, the pace, the setting, not just the title on the badge. That's what \"fit\" really means.",
  },
  {
    kind: 'text',
    heading: 'Explore like a pro',
    body: 'A few situations as you start figuring out your direction.',
  },
  {
    kind: 'scenarios',
    title: 'Clinical scenarios',
    intro: 'Pick the approach that actually helps you find your fit.',
    tone: 'violet',
    items: [
      {
        situation: 'You loved shadowing a surgeon, but the 15-year training path feels daunting.',
        question: "What's a smart next step?",
        options: [
          'Explore related roles like surgical tech or PA that share the vibe on a shorter path',
          'Cross healthcare off your list entirely',
          'Ignore the timeline and just hope it works out',
        ],
        correct: 0,
        explanation: "Loving the operating room doesn't mean only one job fits. Adjacent roles can offer a similar experience on a different timeline.",
      },
      {
        situation: 'A mentor asks what draws you to medicine.',
        question: "What's the best way to find your answer?",
        options: [
          'Reflect on what you enjoyed observing and ask mentors about their day-to-day',
          'Pick whatever specialty pays the most',
          'Choose the one that sounds most impressive',
        ],
        correct: 0,
        explanation: 'The clearest signal is your own experience. Notice what energized you, and learn what the daily reality is really like.',
      },
      {
        situation: 'You\'re torn between two very different specialties.',
        question: 'How do you narrow it down?',
        options: [
          'Shadow both if you can, and compare the daily lifestyle, not just the title',
          'Flip a coin',
          'Pick whichever your family prefers',
        ],
        correct: 0,
        explanation: 'Comparing the actual day-to-day of each is exactly what career exploration is for.',
      },
    ],
  },
  {
    kind: 'takeaways',
    items: [
      'Every career has many specialties and pathways to explore.',
      'Training ranges from under a year to 15, shorter is just a different door in.',
      'Weigh lifestyle and daily reality, not just prestige or pay.',
      'Shadow widely, reflect often, and ask mentors about their path.',
    ],
  },
];

export const ACADEMY_MODULES: AcademyModule[] = [
  {
    id: 'm1',
    number: 1,
    title: 'Introduction to Healthcare Careers',
    objective:
      'Understand the diverse range of careers available in healthcare and how they work together to provide high-quality patient care.',
    topics: [
      'Direct Patient Care: physicians, PAs, nurses, medical assistants, CNAs',
      'Healthcare Operations: practice managers, billing & coding',
      'Laboratory & Diagnostic Medicine',
      'Imaging & Diagnostic Technology',
      'Surgical & Procedural Careers',
      'Digital Health & Innovation',
      'Research & Biotechnology',
    ],
    summary:
      'Healthcare is a team sport. Physicians, PAs, and nurses provide direct care, while lab scientists, imaging techs, and surgical technologists keep diagnosis and treatment moving. Behind the scenes, practice managers, billing specialists, health IT teams, and researchers keep the whole system running. As a shadowing student, you will see how all of these roles connect around a single patient.',
    icon: Users,
    tone: 'blue',
    lesson: MODULE_1_LESSON,
    quiz: [
      {
        question: 'Which of these professionals typically provides direct patient care?',
        options: ['Physician', 'Medical Biller', 'Health IT Specialist', 'Practice Manager'],
        correct: 0,
        explanation: 'Physicians, PAs, nurses, and medical assistants make up the direct patient care team.',
      },
      {
        question: 'Who makes sure a healthcare organization runs efficiently day to day?',
        options: ['Practice Manager', 'Pathologist', 'Surgical Technologist', 'Phlebotomist'],
        correct: 0,
        explanation: 'Practice managers handle the operations side so clinical staff can focus on patients.',
      },
      {
        question: 'Which career belongs to Laboratory & Diagnostic Medicine?',
        options: ['Cytotechnologist', 'Practice Manager', 'Clinical Research Coordinator', 'Health Data Scientist'],
        correct: 0,
        explanation: 'Cytotechnologists examine cell samples to help diagnose disease.',
      },
      {
        question: 'A Surgical Technologist works in which career category?',
        options: ['Surgical & Procedural Careers', 'Healthcare Operations', 'Digital Health & Innovation', 'Research & Biotechnology'],
        correct: 0,
        explanation: 'Surgical technologists assist directly with procedures in the operating room.',
      },
      {
        question: 'Which field uses data and AI to improve patient outcomes?',
        options: ['Digital Health & Innovation', 'Surgical & Procedural Careers', 'Direct Patient Care', 'Laboratory Medicine'],
        correct: 0,
        explanation: 'Digital Health & Innovation covers health IT, AI in healthcare, and health data science.',
      },
    ],
  },
  {
    id: 'm2',
    number: 2,
    title: 'HIPAA & Patient Privacy',
    objective: 'Learn how to protect patient privacy and maintain confidentiality in every healthcare setting.',
    topics: [
      'What is HIPAA?',
      'Protected Health Information (PHI)',
      'Confidentiality',
      'Social media policies',
      'Photography and recording prohibition',
      'Reporting accidental privacy breaches',
    ],
    summary:
      'HIPAA exists to protect every patient’s right to privacy. As a shadowing student, anything you see or hear about a patient (their name, diagnosis, or condition) stays confidential. That means no photos, no recordings, and no posting about a patient online, even without using their name.',
    icon: ShieldCheck,
    tone: 'rose',
    lesson: MODULE_2_LESSON,
    quiz: [
      {
        question: 'What does HIPAA protect?',
        options: ["A patient's private health information", "A hospital's finances", "A doctor's schedule", "A clinic's building"],
        correct: 0,
        explanation: 'HIPAA is a federal law protecting the privacy of patient health information.',
      },
      {
        question: 'A friend asks which patients you saw during your shift. What can you tell them?',
        options: [
          'Nothing, who you saw is confidential too',
          'Just their first names',
          'Only the interesting cases',
          'Anything, as long as you leave out last names',
        ],
        correct: 0,
        explanation: "Even a patient's identity is protected. You can't share who you saw, in any form.",
      },
      {
        question: 'Is it okay to photograph a patient during your shadowing shift?',
        options: ['No, never without proper authorization', "Yes, if you don't show their face", 'Yes, for your portfolio', 'Only if a nurse says it’s fine'],
        correct: 0,
        explanation: 'Patient photos and recordings are prohibited for shadowing students.',
      },
      {
        question: 'What counts as Protected Health Information (PHI)?',
        options: ["A patient's name, diagnosis, and treatment details", "Only a patient's insurance company", "A clinic's opening hours", "A doctor's certifications"],
        correct: 0,
        explanation: 'PHI includes any information that could identify a patient and their health details.',
      },
      {
        question: "You accidentally see a patient's file left open on a screen. What should you do?",
        options: ['Report it so the exposure can be addressed', 'Ignore it', 'Take a photo as proof', 'Tell other students what you saw'],
        correct: 0,
        explanation: 'Accidental privacy breaches should always be reported, not shared further.',
      },
    ],
  },
  {
    id: 'm3',
    number: 3,
    title: 'Professionalism & Medical Etiquette',
    objective: 'Develop the professional behaviors expected of all healthcare observers.',
    topics: [
      'Professional attire',
      'Punctuality',
      'Professional communication',
      'Introducing yourself',
      'Cell phone and technology policies',
      'Respecting patients and staff',
      'Professional email etiquette',
      'Receiving and applying feedback',
    ],
    summary:
      "First impressions matter. Showing up on time, dressed appropriately, with your phone away, tells the care team you're ready to learn and can be trusted around patients.",
    icon: Handshake,
    tone: 'amber',
    lesson: MODULE_3_LESSON,
    quiz: [
      {
        question: 'What should you do with your phone during a shadowing shift?',
        options: ['Keep it silent and put away unless told otherwise', 'Keep it out to take notes', 'Use it to text friends', 'Use it to take photos'],
        correct: 0,
        explanation: 'Phones should stay away and silent so you stay focused and professional.',
      },
      {
        question: 'When should you arrive for a shadowing shift?',
        options: ['A few minutes early', 'Right on time', 'A few minutes late is fine', 'Whenever is convenient'],
        correct: 0,
        explanation: 'Arriving early shows respect for the care team’s schedule.',
      },
      {
        question: 'How should you introduce yourself to the care team?',
        options: ["Clearly state your name and that you're a shadowing student", 'Wait for someone to ask who you are', "Avoid introducing yourself", 'Only introduce yourself to the doctor'],
        correct: 0,
        explanation: 'A clear introduction helps the team know who you are and why you’re there.',
      },
      {
        question: 'A mentor gives you feedback on something you did wrong. What’s the best response?',
        options: ['Thank them and apply the feedback', 'Argue that you did nothing wrong', 'Ignore it', 'Stop participating'],
        correct: 0,
        explanation: 'Receiving feedback well is a core part of professional growth.',
      },
      {
        question: 'What’s appropriate attire for shadowing?',
        options: ["Clean, modest clothing as instructed by the practice", "Whatever you'd wear to school", 'Scrubs you bought yourself', 'Costume-like medical attire'],
        correct: 0,
        explanation: 'Practices will specify a dress code; when in doubt, dress modestly and neatly.',
      },
    ],
  },
  {
    id: 'm4',
    number: 4,
    title: 'Infection Prevention & Clinical Safety',
    objective: 'Understand the essential safety practices that protect both patients and healthcare professionals.',
    topics: [
      'Hand hygiene',
      'Personal Protective Equipment (PPE)',
      'Gloves and masks',
      'Sharps awareness',
      'Bloodborne pathogen safety',
      'Emergency procedures',
    ],
    summary:
      'Clinical environments carry real risks, for patients and for you. Hand hygiene and proper PPE use are the simplest, most effective ways to prevent the spread of infection.',
    icon: ShieldAlert,
    tone: 'orange',
    lesson: MODULE_4_LESSON,
    quiz: [
      {
        question: 'When should you wash or sanitize your hands during a clinical shift?',
        options: ['Before and after any patient contact', 'Only at the start of the day', 'Only if they look dirty', 'Only after lunch'],
        correct: 0,
        explanation: 'Hand hygiene before and after contact is the single most effective way to prevent infection spread.',
      },
      {
        question: 'What does PPE stand for?',
        options: ['Personal Protective Equipment', 'Patient Privacy Essentials', 'Professional Practice Ethics', 'Public Protection Encounter'],
        correct: 0,
        explanation: 'PPE includes gloves, masks, and other gear that protects against exposure.',
      },
      {
        question: 'If you see a used needle or sharp object, what should you do?',
        options: ['Alert staff immediately and never touch it yourself', 'Pick it up carefully', 'Move it out of the way', 'Ignore it'],
        correct: 0,
        explanation: 'Sharps should only be handled by trained staff to avoid injury.',
      },
      {
        question: 'How should you treat blood and body fluids in a clinical setting?',
        options: ['As potentially infectious, every time, no exceptions', 'As safe unless the patient looks sick', 'As a concern only during surgery', 'As something only nurses need to think about'],
        correct: 0,
        explanation: "Treating all blood and body fluids as potentially infectious is what bloodborne pathogen safety means — it's a habit, not a judgment call.",
      },
      {
        question: 'During an emergency procedure, what should a shadowing student do?',
        options: ['Step back and follow staff instructions', 'Try to help however you can', 'Start recording', 'Leave the building'],
        correct: 0,
        explanation: 'In emergencies, staying out of the way and following instructions keeps everyone safe.',
      },
    ],
  },
  {
    id: 'm5',
    number: 5,
    title: 'Patient Interaction & Empathy',
    objective: 'Learn how to respectfully observe patient care while demonstrating empathy, compassion, and professionalism.',
    topics: [
      'Respectful communication',
      'Cultural competence',
      'Active listening',
      'Professional boundaries',
      'Difficult conversations',
      'Emotional intelligence',
      'Preserving patient dignity',
    ],
    summary:
      'Behind every chart is a person having one of the harder days of their life. Empathy means observing quietly, respecting boundaries, and never treating a patient like a case study.',
    icon: HeartHandshake,
    tone: 'fuchsia',
    lesson: MODULE_5_LESSON,
    quiz: [
      {
        question: 'A patient becomes emotional during their visit. What should you do?',
        options: ['Stay respectfully quiet and let the care team lead', 'Ask the patient questions', 'Leave immediately', 'Comfort the patient yourself'],
        correct: 0,
        explanation: 'The care team is trained to handle these moments; your role is to observe respectfully.',
      },
      {
        question: 'What does "cultural competence" mean in a clinical setting?',
        options: ["Respecting patients' diverse backgrounds and beliefs", 'Speaking multiple languages fluently', 'Following one standard approach for everyone', 'Avoiding patients from other cultures'],
        correct: 0,
        explanation: 'Cultural competence means being aware of and respectful toward differences in background and belief.',
      },
      {
        question: 'What is a "professional boundary"?',
        options: ['A limit that keeps interactions appropriate and respectful', 'A wall between departments', "A hospital's visiting hours", "A doctor's work schedule"],
        correct: 0,
        explanation: 'Boundaries keep the relationship between observer and patient appropriate.',
      },
      {
        question: 'Active listening means:',
        options: ['Fully focusing on and understanding what someone is saying', 'Waiting for your turn to talk', 'Taking notes without paying attention', 'Interrupting to ask questions'],
        correct: 0,
        explanation: 'Active listening is about genuinely absorbing what’s being communicated.',
      },
      {
        question: "How can you help preserve a patient's dignity while observing?",
        options: ['Stay quiet, respectful, and out of the way during sensitive moments', 'Ask the patient to explain their condition to you', 'Take detailed notes on their appearance', 'Discuss the case with friends afterward'],
        correct: 0,
        explanation: 'Staying unobtrusive during sensitive moments respects the patient’s dignity.',
      },
    ],
  },
  {
    id: 'm6',
    number: 6,
    title: 'Medical Ethics & Professional Conduct',
    objective: 'Understand the ethical principles that guide healthcare professionals.',
    topics: ['Patient autonomy', 'Informed consent', 'Beneficence', 'Confidentiality', 'Professional boundaries', 'Ethical decision-making'],
    summary:
      "Every clinical decision balances a patient's right to choose, their wellbeing, and confidentiality. Understanding these principles helps you understand why the care team acts the way it does.",
    icon: Scale,
    tone: 'indigo',
    lesson: MODULE_6_LESSON,
    quiz: [
      {
        question: 'What is "patient autonomy"?',
        options: ["A patient's right to make their own healthcare decisions", "A hospital's independence from insurance", "A doctor's authority over treatment", 'The right to refuse a shadowing student'],
        correct: 0,
        explanation: 'Autonomy means the patient, not the provider, has the final say in their own care.',
      },
      {
        question: 'What is "informed consent"?',
        options: ['A patient agreeing to treatment after understanding the risks and benefits', 'A patient signing any form handed to them', "A doctor's diagnosis", "A hospital's liability waiver"],
        correct: 0,
        explanation: 'Informed consent requires the patient to genuinely understand what they’re agreeing to.',
      },
      {
        question: '"Beneficence" means a provider should:',
        options: ["Act in the patient's best interest", 'Always agree with the patient', 'Prioritize hospital efficiency', 'Avoid difficult conversations'],
        correct: 0,
        explanation: 'Beneficence is the ethical duty to act for the patient’s benefit.',
      },
      {
        question: 'If you personally disagree with a treatment decision you observe, you should:',
        options: ['Keep it to yourself and continue observing respectfully', 'Tell the patient your opinion', 'Tell the doctor they’re wrong', 'Post about it online anonymously'],
        correct: 0,
        explanation: 'As an observer, it’s not your role to weigh in on clinical decisions.',
      },
      {
        question: 'Why do ethical principles matter in everyday clinical practice?',
        options: ['They guide fair, respectful, and trustworthy patient care', "They're only relevant in emergencies", 'They only apply to surgeons', 'They replace the need for informed consent'],
        correct: 0,
        explanation: 'Ethics shape every clinical decision, not just the dramatic ones.',
      },
    ],
  },
  {
    id: 'm7',
    number: 7,
    title: 'Healthcare Environment Basics',
    objective: 'Understand how healthcare organizations operate and how patient care is coordinated.',
    topics: ['Clinic workflow', 'Hospital workflow', 'Medical terminology', 'Electronic Medical Records (EMR)', 'Healthcare teams', 'Referrals', 'Clinical documentation', 'Clinic efficiency'],
    summary:
      'A single patient visit touches a lot of people: front-desk staff, medical assistants, nurses, and providers, all coordinated through documentation and electronic records. Understanding this flow helps you see the bigger picture during your shift.',
    icon: Building2,
    tone: 'cyan',
    lesson: MODULE_7_LESSON,
    quiz: [
      {
        question: 'What is an EMR?',
        options: ["A digital record of a patient's medical history", 'A type of medical equipment', "A doctor's certification", 'A hospital department'],
        correct: 0,
        explanation: 'EMR stands for Electronic Medical Record.',
      },
      {
        question: 'What is a "referral"?',
        options: ['When a provider sends a patient to see a specialist', "A patient's insurance plan", 'A type of medical test', "A hospital's front desk"],
        correct: 0,
        explanation: 'Referrals connect patients with the right specialist for their needs.',
      },
      {
        question: 'Why is clinical documentation important?',
        options: ['It keeps an accurate record of care for the whole healthcare team', "It's only needed for billing", "It's optional in most clinics", 'It replaces the need for communication'],
        correct: 0,
        explanation: 'Documentation keeps every provider on the same page about a patient’s care.',
      },
      {
        question: 'Which best describes a healthcare team?',
        options: ["A group of different professionals coordinating a patient's care", 'Only the doctors on staff', 'Only the nurses on staff', "The hospital's board of directors"],
        correct: 0,
        explanation: 'Healthcare teams include many roles working together around the patient.',
      },
      {
        question: 'What helps a clinic run efficiently?',
        options: ['Clear workflow and coordination between staff', 'Each provider working in isolation', 'Skipping documentation to save time', 'Avoiding referrals'],
        correct: 0,
        explanation: 'Coordination and clear workflow keep patient care moving smoothly.',
      },
    ],
  },
  {
    id: 'm8',
    number: 8,
    title: 'Shadowing Expectations',
    objective: 'Prepare students for a successful and professional shadowing experience.',
    topics: [
      'What shadowing is',
      'What shadowing is not',
      'Asking appropriate questions',
      'Taking notes professionally',
      'Observing procedures respectfully',
      'Respecting schedules and workflows',
      'End-of-day reflection',
    ],
    summary:
      "Shadowing is about observing and learning, not participating in care or slowing down the team. Good shadowing students ask thoughtful questions at the right moment and reflect on what they saw afterward.",
    icon: ClipboardList,
    tone: 'teal',
    lesson: MODULE_8_LESSON,
    quiz: [
      {
        question: 'What is shadowing?',
        options: ['Observing a healthcare professional at work to learn from them', 'Practicing medical procedures yourself', 'Filling in for missing staff', 'Interviewing patients directly'],
        correct: 0,
        explanation: 'Shadowing is purely observational, you’re there to learn, not to perform care.',
      },
      {
        question: 'When is the best time to ask a mentor a question?',
        options: ['When there’s a natural pause, not during a procedure', 'Immediately, no matter what’s happening', 'Only at the very end of the day', 'Never, questions aren’t allowed'],
        correct: 0,
        explanation: 'Timing questions well shows respect for the team’s focus and workflow.',
      },
      {
        question: "What should you do if you're unsure whether it's okay to observe something closely?",
        options: ['Ask the supervising professional first', 'Move closer to see better', 'Assume it’s fine', 'Step in to help'],
        correct: 0,
        explanation: 'When in doubt, always check with the supervising professional.',
      },
      {
        question: "What's a good habit at the end of a shadowing shift?",
        options: ['Reflecting on and writing down what you learned', 'Forgetting about it until next time', 'Discussing patient details with friends', 'Skipping the reflection'],
        correct: 0,
        explanation: 'Reflection helps turn the experience into real, lasting learning.',
      },
      {
        question: 'What should shadowing students avoid doing?',
        options: ['Interrupting workflow or performing clinical tasks themselves', 'Taking notes', 'Asking questions at appropriate times', 'Observing quietly'],
        correct: 0,
        explanation: 'Students observe; they don’t perform clinical tasks or disrupt the team’s workflow.',
      },
    ],
  },
  {
    id: 'm9',
    number: 9,
    title: 'Career Exploration',
    objective: 'Explore healthcare careers and identify educational pathways aligned with personal interests and goals.',
    topics: [
      'Medical specialties',
      'Surgical specialties',
      'Nursing pathways',
      'Physician Assistant pathway',
      'Clinical research',
      'Public health',
      'Lifestyle comparisons',
      'Education timelines',
    ],
    summary:
      'Every healthcare path has a different timeline, lifestyle, and day-to-day rhythm. Comparing them side by side helps you figure out which one actually fits the life you want, not just the title you like.',
    icon: Compass,
    tone: 'violet',
    lesson: MODULE_9_LESSON,
    quiz: [
      {
        question: 'Roughly how long does it take to become a licensed physician after undergrad?',
        options: ['About 7 to 11 years (medical school plus residency)', 'About 1 year', 'About 2 years', 'About 20 years'],
        correct: 0,
        explanation: 'Medical school plus residency (and sometimes fellowship) adds up to a long timeline.',
      },
      {
        question: 'Which pathway generally has the shortest timeline to starting clinical work?',
        options: ['Medical Assistant', 'Physician', 'Physician-Scientist', 'Surgeon'],
        correct: 0,
        explanation: 'Medical Assistant programs can take under a year, far shorter than physician training.',
      },
      {
        question: "Why compare 'lifestyle' across healthcare careers, not just salary?",
        options: ['Because work hours, on-call demands, and pace vary a lot by role', "Because lifestyle doesn't actually differ between roles", 'Because salary is the only factor that matters', 'Because all healthcare jobs have identical schedules'],
        correct: 0,
        explanation: 'Day-to-day lifestyle can matter as much as salary when choosing a path.',
      },
      {
        question: 'What does exploring multiple specialties help a student do?',
        options: ['Find a path that matches their own interests and goals', 'Pick the path with the least schooling', 'Avoid ever changing their mind', 'Skip the readiness assessment'],
        correct: 0,
        explanation: 'Exploration is about fit, not just picking the fastest or most familiar option.',
      },
      {
        question: 'Public health careers focus mainly on:',
        options: ['The health of communities and populations', 'Only one-on-one clinical treatment', 'Hospital finances', 'Surgical procedures'],
        correct: 0,
        explanation: 'Public health looks at health outcomes across whole communities, not just individual patients.',
      },
    ],
  },
  {
    id: 'm10',
    number: 10,
    title: 'Readiness Assessment & Certification',
    objective: 'Demonstrate readiness to participate in healthcare shadowing experiences.',
    topics: [
      'Comprehensive review of all modules',
      'Clinical scenarios',
      'Digital Shadow360 Readiness Certificate',
      'Digital Shadow360 Ready Badge',
      'Eligibility to apply for shadowing',
    ],
    summary:
      'This module ties everything together. It pulls from privacy, professionalism, safety, and everything in between, so you walk into a shadowing opportunity ready and confident. This quick check is a recap, your full Readiness Certificate comes from the official assessment.',
    icon: Award,
    tone: 'emerald',
    assessment: true,
    quiz: [
      {
        question: 'Before shadowing, you should always protect a patient’s:',
        options: ['Privacy and personal health information', 'Insurance information only', 'Parking spot', 'Appointment time'],
        correct: 0,
        explanation: 'Patient privacy comes first, in every module and every shift.',
      },
      {
        question: 'What’s the recommended action if you’re running late to a shift?',
        options: ['Communicate as early as possible and still arrive prepared', 'Just walk in whenever', 'Skip the shift without notice', 'Blame traffic and move on'],
        correct: 0,
        explanation: 'Clear, early communication is part of professional conduct.',
      },
      {
        question: 'Hand hygiene should happen:',
        options: ['Before and after every patient interaction', 'Once per day', 'Only when hands look dirty', 'Only before lunch'],
        correct: 0,
        explanation: 'This is one of the simplest and most important safety habits.',
      },
      {
        question: 'The point of a shadowing reflection is to:',
        options: ['Process and learn from what you observed', 'Fill out required paperwork only', 'Report on staff performance', 'Practice clinical skills'],
        correct: 0,
        explanation: 'Reflection turns an experience into real understanding.',
      },
      {
        question: 'Completing all 10 modules and passing the assessment gives you:',
        options: ['Eligibility to apply for real shadowing opportunities', 'Automatic placement at any hospital', 'A medical license', 'Direct patient contact privileges'],
        correct: 0,
        explanation: 'It unlocks eligibility, placement still depends on each practice’s availability and requirements.',
      },
    ],
  },
];

export function academyModuleById(id: string | undefined): AcademyModule {
  return ACADEMY_MODULES.find((m) => m.id === id) ?? ACADEMY_MODULES[0];
}

// ── Progress (server-synced) ────────────────────────────────────────────────
// Module completion lives on the server (it feeds shadowing eligibility and
// can't be edited from the device). The AsyncStorage-backed store keeps the
// UI instant across launches; the server's map replaces it on first use each
// session, and every completion is written back optimistically.

const progressStore = createStore<Record<string, boolean>>('shadow360-academy-progress', () => ({}));

let progressSynced = false;

function syncProgressFromServer(): void {
  getAcademyProgress()
    .then((map) => progressStore.set(() => map))
    .catch(() => {
      // Signed out or offline — keep the local cache, retry on a later mount.
      progressSynced = false;
    });
}

/** Optimistic completion: local first, server write, resync on failure. */
export function markModuleComplete(id: string): void {
  progressStore.set((p) => ({ ...p, [id]: true }));
  completeModule(id)
    .then(() => refreshEligibility()) // modules_complete may have flipped
    .catch(() => {
      // Failed — resync from the server so we don't show a false "complete".
      getAcademyProgress()
        .then((map) => progressStore.set(() => map))
        .catch(() => {});
    });
}

/** Demo-certify helper: optimistic local set, fire-and-forget server writes. */
export function markModulesComplete(ids: string[]): void {
  progressStore.set((p) => {
    const next = { ...p };
    ids.forEach((id) => (next[id] = true));
    return next;
  });
  void (async () => {
    for (const id of ids) {
      try {
        await completeModule(id); // idempotent server-side
      } catch {
        // fire-and-forget; the next hydrate reconciles
      }
    }
    refreshEligibility();
  })();
}

export function useAcademyProgress() {
  const progress = progressStore.use();
  useEffect(() => {
    if (progressSynced) return;
    progressSynced = true;
    syncProgressFromServer();
  }, []);
  const markComplete = useCallback((id: string) => markModuleComplete(id), []);
  return { progress, markComplete };
}

/** Tailwind classes for each lesson tone, matching website/src/pages/Learn.tsx's TONES. */
export const TONES: Record<LessonTone, { text: string; bg: string; solid: string; ring: string }> = {
  blue: { text: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-950/40', solid: 'bg-blue-500', ring: 'border-blue-500' },
  emerald: { text: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/40', solid: 'bg-emerald-500', ring: 'border-emerald-500' },
  amber: { text: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/40', solid: 'bg-amber-500', ring: 'border-amber-500' },
  violet: { text: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-50 dark:bg-violet-950/40', solid: 'bg-violet-500', ring: 'border-violet-500' },
  rose: { text: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-950/40', solid: 'bg-rose-500', ring: 'border-rose-500' },
  cyan: { text: 'text-cyan-600 dark:text-cyan-400', bg: 'bg-cyan-50 dark:bg-cyan-950/40', solid: 'bg-cyan-500', ring: 'border-cyan-500' },
  indigo: { text: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-950/40', solid: 'bg-indigo-500', ring: 'border-indigo-500' },
  teal: { text: 'text-teal-600 dark:text-teal-400', bg: 'bg-teal-50 dark:bg-teal-950/40', solid: 'bg-teal-500', ring: 'border-teal-500' },
  orange: { text: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-50 dark:bg-orange-950/40', solid: 'bg-orange-500', ring: 'border-orange-500' },
  fuchsia: { text: 'text-fuchsia-600 dark:text-fuchsia-400', bg: 'bg-fuchsia-50 dark:bg-fuchsia-950/40', solid: 'bg-fuchsia-500', ring: 'border-fuchsia-500' },
};

/** lucide-react-native icons take a `color` prop, not a className — this is
 *  TONES' `text` color (light-mode 600 shade) as a hex value for that prop. */
export const TONE_HEX: Record<LessonTone, string> = {
  blue: '#2563EB',
  emerald: '#059669',
  amber: '#D97706',
  violet: '#7C3AED',
  rose: '#E11D48',
  cyan: '#0891B2',
  indigo: '#4F46E5',
  teal: '#0D9488',
  orange: '#EA580C',
  fuchsia: '#C026D3',
};
