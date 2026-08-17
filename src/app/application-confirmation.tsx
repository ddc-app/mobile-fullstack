import { useLocalSearchParams, useRouter } from 'expo-router';
import { CheckCircle, FileSignature, HeartPulse } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn } from '@/components/ui';
import { ALL_HEALTH_REQUIREMENTS, useHealthDocs } from '@/constants/health';

export default function ApplicationConfirmationScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ title?: string; location?: string; date?: string }>();
  const ROWS = [
    { label: 'Opportunity', value: params.title ?? 'Shadowing shift' },
    { label: 'Location', value: params.location ?? 'Partner practice' },
    { label: 'Date', value: params.date ?? 'To be confirmed' },
  ];
  return (
    <ScrollView
      className="flex-1 bg-white px-5 dark:bg-slate-950"
      contentContainerStyle={{ paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24 }}
    >
      <View className="mb-8 items-center">
        <View className="mb-5 h-24 w-24 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/40">
          <CheckCircle size={52} color="#10b981" />
        </View>
        <Text className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">Application Sent!</Text>
        <Text className="mt-2 text-center text-sm text-gray-500 dark:text-slate-400">
          You&apos;ll hear back within 48 hours.
        </Text>
      </View>
      <View className="mb-5 overflow-hidden rounded-2xl border border-gray-200 dark:border-slate-700">
        {ROWS.map((r, i) => (
          <View
            key={r.label}
            className={`flex-row justify-between px-4 py-3 ${i < ROWS.length - 1 ? 'border-b border-gray-200 dark:border-slate-700' : ''}`}
          >
            <Text className="text-sm text-gray-500 dark:text-slate-400">{r.label}</Text>
            <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">{r.value}</Text>
          </View>
        ))}
      </View>
      <Text className="text-center text-sm leading-relaxed text-gray-500 dark:text-slate-400">
        The practice will review your application and confirm your spot. You&apos;ll get next steps
        with your confirmation.
      </Text>
      <HealthNextStep />
      <AgreementsNextStep />
      <View className="mt-6 gap-3">
        <Btn label="Back to Explore" onPress={() => router.dismissTo('/(tabs)/explore')} />
        <Btn label="Track in My Requests" variant="secondary" onPress={() => router.push('/applications')} />
      </View>
    </ScrollView>
  );
}

function HealthNextStep() {
  const router = useRouter();
  const docs = useHealthDocs();
  const done = ALL_HEALTH_REQUIREMENTS.filter((r) => docs[r.id]).length;
  const total = ALL_HEALTH_REQUIREMENTS.length;
  const complete = done === total;
  return (
    <Pressable
      onPress={() => router.push('/health')}
      className={`mt-4 gap-1 rounded-2xl border p-3.5 ${complete ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/20' : 'border-amber-200 bg-amber-50/60 dark:border-amber-900/60 dark:bg-amber-950/20'}`}
    >
      <View className="flex-row items-center gap-1.5">
        <HeartPulse size={15} color={complete ? '#059669' : '#d97706'} />
        <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">
          {complete ? 'Health requirements complete' : 'Next step: health requirements'}
        </Text>
      </View>
      <Text className="text-xs leading-relaxed text-gray-600 dark:text-slate-400">
        {complete
          ? `All ${total} documents are in. You're clear for your first shift.`
          : `${done} of ${total} documents uploaded. Your physical exam and immunization records must be in before your first shift, tap to upload them.`}
      </Text>
    </Pressable>
  );
}

/** Informational, not actionable: there is nothing for the student to do with
 *  the agreements until the program approves the request. */
function AgreementsNextStep() {
  return (
    <View className="mt-3 gap-1 rounded-2xl border border-blue-200 bg-blue-50/60 p-3.5 dark:border-blue-900/60 dark:bg-blue-950/20">
      <View className="flex-row items-center gap-1.5">
        <FileSignature size={15} color="#2563eb" />
        <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">
          Agreements are e-signed — nothing to print
        </Text>
      </View>
      <Text className="text-xs leading-relaxed text-gray-600 dark:text-slate-400">
        Once the program approves this application, the consent &amp; HIPAA packet goes out by email
        for electronic signature — to your parent or guardian first if you&apos;re under 18, then
        you, then the practice. Track it in My Requests.
      </Text>
    </View>
  );
}
