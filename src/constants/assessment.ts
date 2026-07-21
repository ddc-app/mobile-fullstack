/**
 * Shadow360 Readiness Assessment — native data layer.
 * PORTED from website/src/lib/assessment.ts (keep the bank in sync).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';


export interface AssessmentQuestion {
  id: string;
  /** Academy module this question belongs to ('m1'–'m9'). */
  module: string;
  /** Optional scenario setup shown above the question. */
  situation?: string;
  question: string;
  options: string[];
  explanation: string;
}

export const EXAM_SIZE = 50;
export const EXAM_MINUTES = 60;
export const PASS_PCT = 85;

export const ASSESSMENT_BANK: AssessmentQuestion[] = [
  // ── Module 1 · Introduction to Healthcare Careers ─────────────────────────
  {
    id: 'a1-1',
    module: 'm1',
    question: 'Which career diagnoses disease by examining tissue and lab samples under a microscope?',
    options: ['Pathologist', 'EKG Technician', 'Practice Manager', 'Health Data Scientist'],
    explanation: 'Pathologists are physicians who confirm diagnoses from tissue and lab results.',
  },
  {
    id: 'a1-2',
    module: 'm1',
    question: 'A diagnostic sonographer primarily works with:',
    options: ['Ultrasound imaging', 'Billing codes', 'Surgical instruments', 'Clinical trial paperwork'],
    explanation: 'Sonographers use sound waves to create real-time images of the body.',
  },
  {
    id: 'a1-3',
    module: 'm1',
    question: 'Which of these is an operations role rather than a clinical one?',
    options: ['Medical Biller & Coder', 'Registered Nurse', 'Physician Assistant', 'Phlebotomist'],
    explanation: 'Billing and coding keeps the business side running; the others provide hands-on care.',
  },
  {
    id: 'a1-4',
    module: 'm1',
    question: 'A physician-scientist splits their time between:',
    options: ['Patient care and research', 'Billing and scheduling', 'IT support and imaging', 'Teaching and administration only'],
    explanation: 'Physician-scientists (often MD-PhDs) treat patients and run research that bridges lab and clinic.',
  },
  {
    id: 'a1-5',
    module: 'm1',
    situation: 'During your shift, you notice one team member updating the electronic record system and troubleshooting the front-desk computers.',
    question: 'Their role is closest to:',
    options: ['Health IT Specialist', 'Certified Nursing Assistant', 'Cytotechnologist', 'Surgical Technologist'],
    explanation: 'Maintaining EHR systems and supporting clinic technology is the Health IT role.',
  },
  {
    id: 'a1-6',
    module: 'm1',
    question: 'Which career can you typically start with under a year of training?',
    options: ['Medical Assistant', 'Physician', 'Physician Assistant', 'Pathologist'],
    explanation: 'Medical assistant programs often take months to a year, one of the fastest doors into healthcare.',
  },

  // ── Module 2 · HIPAA & Patient Privacy ────────────────────────────────────
  {
    id: 'a2-1',
    module: 'm2',
    question: 'Protected Health Information (PHI) includes:',
    options: [
      'Any detail that could identify a patient, including their name or condition',
      'Only billing records',
      'Only lab results',
      'Hospital policies and schedules',
    ],
    explanation: 'If a detail could point back to a specific person, it counts as PHI.',
  },
  {
    id: 'a2-2',
    module: 'm2',
    situation: 'After your shift, a classmate asks which patients you saw at the clinic.',
    question: 'What can you share?',
    options: [
      'Nothing about who you saw, patient identity is protected too',
      'First names only',
      'Only the interesting cases',
      'Anything, as long as you skip last names',
    ],
    explanation: 'Even the fact that someone was a patient is confidential.',
  },
  {
    id: 'a2-3',
    module: 'm2',
    question: 'Photography and recording in clinical areas is:',
    options: [
      'Prohibited for shadowing students, period',
      'Fine if no faces are shown',
      'Fine for educational notes',
      'Fine if the camera is silent',
    ],
    explanation: 'No photos, videos, or recordings in clinical areas, write notes instead.',
  },
  {
    id: 'a2-4',
    module: 'm2',
    situation: "A computer screen near you is left open on the chart of a patient you aren't observing.",
    question: 'What should you do?',
    options: [
      'Look away and let a staff member know',
      'Read it quickly since it was left open',
      'Take a photo so you can report it later',
      'Tell the other students what you saw',
    ],
    explanation: "Don't view information you weren't shown, and report accidental exposures.",
  },
  {
    id: 'a2-5',
    module: 'm2',
    question: 'Who has to follow HIPAA inside a clinic?',
    options: [
      'Everyone in the building, including shadowing students',
      'Only physicians',
      'Only billing staff',
      'Only the compliance officer',
    ],
    explanation: 'The moment you enter a clinical space, protecting patient privacy becomes your duty too.',
  },
  {
    id: 'a2-6',
    module: 'm2',
    situation: 'You want to post: "Incredible day shadowing! Saw a 12-year-old with a rare tumor at the clinic."',
    question: 'Is this post okay?',
    options: [
      'No, age, condition, and location together could identify the patient',
      'Yes, since there is no name',
      'Yes, if your account is private',
      'Yes, if you delete it within a day',
    ],
    explanation: 'Combined details can identify someone even without a name. Keep posts fully general.',
  },

  // ── Module 3 · Professionalism & Medical Etiquette ────────────────────────
  {
    id: 'a3-1',
    module: 'm3',
    question: 'When should you arrive for a shadowing shift?',
    options: ['5–10 minutes early', 'Exactly on time', 'Within 15 minutes of the start', 'Whenever the clinic opens'],
    explanation: 'Early and ready to go tells the team they can rely on you.',
  },
  {
    id: 'a3-2',
    module: 'm3',
    question: 'The right place for your phone during a shift is:',
    options: ['Silent and put away', 'On vibrate in your hand', 'Out, for taking notes', 'Out, for photos of interesting cases'],
    explanation: 'Phones stay away and silent unless you are explicitly told otherwise.',
  },
  {
    id: 'a3-3',
    module: 'm3',
    situation: 'Your mentor quietly tells you that you were standing too close during a procedure.',
    question: 'The professional response is to:',
    options: [
      'Thank them and adjust',
      'Explain why you stood there',
      'Feel free to keep your spot, you had a good view',
      'Apologize repeatedly for the rest of the shift',
    ],
    explanation: 'Take feedback gracefully and apply it. That is what mentors remember.',
  },
  {
    id: 'a3-4',
    module: 'm3',
    question: 'A good introduction on your first day sounds like:',
    options: [
      '"Hi, I\'m Jordan, a Shadow360 student, thank you for letting me observe today."',
      'Waiting silently until someone asks who you are',
      'Introducing yourself only to the physician',
      'A detailed story about your career plans',
    ],
    explanation: 'Brief, warm, and clear about who you are and why you are there.',
  },
  {
    id: 'a3-5',
    module: 'm3',
    situation: 'The shadowing coordinator emails to confirm your shift next Tuesday.',
    question: 'The professional reply is:',
    options: [
      'A prompt, polite confirmation with a greeting and your name',
      '"k"',
      'No reply, you plan to just show up',
      'A reply the night before the shift',
    ],
    explanation: 'Clear, timely, polite email replies are part of professionalism.',
  },
  {
    id: 'a3-6',
    module: 'm3',
    question: 'If a practice has not given you a specific dress code, you should:',
    options: [
      'Dress neatly and a notch more conservatively than you think you need',
      'Wear what you would wear to school',
      'Buy scrubs and wear those',
      'Ask to borrow a staff uniform',
    ],
    explanation: 'When in doubt, conservative and tidy is always safe.',
  },

  // ── Module 4 · Infection Prevention & Clinical Safety ─────────────────────
  {
    id: 'a4-1',
    module: 'm4',
    question: 'The single most effective way to prevent the spread of infection is:',
    options: ['Hand hygiene', 'Wearing a gown', 'Air filtration', 'Disinfecting counters'],
    explanation: 'Clean hands, done right and often, beat everything else.',
  },
  {
    id: 'a4-2',
    module: 'm4',
    question: 'How long should you scrub when washing your hands?',
    options: ['At least 20 seconds', '5 seconds', 'Until the soap is rinsed off', 'At least 2 minutes'],
    explanation: 'About 20 seconds, roughly two rounds of "Happy Birthday."',
  },
  {
    id: 'a4-3',
    module: 'm4',
    question: 'While wearing gloves, you should never:',
    options: [
      'Touch your face, phone, or hair',
      'Hold a door open',
      'Stand near the patient',
      'Speak to staff',
    ],
    explanation: 'Gloves pick up germs, touching your face or phone defeats their purpose.',
  },
  {
    id: 'a4-4',
    module: 'm4',
    situation: "A patient's door has an isolation sign you don't recognize.",
    question: 'Before entering, you should:',
    options: [
      'Check with staff about what precautions are needed',
      'Walk in quietly since you are only observing',
      'Put on gloves and go in',
      'Knock and enter if no one answers',
    ],
    explanation: 'Isolation signs mean extra precautions. Always confirm with staff first.',
  },
  {
    id: 'a4-5',
    module: 'm4',
    situation: 'You spot a used needle left on a counter.',
    question: 'What do you do?',
    options: [
      'Alert staff immediately and never touch it yourself',
      'Carefully move it to the sharps container',
      'Cover it with a paper towel',
      'Ignore it, someone will handle it',
    ],
    explanation: 'Sharps are handled only by trained staff. Your job is to speak up, not to touch.',
  },
  {
    id: 'a4-6',
    module: 'm4',
    situation: 'A patient in the room you are observing suddenly needs emergency care.',
    question: 'Your job is to:',
    options: [
      'Step back, stay calm, and follow staff instructions',
      'Jump in and help however you can',
      'Record what happens for your notes',
      'Go find more staff on your own',
    ],
    explanation: 'The most helpful thing an observer can do in an emergency is clear space and follow directions.',
  },

  // ── Module 5 · Patient Interaction & Empathy ──────────────────────────────
  {
    id: 'a5-1',
    module: 'm5',
    question: 'Active listening means:',
    options: [
      'Giving someone your full attention without interrupting',
      'Planning your next question while they talk',
      'Taking notes on everything they say',
      'Repeating everything back word for word',
    ],
    explanation: 'People can feel the difference between being heard and being waited out.',
  },
  {
    id: 'a5-2',
    module: 'm5',
    situation: 'A patient declines your handshake and avoids eye contact.',
    question: 'The empathetic read is:',
    options: [
      'Their culture or comfort level may differ, respect it without judgment',
      'They are being rude',
      'They want you to leave the room',
      'They must be hiding something',
    ],
    explanation: 'Touch and eye-contact norms vary widely. Meeting people where they are is cultural competence.',
  },
  {
    id: 'a5-3',
    module: 'm5',
    situation: 'Mid-visit, a patient turns to you and asks, "What do you think is wrong with me?"',
    question: 'You should:',
    options: [
      'Kindly explain you are a student observer and let the care team answer',
      'Offer your best guess to be helpful',
      'Pretend you did not hear',
      'Tell them what you would do in their shoes',
    ],
    explanation: 'Observers never give medical opinions. A warm redirect to the team is honest and safe.',
  },
  {
    id: 'a5-4',
    module: 'm5',
    question: 'A patient begins to cry during a difficult conversation. You should:',
    options: [
      'Stay calm and quiet, and let the care team lead',
      'Lighten the mood with a joke',
      'Leave the room abruptly',
      'Hug them',
    ],
    explanation: 'A calm, kind presence, without inserting yourself, preserves the patient\'s dignity.',
  },
  {
    id: 'a5-5',
    module: 'm5',
    question: 'Which phrasing shows person-first respect?',
    options: [
      '"The patient with diabetes in room 3"',
      '"The diabetic in room 3"',
      '"Room 3\'s sugar problem"',
      '"That diabetes case"',
    ],
    explanation: 'People are patients first, never their diagnosis.',
  },
  {
    id: 'a5-6',
    module: 'm5',
    situation: 'A friendly patient asks for your phone number or social media so you can keep in touch.',
    question: 'You should:',
    options: [
      'Politely decline and keep the relationship professional',
      'Share it so you do not seem rude',
      'Give a fake account',
      'Ask your mentor to decide',
    ],
    explanation: 'Warmth is great; personal relationships with patients cross a professional boundary.',
  },

  // ── Module 6 · Medical Ethics & Professional Conduct ──────────────────────
  {
    id: 'a6-1',
    module: 'm6',
    question: '"Patient autonomy" means:',
    options: [
      'The patient\'s right to make decisions about their own care',
      'The doctor\'s authority over treatment',
      'The hospital\'s independence from insurers',
      'A patient\'s ability to walk unassisted',
    ],
    explanation: 'Competent patients get the final say over their own bodies and care.',
  },
  {
    id: 'a6-2',
    module: 'm6',
    question: 'Informed consent requires that the patient:',
    options: [
      'Truly understands the risks, benefits, and alternatives before agreeing',
      'Signs a form',
      'Says yes out loud',
      'Has a family member present',
    ],
    explanation: 'A signature without understanding is not informed consent.',
  },
  {
    id: 'a6-3',
    module: 'm6',
    question: '"Beneficence" is the duty to:',
    options: [
      'Act in the patient\'s best interest',
      'Always agree with the patient',
      'Minimize hospital costs',
      'Report colleagues\' mistakes',
    ],
    explanation: 'Beneficence means doing what genuinely helps the patient.',
  },
  {
    id: 'a6-4',
    module: 'm6',
    situation: 'A patient refuses a treatment their doctor strongly recommends.',
    question: 'As an observer, the right mindset is:',
    options: [
      'Respect their autonomy, the decision is theirs',
      'Hope the doctor overrides them',
      'Privately tell the patient they are wrong',
      'Assume they misunderstood',
    ],
    explanation: 'Autonomy holds even when the team disagrees with the choice.',
  },
  {
    id: 'a6-5',
    module: 'm6',
    situation: 'A grateful patient offers you a small gift at the end of your shift.',
    question: 'You should:',
    options: [
      'Warmly decline and explain you cannot accept gifts',
      'Accept it to avoid awkwardness',
      'Take it without mentioning it to anyone',
      'Ask them for something smaller instead',
    ],
    explanation: 'Declining gifts keeps the relationship professional and obligation-free.',
  },
  {
    id: 'a6-6',
    module: 'm6',
    situation: 'You personally disagree with a treatment decision you observed.',
    question: 'What do you do with that opinion?',
    options: [
      'Keep it out of the room; ask your mentor about it privately later',
      'Voice it during the visit',
      'Mention it to the patient on their way out',
      'Post about it anonymously',
    ],
    explanation: 'Curiosity is welcome, in private, with your mentor. Never in front of the patient.',
  },

  // ── Module 7 · Healthcare Environment Basics ──────────────────────────────
  {
    id: 'a7-1',
    module: 'm7',
    question: 'An EMR (or EHR) is:',
    options: [
      'The digital record of a patient\'s medical history',
      'A type of imaging machine',
      'A billing certification',
      'An emergency room protocol',
    ],
    explanation: 'The Electronic Medical Record is the shared chart the whole team works from.',
  },
  {
    id: 'a7-2',
    module: 'm7',
    question: 'A "referral" is when:',
    options: [
      'A provider sends a patient to a specialist for further care',
      'A patient recommends the clinic to a friend',
      'A test is repeated for accuracy',
      'A bill is sent to insurance',
    ],
    explanation: 'Referrals connect patients with the right specialist.',
  },
  {
    id: 'a7-3',
    module: 'm7',
    question: 'In a typical clinic visit, what happens first?',
    options: [
      'Check-in at the front desk',
      'The provider exam',
      'Vitals with a medical assistant',
      'Scheduling the follow-up',
    ],
    explanation: 'The flow runs check-in → rooming → visit → orders → check-out.',
  },
  {
    id: 'a7-4',
    module: 'm7',
    question: 'The shorthand "Rx" refers to:',
    options: ['A prescription', 'An X-ray', 'A referral', 'A patient room number'],
    explanation: 'Rx is the standard shorthand for a prescription.',
  },
  {
    id: 'a7-5',
    module: 'm7',
    question: 'Clear clinical documentation matters most because it:',
    options: [
      'Keeps the whole care team accurately informed about the patient',
      'Satisfies the billing department',
      'Is required to end the shift',
      'Replaces talking between staff',
    ],
    explanation: 'The chart is how a nurse, doctor, and specialist stay on the same page.',
  },
  {
    id: 'a7-6',
    module: 'm7',
    situation: 'The clinic you are shadowing falls 40 minutes behind schedule.',
    question: 'The professional response is to:',
    options: [
      'Stay patient and use the time to observe how the team manages the day',
      'Ask the staff why they are slow',
      'Remind your mentor that your time matters too',
      'Leave early without telling anyone',
    ],
    explanation: 'Delays are normal. Watching how a team handles them is part of the learning.',
  },

  // ── Module 8 · Shadowing Expectations ─────────────────────────────────────
  {
    id: 'a8-1',
    module: 'm8',
    question: 'Shadowing is best described as:',
    options: [
      'Observing professionals at work and learning from them',
      'Supervised hands-on patient care',
      'A trial shift for future employment',
      'Volunteering to help staff with tasks',
    ],
    explanation: 'You watch and learn, you never perform care.',
  },
  {
    id: 'a8-2',
    module: 'm8',
    question: 'Notes you take during a shift should:',
    options: [
      'Capture what you learned, with no patient-identifying details',
      'Include names so you remember the cases',
      'Be typed on your phone in the room',
      'Be shared with classmates afterward',
    ],
    explanation: 'What you learned, yes. Who you saw, never.',
  },
  {
    id: 'a8-3',
    module: 'm8',
    question: 'The best moment to ask your mentor a question is:',
    options: [
      'During a natural pause between patients',
      'The moment it occurs to you',
      'During a procedure, quietly',
      'Never, questions are unprofessional',
    ],
    explanation: 'Thoughtful questions are welcome; timing them well shows respect for the workflow.',
  },
  {
    id: 'a8-4',
    module: 'm8',
    situation: 'The clinic is short-staffed, and a busy nurse asks you to grab a supply from the sterile storage area.',
    question: 'You should:',
    options: [
      'Politely explain that as an observer you cannot perform clinical tasks, and offer to find staff who can',
      'Help quickly since they asked',
      'Do it, but only this once',
      'Ignore the request',
    ],
    explanation: 'Even well-meant favors cross the observer line. A polite explanation protects everyone.',
  },
  {
    id: 'a8-5',
    module: 'm8',
    situation: 'Your shift is over, but a fascinating case just arrived.',
    question: 'What do you do?',
    options: [
      'Thank your mentor and leave on time unless they invite you to stay',
      'Stay, they will not mind',
      'Slip out without saying goodbye',
      'Ask the patient if you can watch',
    ],
    explanation: 'Respecting the schedule respects the team. If they want you there, they will say so.',
  },
  {
    id: 'a8-6',
    module: 'm8',
    question: 'A good end to every shadowing day includes:',
    options: [
      'A few minutes reflecting on what you saw and learned',
      'Posting a recap online',
      'Requesting a recommendation letter',
      'Reviewing patient charts one last time',
    ],
    explanation: 'Reflection turns a day of watching into real insight, and it is part of logging hours.',
  },

  // ── Module 9 · Career Exploration ─────────────────────────────────────────
  {
    id: 'a9-1',
    module: 'm9',
    question: 'Which path typically has the shortest training timeline?',
    options: ['Medical Assistant', 'Physician', 'Physician Assistant', 'Nurse Practitioner'],
    explanation: 'MA programs can take under a year, a fast door into clinical work.',
  },
  {
    id: 'a9-2',
    module: 'm9',
    question: 'Becoming a physician after high school typically takes about:',
    options: ['11–15 years', '4 years', '6–8 years', '20+ years'],
    explanation: 'College, medical school, and residency add up to 11–15 years.',
  },
  {
    id: 'a9-3',
    module: 'm9',
    question: 'The typical path to becoming a Nurse Practitioner is:',
    options: [
      'Nursing degree → RN license → graduate NP degree',
      'Medical school → residency',
      'PA program → certification',
      'A one-year certificate',
    ],
    explanation: 'NPs build on an RN foundation with graduate-level training.',
  },
  {
    id: 'a9-4',
    module: 'm9',
    question: 'When comparing specialties, the smartest thing to weigh is:',
    options: [
      'The daily lifestyle and whether it fits the life you want',
      'Prestige of the title',
      'Salary alone',
      'What your family prefers',
    ],
    explanation: 'Hours, pace, and setting shape your life far more than a title does.',
  },
  {
    id: 'a9-5',
    module: 'm9',
    question: 'Public health careers focus primarily on:',
    options: [
      'The health of communities and populations',
      'One-on-one patient treatment',
      'Hospital finances',
      'Surgical technique',
    ],
    explanation: 'Public health improves outcomes across whole communities, not just individuals.',
  },
  {
    id: 'a9-6',
    module: 'm9',
    situation: 'You loved shadowing in the operating room, but the 15-year surgeon path feels out of reach.',
    question: 'A smart next step is to:',
    options: [
      'Explore related roles like surgical technologist or PA with shorter timelines',
      'Give up on healthcare',
      'Ignore the timeline and hope for the best',
      'Pick a different field you have never observed',
    ],
    explanation: 'Loving the OR does not mean only one job fits, adjacent roles share the environment on different timelines.',
  },
];

// ── Exam building ───────────────────────────────────────────────────────────

export interface ExamQuestion {
  id: string;
  module: string;
  situation?: string;
  question: string;
  /** Shuffled options for display. */
  options: string[];
  /** Index of the correct answer within the shuffled options. */
  correct: number;
  explanation: string;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Draw EXAM_SIZE random questions from the bank, with shuffled option order. */
export function buildExam(): ExamQuestion[] {
  return shuffle(ASSESSMENT_BANK)
    .slice(0, EXAM_SIZE)
    .map((q) => {
      const options = shuffle(q.options);
      return {
        id: q.id,
        module: q.module,
        situation: q.situation,
        question: q.question,
        options,
        correct: options.indexOf(q.options[0]),
        explanation: q.explanation,
      };
    });
}

// ── Result persistence ──────────────────────────────────────────────────────

export interface AssessmentResult {
  pct: number;
  correct: number;
  total: number;
  passed: boolean;
  date: string;
  /** Correct/total per module id. */
  perModule: Record<string, { correct: number; total: number }>;
}

const RESULT_KEY = 'shadow360-assessment-result';

export async function loadResult(): Promise<AssessmentResult | null> {
  try {
    const raw = await AsyncStorage.getItem(RESULT_KEY);
    return raw ? (JSON.parse(raw) as AssessmentResult) : null;
  } catch {
    return null;
  }
}

export async function saveResult(result: AssessmentResult): Promise<AssessmentResult> {
  const prev = await loadResult();
  // Keep the passed flag sticky: once earned, a later retake can't take it away.
  const merged = { ...result, passed: result.passed || (prev?.passed ?? false) };
  await AsyncStorage.setItem(RESULT_KEY, JSON.stringify(merged));
  return merged;
}

/** Load-once hook plus a refresh for after a new attempt is saved. */
export function useAssessmentResult() {
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const refresh = useCallback(() => {
    loadResult().then(setResult);
  }, []);
  useEffect(refresh, [refresh]);
  return { result, refresh };
}
