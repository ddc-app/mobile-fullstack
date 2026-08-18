import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { PublicFooter, PublicHeader } from '../components/PublicNav';

/**
 * Terms of Service and Privacy Policy.
 *
 * Written against what the platform ACTUALLY does, not from a template: the
 * data listed in the privacy policy is the real column set, and the two
 * "what we don't hold" claims (health record files, executed signature PDFs)
 * are architectural facts — uploads go browser-to-Drive and signed packets
 * stay with the e-signature provider, so neither can reach our database.
 * If either of those ever changes, this page has to change with it.
 */

const UPDATED = 'Last updated 13 August 2026';

function LegalShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas dark:bg-slate-950">
      <PublicHeader minimal />
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-14">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-gray-900 dark:text-slate-100">
          {title}
        </h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">{UPDATED}</p>
        <div className="mt-8 flex flex-col gap-8">{children}</div>
      </main>
      <PublicFooter />
    </div>
  );
}

function Section({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-lg font-extrabold text-gray-900 dark:text-slate-100">
        {heading}
      </h2>
      <div className="mt-2 flex flex-col gap-3 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
        {children}
      </div>
    </section>
  );
}

function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="flex list-disc flex-col gap-1.5 pl-5">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

export function Terms() {
  return (
    <LegalShell title="Terms of Use">
      <Section heading="1. About these terms">
        <p>
          shadow360 is a healthcare career exploration platform operated by Digestive Disease Care.
          It helps students learn about healthcare careers, complete a readiness program, and
          observe real clinical settings at partner practices.
        </p>
        <p>
          By creating an account you agree to these terms. If you are under 18, your parent or
          guardian must also agree, and must sign the consent packet before you attend any shift.
        </p>
      </Section>

      <Section heading="2. Who can use shadow360">
        <p>
          You must be at least 13 years old to create an account. Accounts are for high school and
          undergraduate students exploring healthcare careers.
        </p>
        <p>
          You must give accurate information when you sign up, including your real name and date of
          birth. Your date of birth determines whether parent or guardian consent is required, so an
          inaccurate one puts a placement at risk and may result in it being cancelled.
        </p>
        <p>
          You must verify your email address before applying to a shift. Keep your password private;
          you are responsible for activity under your account. Tell us straight away if you think
          someone else has access to it.
        </p>
      </Section>

      <Section heading="3. shadow360 is free for students">
        <p>
          There is no charge to create an account, complete the Readiness Academy, or apply for or
          attend a shadowing experience. We never ask students for payment, and paying could not
          move you up any list, because there is nothing to pay for.
        </p>
      </Section>

      <Section heading="4. The Readiness Academy and your certificate">
        <p>
          The Readiness Academy is a set of short modules followed by a readiness assessment.
          Passing the assessment earns a Readiness Certificate and makes you eligible to apply for
          shadowing.
        </p>
        <p>
          Assessments are scored by us, not in your browser. Once a certificate is issued it stands.
          A later attempt with a lower score does not take it away.
        </p>
        <p>
          <span className="font-semibold text-gray-800 dark:text-slate-200">
            Certification does not guarantee a placement.
          </span>{' '}
          It makes you eligible to apply. Places are limited by how many students each practice can
          host.
        </p>
      </Section>

      <Section heading="5. Applying for a shadowing experience">
        <p>
          Once certified you can browse opportunities and apply for specific dates. An application
          is a request, not a booking. The program reviews each one and decides whether to approve
          it, usually within a couple of days.
        </p>
        <p>
          Limits apply so that places are shared fairly: you may hold up to 10 upcoming shadowing
          days at a time, with at most 2 in any single week, and each opportunity hosts a small
          number of students. Introductory and standard experiences are a single date; longitudinal
          placements are 3 to 5 visits with the same team.
        </p>
        <p>
          Approval consumes a place. If you can no longer attend, tell the program as early as you
          can so it can go to another student.
        </p>
      </Section>

      <Section heading="6. Consent and required documents">
        <p>
          If you are under 18, a parent or guardian signs a consent packet by email after an
          application is approved. Your placement is held but not confirmed until they sign. One
          signature covers your shifts for the year.
        </p>
        <p>
          All students sign a confidentiality (HIPAA) agreement before their first shift. Some
          practices also require proof of immunisation or a recent physical; where they do, you will
          be asked to upload those records before you attend.
        </p>
      </Section>

      <Section heading="7. What we expect on a shift">
        <p>You are there to observe. You must:</p>
        <List
          items={[
            'Follow the instructions of the clinician and practice staff at all times.',
            'Arrive on time, dressed as the dress code module describes, and sign in as directed.',
            'Never touch, treat, advise, or assist a patient. You are observing, not providing care.',
            'Step out whenever a patient, clinician, or staff member asks you to, without argument.',
            'Keep everything you see and hear confidential. See section 8.',
          ]}
        />
        <p>
          A practice may end an observation at any time and for any reason, including because a
          patient would prefer not to be observed. That is their call and it is not a judgement of
          you.
        </p>
      </Section>

      <Section heading="8. Patient privacy">
        <p>
          You will see and hear private information about real patients. You must never share
          anything that could identify a patient (no names, no details, no photographs, no
          recordings) with anyone, at any time, including friends, family, and social media. This
          obligation does not end when your shift does.
        </p>
        <p>
          Taking photographs or recordings of any kind in a clinical area is prohibited. You may of
          course talk about what you learned and what the work is like, as long as no patient can be
          identified from it.
        </p>
        <p>
          Breaching this is the one thing that ends participation immediately, and it may carry
          consequences beyond this platform.
        </p>
      </Section>

      <Section heading="9. Attendance and no-shows">
        <p>
          Not attending an approved shift without notice is recorded, and may affect whether future
          applications are approved. Places are scarce and a no-show means another student did not
          get that day.
        </p>
      </Section>

      <Section heading="10. The AI advisor">
        <p>
          The advisor answers questions about the Readiness Academy, healthcare careers, and how the
          program works. It is a study aid, not a person, and it is sometimes wrong.
        </p>
        <p>
          <span className="font-semibold text-gray-800 dark:text-slate-200">
            It does not give medical advice
          </span>{' '}
          and must not be used for anything urgent. If you have a health question, ask a parent,
          guardian, or a qualified professional. If someone is hurt or in danger, call 911 or find a
          trusted adult. Do not use the advisor or email support.
        </p>
      </Section>

      <Section heading="11. Acceptable use">
        <p>You agree not to:</p>
        <List
          items={[
            'Create an account for someone else, or share yours.',
            'Give false information about your age, identity, or school.',
            'Attempt to access another student’s records, or any part of the platform you have not been given access to.',
            'Interfere with the platform’s operation, or attempt to extract data from it in bulk.',
            'Use the platform to harass anyone, or to contact partner practices outside the program.',
          ]}
        />
      </Section>

      <Section heading="12. Your content">
        <p>
          You keep ownership of what you write: reflections, short answers on applications, and
          anything you send us. You allow us to use it to run the program: to review your
          application, to record your hours, and to build your portfolio.
        </p>
        <p>
          We will not use your name, photograph, or story in marketing unless you have opted in.
          That choice is yours, it is off by default, and you can change it at any time in your
          profile.
        </p>
      </Section>

      <Section heading="13. Suspending or closing an account">
        <p>
          We may suspend or close an account that breaches these terms, and in particular one that
          breaches patient privacy. Where circumstances allow, we will tell you why.
        </p>
        <p>
          You can stop using shadow360 at any time and ask us to close your account by contacting
          us. Some records, such as that a certificate was issued or that a shift was attended, are kept as
          described in the{' '}
          <Link to="/privacy" className="font-semibold text-blue-600 hover:underline dark:text-blue-400">
            Privacy Policy
          </Link>
          .
        </p>
      </Section>

      <Section heading="14. What we do and do not promise">
        <p>
          We work to keep shadow360 accurate and available, but we provide it as it is. We do not
          promise that a placement will be available, that the platform will be uninterrupted, or
          that the advisor will always be right.
        </p>
        <p>
          Shadowing takes place at independent partner practices. They are responsible for what
          happens at their sites, including supervision and safety on the day.
        </p>
        <p>
          Nothing on shadow360 is medical advice, and nothing here is a promise of admission to any
          school or programme.
        </p>
      </Section>

      <Section heading="15. Changes">
        <p>
          We may update these terms as the program changes. If a change materially affects you, we
          will let you know by email or in the app. Continuing to use shadow360 after a change means
          you accept the updated terms.
        </p>
      </Section>

      <Section heading="16. Contact">
        <p>
          Questions about these terms:{' '}
          <a
            href="mailto:info@shadow360.app"
            className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
          >
            info@shadow360.app
          </a>
          , or through{' '}
          <Link to="/support" className="font-semibold text-blue-600 hover:underline dark:text-blue-400">
            Help &amp; support
          </Link>
          . These terms are governed by the laws of the State of New York.
        </p>
      </Section>
    </LegalShell>
  );
}

export function Privacy() {
  return (
    <LegalShell title="Privacy Policy">
      <Section heading="1. What this covers">
        <p>
          This policy explains what shadow360 collects, why, and who it is shared with. shadow360 is
          operated by Digestive Disease Care. It is written for students and for the parents and
          guardians of students under 18.
        </p>
      </Section>

      <Section heading="2. What we collect">
        <p>
          <span className="font-semibold text-gray-800 dark:text-slate-200">Your account.</span> Your
          name, email address, and a password. Passwords are stored hashed, so we cannot read yours.
        </p>
        <p>
          <span className="font-semibold text-gray-800 dark:text-slate-200">Your profile.</span> Date
          of birth, school, education level, year or grade, how much you already know about
          healthcare, your interests, your availability, and an optional short bio. If you are under
          18, your parent or guardian’s name and email address so the consent packet can be sent to
          them.
        </p>
        <p>
          <span className="font-semibold text-gray-800 dark:text-slate-200">Your progress.</span>{' '}
          Which modules you have completed, your assessment attempts and scores, and any certificate
          issued.
        </p>
        <p>
          <span className="font-semibold text-gray-800 dark:text-slate-200">Your applications.</span>{' '}
          The opportunities you apply to, the dates you request, your short answers, the decision and
          when it was made, attendance, hours, and reflections you write afterwards.
        </p>
        <p>
          <span className="font-semibold text-gray-800 dark:text-slate-200">Document records.</span>{' '}
          That a consent, confidentiality, or immunisation requirement has been met, when it was
          signed, by whom, and when it expires.
        </p>
        <p>
          <span className="font-semibold text-gray-800 dark:text-slate-200">Advisor messages.</span>{' '}
          What you ask the AI advisor, and its replies. See section 5.
        </p>
        <p>
          <span className="font-semibold text-gray-800 dark:text-slate-200">Technical records.</span>{' '}
          Standard server logs, and an audit trail of administrator access to student records,
          including reads, not only changes.
        </p>
      </Section>

      <Section heading="3. What we deliberately do not hold">
        <p>
          This is a design decision, not a promise about our intentions, and it is worth being
          precise about:
        </p>
        <List
          items={[
            <>
              <span className="font-semibold text-gray-800 dark:text-slate-200">
                Health record files.
              </span>{' '}
              Immunisation records and physicals upload from your browser directly to a
              Google Drive folder controlled by the program. The files never pass through our
              servers and are not stored in our database. We keep only the fact that a requirement
              was met and a reference to the file.
            </>,
            <>
              <span className="font-semibold text-gray-800 dark:text-slate-200">
                Signed agreements.
              </span>{' '}
              Completed consent and confidentiality packets stay with our e-signature provider. We
              store that a document was signed and when, not the document itself.
            </>,
            <>
              <span className="font-semibold text-gray-800 dark:text-slate-200">
                Payment details.
              </span>{' '}
              shadow360 is free for students. We never collect card or bank details.
            </>,
          ]}
        />
      </Section>

      <Section heading="4. How we use it">
        <List
          items={[
            'To run your account and keep it secure.',
            'To decide eligibility: whether you are certified, and whether consent and any required documents are in place.',
            'To review applications and to tell the partner practice who is coming and on which day.',
            'To send you emails about your account, your applications, and consent packets.',
            'To keep an audit trail of who accessed student records.',
            'To understand, in aggregate, how the program is used and where it can be improved.',
          ]}
        />
        <p>We do not sell your information, and we do not use it for advertising.</p>
      </Section>

      <Section heading="5. The AI advisor and Google">
        <p>
          The advisor is built on Google’s Gemini models. When you send a message, it and the recent
          conversation are sent to Google to generate a reply. Do not put health details or anything
          you would not want shared into the advisor.
        </p>
        <p>
          The advisor is given information about the Academy and our partner sites so it can answer
          accurately. It is not given other students’ records.
        </p>
      </Section>

      <Section heading="6. Who we share it with">
        <p>
          <span className="font-semibold text-gray-800 dark:text-slate-200">
            Partner practices and clinicians.
          </span>{' '}
          When a placement is approved, the practice hosting you is told who is attending and when,
          and that the required agreements are in place.
        </p>
        <p>
          <span className="font-semibold text-gray-800 dark:text-slate-200">
            Your parent or guardian, if you are under 18.
          </span>{' '}
          They receive the consent packet and can ask us about your participation.
        </p>
        <p>
          <span className="font-semibold text-gray-800 dark:text-slate-200">Service providers</span>{' '}
          that operate parts of the platform on our behalf: hosting and database providers, our email
          provider, our e-signature provider, Google Drive for health record storage, and Google for
          the AI advisor. They may only use the information to provide that service.
        </p>
        <p>
          We may also disclose information where the law requires it, or where there is a serious
          risk to someone’s safety.
        </p>
      </Section>

      <Section heading="7. Students under 18">
        <p>
          You must be at least 13 to create an account. For students under 18, a parent or guardian
          must consent before any shadowing takes place, and we collect their name and email address
          for that purpose.
        </p>
        <p>
          A parent or guardian may ask to see what we hold about their child, ask us to correct it,
          or ask us to close the account. Contact us and we will verify the request before acting on
          it.
        </p>
      </Section>

      <Section heading="8. How long we keep it">
        <p>
          We keep your account and its records while your account is open. If you close it, we delete
          your profile and remove your personal details from our records.
        </p>
        <p>
          We keep a limited record of participation after that, namely that a certificate was issued
          and that a placement took place on a given date at a given site, because practices and
          schools rely on it, and because it evidences that a student was properly certified and
          consented at the time. Document records are kept for as long as the underlying agreement
          is valid.
        </p>
      </Section>

      <Section heading="9. Security">
        <p>
          Traffic is encrypted in transit. Passwords are hashed. Sessions can be revoked, so changing
          your password signs out every other device. Administrator access to student records is
          restricted and logged.
        </p>
        <p>
          No system is perfectly secure. If a breach ever affects your information, we will tell you
          and, where the law requires, the relevant authorities.
        </p>
      </Section>

      <Section heading="10. Your choices">
        <List
          items={[
            'Edit your profile, and change your email address or password, from your account settings.',
            'Opt in or out of having your name or story used in program materials. It is off unless you turn it on.',
            'Ask us for a copy of what we hold, to correct it, or to delete your account.',
            'Withdraw consent for a placement at any time before it happens.',
          ]}
        />
      </Section>

      <Section heading="11. Cookies and local storage">
        <p>
          We store a sign-in token in your browser so you stay signed in, and your light or dark mode
          preference. We do not use advertising or third-party tracking cookies.
        </p>
      </Section>

      <Section heading="12. Changes">
        <p>
          If we change this policy in a way that materially affects you, we will let you know by
          email or in the app before it takes effect.
        </p>
      </Section>

      <Section heading="13. Contact">
        <p>
          Questions about your information, or to make a request:{' '}
          <a
            href="mailto:info@shadow360.app"
            className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
          >
            info@shadow360.app
          </a>
          , or through{' '}
          <Link to="/support" className="font-semibold text-blue-600 hover:underline dark:text-blue-400">
            Help &amp; support
          </Link>
          . See also our{' '}
          <Link to="/terms" className="font-semibold text-blue-600 hover:underline dark:text-blue-400">
            Terms of Use
          </Link>
          .
        </p>
      </Section>
    </LegalShell>
  );
}
