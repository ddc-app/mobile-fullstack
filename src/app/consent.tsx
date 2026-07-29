import { useRouter } from 'expo-router';
import { CheckCircle2, PenLine } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Btn, Tag } from '@/components/ui-kit';
import { clearConsent, saveConsent, useConsent } from '@/constants/consent';
import { Palette as C } from '@/constants/design';

const RISKS = [
  'Exposure to communicable and infectious diseases, including airborne, droplet, and contact-transmitted illnesses, and to bloodborne pathogens.',
  'Exposure to bodily fluids, sharps, medical equipment, radiation, chemicals, latex, cleaning agents, and other hazardous materials present in a clinical setting.',
  'Slips, trips, falls, collisions, fainting, lightheadedness, or injury from equipment, doors, carts, or crowded spaces.',
  'Emotional or psychological distress arising from observing illness, injury, invasive procedures, distressed or aggressive patients, grief, or death.',
  'Injury arising from the act or omission of a patient, visitor, employee, or other third party, including verbal or physical aggression.',
  'Risks associated with travel to and from the practice, which is arranged solely by the student and family.',
];

const LEGAL_SECTIONS: { heading: string; paragraphs: string[] }[] = [
  {
    heading: 'Section 5 · Description of the program and voluntary participation',
    paragraphs: [
      "Shadow360 arranges voluntary, unpaid, observation-only shadowing opportunities that allow students to observe health care professionals at work in order to explore careers in health care. The student is not an employee, volunteer caregiver, intern, extern, trainee, or agent of the host practice or of Shadow360, receives no wages, benefits, workers' compensation coverage, academic credit, or promise of future employment, and provides no service or labor of value to the practice. The student's role is limited entirely to observation, as set out in the Student Observer Confidentiality & HIPAA Agreement, which the student has signed separately and which is incorporated into this form by reference.",
      'Participation is entirely voluntary. The student, the parent or guardian, the host practice, or Shadow360 may end the placement at any time, for any reason or no reason, without notice and without liability.',
    ],
  },
  {
    heading: 'Section 7 · Release, waiver, and covenant not to sue',
    paragraphs: [
      'In consideration of the opportunity extended to the student, I, on behalf of myself, the student, and our respective heirs, executors, administrators, assigns, insurers, and next of kin, hereby RELEASE, WAIVE, DISCHARGE, AND HOLD HARMLESS the host practice, Shadow360, and each of their owners, partners, officers, directors, physicians, providers, employees, staff, agents, volunteers, affiliates, landlords, and property owners (collectively, the "Released Parties") from any and all claims, demands, actions, causes of action, damages, costs, expenses, and attorneys\' fees of any kind arising out of or in any way connected with the student\'s participation, presence on the premises, or travel to or from the practice, including any claim arising from the ordinary negligence of any Released Party, to the fullest extent permitted by law.',
      'I COVENANT NOT TO SUE any Released Party for any such claim. I understand that I am giving up substantial legal rights, including the right to recover damages for injury to the student, by signing this document.',
      'This release does not apply to gross negligence, recklessness, or willful or intentional misconduct, and nothing in it waives any right that cannot be waived under applicable law.',
    ],
  },
  {
    heading: 'Section 8 · Indemnification',
    paragraphs: [
      "I agree to indemnify, defend, and hold harmless the Released Parties from any loss, liability, damage, cost, or expense, including reasonable attorneys' fees, that they may incur as a result of the student's acts or omissions during the placement, including any breach of confidentiality or of practice policy by the student, or as a result of any claim brought by or on behalf of the student contrary to this Agreement.",
    ],
  },
  {
    heading: 'Section 9 · Health, immunization, and insurance representations',
    paragraphs: [
      "I represent that the student is in good general health and is physically and emotionally able to participate, and that the student has satisfied any immunization, tuberculosis screening, background check, or other health and safety requirement imposed by the host practice. I understand that the student is not covered by the host practice's workers' compensation, health, disability, or professional liability insurance, and that the student and family are solely responsible for the cost of any medical care, including emergency transport and treatment, arising from participation.",
    ],
  },
  {
    heading: 'Section 10 · Authorization for emergency medical treatment',
    paragraphs: [
      "In the event of an accident, injury, illness, or exposure incident, I authorize the host practice and any emergency responder, physician, hospital, or licensed medical provider to render such first aid, examination, testing, treatment, or hospitalization as may be deemed necessary for the student's welfare, and I authorize the practice to contact the emergency contact listed above. I accept financial responsibility for all such care. If an exposure incident occurs, I understand that follow-up evaluation and any prophylaxis are the responsibility of the student and family and are to be obtained from the student's own health care provider.",
    ],
  },
  {
    heading: 'Section 11 · Confidentiality',
    paragraphs: [
      'I acknowledge that the student may observe confidential patient information and that the student is bound by HIPAA and by the confidentiality policies of the host practice. I have reviewed the Student Observer Confidentiality & HIPAA Agreement with the student, I understand that I am likewise obligated not to seek out or repeat any patient information the student may encounter, and I will not ask the student to share details of what was observed. I understand that a breach of confidentiality may result in immediate dismissal from the program and in legal liability for the student.',
    ],
  },
  {
    heading: 'Section 12 · Conduct and compliance',
    paragraphs: [
      'I agree that the student will comply with all rules, policies, dress codes, safety and infection control procedures, and directions of the host practice and its staff, and will attend as scheduled or provide advance notice of any absence. I understand that the placement may be terminated immediately for any violation, and that Shadow360 does not guarantee the availability, duration, content, or educational value of any placement.',
    ],
  },
  {
    heading: 'Section 14 · General terms',
    paragraphs: [
      "This Agreement is governed by the laws of the state in which the host practice is located. If any provision is held unenforceable, the remaining provisions remain in full force and effect, and the unenforceable provision will be construed to give it the broadest effect permitted by law. This Agreement, together with the Student Observer Confidentiality & HIPAA Agreement, is the entire agreement between the parties on this subject and supersedes any prior understanding. It is binding on the parties' heirs, assigns, and legal representatives.",
    ],
  },
];

function Field({
  label,
  value,
  onChange,
  placeholder,
  missing,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  missing?: boolean;
}) {
  return (
    <View style={{ gap: 5 }}>
      <Text style={styles.fieldLabel}>
        {label.toUpperCase()}
        {missing && <Text style={{ color: '#EF4444' }}>  required</Text>}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder ?? label}
        placeholderTextColor={C.gray400}
        style={[styles.fieldInput, missing && { borderWidth: 1.5, borderColor: '#FCA5A5' }]}
      />
    </View>
  );
}

function SectionCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.card}>
      <Text style={styles.sectionLabel}>{title.toUpperCase()}</Text>
      {children}
    </View>
  );
}

export default function ConsentScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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

  const today = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  if (signed) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <BackHeader title="Consent & Waiver" />
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={[styles.card, { alignItems: 'center', gap: 12 }]}>
            <View style={styles.signedBadge}>
              <CheckCircle2 size={36} color={C.green} />
            </View>
            <Text style={styles.signedTitle}>Signed and on file</Text>
            <View style={styles.table}>
              {[
                { label: 'Student', value: signed.studentName },
                { label: 'Parent / Guardian', value: signed.parentName ?? 'Not required (18+)' },
                { label: 'Signed', value: signed.signedAt },
                {
                  label: 'Applies to',
                  value: signed.appliesTo === 'all' ? 'All Shadow360 placements' : 'This placement only',
                },
                { label: 'Photo permission', value: signed.photoConsent ? 'Granted' : 'Not granted' },
              ].map((r, i, a) => (
                <View key={r.label} style={[styles.tableRow, i < a.length - 1 && styles.tableRowBorder]}>
                  <Text style={styles.tableLabel}>{r.label}</Text>
                  <Text style={styles.tableValue}>{r.value}</Text>
                </View>
              ))}
            </View>
            <Btn label="Back to Health Requirements" onPress={() => router.back()} />
            <Pressable onPress={clearConsent}>
              <Text style={styles.clearLink}>Clear and sign again</Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <BackHeader title="Consent & Waiver" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.pageTitle}>
          Parent / Guardian Consent, Assumption of Risk & Release of Liability
        </Text>
        <Text style={styles.pageSub}>
          For voluntary, observation-only shadowing in a medical, dental, or allied health practice.
          Must be signed by the student and, if the student is under 18, by a parent or legal
          guardian.
        </Text>

        <SectionCard title="Section 1 · Student information">
          <Field label="Student full name" value={f.studentName} onChange={set('studentName')} missing={missing('studentName')} />
          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Field label="Date of birth" value={f.dob} onChange={set('dob')} placeholder="MM/DD/YYYY" missing={missing('dob')} />
            </View>
            <View style={{ width: 90 }}>
              <Field label="Age" value={f.age} onChange={set('age')} placeholder="16" missing={missing('age')} />
            </View>
          </View>
          <Field label="Home address" value={f.homeAddress} onChange={set('homeAddress')} />
          <Field label="Student phone" value={f.studentPhone} onChange={set('studentPhone')} />
          <Field label="Student email" value={f.studentEmail} onChange={set('studentEmail')} />
          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Field label="School" value={f.school} onChange={set('school')} />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Grade / Year" value={f.grade} onChange={set('grade')} />
            </View>
          </View>
        </SectionCard>

        <SectionCard title="Section 2 · Parent or legal guardian">
          <Text style={styles.italicNote}>
            Required if the student is under 18. Optional but recommended if the student is 18 or
            older and still resides with a parent or guardian.
          </Text>
          <Field label="Parent / Guardian full name" value={f.parentName} onChange={set('parentName')} missing={parentRequired && missing('parentName')} />
          <Field label="Address" value={f.parentAddress} onChange={set('parentAddress')} missing={parentRequired && missing('parentAddress')} />
          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Field label="Phone" value={f.parentPhone} onChange={set('parentPhone')} missing={parentRequired && missing('parentPhone')} />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Email" value={f.parentEmail} onChange={set('parentEmail')} missing={parentRequired && missing('parentEmail')} />
            </View>
          </View>
          <Field label="Relationship to student" value={f.parentRelationship} onChange={set('parentRelationship')} />
        </SectionCard>

        <SectionCard title="Section 3 · Emergency contact and medical information">
          <Field label="Emergency contact name" value={f.emergencyName} onChange={set('emergencyName')} missing={missing('emergencyName')} />
          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Field label="Relationship" value={f.emergencyRelationship} onChange={set('emergencyRelationship')} />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Primary phone" value={f.emergencyPhone} onChange={set('emergencyPhone')} missing={missing('emergencyPhone')} />
            </View>
          </View>
          <Field label="Alternate phone" value={f.emergencyAltPhone} onChange={set('emergencyAltPhone')} />
          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Field label="Insurance carrier" value={f.insuranceCarrier} onChange={set('insuranceCarrier')} />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Policy / Member ID" value={f.insuranceId} onChange={set('insuranceId')} />
            </View>
          </View>
          <Field label="Allergies, conditions, medications" value={f.medicalNotes} onChange={set('medicalNotes')} placeholder='If none, write "None."' />
          <Text style={styles.italicNote}>
            If none, write "None." The practice is not responsible for administering or storing any
            medication.
          </Text>
        </SectionCard>

        <SectionCard title="Section 4 · This consent applies to">
          {(
            [
              { id: 'this', label: 'This placement only' },
              { id: 'all', label: 'All Shadow360 placements during the program term' },
            ] as const
          ).map((opt) => (
            <Pressable
              key={opt.id}
              onPress={() => setAppliesTo(opt.id)}
              style={[styles.radioRow, appliesTo === opt.id && styles.radioRowOn]}
            >
              <View style={[styles.radio, appliesTo === opt.id && styles.radioOn]} />
              <Text style={[styles.radioLabel, appliesTo === opt.id && { color: C.primary }]}>
                {opt.label}
              </Text>
            </Pressable>
          ))}
        </SectionCard>

        {/* Legal text */}
        <View style={[styles.card, { gap: 16 }]}>
          {LEGAL_SECTIONS.slice(0, 1).map((sec) => (
            <View key={sec.heading} style={{ gap: 6 }}>
              <Text style={styles.legalHeading}>{sec.heading}</Text>
              {sec.paragraphs.map((p2, i) => (
                <Text key={i} style={styles.legalText}>
                  {p2}
                </Text>
              ))}
            </View>
          ))}
          <View style={{ gap: 6 }}>
            <Text style={styles.legalHeading}>Section 6 · Acknowledgment and assumption of risk</Text>
            <Text style={styles.legalText}>
              I understand that a working health care facility is not a risk-free environment and
              that participation involves inherent risks that cannot be eliminated regardless of the
              care taken by anyone. These risks include, but are not limited to:
            </Text>
            {RISKS.map((r) => (
              <Text key={r} style={styles.legalBullet}>
                {'•'} {r}
              </Text>
            ))}
            <Text style={styles.legalText}>
              I acknowledge that these risks may result in illness, bodily injury, permanent
              disability, emotional harm, property loss, or death. Knowing this, I voluntarily and
              expressly assume all such risks, both known and unknown, whether or not caused by the
              negligence of any party released below, and I accept full responsibility for the
              student's participation.
            </Text>
          </View>
          {LEGAL_SECTIONS.slice(1).map((sec) => (
            <View key={sec.heading} style={{ gap: 6 }}>
              <Text style={styles.legalHeading}>{sec.heading}</Text>
              {sec.paragraphs.map((p2, i) => (
                <Text key={i} style={styles.legalText}>
                  {p2}
                </Text>
              ))}
            </View>
          ))}
        </View>

        <SectionCard title="Section 13 · Photography and media (choose one)">
          {(
            [
              {
                id: 'grant',
                label:
                  "I GRANT permission for Shadow360 to photograph the student in non-patient areas and to use the student's image, first name, and general comments in program materials, without compensation.",
              },
              { id: 'deny', label: 'I DO NOT GRANT permission.' },
            ] as const
          ).map((opt) => (
            <Pressable
              key={opt.id}
              onPress={() => setPhotoChoice(opt.id)}
              style={[
                styles.radioRow,
                photoChoice === opt.id && styles.radioRowOn,
                showErrors && photoChoice === null && { borderColor: '#FCA5A5' },
              ]}
            >
              <View style={[styles.radio, photoChoice === opt.id && styles.radioOn]} />
              <Text style={[styles.radioLabel, { flex: 1 }, photoChoice === opt.id && { color: C.primary }]}>
                {opt.label}
              </Text>
            </Pressable>
          ))}
          <Text style={styles.italicNote}>
            No photography is permitted in patient care areas or of any patient under any
            circumstances.
          </Text>
        </SectionCard>

        <SectionCard title="Section 15 · Signatures">
          <Text style={styles.acknowledgment}>
            I HAVE READ THIS DOCUMENT IN ITS ENTIRETY. I UNDERSTAND THAT IT IS A RELEASE OF
            LIABILITY AND A CONTRACT, AND I SIGN IT FREELY AND VOLUNTARILY WITHOUT ANY INDUCEMENT.
          </Text>

          <View style={styles.sigBlock}>
            <View style={styles.sigHeader}>
              <PenLine size={13} color={C.gray900} />
              <Text style={styles.sigTitle}>Student signature</Text>
            </View>
            <TextInput
              value={f.studentSignature}
              onChangeText={set('studentSignature')}
              placeholder="Type your full legal name to sign"
              placeholderTextColor={C.gray400}
              style={[styles.sigInput, missing('studentSignature') && { borderBottomColor: '#FCA5A5' }]}
            />
            <Text style={styles.sigDate}>Date: {today}</Text>
          </View>

          <View style={styles.sigBlock}>
            <View style={styles.sigHeader}>
              <PenLine size={13} color={C.gray900} />
              <Text style={styles.sigTitle}>Parent or legal guardian signature</Text>
              {!parentRequired && <Tag label="Optional (18+)" bg={C.gray100} color={C.gray500} />}
            </View>
            <Text style={styles.italicNote}>
              Required if the student is under 18. By signing, I represent that I am the parent or
              legal guardian of the student named above and that I have full authority to sign on
              the student's behalf.
            </Text>
            <TextInput
              value={f.parentSignature}
              onChangeText={set('parentSignature')}
              placeholder="Type your full legal name to sign"
              placeholderTextColor={C.gray400}
              style={[
                styles.sigInput,
                parentRequired && missing('parentSignature') && { borderBottomColor: '#FCA5A5' },
              ]}
            />
            <Text style={styles.sigDate}>Date: {today}</Text>
          </View>

          <Pressable onPress={() => setEsignAgreed((v) => !v)} style={styles.esignRow}>
            <View
              style={[
                styles.checkbox,
                esignAgreed && { backgroundColor: C.primary, borderColor: C.primary },
                showErrors && !esignAgreed && { borderColor: '#FCA5A5' },
              ]}
            >
              {esignAgreed && <CheckCircle2 size={11} color={C.white} />}
            </View>
            <Text style={[styles.legalText, { flex: 1 }]}>
              We agree that typing our names above constitutes our legal electronic signatures, with
              the same force and effect as handwritten signatures.
            </Text>
          </Pressable>

          {showErrors && !requiredOk && (
            <Text style={styles.errorText}>
              Please complete the highlighted fields, make a photography selection, and sign above.
            </Text>
          )}

          <Btn
            label="Sign & submit"
            onPress={() => {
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
            }}
          />
        </SectionCard>

        <Text style={styles.counselNote}>
          This form should be reviewed by legal counsel licensed in your state before use. Waiver
          enforceability, particularly a parent's waiver of a minor's claims, varies significantly
          by jurisdiction.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.screenBg,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
    gap: 16,
  },
  pageTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: C.gray900,
    lineHeight: 25,
  },
  pageSub: {
    fontSize: 12,
    lineHeight: 17,
    color: C.gray500,
    fontStyle: 'italic',
  },
  card: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: C.gray400,
  },
  fieldLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    color: C.gray500,
  },
  fieldInput: {
    backgroundColor: C.gray100,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 13,
    color: C.gray900,
  },
  row2: {
    flexDirection: 'row',
    gap: 12,
  },
  italicNote: {
    fontSize: 11,
    lineHeight: 16,
    color: C.gray500,
    fontStyle: 'italic',
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderWidth: 2,
    borderColor: C.gray200,
    borderRadius: 12,
    padding: 12,
    backgroundColor: C.gray50,
  },
  radioRowOn: {
    borderColor: C.primary,
    backgroundColor: C.primaryLight,
  },
  radio: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: C.gray300,
    marginTop: 2,
  },
  radioOn: {
    borderColor: C.primary,
    backgroundColor: C.primary,
  },
  radioLabel: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '600',
    color: C.gray700,
  },
  legalHeading: {
    fontSize: 13,
    fontWeight: '800',
    color: C.gray900,
  },
  legalText: {
    fontSize: 12,
    lineHeight: 18,
    color: C.gray600,
  },
  legalBullet: {
    fontSize: 12,
    lineHeight: 18,
    color: C.gray600,
    paddingLeft: 10,
  },
  acknowledgment: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '800',
    color: C.gray900,
  },
  sigBlock: {
    borderWidth: 1,
    borderColor: C.gray200,
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  sigHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sigTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: C.gray900,
    flex: 1,
  },
  sigInput: {
    borderBottomWidth: 2,
    borderBottomColor: C.gray300,
    paddingHorizontal: 6,
    paddingBottom: 6,
    fontSize: 20,
    fontStyle: 'italic',
    color: C.gray900,
  },
  sigDate: {
    fontSize: 11,
    color: C.gray400,
  },
  esignRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  checkbox: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: C.gray300,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#EF4444',
    textAlign: 'center',
  },
  counselNote: {
    fontSize: 11,
    lineHeight: 16,
    color: C.gray400,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  signedBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: C.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signedTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: C.gray900,
  },
  table: {
    width: '100%',
    borderWidth: 1,
    borderColor: C.gray200,
    borderRadius: 14,
    overflow: 'hidden',
  },
  tableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  tableRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: C.gray200,
  },
  tableLabel: {
    fontSize: 13,
    color: C.gray500,
  },
  tableValue: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: C.gray900,
    textAlign: 'right',
  },
  clearLink: {
    fontSize: 11,
    fontWeight: '700',
    color: C.gray400,
    textDecorationLine: 'underline',
  },
});
