/**
 * Career path detail — native mirror of website/src/pages/CareerPath.tsx.
 * Reached from the landing page's "Explore Your Path" cards, before signup.
 */
import { useEvent } from 'expo';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react-native';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn } from '@/components/ui';
import { CAREER_PATHS, CAREER_PATH_HEX, careerPathById } from '@/constants/career-paths';

function Section({ label, tone, children }: { label: string; tone: string; children: ReactNode }) {
  return (
    <View className="border-t border-gray-100 py-6 first:border-t-0 first:pt-0 dark:border-slate-800">
      <Text className={`mb-3 text-xs font-extrabold tracking-widest uppercase ${tone}`}>{label}</Text>
      {children}
    </View>
  );
}

/** One streamed clip, or a carousel with chevrons to switch clips.
 *
 *  Netflix-style chrome: no native controls — a big translucent play/pause
 *  circle sits center-screen, always there while paused, and while playing
 *  the whole chrome fades away after a beat until the video is tapped. */
function DayInTheLife({ videos, title, tone }: { videos: string[]; title: string; tone: string }) {
  const [i, setI] = useState(0);
  const [chrome, setChrome] = useState(true);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const player = useVideoPlayer(videos[0]);
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });

  const scheduleHide = () => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setChrome(false), 2200);
  };
  useEffect(() => () => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
  }, []);

  const toggle = () => {
    if (isPlaying) {
      player.pause();
      setChrome(true);
      if (hideTimer.current) clearTimeout(hideTimer.current);
    } else {
      player.play();
      scheduleHide();
    }
  };
  const pick = (idx: number) => {
    setI(idx);
    void player.replaceAsync(videos[idx]);
    setChrome(true);
    if (isPlaying) scheduleHide();
  };
  const surfaceTap = () => {
    if (!chrome) {
      setChrome(true);
      if (isPlaying) scheduleHide();
    } else {
      toggle();
    }
  };

  return (
    <View>
      <View className="relative overflow-hidden rounded-2xl">
        <VideoView
          player={player}
          nativeControls={false}
          style={{ width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000' }}
          contentFit="contain"
        />
        {/* Tap surface: reveals the chrome, or toggles playback when shown. */}
        <Pressable onPress={surfaceTap} className="absolute inset-0" />
        {chrome && (
          <>
            <Pressable
              onPress={toggle}
              accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
              className="absolute top-1/2 left-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 active:bg-black/80"
            >
              {isPlaying ? (
                <Pause size={28} color="#ffffff" fill="#ffffff" />
              ) : (
                <Play size={28} color="#ffffff" fill="#ffffff" style={{ marginLeft: 3 }} />
              )}
            </Pressable>
            {i > 0 && (
              <Pressable
                onPress={() => pick(i - 1)}
                accessibilityLabel="Previous video"
                className="absolute top-1/2 left-3 h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 active:bg-black/70"
              >
                <ChevronLeft size={22} color="#ffffff" />
              </Pressable>
            )}
            {i < videos.length - 1 && (
              <Pressable
                onPress={() => pick(i + 1)}
                accessibilityLabel="Next video"
                className="absolute top-1/2 right-3 h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 active:bg-black/70"
              >
                <ChevronRight size={22} color="#ffffff" />
              </Pressable>
            )}
          </>
        )}
      </View>
      <Text className={`mt-3 text-sm font-bold ${tone}`}>{title}</Text>
    </View>
  );
}

export default function CareerPathScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const path = careerPathById(id);
  const others = CAREER_PATHS.filter((p) => p.id !== path.id);

  return (
    <View className="flex-1 bg-white dark:bg-slate-950">
      {/* Hero, tinted with the path's color */}
      <View className={`border-b border-black/5 px-6 pb-8 dark:border-white/5 ${path.bg}`} style={{ paddingTop: insets.top + 16 }}>
        <Pressable onPress={() => router.back()}>
          <Text className="text-sm font-semibold text-gray-500 underline dark:text-slate-400">All paths</Text>
        </Pressable>

        <View className="mt-5 flex-row items-center gap-3.5">
          <Image source={path.image} resizeMode="contain" style={{ width: 56, height: 56 }} />
          <View className="flex-1">
            <Text className={`text-xs font-extrabold tracking-widest uppercase ${path.text}`}>Career Path</Text>
            <Text className="font-display text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              {path.name}
            </Text>
          </View>
        </View>
        <Text className="mt-3 text-base leading-relaxed text-gray-600 dark:text-slate-300">{path.tagline}</Text>
      </View>

      <ScrollView className="flex-1" contentContainerClassName="px-6 py-6">
        {path.videos.length > 0 ? (
          <DayInTheLife
            videos={path.videos}
            title={`A Day in the Life: ${path.shortName}`}
            tone={path.text}
          />
        ) : (
          /* Video placeholder, branded to the path — kept until content lands. */
          <View className={`aspect-video items-center justify-center gap-2 rounded-2xl border border-black/5 dark:border-white/5 ${path.bg}`}>
            <View className={`h-14 w-14 items-center justify-center rounded-full ${path.solid}`}>
              <Play size={22} color="#ffffff" fill="#ffffff" />
            </View>
            <Text className={`text-sm font-bold ${path.text}`}>A Day in the Life: {path.shortName}</Text>
            <Text className="text-xs font-medium text-gray-400 dark:text-slate-500">Video coming soon</Text>
          </View>
        )}

        {path.subPaths ? (
          /* A path covering two role families (RN and NP) splits into one
             fully-headed block per family, each with its own sections. */
          path.subPaths.map((sub) => (
            <View key={sub.title} className="border-t border-gray-100 pt-6 pb-2 first:border-t-0 first:pt-0 dark:border-slate-800">
              <Text className="font-display mb-4 text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                {sub.title}
              </Text>
              <Section label="Overview" tone={path.text}>
                <Text className="leading-relaxed text-gray-700 dark:text-slate-300">{sub.summary}</Text>
              </Section>
              <Section label="A Day in the Life" tone={path.text}>
                <View className="gap-2.5">
                  {sub.dayInLife.map((line) => (
                    <View key={line} className="flex-row items-start gap-2.5">
                      <View className={`mt-2 h-1.5 w-1.5 rounded-full ${path.solid}`} />
                      <Text className="flex-1 text-sm leading-relaxed text-gray-700 dark:text-slate-300">{line}</Text>
                    </View>
                  ))}
                </View>
              </Section>
              <Section label="Path to Get There" tone={path.text}>
                <Text className="leading-relaxed text-gray-700 dark:text-slate-300">{sub.education}</Text>
              </Section>
            </View>
          ))
        ) : (
          <>
            <Section label="Overview" tone={path.text}>
              <Text className="leading-relaxed text-gray-700 dark:text-slate-300">{path.summary}</Text>
            </Section>

            <Section label="A Day in the Life" tone={path.text}>
              <View className="gap-2.5">
                {path.dayInLife.map((line) => (
                  <View key={line} className="flex-row items-start gap-2.5">
                    <View className={`mt-2 h-1.5 w-1.5 rounded-full ${path.solid}`} />
                    <Text className="flex-1 text-sm leading-relaxed text-gray-700 dark:text-slate-300">{line}</Text>
                  </View>
                ))}
              </View>
            </Section>

            <Section label="Path to Get There" tone={path.text}>
              <Text className="leading-relaxed text-gray-700 dark:text-slate-300">{path.education}</Text>
            </Section>
          </>
        )}

        <Section label="Roles You Might Explore" tone={path.text}>
          <View className="flex-row flex-wrap gap-2">
            {path.roles.map((r) => (
              <View key={r} className={`rounded-full px-3 py-1 ${path.bg}`}>
                <Text className={`text-xs font-bold ${path.text}`}>{r}</Text>
              </View>
            ))}
          </View>
        </Section>

        <Section label="Skills You'll Build" tone={path.text}>
          <View className="flex-row flex-wrap gap-2">
            {path.skills.map((s) => (
              <View key={s} className="rounded-full bg-gray-100 px-3 py-1 dark:bg-slate-800">
                <Text className="text-xs font-semibold text-gray-600 dark:text-slate-300">{s}</Text>
              </View>
            ))}
          </View>
        </Section>

        <View className="mt-1 gap-3">
          <Btn label="Start this path" onPress={() => router.push('/sign-up')} />
          <Btn label="Talk to the AI Advisor" variant="secondary" onPress={() => router.push('/log-in')} />
        </View>

        <View className="mt-10 border-t border-gray-100 pt-6 dark:border-slate-800">
          <Text className="mb-3 text-xs font-extrabold tracking-widest text-gray-400 uppercase dark:text-slate-500">
            Other paths
          </Text>
          <View className="flex-row flex-wrap gap-2.5">
            {others.map((p) => {
              const OtherIcon = p.icon;
              return (
                <Pressable
                  key={p.id}
                  onPress={() => router.replace(`/career/${p.id}`)}
                  className="flex-row items-center gap-2 rounded-full border border-gray-200 bg-white px-3.5 py-2 dark:border-slate-700 dark:bg-slate-900"
                >
                  <OtherIcon size={15} color={CAREER_PATH_HEX[p.id]} />
                  <Text className="text-sm font-semibold text-gray-700 dark:text-slate-300">{p.shortName}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
