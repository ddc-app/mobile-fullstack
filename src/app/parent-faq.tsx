/**
 * Frequently Asked Questions for Parents — reachable from the landing page's
 * "Parents: have questions?" card (and by URL). Answers verbatim from the
 * program; expandable rows so the page scans instead of overwhelming.
 */
import { ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader } from '@/components/ui';

const FAQS: { q: string; a: string }[] = [
  {
    q: 'What is Shadow360?',
    a: 'Shadow360 is a healthcare career exploration and shadowing platform designed to help students learn about healthcare professions, prepare for real-world experiences, and keep their experiences organized.',
  },
  {
    q: 'Who is Shadow360 for?',
    a: 'Shadow360 is designed for students interested in exploring healthcare careers, including medicine, nursing, physician assistant, allied health, medical assisting, healthcare technology, and other healthcare pathways.',
  },
  {
    q: 'Does my student need to know which healthcare career they want?',
    a: 'No. In fact, that is one of the reasons Shadow360 exists. Students can explore different professions before deciding which paths they want to pursue further.',
  },
  {
    q: 'How does Shadow360 work?',
    a: 'Students begin by exploring healthcare careers and completing relevant learning. They can then access eligible shadowing opportunities, document their experiences, reflect on what they learned, and build a record of their healthcare journey.',
  },
  {
    q: 'What does my student do before shadowing?',
    a: 'Students may complete short lessons, quizzes, orientation materials, or other preparation required for the experience. Requirements may vary depending on the participating organization.',
  },
  {
    q: 'Are the shadowing experiences in person?',
    a: 'Shadowing opportunities may vary by organization, location, availability, and eligibility. Each opportunity should clearly state its format and requirements before a student participates.',
  },
  {
    q: 'How are students matched with opportunities?',
    a: 'Students can discover opportunities based on factors such as their interests, experience level, location, eligibility, and the requirements of participating healthcare organizations.',
  },
  {
    q: 'Is parent or guardian permission required?',
    a: 'For minors, parent or guardian consent may be required depending on the experience and participating organization. Shadow360 can provide a clear place for required forms and permissions.',
  },
  {
    q: 'What information will I receive before my child participates?',
    a: 'Relevant information may include the experience date, location, participating organization, preparation requirements, eligibility requirements, and any forms or permissions that need to be completed.',
  },
  {
    q: "Can I see my student's progress?",
    a: 'Where parent access is available, parents can view relevant information such as upcoming experiences, completed shadowing, learning progress, documented hours, and items requiring parent attention.',
  },
  {
    q: 'Are shadowing hours recorded?',
    a: 'Students can maintain an organized record of their completed shadowing experiences and hours within Shadow360.',
  },
  {
    q: 'What happens after a shadowing experience?',
    a: 'Students can reflect on what they observed, document important takeaways, and add the experience to their Shadow360 portfolio.',
  },
  {
    q: 'What is included in the student portfolio?',
    a: "Depending on the student's activity, the portfolio may include shadowing experiences, completed hours, reflections, learning milestones, achievements, and supporting documentation.",
  },
  {
    q: 'Can students receive letters of recommendation?',
    a: 'Recommendations may be available depending on the healthcare professional, organization, and individual experience. Letters of recommendation are not guaranteed.',
  },
  {
    q: 'Can Shadow360 help with college applications?',
    a: 'Shadow360 helps students organize meaningful experiences that they may later draw upon when preparing activity descriptions, resumes, essays, interviews, and applications. It does not guarantee admission to any college, university, or professional program.',
  },
  {
    q: 'Is Shadow360 only for students who want to become doctors?',
    a: 'No. Shadow360 is designed to expose students to a broad range of healthcare professions so they can better understand the many different careers available.',
  },
  {
    q: 'How does Shadow360 protect student information?',
    a: 'Shadow360 should clearly communicate what student information is collected, why it is collected, who may access it, and how it is protected. Parents can review the full Privacy Policy and Terms of Use for additional information.',
  },
  {
    q: 'Who can I contact if I have questions?',
    a: 'Parents can contact the Shadow360 support team for questions regarding accounts, upcoming experiences, documentation, permissions, or general platform support.',
  },
];

function FaqRow({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <View className="overflow-hidden rounded-2xl border border-gray-100 bg-white dark:border-slate-800 dark:bg-slate-900">
      <Pressable
        onPress={() => setOpen((o) => !o)}
        className="flex-row items-center justify-between gap-3 p-4 active:bg-gray-50 dark:active:bg-slate-800"
      >
        <Text className="flex-1 text-sm font-bold text-gray-900 dark:text-slate-100">{q}</Text>
        <View style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}>
          <ChevronDown size={16} color="#9ca3af" />
        </View>
      </Pressable>
      {open && (
        <Text className="px-4 pb-4 text-sm leading-relaxed text-gray-600 dark:text-slate-400">{a}</Text>
      )}
    </View>
  );
}

export default function ParentFaqScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-white dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader title="FAQ for Parents" />
      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-3 px-5 py-4"
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
      >
        <Text className="font-display text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
          Frequently Asked Questions for Parents
        </Text>
        <Text className="mb-2 text-sm leading-relaxed text-gray-500 dark:text-slate-400">
          What shadow360 is, how shadowing works, and what you can expect as a parent or guardian.
        </Text>
        {FAQS.map((f) => (
          <FaqRow key={f.q} q={f.q} a={f.a} />
        ))}
      </ScrollView>
    </View>
  );
}
