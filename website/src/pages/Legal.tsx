import { AlertTriangle, CheckCircle2, PenLine } from 'lucide-react';
import { useState, type ReactNode } from 'react';

import { PublicFooter, PublicHeader } from '../components/PublicNav';
import { Btn, Card, PageTitle, SectionLabel, Tag } from '../components/ui';
import { clearConsent, saveConsent, useConsent } from '../lib/consent';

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

// ─── Parental Consent, Assumption of Risk & Release of Liability ─────────────
// Digitized from the Shadow360 consent packet PDF. Signatures are electronic
// (typed adopted signatures); the host practice acknowledgment happens on the
// backend, not in this form.

const consentInput =
  'rounded-xl bg-gray-100 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-slate-100 w-full';
const consentLabel = 'text-xs font-bold tracking-wider text-gray-500 dark:text-slate-400 uppercase';

function ConsentField({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  missing,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  missing?: boolean;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className={consentLabel}>
        {label}
        {missing && <span className="ml-1.5 text-red-500 normal-case">required</span>}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${consentInput} ${missing ? 'ring-2 ring-red-300 dark:ring-red-900' : ''}`}
      />
    </label>
  );
}

function LegalText({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-base font-extrabold text-gray-900 dark:text-slate-100">{heading}</h2>
      <div className="mt-2 flex flex-col gap-2.5 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
        {children}
      </div>
    </section>
  );
}

const RISKS = [
  'Exposure to communicable and infectious diseases, including airborne, droplet, and contact-transmitted illnesses, and to bloodborne pathogens.',
  'Exposure to bodily fluids, sharps, medical equipment, radiation, chemicals, latex, cleaning agents, and other hazardous materials present in a clinical setting.',
  'Slips, trips, falls, collisions, fainting, lightheadedness, or injury from equipment, doors, carts, or crowded spaces.',
  'Emotional or psychological distress arising from observing illness, injury, invasive procedures, distressed or aggressive patients, grief, or death.',
  'Injury arising from the act or omission of a patient, visitor, employee, or other third party, including verbal or physical aggression.',
  'Risks associated with travel to and from the practice, which is arranged solely by the student and family.',
];

export function ConsentWaiver() {
  const signed = useConsent();

  const [f, setF] = useState({
    studentName: '',
    dob: '',
    age: '',
    homeAddress: '',
    studentPhone: '',
    studentEmail: '',
    school: '',
    grade: '',
    parentName: '',
    parentRelationship: '',
    parentPhone: '',
    parentEmail: '',
    parentAddress: '',
    emergencyName: '',
    emergencyRelationship: '',
    emergencyPhone: '',
    emergencyAltPhone: '',
    insuranceCarrier: '',
    insuranceId: '',
    medicalNotes: '',
    hostPractice: 'Digestive Disease Care',
    practiceAddress: '',
    supervisingProvider: '',
    specialty: '',
    startDate: '',
    endDate: '',
    studentSignature: '',
    parentSignature: '',
  });
  const [appliesTo, setAppliesTo] = useState<'this' | 'all'>('this');
  const [photoChoice, setPhotoChoice] = useState<'grant' | 'deny' | null>(null);
  const [esignAgreed, setEsignAgreed] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  const set = (key: keyof typeof f) => (v: string) => setF((prev) => ({ ...prev, [key]: v }));

  const isMinor = f.age !== '' && Number(f.age) < 18;
  const parentRequired = f.age === '' || isMinor;

  const missing = (key: keyof typeof f) => showErrors && !f[key].trim();
  const requiredOk =
    f.studentName.trim() &&
    f.dob.trim() &&
    f.age.trim() &&
    f.emergencyName.trim() &&
    f.emergencyPhone.trim() &&
    f.studentSignature.trim() &&
    (!parentRequired ||
      (f.parentName.trim() &&
        f.parentPhone.trim() &&
        f.parentEmail.trim() &&
        f.parentAddress.trim() &&
        f.parentSignature.trim())) &&
    photoChoice !== null &&
    esignAgreed;

  const today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  const submit = () => {
    if (!requiredOk) {
      setShowErrors(true);
      return;
    }
    saveConsent({
      studentName: f.studentName.trim(),
      parentName: f.parentSignature.trim() || undefined,
      photoConsent: photoChoice === 'grant',
      appliesTo,
    });
    window.scrollTo({ top: 0 });
  };

  if (signed) {
    return (
      <div className="mx-auto max-w-2xl">
        <PageTitle title="Consent & Waiver" />
        <Card className="flex flex-col items-center !p-10 text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/40">
            <CheckCircle2 size={40} className="text-emerald-500" />
          </span>
          <h2 className="mt-4 text-xl font-extrabold text-gray-900 dark:text-slate-100">Signed and on file</h2>
          <div className="mt-6 w-full overflow-hidden rounded-2xl border border-gray-200 text-left dark:border-slate-700">
            {[
              { label: 'Student', value: signed.studentName },
              { label: 'Parent / Guardian', value: signed.parentName ?? 'Not required (18+)' },
              { label: 'Signed', value: signed.signedAt },
              { label: 'Applies to', value: signed.appliesTo === 'all' ? 'All Shadow360 placements' : 'This placement only' },
              { label: 'Photo permission', value: signed.photoConsent ? 'Granted' : 'Not granted' },
            ].map((r, i, a) => (
              <div
                key={r.label}
                className={`flex justify-between gap-4 px-4 py-3 ${i < a.length - 1 ? 'border-b border-gray-200 dark:border-slate-700' : ''}`}
              >
                <span className="shrink-0 text-sm text-gray-500 dark:text-slate-400">{r.label}</span>
                <span className="text-right text-sm font-bold text-gray-900 dark:text-slate-100">{r.value}</span>
              </div>
            ))}
          </div>
          <div className="mt-8 flex w-full flex-col gap-3">
            <Btn label="Back to Health Requirements" to="/app/health" />
            <button
              type="button"
              onClick={clearConsent}
              className="cursor-pointer text-xs font-bold text-gray-400 underline hover:text-gray-600 dark:text-slate-500 dark:hover:text-slate-300"
            >
              Clear and sign again
            </button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle
        title="Parent / Guardian Consent, Assumption of Risk & Release of Liability"
        sub="For voluntary, observation-only shadowing in a medical, dental, or allied health practice. Must be signed by the student and, if the student is under 18, by a parent or legal guardian."
      />

      <div className="flex flex-col gap-6">
        {/* Section 1 */}
        <Card className="flex flex-col gap-4">
          <SectionLabel>Section 1 · Student information</SectionLabel>
          <ConsentField label="Student full name" value={f.studentName} onChange={set('studentName')} missing={missing('studentName')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ConsentField label="Date of birth" type="date" value={f.dob} onChange={set('dob')} missing={missing('dob')} />
            <ConsentField label="Age" value={f.age} onChange={set('age')} placeholder="e.g. 16" missing={missing('age')} />
          </div>
          <ConsentField label="Home address" value={f.homeAddress} onChange={set('homeAddress')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ConsentField label="Student phone" value={f.studentPhone} onChange={set('studentPhone')} />
            <ConsentField label="Student email" type="email" value={f.studentEmail} onChange={set('studentEmail')} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <ConsentField label="School / University" value={f.school} onChange={set('school')} />
            <ConsentField label="Grade / Year" value={f.grade} onChange={set('grade')} />
          </div>
        </Card>

        {/* Section 2 */}
        <Card className="flex flex-col gap-4">
          <SectionLabel>Section 2 · Parent or legal guardian</SectionLabel>
          <p className="-mt-2 text-xs leading-relaxed text-gray-500 italic dark:text-slate-400">
            Required if the student is under 18 years of age. Optional but recommended if the student
            is 18 or older and still resides with a parent or guardian.
          </p>
          <ConsentField label="Parent / Guardian full name" value={f.parentName} onChange={set('parentName')} missing={parentRequired && missing('parentName')} />
          <ConsentField label="Address" value={f.parentAddress} onChange={set('parentAddress')} missing={parentRequired && missing('parentAddress')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ConsentField label="Phone" value={f.parentPhone} onChange={set('parentPhone')} missing={parentRequired && missing('parentPhone')} />
            <ConsentField label="Email" type="email" value={f.parentEmail} onChange={set('parentEmail')} missing={parentRequired && missing('parentEmail')} />
          </div>
          <ConsentField label="Relationship to student" value={f.parentRelationship} onChange={set('parentRelationship')} />
        </Card>

        {/* Section 3 */}
        <Card className="flex flex-col gap-4">
          <SectionLabel>Section 3 · Emergency contact and medical information</SectionLabel>
          <div className="grid gap-4 sm:grid-cols-2">
            <ConsentField label="Emergency contact name" value={f.emergencyName} onChange={set('emergencyName')} missing={missing('emergencyName')} />
            <ConsentField label="Relationship" value={f.emergencyRelationship} onChange={set('emergencyRelationship')} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <ConsentField label="Emergency phone (primary)" value={f.emergencyPhone} onChange={set('emergencyPhone')} missing={missing('emergencyPhone')} />
            <ConsentField label="Alternate phone" value={f.emergencyAltPhone} onChange={set('emergencyAltPhone')} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <ConsentField label="Health insurance carrier" value={f.insuranceCarrier} onChange={set('insuranceCarrier')} />
            <ConsentField label="Policy / Member ID" value={f.insuranceId} onChange={set('insuranceId')} />
          </div>
          <label className="flex flex-col gap-1.5">
            <span className={consentLabel}>Allergies, medical conditions, or medications relevant in an emergency</span>
            <textarea
              value={f.medicalNotes}
              onChange={(e) => set('medicalNotes')(e.target.value)}
              rows={3}
              placeholder='If none, write "None."'
              className={`${consentInput} resize-none`}
            />
          </label>
          <p className="text-xs text-gray-400 italic dark:text-slate-500">
            If none, write "None." The practice is not responsible for administering or storing any medication.
          </p>
        </Card>

        {/* Section 4 */}
        <Card className="flex flex-col gap-4">
          <SectionLabel>Section 4 · Placement information</SectionLabel>
          <p className="-mt-2 text-xs leading-relaxed text-gray-500 dark:text-slate-400">
            This form applies to the placement described below and, if indicated, to any additional
            practice at which the student is placed through the Shadow360 program during the term stated.
          </p>
          <ConsentField label="Host practice / facility name" value={f.hostPractice} onChange={set('hostPractice')} />
          <ConsentField label="Practice address" value={f.practiceAddress} onChange={set('practiceAddress')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ConsentField label="Supervising provider / contact" value={f.supervisingProvider} onChange={set('supervisingProvider')} />
            <ConsentField label="Specialty" value={f.specialty} onChange={set('specialty')} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <ConsentField label="Start date" type="date" value={f.startDate} onChange={set('startDate')} />
            <ConsentField label="End date" type="date" value={f.endDate} onChange={set('endDate')} />
          </div>
          <div className="flex flex-col gap-2">
            <span className={consentLabel}>This consent applies to</span>
            {(
              [
                { id: 'this', label: 'This placement only' },
                { id: 'all', label: 'All Shadow360 placements during the term above' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setAppliesTo(opt.id)}
                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border-2 px-4 py-3 text-left text-sm font-semibold transition-colors ${
                  appliesTo === opt.id
                    ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300'
                    : 'border-gray-200 bg-gray-50 text-gray-700 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300'
                }`}
              >
                <span
                  className={`h-3.5 w-3.5 rounded-full border-2 ${
                    appliesTo === opt.id ? 'border-blue-600 bg-blue-600' : 'border-gray-300 dark:border-slate-600'
                  }`}
                />
                {opt.label}
              </button>
            ))}
          </div>
        </Card>

        {/* Legal text: sections 5-12, 14 */}
        <Card className="flex flex-col gap-6">
          <LegalText heading="Section 5 · Description of the program and voluntary participation">
            <p>
              Shadow360 arranges voluntary, unpaid, observation-only shadowing opportunities that
              allow students to observe health care professionals at work in order to explore careers
              in health care. The student is not an employee, volunteer caregiver, intern, extern,
              trainee, or agent of the host practice or of Shadow360, receives no wages, benefits,
              workers' compensation coverage, academic credit, or promise of future employment, and
              provides no service or labor of value to the practice. The student's role is limited
              entirely to observation, as set out in the Student Observer Confidentiality & HIPAA
              Agreement, which the student has signed separately and which is incorporated into this
              form by reference.
            </p>
            <p>
              Participation is entirely voluntary. The student, the parent or guardian, the host
              practice, or Shadow360 may end the placement at any time, for any reason or no reason,
              without notice and without liability.
            </p>
          </LegalText>

          <LegalText heading="Section 6 · Acknowledgment and assumption of risk">
            <p>
              I understand that a working health care facility is not a risk-free environment and
              that participation involves inherent risks that cannot be eliminated regardless of the
              care taken by anyone. These risks include, but are not limited to:
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              {RISKS.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <p>
              I acknowledge that these risks may result in illness, bodily injury, permanent
              disability, emotional harm, property loss, or death. Knowing this, I voluntarily and
              expressly assume all such risks, both known and unknown, whether or not caused by the
              negligence of any party released below, and I accept full responsibility for the
              student's participation.
            </p>
          </LegalText>

          <LegalText heading="Section 7 · Release, waiver, and covenant not to sue">
            <p>
              In consideration of the opportunity extended to the student, I, on behalf of myself,
              the student, and our respective heirs, executors, administrators, assigns, insurers,
              and next of kin, hereby RELEASE, WAIVE, DISCHARGE, AND HOLD HARMLESS the host practice,
              Shadow360, and each of their owners, partners, officers, directors, physicians,
              providers, employees, staff, agents, volunteers, affiliates, landlords, and property
              owners (collectively, the "Released Parties") from any and all claims, demands,
              actions, causes of action, damages, costs, expenses, and attorneys' fees of any kind
              arising out of or in any way connected with the student's participation, presence on
              the premises, or travel to or from the practice, including any claim arising from the
              ordinary negligence of any Released Party, to the fullest extent permitted by law.
            </p>
            <p>
              I COVENANT NOT TO SUE any Released Party for any such claim. I understand that I am
              giving up substantial legal rights, including the right to recover damages for injury
              to the student, by signing this document.
            </p>
            <p>
              This release does not apply to gross negligence, recklessness, or willful or
              intentional misconduct, and nothing in it waives any right that cannot be waived under
              applicable law.
            </p>
          </LegalText>

          <LegalText heading="Section 8 · Indemnification">
            <p>
              I agree to indemnify, defend, and hold harmless the Released Parties from any loss,
              liability, damage, cost, or expense, including reasonable attorneys' fees, that they
              may incur as a result of the student's acts or omissions during the placement,
              including any breach of confidentiality or of practice policy by the student, or as a
              result of any claim brought by or on behalf of the student contrary to this Agreement.
            </p>
          </LegalText>

          <LegalText heading="Section 9 · Health, immunization, and insurance representations">
            <p>
              I represent that the student is in good general health and is physically and
              emotionally able to participate, and that the student has satisfied any immunization,
              tuberculosis screening, background check, or other health and safety requirement
              imposed by the host practice. I understand that the student is not covered by the host
              practice's workers' compensation, health, disability, or professional liability
              insurance, and that the student and family are solely responsible for the cost of any
              medical care, including emergency transport and treatment, arising from participation.
            </p>
          </LegalText>

          <LegalText heading="Section 10 · Authorization for emergency medical treatment">
            <p>
              In the event of an accident, injury, illness, or exposure incident, I authorize the
              host practice and any emergency responder, physician, hospital, or licensed medical
              provider to render such first aid, examination, testing, treatment, or hospitalization
              as may be deemed necessary for the student's welfare, and I authorize the practice to
              contact the emergency contact listed above. I accept financial responsibility for all
              such care. If an exposure incident occurs, I understand that follow-up evaluation and
              any prophylaxis are the responsibility of the student and family and are to be obtained
              from the student's own health care provider.
            </p>
          </LegalText>

          <LegalText heading="Section 11 · Confidentiality">
            <p>
              I acknowledge that the student may observe confidential patient information and that
              the student is bound by HIPAA and by the confidentiality policies of the host practice.
              I have reviewed the Student Observer Confidentiality & HIPAA Agreement with the
              student, I understand that I am likewise obligated not to seek out or repeat any
              patient information the student may encounter, and I will not ask the student to share
              details of what was observed. I understand that a breach of confidentiality may result
              in immediate dismissal from the program and in legal liability for the student.
            </p>
          </LegalText>

          <LegalText heading="Section 12 · Conduct and compliance">
            <p>
              I agree that the student will comply with all rules, policies, dress codes, safety and
              infection control procedures, and directions of the host practice and its staff, and
              will attend as scheduled or provide advance notice of any absence. I understand that
              the placement may be terminated immediately for any violation, and that Shadow360 does
              not guarantee the availability, duration, content, or educational value of any
              placement.
            </p>
          </LegalText>

          <LegalText heading="Section 14 · General terms">
            <p>
              This Agreement is governed by the laws of the state in which the host practice is
              located. If any provision is held unenforceable, the remaining provisions remain in
              full force and effect, and the unenforceable provision will be construed to give it the
              broadest effect permitted by law. This Agreement, together with the Student Observer
              Confidentiality & HIPAA Agreement, is the entire agreement between the parties on this
              subject and supersedes any prior understanding. It is binding on the parties' heirs,
              assigns, and legal representatives.
            </p>
          </LegalText>
        </Card>

        {/* Section 13: photography */}
        <Card className="flex flex-col gap-3">
          <SectionLabel>Section 13 · Photography and media (choose one)</SectionLabel>
          {(
            [
              { id: 'grant', label: 'I GRANT permission for Shadow360 to photograph the student in non-patient areas and to use the student\'s image, first name, and general comments in program materials, without compensation.' },
              { id: 'deny', label: 'I DO NOT GRANT permission.' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPhotoChoice(opt.id)}
              className={`flex cursor-pointer items-start gap-2.5 rounded-xl border-2 px-4 py-3 text-left text-sm transition-colors ${
                photoChoice === opt.id
                  ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300'
                  : showErrors && photoChoice === null
                    ? 'border-red-300 bg-gray-50 text-gray-700 dark:border-red-900 dark:bg-slate-800/50 dark:text-slate-300'
                    : 'border-gray-200 bg-gray-50 text-gray-700 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300'
              }`}
            >
              <span
                className={`mt-1 h-3.5 w-3.5 shrink-0 rounded-full border-2 ${
                  photoChoice === opt.id ? 'border-blue-600 bg-blue-600' : 'border-gray-300 dark:border-slate-600'
                }`}
              />
              {opt.label}
            </button>
          ))}
          <p className="text-xs text-gray-400 italic dark:text-slate-500">
            No photography is permitted in patient care areas or of any patient under any circumstances.
          </p>
        </Card>

        {/* Section 15: e-signatures */}
        <Card className="flex flex-col gap-5">
          <SectionLabel>Section 15 · Signatures</SectionLabel>
          <p className="text-sm font-extrabold leading-relaxed text-gray-900 uppercase dark:text-slate-100">
            I have read this document in its entirety. I understand that it is a release of liability
            and a contract, and I sign it freely and voluntarily without any inducement.
          </p>

          <div className="rounded-2xl border border-gray-200 p-4 dark:border-slate-700">
            <p className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-slate-100">
              <PenLine size={14} /> Student signature
            </p>
            <input
              value={f.studentSignature}
              onChange={(e) => set('studentSignature')(e.target.value)}
              placeholder="Type your full legal name to sign"
              className={`mt-3 w-full border-b-2 bg-transparent px-2 pb-2 font-serif text-2xl italic outline-none ${
                missing('studentSignature') ? 'border-red-400' : 'border-gray-300 focus:border-blue-500 dark:border-slate-600'
              } text-gray-900 dark:text-slate-100`}
            />
            <p className="mt-2 text-xs text-gray-400 dark:text-slate-500">Date: {today}</p>
          </div>

          <div className="rounded-2xl border border-gray-200 p-4 dark:border-slate-700">
            <p className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-slate-100">
              <PenLine size={14} /> Parent or legal guardian signature
              {!parentRequired && (
                <Tag label="Optional (student is 18+)" tone="gray" />
              )}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-gray-500 italic dark:text-slate-400">
              Required if the student is under 18. By signing, I represent that I am the parent or
              legal guardian of the student named above and that I have full authority to sign on the
              student's behalf.
            </p>
            <input
              value={f.parentSignature}
              onChange={(e) => set('parentSignature')(e.target.value)}
              placeholder="Type your full legal name to sign"
              className={`mt-3 w-full border-b-2 bg-transparent px-2 pb-2 font-serif text-2xl italic outline-none ${
                parentRequired && missing('parentSignature') ? 'border-red-400' : 'border-gray-300 focus:border-blue-500 dark:border-slate-600'
              } text-gray-900 dark:text-slate-100`}
            />
            <p className="mt-2 text-xs text-gray-400 dark:text-slate-500">Date: {today}</p>
          </div>

          <button
            type="button"
            onClick={() => setEsignAgreed((v) => !v)}
            className="flex cursor-pointer items-start gap-2.5 text-left"
          >
            <span
              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 ${
                esignAgreed
                  ? 'border-blue-600 bg-blue-600'
                  : showErrors && !esignAgreed
                    ? 'border-red-400'
                    : 'border-gray-300 dark:border-slate-600'
              }`}
            >
              {esignAgreed && <CheckCircle2 size={11} className="text-white" />}
            </span>
            <span className="text-sm text-gray-600 dark:text-slate-400">
              We agree that typing our names above constitutes our legal electronic signatures, with
              the same force and effect as handwritten signatures.
            </span>
          </button>

          {showErrors && !requiredOk && (
            <p className="text-center text-sm font-semibold text-red-500">
              Please complete the highlighted fields, make a photography selection, and sign above.
            </p>
          )}

          <Btn label="Sign & submit" onClick={submit} />
        </Card>

        <p className="pb-4 text-center text-xs leading-relaxed text-gray-400 italic dark:text-slate-500">
          This form should be reviewed by legal counsel licensed in your state before use. Waiver
          enforceability, particularly a parent's waiver of a minor's claims, varies significantly by
          jurisdiction.
        </p>
      </div>
    </div>
  );
}
