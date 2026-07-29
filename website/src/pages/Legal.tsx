import { AlertTriangle } from 'lucide-react';
import type { ReactNode } from 'react';

import { PublicFooter, PublicHeader } from '../components/PublicNav';

/**
 * Terms of Service and Privacy Policy, working drafts.
 * IMPORTANT: this is placeholder structure and intent, written in plain
 * English. It has NOT been reviewed by legal counsel and is not in effect.
 * The visible draft banner must stay until counsel signs off.
 */

function LegalShell({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas dark:bg-slate-950">
      <PublicHeader minimal />
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-14">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-gray-900 dark:text-slate-100">
          {title}
        </h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">{updated}</p>

        <div className="mt-6 flex gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/30">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
          <p className="text-sm leading-relaxed text-amber-900 dark:text-amber-200">
            <span className="font-bold">Working draft.</span> This document shows the structure and
            intent of our final policy but has not yet been reviewed by legal counsel and is not in
            effect. It will be replaced with the reviewed version before accounts launch.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-8">{children}</div>
      </main>
      <PublicFooter />
    </div>
  );
}

function Section({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-lg font-extrabold text-gray-900 dark:text-slate-100">{heading}</h2>
      <div className="mt-2 flex flex-col gap-3 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
        {children}
      </div>
    </section>
  );
}

export function Terms() {
  return (
    <LegalShell title="Terms of Service" updated="Draft · effective date pending legal review">
      <Section heading="1. Who we are, and what agreeing means">
        <p>
          shadow360 is a career exploration platform that helps students learn about healthcare,
          demonstrate readiness, and observe real clinical settings at partner practices. By creating
          an account you (and, if you are under 18, your parent or guardian) agree to these terms.
        </p>
      </Section>

      <Section heading="2. Eligibility and accounts">
        <p>
          You must be at least 13 years old to use shadow360. If you are under 18, a parent or
          guardian must consent to your participation, and certain activities (like attending a
          shadowing shift) require their signed consent. 
        </p>
        <p>
          You agree to provide accurate information about yourself, keep your login private, and
          tell us if you believe your account has been accessed by someone else.
        </p>
      </Section>

      <Section heading="3. The Readiness Academy and certificate">
        <p>
          Completing the Academy and passing the readiness assessment earns the Shadow360 Readiness
          Certificate. The certificate shows you completed our preparation program. It is not a
          medical credential, license, or professional qualification of any kind, and it does not
          make you a member of any clinical workforce.
        </p>
        <p>
          Certification makes you eligible to apply for shadowing opportunities. It does not
          guarantee placement: each practice decides who it hosts, and availability is limited.
        </p>
      </Section>

      <Section heading="4. Shadowing rules">
        <p>
          Shadowing is observation only. You will never perform patient care, handle instruments, or
          act as staff. On site, you must follow the hosting practice's policies, including its
          confidentiality (HIPAA) agreement, dress code, and any instruction from staff. Anything
          you see or hear about patients is strictly confidential, forever.
        </p>
      </Section>

      <Section heading="5. Acceptable use">
        <p>You agree not to:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>share patient information anywhere, including in reflections, notes, or social media</li>
          <li>misrepresent yourself, your age, or your qualifications</li>
          <li>cheat on the readiness assessment or help someone else cheat</li>
          <li>harass, bully, or endanger other users, staff, or patients</li>
          <li>use the platform for anything unlawful</li>
        </ul>
      </Section>

      <Section heading="6. Your content">
        <p>
          Reflections and other content you write remain yours. You give us permission to store and
          display them within the platform (for example, in your portfolio and to program
          administrators and mentors) so the service can work.
        </p>
      </Section>

      <Section heading="7. Suspension and termination">
        <p>
          We may suspend or end accounts that violate these terms. Violations involving patient
          privacy or safety result in immediate removal from the program and may be reported to the
          hosting practice.
        </p>
      </Section>

      <Section heading="8. Disclaimers and limits">
        <p>
          shadow360 is provided as is. We do not provide medical advice, and nothing on the platform
          is a promise of admission, employment, or career outcomes. To the extent permitted by law,
          our liability is limited. (Final wording pending legal review.)
        </p>
      </Section>

      <Section heading="9. Changes and contact">
        <p>
          If these terms change in a meaningful way, we will notify you in the app and ask you to
          review them again. Questions: contact the shadow360 program team at Digestive Disease
          Care. (Contact address pending.)
        </p>
      </Section>

      

    </LegalShell>
  );
}

export function Privacy() {
  return (
    <LegalShell title="Privacy Policy" updated="Draft · effective date pending legal review">
      <Section heading="1. The short version">
        <p>
          We collect what we need to run the shadowing program, we share it only with the people who
          run your program (and your parent or guardian if you are a minor), and we never sell it or
          use it for advertising.
        </p>
      </Section>

      <Section heading="2. What we collect">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <span className="font-semibold">Account basics:</span> name, email, school, grade, and
            date of birth (used to determine whether parental consent is required)
          </li>
          <li>
            <span className="font-semibold">Learning activity:</span> module progress, quick check
            and assessment results, and your certificate status
          </li>
          <li>
            <span className="font-semibold">Shadowing activity:</span> your availability, shift
            applications and answers, attendance, verified hours, reflections, and mentor feedback
          </li>
          <li>
            <span className="font-semibold">Documents:</span> consents and acknowledgments you or
            your parent sign (for example, the HIPAA confidentiality agreement)
          </li>
          <li>
            <span className="font-semibold">Technical basics:</span> device and usage information
            needed to keep the service working and secure
          </li>
        </ul>
      </Section>

      <Section heading="3. How we use it">
        <p>
          To run the program: tracking your Academy progress, determining eligibility, matching you
          with shifts, coordinating with the hosting practice, verifying your hours, and building
          your portfolio. We also use it to notify you about things that affect you, like an
          approved application or a schedule change.
        </p>
      </Section>

      <Section heading="4. Who we share it with">
        <p>
          The program admin and the mentor hosting a shift you apply to can see your application,
          progress, and relevant profile details. If you are under 18, your parent or guardian can
          review your participation. Service providers that host our infrastructure process data on
          our behalf. We do not sell personal information, and we do not share it for advertising.
        </p>
      </Section>

      <Section heading="5. Students and minors">
        <p>
          shadow360 is for students 13 and older. We do not knowingly collect information from
          children under 13. For users under 18, we require parental or guardian consent, and
          parents may contact us to review or delete their student's information.
        </p>
      </Section>

      <Section heading="6. A note about patient privacy">
        <p>
          The platform is designed so that patient information never enters it. Students are trained
          and required to keep reflections and notes free of anything that could identify a patient.
        </p>
      </Section>

      <Section heading="7. Retention, security, and deletion">
        <p>
          We keep your information while your account is active and as required for program records.
          We use reasonable administrative and technical safeguards, and we will notify affected
          users of a data breach as required by law (including New York's SHIELD Act). You or your
          parent or guardian can request a copy or deletion of your data at any time.
        </p>
      </Section>

      <Section heading="8. Changes and contact">
        <p>
          If this policy changes in a meaningful way, we will notify you in the app. Questions or
          requests: contact the shadow360 program team at Digestive Disease Care. (Contact address
          pending.)
        </p>
      </Section>
    </LegalShell>
  );
}
