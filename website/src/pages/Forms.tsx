/**
 * Printable official program documents. Deliberately plain: white paper,
 * black serif text, blank lines to fill in, no app styling. Students print
 * or save these as PDF (the Download button opens the browser print dialog),
 * sign them with a parent/guardian, and upload them back on the Agreements page.
 *
 * Content is transcribed from the official Shadow360 packet PDFs. Edit
 * wording only to match a revised packet.
 */
import { ArrowLeft, Printer } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { getToken } from '../lib/api';

function Blank({ w = 180 }: { w?: number }) {
  return (
    <span
      className="inline-block border-b border-black align-baseline"
      style={{ minWidth: w, height: '1em' }}
    />
  );
}

function Box() {
  return (
    <span className="mr-1 inline-block h-3.5 w-3.5 translate-y-0.5 border border-black align-baseline" />
  );
}

function DocSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="break-inside-avoid">
      <h2 className="mt-6 mb-2 text-[15px] font-bold">{title}</h2>
      <div className="flex flex-col gap-2.5 text-[13.5px] leading-relaxed">{children}</div>
    </section>
  );
}

function SigLine({ name }: { name: string }) {
  return (
    <div className="mt-4 flex flex-wrap items-end gap-x-8 gap-y-3">
      <p>
        Signature: <Blank w={260} />
      </p>
      <p>
        Date: <Blank w={120} />
      </p>
      <p className="w-full">
        {name}: <Blank w={300} />
      </p>
    </div>
  );
}

function DocShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  const signedIn = !!getToken();
  return (
    <div
      className="min-h-screen bg-white text-black"
      style={{ fontFamily: 'Georgia, "Times New Roman", Times, serif' }}
    >
      {/* Screen-only toolbar */}
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-3 print:hidden">
        {/* Reachable from the public footer, so the way back depends on how
            you arrived: a signed-in student came from Agreements, a visitor
            reading the terms came from the marketing site and would otherwise
            be dropped at the login wall. */}
        <Link
          to={signedIn ? '/app/agreements' : '/'}
          className="flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-black"
          style={{ fontFamily: 'system-ui, sans-serif' }}
        >
          <ArrowLeft size={15} /> {signedIn ? 'Back to Agreements' : 'Back home'}
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="flex cursor-pointer items-center gap-2 rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800"
          style={{ fontFamily: 'system-ui, sans-serif' }}
        >
          <Printer size={15} /> Print / Save as PDF
        </button>
      </div>

      <main className="mx-auto max-w-[50rem] px-8 py-10 print:max-w-none print:px-0 print:py-0">
        <p className="text-center text-sm font-semibold tracking-[0.4em]">S H A D O W 3 6 0</p>
        <h1 className="mt-1 text-center text-[19px] font-bold">{title}</h1>
        <p className="mt-1 text-center text-[12.5px] italic">{subtitle}</p>
        <hr className="mt-4 border-t border-black" />
        {children}
      </main>
    </div>
  );
}

// ─── Parent / Guardian Consent, Assumption of Risk & Release of Liability ────

export function ConsentFormDoc() {
  return (
    <DocShell
      title="Parent / Guardian Consent, Assumption of Risk & Release of Liability"
      subtitle="For voluntary, observation-only shadowing in a medical, dental, or allied health practice. Must be signed by the student and, if the student is under 18, by a parent or legal guardian."
    >
      <DocSection title="Section 1 — Student Information">
        <p>
          Student Full Name: <Blank w={340} />
        </p>
        <p>
          Date of Birth: <Blank w={160} />&emsp;Age: <Blank w={60} />
        </p>
        <p>
          Home Address: <Blank w={400} />
        </p>
        <p>
          Student Phone: <Blank w={180} />&emsp;Student Email: <Blank w={220} />
        </p>
        <p>
          School / University: <Blank w={280} />&emsp;Grade / Year: <Blank w={140} />
        </p>
      </DocSection>

      <DocSection title="Section 2 — Parent or Legal Guardian Information">
        <p className="text-[12px] italic">
          Required if the student is under 18 years of age. Optional but recommended if the student
          is 18 or older and still resides with a parent or guardian.
        </p>
        <p>
          Parent / Guardian Full Name: <Blank w={320} />
        </p>
        <p>
          Relationship to Student: <Blank w={200} />&emsp;Phone: <Blank w={180} />
        </p>
        <p>
          Email: <Blank w={320} />
        </p>
        <p>
          Address (if different from student): <Blank w={320} />
        </p>
      </DocSection>

      <DocSection title="Section 3 — Emergency Contact and Medical Information">
        <p>
          Emergency Contact Name: <Blank w={260} />&emsp;Relationship: <Blank w={160} />
        </p>
        <p>
          Emergency Phone (primary): <Blank w={180} />&emsp;Alternate: <Blank w={160} />
        </p>
        <p>
          Health Insurance Carrier: <Blank w={220} />&emsp;Policy / Member ID: <Blank w={180} />
        </p>
        <p>
          Allergies, medical conditions, or medications relevant in an emergency: <Blank w={200} />
        </p>
        <p>
          <Blank w={640} />
        </p>
        <p className="text-[12px] italic">
          If none, write "None." The practice is not responsible for administering or storing any
          medication.
        </p>
      </DocSection>

      <DocSection title="Section 4 — Placement Information">
        <p>
          This form applies to the placement described below and, if indicated, to any additional
          practice at which the student is placed through the Shadow 360 program during the term
          stated.
        </p>
        <p>
          Host Practice / Facility Name: <Blank w={320} />
        </p>
        <p>
          Practice Address: <Blank w={400} />
        </p>
        <p>
          Supervising Provider / Contact: <Blank w={260} />&emsp;Specialty: <Blank w={160} />
        </p>
        <p>
          Start Date: <Blank w={140} />&emsp;End Date: <Blank w={140} />
        </p>
        <p>
          This consent applies to: <Box /> this placement and all other Shadow 360 placements
          through: <Blank w={140} /> (date)
        </p>
      </DocSection>

      <DocSection title="Section 5 — Description of the Program and Voluntary Participation">
        <p>
          Shadow 360 arranges voluntary, unpaid, observation-only shadowing opportunities that allow
          students to observe health care professionals at work in order to explore careers in
          health care. The student is not an employee, volunteer caregiver, intern, extern, trainee,
          or agent of the host practice or of Shadow 360, receives no wages, benefits, workers'
          compensation coverage, academic credit, or promise of future employment, and provides no
          service or labor of value to the practice. The student's role is limited entirely to
          observation, as set out in the Student Observer Confidentiality & HIPAA Agreement, which
          the student has signed separately and which is incorporated into this form by reference.
        </p>
        <p>
          Participation is entirely voluntary. The student, the parent or guardian, the host
          practice, or Shadow 360 may end the placement at any time, for any reason or no reason,
          without notice and without liability.
        </p>
      </DocSection>

      <DocSection title="Section 6 — Acknowledgment and Assumption of Risk">
        <p>
          I understand that a working health care facility is not a risk-free environment and that
          participation involves inherent risks that cannot be eliminated regardless of the care
          taken by anyone. These risks include, but are not limited to:
        </p>
        <ul className="list-disc space-y-1.5 pl-7">
          <li>
            Exposure to communicable and infectious diseases, including airborne, droplet, and
            contact-transmitted illnesses, and to bloodborne pathogens.
          </li>
          <li>
            Exposure to bodily fluids, sharps, medical equipment, radiation, chemicals, latex,
            cleaning agents, and other hazardous materials present in a clinical setting.
          </li>
          <li>
            Slips, trips, falls, collisions, fainting, lightheadedness, or injury from equipment,
            doors, carts, or crowded spaces.
          </li>
          <li>
            Emotional or psychological distress arising from observing illness, injury, invasive
            procedures, distressed or aggressive patients, grief, or death.
          </li>
          <li>
            Injury arising from the act or omission of a patient, visitor, employee, or other third
            party, including verbal or physical aggression.
          </li>
          <li>
            Risks associated with travel to and from the practice, which is arranged solely by the
            student and family.
          </li>
        </ul>
        <p>
          I acknowledge that these risks may result in illness, bodily injury, permanent disability,
          emotional harm, property loss, or death. Knowing this, I voluntarily and expressly assume
          all such risks, both known and unknown, whether or not caused by the negligence of any
          party released below, and I accept full responsibility for the student's participation.
        </p>
      </DocSection>

      <DocSection title="Section 7 — Release, Waiver, and Covenant Not to Sue">
        <p>
          In consideration of the opportunity extended to the student, I, on behalf of myself, the
          student, and our respective heirs, executors, administrators, assigns, insurers, and next
          of kin, hereby RELEASE, WAIVE, DISCHARGE, AND HOLD HARMLESS the host practice, Shadow 360,
          and each of their owners, partners, officers, directors, physicians, providers, employees,
          staff, agents, volunteers, affiliates, landlords, and property owners (collectively, the
          "Released Parties") from any and all claims, demands, actions, causes of action, damages,
          costs, expenses, and attorneys' fees of any kind arising out of or in any way connected
          with the student's participation, presence on the premises, or travel to or from the
          practice, including any claim arising from the ordinary negligence of any Released Party,
          to the fullest extent permitted by law.
        </p>
        <p>
          I COVENANT NOT TO SUE any Released Party for any such claim. I understand that I am giving
          up substantial legal rights, including the right to recover damages for injury to the
          student, by signing this document.
        </p>
        <p>
          This release does not apply to gross negligence, recklessness, or willful or intentional
          misconduct, and nothing in it waives any right that cannot be waived under applicable law.
        </p>
      </DocSection>

      <DocSection title="Section 8 — Indemnification">
        <p>
          I agree to indemnify, defend, and hold harmless the Released Parties from any loss,
          liability, damage, cost, or expense, including reasonable attorneys' fees, that they may
          incur as a result of the student's acts or omissions during the placement, including any
          breach of confidentiality or of practice policy by the student, or as a result of any
          claim brought by or on behalf of the student contrary to this Agreement.
        </p>
      </DocSection>

      <DocSection title="Section 9 — Health, Immunization, and Insurance Representations">
        <p>
          I represent that the student is in good general health and is physically and emotionally
          able to participate, and that the student has satisfied any immunization, tuberculosis
          screening, or other health and safety requirement imposed by the host practice. I
          understand that the student is not covered by the host practice's workers' compensation,
          health, disability, or professional liability insurance, and that the student and family
          are solely responsible for the cost of any medical care, including emergency transport and
          treatment, arising from participation.
        </p>
      </DocSection>

      <DocSection title="Section 10 — Authorization for Emergency Medical Treatment">
        <p>
          In the event of an accident, injury, illness, or exposure incident, I authorize the host
          practice and any emergency responder, physician, hospital, or licensed medical provider to
          render such first aid, examination, testing, treatment, or hospitalization as may be
          deemed necessary for the student's welfare, and I authorize the practice to contact the
          emergency contact listed above. I accept financial responsibility for all such care. If an
          exposure incident occurs, I understand that follow-up evaluation and any prophylaxis are
          the responsibility of the student and family and are to be obtained from the student's own
          health care provider.
        </p>
      </DocSection>

      <DocSection title="Section 11 — Confidentiality">
        <p>
          I acknowledge that the student may observe confidential patient information and that the
          student is bound by HIPAA and by the confidentiality policies of the host practice. I have
          reviewed the Student Observer Confidentiality & HIPAA Agreement with the student, I
          understand that I am likewise obligated not to seek out or repeat any patient information
          the student may encounter, and I will not ask the student to share details of what was
          observed. I understand that a breach of confidentiality may result in immediate dismissal
          from the program and in legal liability for the student.
        </p>
      </DocSection>

      <DocSection title="Section 12 — Conduct and Compliance">
        <p>
          I agree that the student will comply with all rules, policies, dress codes, safety and
          infection control procedures, and directions of the host practice and its staff, and will
          attend as scheduled or provide advance notice of any absence. I understand that the
          placement may be terminated immediately for any violation, and that Shadow 360 does not
          guarantee the availability, duration, content, or educational value of any placement.
        </p>
      </DocSection>

      <DocSection title="Section 13 — Photography and Media">
        <p>
          I GRANT permission for Shadow 360 to photograph the student in non-patient areas and to
          use the student's image, first name, and general comments in program materials, without
          compensation. No photography is permitted in patient care areas or of any patient under
          any circumstances.
        </p>
      </DocSection>

      <DocSection title="Section 14 — General Terms">
        <p>
          This Agreement is governed by the laws of the state in which the host practice is located.
          If any provision is held unenforceable, the remaining provisions remain in full force and
          effect, and the unenforceable provision will be construed to give it the broadest effect
          permitted by law. This Agreement, together with the Student Observer Confidentiality &
          HIPAA Agreement, is the entire agreement between the parties on this subject and
          supersedes any prior understanding. It is binding on the parties' heirs, assigns, and
          legal representatives.
        </p>
      </DocSection>

      <DocSection title="Section 15 — Signatures">
        <p className="font-bold uppercase">
          I have read this document in its entirety. I understand that it is a release of liability
          and a contract, and I sign it freely and voluntarily without any inducement.
        </p>

        <p className="mt-2 font-bold">Student</p>
        <SigLine name="Printed Name" />

        <p className="mt-4 font-bold">Parent or Legal Guardian</p>
        <p className="text-[12px] italic">
          Required if the student is under 18. By signing, I represent that I am the parent or legal
          guardian of the student named above and that I have full authority to sign on the
          student's behalf.
        </p>
        <SigLine name="Printed Name" />

        <p className="mt-4 font-bold">Host Practice Representative</p>
        <div className="mt-1 flex flex-wrap items-end gap-x-8 gap-y-3">
          <p>
            Signature: <Blank w={260} />
          </p>
          <p>
            Date: <Blank w={120} />
          </p>
          <p>
            Printed Name: <Blank w={240} />&emsp;Title: <Blank w={160} />
          </p>
        </div>

        <p className="mt-4 font-bold">Witness (optional)</p>
        <div className="mt-1 flex flex-wrap items-end gap-x-8 gap-y-3">
          <p>
            Signature: <Blank w={260} />
          </p>
          <p>
            Date: <Blank w={120} />
          </p>
        </div>
      </DocSection>
    </DocShell>
  );
}

// ─── Student Observer Confidentiality & HIPAA Agreement ──────────────────────

export function HipaaFormDoc() {
  return (
    <DocShell
      title="Student Observer Confidentiality & HIPAA Agreement"
      subtitle="To be completed by the student observer and the host practice before the first day of observation."
    >
      <DocSection title="Section 1 — Participant and Placement Information">
        <p>
          Student Observer (print full name): <Blank w={320} />
        </p>
        <p>
          School / University: <Blank w={280} />&emsp;Program or Grade: <Blank w={160} />
        </p>
        <p>
          Host Practice / Facility Name: <Blank w={320} />
        </p>
        <p>
          Supervising Provider or Staff Member: <Blank w={300} />
        </p>
        <p>
          Observation Start Date: <Blank w={140} />&emsp;Anticipated End Date: <Blank w={140} />
        </p>
        <p>
          Student Date of Birth: <Blank w={140} />&emsp;Student is: <Box /> 18 or older{' '}
          <Box /> Under 18 (minor)
        </p>
      </DocSection>

      <DocSection title="Section 2 — Nature of the Observation">
        <p>
          I understand that my participation in this program is strictly observational. I am not an
          employee, contractor, agent, volunteer caregiver, student intern, or trainee of the host
          practice, and I am not enrolled in a clinical training rotation. Specifically, I
          understand and agree that:
        </p>
        <ul className="list-disc space-y-1.5 pl-7">
          <li>
            I have no role in and will offer no input regarding the diagnosis, treatment, or care of
            any patient.
          </li>
          <li>
            I will not perform, assist with, or attempt any clinical procedure, examination, or
            patient care task, including taking vital signs, handling specimens, administering
            anything to a patient, or touching a patient in any way.
          </li>
          <li>
            I will not handle, transport, prepare, or dispose of medications, needles, sharps,
            instruments, or biohazardous materials.
          </li>
          <li>
            I will not give medical advice or opinions to any patient, family member, or visitor,
            and I will not represent myself as a physician, nurse, medical student, or member of the
            practice staff.
          </li>
          <li>
            I will remain under the direct supervision of my assigned provider or staff member at
            all times and will follow every instruction given to me by practice personnel without
            argument or delay.
          </li>
        </ul>
      </DocSection>

      <DocSection title="Section 3 — Confidentiality of Protected Health Information">
        <p>
          I understand that during my observation I may see or overhear Protected Health Information
          ("PHI") — any information that identifies a patient or could reasonably be used to
          identify a patient, including names, faces, voices, addresses, dates, contact information,
          insurance and financial information, medical histories, charts, images, test results,
          diagnoses, and treatment plans — in spoken, written, printed, photographic, or electronic
          form. I further understand that I may be exposed to proprietary or confidential business
          information of the practice, including its employees, staff, finances, contracts, and
          operations.
        </p>
        <p>
          I agree to hold all such information in the strictest confidence. I will not use,
          disclose, repeat, publish, or communicate any patient or practice information to anyone —
          including my family, friends, classmates, instructors, or advisors — for any purpose, at
          any time, whether inside or outside the practice.
        </p>
        <p>
          I acknowledge that this obligation is imposed on me directly by the Health Insurance
          Portability and Accountability Act (HIPAA), the HITECH Act, applicable state privacy law,
          and the policies of the host practice, and that violations may carry civil and criminal
          penalties independent of any action taken by the practice or my school.
        </p>
      </DocSection>

      <DocSection title="Section 4 — Access Limited to What I Am Shown">
        <p>
          I will access only the information that my supervising provider expressly permits me to
          observe. I understand that curiosity is not authorization. Specifically, I will not:
        </p>
        <ul className="list-disc space-y-1.5 pl-7">
          <li>
            Read, browse, open, or look through any chart, record, screen, schedule, file, or
            document that I have not been directed to review — including the records of a family
            member, friend, acquaintance, public figure, or my own record.
          </li>
          <li>
            Log into, use, or attempt to access any computer, electronic health record, network, or
            database of the practice, or use anyone else's User ID, password, badge, key, or
            electronic signature.
          </li>
          <li>
            Copy, print, photograph, screenshot, scan, transcribe, email, text, upload, download, or
            remove from the premises any document, image, or record containing PHI or practice
            information, in any form.
          </li>
          <li>
            Retain any notes containing patient-identifying information. Any notes I take for
            educational purposes will be entirely de-identified, and I will surrender or destroy
            them as directed by the practice.
          </li>
        </ul>
      </DocSection>

      <DocSection title="Section 5 — Devices, Photography, and Social Media">
        <p>
          I will keep personal electronic devices silenced and put away while in patient care areas.
          I will not take photographs, video, or audio recordings of any kind on the premises, and I
          will not post, tweet, blog, stream, text, or otherwise share anything about my observation
          experience on any social media or messaging platform — even if I believe the information
          is anonymous, de-identified, general, or flattering to the practice. I understand that
          seemingly harmless details can identify a patient when combined.
        </p>
      </DocSection>

      <DocSection title="Section 6 — Verbal and Physical Safeguards">
        <p>
          I will not discuss patients in hallways, waiting rooms, elevators, restrooms, parking
          areas, or any other public or semi-public space. I will keep documents and screens out of
          public view, and I will report to my supervising provider any unattended record, unsecured
          screen, suspicious activity, or behavior that could threaten the confidentiality,
          integrity, or availability of patient information.
        </p>
      </DocSection>

      <DocSection title="Section 7 — Patient Rights and Consent">
        <p>
          I understand that patients have an absolute right to refuse my presence. Before I enter
          any room, the patient must be informed that I am a student observer and must give
          permission. If a patient declines, hesitates, or asks me to leave at any point, I will
          leave immediately and without comment. I will step out of any encounter when asked to do
          so by a provider, staff member, patient, or family member, for any reason or no stated
          reason.
        </p>
      </DocSection>

      <DocSection title="Section 8 — Professional Conduct">
        <p>
          I will present myself professionally at all times: appropriate attire consistent with the
          practice's dress code, visible identification if provided, punctual attendance, and
          courteous conduct toward patients, families, and staff. I will comply with all practice
          policies, including infection control, hand hygiene, health and immunization requirements,
          safety procedures, and any applicable background check or screening requirement. I
          understand that the practice may end my observation at any time, for any reason, without
          notice or explanation.
        </p>
      </DocSection>

      <DocSection title="Section 9 — Reporting">
        <p>
          I will immediately report to my supervising provider, the practice's Privacy or Security
          Officer, and the Shadow 360 program coordinator any actual, suspected, or accidental
          disclosure, loss, or unauthorized access to patient information involving me or of which I
          become aware. I understand that failing to report a violation is itself a violation of
          this Agreement.
        </p>
      </DocSection>

      <DocSection title="Section 10 — Duration and Consequences">
        <p>
          My confidentiality obligations under this Agreement begin immediately, continue for the
          entire period of my observation, and survive indefinitely after my observation ends,
          regardless of the reason it ends. Nothing in this Agreement is limited by the completion
          of my placement, my graduation, or the passage of time.
        </p>
        <p>
          I understand that if I violate this Agreement I may be removed from the practice
          immediately, dismissed from the Shadow 360 program, barred from future placements, and
          reported to my school, to the host practice's licensing and regulatory agencies, and to
          law enforcement officials where warranted. I may also be subject to civil and criminal
          liability, including personal financial liability for penalties assessed under HIPAA or
          state law.
        </p>
      </DocSection>

      <DocSection title="Section 11 — Acknowledgment">
        <p>
          I certify that I have read this Agreement in full, that I have had the opportunity to ask
          questions and have had my questions answered, that I understand it, and that I agree to
          abide by it. I acknowledge that I have received orientation from the host practice
          regarding its privacy, security, and safety policies and that I will abide by those
          policies as well as the requirements set forth here.
        </p>

        <div className="mt-3 flex flex-wrap items-end gap-x-8 gap-y-3">
          <p>
            Student Observer Signature: <Blank w={260} />
          </p>
          <p>
            Date: <Blank w={120} />
          </p>
          <p className="w-full">
            Student Printed Name: <Blank w={300} />
          </p>
        </div>

        <p className="mt-3 text-[12px] italic">
          If the student is under 18 years of age, a parent or legal guardian must also sign below.
        </p>
        <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
          <p>
            Parent / Guardian Signature: <Blank w={260} />
          </p>
          <p>
            Date: <Blank w={120} />
          </p>
          <p className="w-full">
            Parent / Guardian Printed Name: <Blank w={280} />
          </p>
          <p className="w-full">
            Parent/guardian address: <Blank w={200} /> email: <Blank w={140} /> phone number:{' '}
            <Blank w={120} />
          </p>
        </div>

        <p className="mt-3 font-bold">Host Practice Acknowledgment</p>
        <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
          <p>
            Supervising Provider / Authorized Representative Signature: <Blank w={220} />
          </p>
          <p>
            Date: <Blank w={120} />
          </p>
          <p className="w-full">
            Printed Name: <Blank w={240} />&emsp;Title: <Blank w={160} />
          </p>
          <p className="w-full">
            Practice / Facility Name: <Blank w={320} />
          </p>
        </div>
      </DocSection>
    </DocShell>
  );
}
