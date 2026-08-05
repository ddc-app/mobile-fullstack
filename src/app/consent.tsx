/**
 * Agreements — informational only.
 *
 * There is deliberately nothing to do on this screen. The consent and HIPAA
 * agreements are e-signed by email after a shift request is approved, so this
 * exists to answer "what am I signing, and when?" rather than to collect
 * anything. It replaced a download/print/sign/upload flow that no longer
 * matches how the program works.
 */
import { FileSignature, Mail, ShieldCheck } from 'lucide-react-native';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader, Card, PageTitle, SectionLabel } from '@/components/ui';
import { AGREEMENT_FORMS, SIGNING_ORDER } from '@/constants/agreements';

const STEPS = [
  'Apply to a shift. There is nothing to sign up front — applying is just a request.',
  'When the program approves it, the packet is emailed out for electronic signature.',
  'Once everyone has signed, your spot is confirmed. Track it in My Requests.',
];

export default function AgreementsScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader title="Agreements" />
      <ScrollView contentContainerClassName="gap-4 px-5 py-5">
        <PageTitle
          title="Agreements"
          sub="Nothing to print, sign by hand, or upload. Both documents are e-signed by email after a shadowing request is approved."
        />

        <Card className="gap-3">
          <View className="flex-row items-center gap-2">
            <Mail size={16} color="#2563eb" />
            <SectionLabel className="mb-0">How it works</SectionLabel>
          </View>
          {STEPS.map((step, i) => (
            <View key={step} className="flex-row items-start gap-2.5">
              <View className="h-[22px] w-[22px] items-center justify-center rounded-full bg-blue-600">
                <Text className="text-[11px] font-bold text-white">{i + 1}</Text>
              </View>
              <Text className="flex-1 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
                {step}
              </Text>
            </View>
          ))}
        </Card>

        <Card className="gap-3">
          <SectionLabel className="mb-0">Who signs, in order</SectionLabel>
          {SIGNING_ORDER.map((s, i) => (
            <View key={s.who} className="flex-row items-start gap-2.5">
              <View className="h-[22px] w-[22px] items-center justify-center rounded-full bg-gray-100 dark:bg-slate-800">
                <Text className="text-[11px] font-bold text-gray-500 dark:text-slate-400">
                  {i + 1}
                </Text>
              </View>
              <Text className="flex-1 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
                <Text className="font-bold text-gray-900 dark:text-slate-100">{s.who}</Text>
                {s.when ? <Text className="text-gray-400 dark:text-slate-500"> ({s.when})</Text> : null}{' '}
                {s.what}
              </Text>
            </View>
          ))}
        </Card>

        <SectionLabel className="mb-0">What's in the packet</SectionLabel>
        {AGREEMENT_FORMS.map((form) => (
          <Card key={form.id} className="gap-3">
            <View className="flex-row items-start gap-3">
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/40">
                <FileSignature size={18} color="#2563eb" />
              </View>
              <View className="flex-1">
                <Text className="text-sm leading-snug font-bold text-gray-900 dark:text-slate-100">
                  {form.name}
                </Text>
                <Text className="mt-1 text-xs leading-relaxed text-gray-500 dark:text-slate-400">
                  {form.desc}
                </Text>
              </View>
            </View>
          </Card>
        ))}

        <View className="flex-row items-start gap-2.5 rounded-2xl bg-blue-50 p-4 dark:bg-blue-950/30">
          <ShieldCheck size={16} color="#2563eb" />
          <Text className="flex-1 text-xs leading-relaxed text-gray-600 dark:text-slate-300">
            Health records are separate. Your physical, titers, and vaccination records are uploaded
            before your first shift — see Health Requirements.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
