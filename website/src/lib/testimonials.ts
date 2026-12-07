/** Anonymous testimonials collected from program participants.
 *  Native mirror: src/constants/testimonials.ts. */
export interface Testimonial {
  quote: string;
  /** Who said it, kept anonymous. */
  role: 'student' | 'parent' | 'mentor';
}

export const TESTIMONIALS: Testimonial[] = [
  {
    role: 'student',
    quote:
      "I'd always said I wanted to go into medicine, but I'd never actually stepped inside a clinic. shadow360 got me ready before I walked in. By my first shift I knew what HIPAA meant in practice, where to stand, and when to stay quiet. I felt like I belonged there instead of being in the way.",
  },
  {
    role: 'student',
    quote:
      "The modules were short enough to finish after school but covered a lot. I learned about infection safety, patient privacy, and how to act professionally around patients. The quick checks at the end of each module helped me find what I hadn't understood yet.",
  },
  {
    role: 'student',
    quote:
      "The 50-question assessment was a real test, not a click-through. I had to study, and passing it felt earned. When I got my Readiness Certificate, it was the first time I had something official showing I was serious about healthcare.",
  },
  {
    role: 'student',
    quote:
      "I didn't pass the assessment the first time, and I'm glad. The review showed exactly which topics I missed and explained why. I went back to those modules, retook it, and passed. I learned more from that than from getting it right the first time.",
  },
  {
    role: 'student',
    quote:
      "Shadowing at Digestive Disease Care showed me a side of medicine I'd never thought about. I watched how the team prepared patients, talked through procedures, and kept everyone calm. Gastroenterology wasn't on my list before. Now it's near the top.",
  },
  {
    role: 'student',
    quote:
      "Before shadow360, finding a shadowing spot meant cold-emailing offices and hoping someone wrote back. Here I could see real shifts, filter by the days I was free, and apply in a few minutes. It took the guesswork out of getting started.",
  },
  {
    role: 'student',
    quote:
      "As a pre-med, I need clinical hours that actually mean something. shadow360 gave me structured shifts, a mentor who explained what I was seeing, and hours that were verified afterward. That's exactly what I want on my application.",
  },
  {
    role: 'student',
    quote:
      "I knew I liked science but had no idea which healthcare career fit me. The career exploration module and talking with my mentor opened my eyes to roles I'd never heard of. I came out with a much clearer idea of what I want to study.",
  },
  {
    role: 'student',
    quote:
      "The professionalism module sounds basic, but it made a real difference. I knew how to introduce myself, what to wear, and how to ask questions without interrupting. My mentor said I came in more prepared than most first-time shadowers.",
  },
  {
    role: 'student',
    quote:
      "Writing a reflection after my shift made me slow down and think about what I'd seen. One moment between a doctor and a nervous patient really stuck with me. I wouldn't have put it into words without that step.",
  },
  {
    role: 'student',
    quote:
      "No one in my family works in healthcare, so I didn't have anyone to call for a shadowing spot. shadow360 gave me a fair way in. If you put in the work and pass the assessment, you get the same chance as everyone else.",
  },
  {
    role: 'student',
    quote:
      'Learn it, prove it, then go see it for real. shadow360 is the most organized way I\'ve found to explore a career in medicine.',
  },
  {
    role: 'student',
    quote:
      "Between practice and my part-time job, I didn't think I had time for this. I worked through the modules at my own pace, then picked a Saturday morning shift that fit my week. shadow360 made it possible without giving anything else up.",
  },
  {
    role: 'student',
    quote:
      "I'm interested in nursing, and I worried this would only be for future doctors. It wasn't. I saw how nurses, techs, and physicians each play a part in every patient's care. It made me even more sure of the path I want.",
  },
  {
    role: 'student',
    quote:
      "The patient interaction module taught me that small things matter, like making eye contact and letting patients speak first. During my shift, I saw a doctor do exactly that with an anxious patient. It was cool to recognize something I'd just learned happening for real.",
  },
  {
    role: 'student',
    quote:
      'My mentor took the time to explain what was happening between patients and answered all my questions. I never felt like a burden. Having someone treat my curiosity seriously meant more to me than I expected.',
  },
  {
    role: 'student',
    quote:
      "Going back over several visits let me see more than one day can show. I started to understand the clinic's routine and follow patients' progress. By the end, the staff knew my name and I felt like part of the team.",
  },
  {
    role: 'student',
    quote:
      "I've already told three of my friends to sign up. It's free of the usual stress of finding a shadowing spot, and you come out with a certificate, real hours, and a clearer idea of your future. I wish I'd found it sooner.",
  },
  {
    role: 'parent',
    quote:
      "Sending my teenager into a medical office was a big step for us. What reassured me was that she had to complete training and pass an assessment first, and that I signed the consent form myself. I knew she'd be prepared, supervised, and respectful of patients.",
  },
  {
    role: 'parent',
    quote:
      "My son came home from his first shift talking nonstop about what he'd seen. He's always been quiet, but shadow360 gave him the preparation to feel confident in a professional setting. I've watched him grow up a little through this.",
  },
  {
    role: 'mentor',
    quote:
      "I've hosted shadowing students for years, and preparation used to vary a lot. Students from shadow360 arrive already understanding patient privacy, infection control, and how to carry themselves in clinic. I can spend my time teaching medicine instead of covering the basics.",
  },
  {
    role: 'mentor',
    quote:
      'Coordinating shadowing used to mean scattered emails, paperwork, and last-minute schedule changes. With shadow360, we post shifts, review applications, and confirm hours in one place. Consent and HIPAA forms are on file before anyone arrives, which matters a great deal to us.',
  },
];

export const ROLE_LABEL: Record<Testimonial['role'], string> = {
  student: 'shadow360 student',
  parent: 'A parent',
  mentor: 'shadow360 mentor',
};
