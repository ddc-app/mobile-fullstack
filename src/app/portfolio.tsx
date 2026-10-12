import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { CheckCircle, Download, Share2, Star } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, Share, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, BackHeader, Card, ProgressBar, SectionLabel, Tag } from '@/components/ui';
import { ACADEMY_MODULES, useAcademyProgress } from '@/constants/academy';
import { useAccount } from '@/constants/account-store';
import { useAssessmentResult } from '@/constants/assessment';
import { formatPickedDates } from '@/constants/dates';
import { liveShiftById, useApplications, useApplicationsLoad } from '@/constants/program';
import { portfolioHtml, portfolioShareText, type PortfolioData } from '@/lib/portfolio-pdf';

export default function PortfolioScreen() {
  const insets = useSafeAreaInsets();
  const account = useAccount();
  const { progress } = useAcademyProgress();
  const modules = ACADEMY_MODULES.filter((m) => !m.assessment);
  const doneModules = modules.filter((m) => progress[m.id]);
  const academyPct = Math.round((doneModules.length / modules.length) * 100);
  // Server verdict first; the local result covers the moment before /me loads.
  const { result } = useAssessmentResult();
  const certified = account?.certified || (result?.passed ?? false);

  const appsLoad = useApplicationsLoad();
  const completed = useApplications().filter((a) => a.completedAt);
  const verifiedHours = completed.filter((a) => a.hoursVerified).reduce((sum, a) => sum + (a.hours ?? 0), 0);
  const latestReflection = [...completed].reverse().find((a) => a.reflection);

  const stats = [
    { label: 'Verified hours', v: String(verifiedHours) },
    { label: 'Shifts', v: String(completed.length) },
    { label: 'Modules', v: `${doneModules.length}/${modules.length}` },
  ];

  const [pdfBusy, setPdfBusy] = useState(false);

  const portfolioData = (): PortfolioData => ({
    name: account?.name ?? 'shadow360 student',
    subtitle:
      [account?.grade, account?.school].filter(Boolean).join(' · ') || (account?.email ?? ''),
    statusLine: certified
      ? 'Shadow360 Ready · Certified'
      : `Readiness Academy · ${academyPct}% complete`,
    verifiedHours,
    shiftCount: completed.length,
    modulesDone: doneModules.length,
    modulesTotal: modules.length,
    shifts: completed.map((a) => {
      const shift = liveShiftById(a.shiftId);
      const when = a.requestedDates?.length ? formatPickedDates(a.requestedDates) : shift.date;
      return {
        title: shift.title,
        hours: a.hours ?? 0,
        verified: !!a.hoursVerified,
        details: [shift.practice, shift.location, when, shift.mentor && `with ${shift.mentor}`]
          .filter(Boolean)
          .join(' · '),
        feedback: a.mentorFeedback ?? undefined,
        mentor: shift.mentor ?? undefined,
      };
    }),
    modules: doneModules.map((m) => m.title),
    reflection: latestReflection?.reflection
      ? {
          text: latestReflection.reflection,
          shiftTitle: liveShiftById(latestReflection.shiftId).title,
        }
      : undefined,
    academyPct,
  });

  const sharePortfolio = async () => {
    try {
      await Share.share({ message: portfolioShareText(portfolioData()) });
    } catch {
      // The student dismissed the sheet — nothing to report.
    }
  };

  const downloadPdf = async () => {
    if (pdfBusy) return;
    setPdfBusy(true);
    try {
      const { uri } = await Print.printToFileAsync({ html: portfolioHtml(portfolioData()) });
      if (await Sharing.isAvailableAsync()) {
        // The iOS/Android share sheet is how a file gets saved on mobile —
        // "Save to Files", AirDrop, mail, whatever the student picks.
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Save your portfolio',
          UTI: 'com.adobe.pdf',
        });
      } else {
        await Print.printAsync({ uri });
      }
    } catch {
      Alert.alert('Could not create the PDF', 'Please try again.');
    } finally {
      setPdfBusy(false);
    }
  };

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950" style={{ paddingTop: insets.top }}>
      <BackHeader title="Portfolio" />
      <ScrollView className="flex-1" contentContainerClassName="px-5 py-4">
        <Text className="mb-4 text-sm text-gray-500 dark:text-slate-400">
          A shareable record of everything you&apos;ve done.
        </Text>
        <Card className="gap-5">
          <View className="flex-row items-center gap-4">
            <Av size="lg" initials={account?.initials ?? '…'} />
            <View className="flex-1">
              <Text className="text-lg font-extrabold text-gray-900 dark:text-slate-100">
                {account?.name ?? 'Loading…'}
              </Text>
              <Text className="mt-0.5 text-xs font-medium text-gray-500 dark:text-slate-400">
                {[account?.grade, account?.school].filter(Boolean).join(' · ') ||
                  (account?.email ?? '')}
              </Text>
              <View className="mt-1 flex-row items-center gap-1">
                <Star size={12} color="#fbbf24" fill="#fbbf24" />
                <Text className="text-xs font-semibold text-gray-600 dark:text-slate-400">
                  {certified ? 'Shadow360 Ready · Certified' : `Readiness Academy · ${academyPct}% complete`}
                </Text>
              </View>
            </View>
          </View>

          <View className="flex-row rounded-xl bg-gray-50 py-3 dark:bg-slate-800/50">
            {stats.map((s) => (
              <View key={s.label} className="flex-1 items-center">
                <Text className="text-xl font-extrabold text-blue-600 dark:text-blue-400">{s.v}</Text>
                <Text className="text-xs font-medium text-gray-500 dark:text-slate-400">{s.label}</Text>
              </View>
            ))}
          </View>

          <View>
            <SectionLabel>Clinical Experience</SectionLabel>
            {completed.length === 0 && (
              <Text className="text-sm text-gray-500 dark:text-slate-400">
                {appsLoad === 'loading'
                  ? 'Loading your shifts…'
                  : appsLoad === 'error'
                    ? 'Couldn’t load your shifts — check your connection.'
                    : 'Your completed shifts will appear here.'}
              </Text>
            )}
            <View className="gap-2">
              {completed.map((a) => {
                const shift = liveShiftById(a.shiftId);
                const when = a.requestedDates?.length
                  ? formatPickedDates(a.requestedDates)
                  : shift.date;
                return (
                  <View key={a.id} className="flex-row items-start gap-2">
                    <CheckCircle size={14} color={a.hoursVerified ? '#10b981' : '#fbbf24'} style={{ marginTop: 2 }} />
                    <View className="flex-1">
                      <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">
                        {shift.title}{' '}
                        <Text
                          className={`text-xs font-semibold ${a.hoursVerified ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}
                        >
                          · {a.hours ?? 0}h {a.hoursVerified ? 'verified' : 'pending'}
                        </Text>
                      </Text>
                      <Text className="text-xs text-gray-500 dark:text-slate-400">
                        {[shift.practice, shift.location, when, shift.mentor && `with ${shift.mentor}`]
                          .filter(Boolean)
                          .join(' · ')}
                      </Text>
                      {a.mentorFeedback ? (
                        <Text className="mt-0.5 text-xs text-gray-600 italic dark:text-slate-300">
                          &quot;{a.mentorFeedback}&quot;{shift.mentor ? ` — ${shift.mentor}` : ''}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          <View>
            <SectionLabel>Completed Modules</SectionLabel>
            <View className="flex-row flex-wrap gap-2">
              {doneModules.length === 0 && <Text className="text-sm text-gray-500 dark:text-slate-400">None yet.</Text>}
              {doneModules.map((m) => (
                <Tag key={m.id} label={m.title} tone="green" />
              ))}
            </View>
          </View>

          <View>
            <SectionLabel>Reflection Highlight</SectionLabel>
            {latestReflection ? (
              <View className="rounded-2xl border-l-4 border-blue-600 bg-blue-50 p-4 dark:bg-blue-950/40">
                <Text className="leading-relaxed text-gray-700 italic dark:text-slate-300">
                  {latestReflection.reflection}
                </Text>
                <Text className="mt-2 text-xs font-bold text-gray-400 dark:text-slate-500">
                  {liveShiftById(latestReflection.shiftId).title} reflection
                </Text>
              </View>
            ) : (
              <Text className="text-sm text-gray-500 dark:text-slate-400">
                After your first shift, your reflection shows up here.
              </Text>
            )}
          </View>

          <View>
            <View className="mb-1.5 flex-row items-center justify-between">
              <SectionLabel className="mb-0">Academy Progress</SectionLabel>
              <Text className="text-sm font-bold text-blue-600 dark:text-blue-400">{academyPct}%</Text>
            </View>
            <ProgressBar pct={academyPct} />
          </View>
        </Card>

        <View className="mt-4 flex-row items-center justify-center gap-1.5">
          <Download size={12} color="#9ca3af" />
          <Text className="text-xs text-gray-400 dark:text-slate-500">
            Downloads as a single-page PDF ·
          </Text>
          <Share2 size={12} color="#9ca3af" />
          <Text className="text-xs text-gray-400 dark:text-slate-500">Share a summary</Text>
        </View>
      </ScrollView>
      <View
        className="flex-row gap-3 border-t border-gray-200 px-5 pt-3 dark:border-slate-700"
        style={{ paddingBottom: insets.bottom + 16 }}
      >
        <Pressable
          onPress={sharePortfolio}
          className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl border-[1.5px] border-gray-200 py-3.5 dark:border-slate-700"
        >
          <Share2 size={15} color="#374151" />
          <Text className="text-sm font-bold text-gray-700 dark:text-slate-300">Share</Text>
        </Pressable>
        <Pressable
          onPress={downloadPdf}
          disabled={pdfBusy}
          className={`flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-blue-600 py-3.5 ${pdfBusy ? 'opacity-60' : ''}`}
        >
          <Download size={15} color="#ffffff" />
          <Text className="text-sm font-bold text-white">
            {pdfBusy ? 'Preparing…' : 'Download PDF'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
