/**
 * Mentor portal — trimmed to the three pages the portal keeps (owner's call):
 * Questions, Notifications, My Profile, as tabs on one screen. The shifts/
 * applicants home this replaced returns when the full mentor portal ships.
 * Mirrors the website's /mentor routes (website/src/pages/Mentor.tsx).
 */
import { Bell, LogOut, MessageCircle, UserRound } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Av, Btn, Card, SectionLabel } from '@/components/ui';
import { logout, useAccount } from '@/constants/account-store';
import { markAllNotificationsRead, useNotifications } from '@/constants/program';
import { useIsDark } from '@/constants/theme-store';
import {
  answerQuestion,
  ApiError,
  getMentorInbox,
  getMentorMe,
  type MentorMe,
  type Question,
} from '@/lib/api';

const TABS = [
  { id: 'questions', label: 'Questions', icon: MessageCircle },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'profile', label: 'My Profile', icon: UserRound },
] as const;
type TabId = (typeof TABS)[number]['id'];

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

function QuestionsTab() {
  const dark = useIsDark();
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [busyId, setBusyId] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = () =>
    getMentorInbox()
      .then((qs) => {
        setQuestions(qs);
        setError(null);
      })
      .catch((e) =>
        setError(
          e instanceof ApiError && e.status === 403
            ? 'This page needs a mentor login.'
            : 'Could not reach the backend.',
        ),
      );

  useEffect(() => {
    void load();
  }, []);

  const send = async (q: Question) => {
    const text = (drafts[q.id] ?? '').trim();
    if (!text || busyId) return;
    setBusyId(q.id);
    try {
      const updated = await answerQuestion(q.id, text);
      setQuestions((list) =>
        (list ?? []).map((x) =>
          x.id === q.id
            ? { ...updated, student_name: q.student_name, student_school: q.student_school }
            : x,
        ),
      );
    } catch {
      // leave the draft; the mentor can retry
    } finally {
      setBusyId(null);
    }
  };

  if (error)
    return (
      <Card>
        <Text className="text-sm font-semibold text-red-600 dark:text-red-400">{error}</Text>
      </Card>
    );
  if (!questions)
    return <Text className="text-sm text-gray-500 dark:text-slate-400">Loading…</Text>;

  const open = questions.filter((q) => !q.answered_at);
  const answered = questions.filter((q) => q.answered_at);

  return (
    <ScrollView
      contentContainerClassName="gap-3 pb-10"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            void load().finally(() => setRefreshing(false));
          }}
        />
      }
    >
      <SectionLabel>Waiting on you ({open.length})</SectionLabel>
      {open.length === 0 && (
        <Card className="flex-row items-center gap-3">
          <MessageCircle size={16} color="#6b7280" />
          <Text className="text-sm text-gray-500 dark:text-slate-400">
            Nothing waiting — new questions land here.
          </Text>
        </Card>
      )}
      {open.map((q) => (
        <Card key={q.id} className="gap-3">
          <View>
            <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">
              {q.student_name ?? 'A student'}
              <Text className="text-xs font-medium text-gray-400 dark:text-slate-500">
                {'  '}
                {[q.student_school, fmtDate(q.asked_at)].filter(Boolean).join(' · ')}
              </Text>
            </Text>
            <Text className="mt-1.5 text-sm leading-relaxed text-gray-700 dark:text-slate-300">
              {q.text}
            </Text>
          </View>
          <View className="gap-2 border-t border-gray-100 pt-3 dark:border-slate-800">
            <TextInput
              value={drafts[q.id] ?? ''}
              onChangeText={(t) => setDrafts((d) => ({ ...d, [q.id]: t }))}
              placeholder="Write your answer…"
              placeholderTextColor={dark ? '#64748b' : '#9ca3af'}
              multiline
              className="min-h-12 rounded-xl bg-gray-100 px-3 py-2 text-sm text-gray-900 dark:bg-slate-800 dark:text-slate-100"
            />
            <Btn label={busyId === q.id ? 'Sending…' : 'Answer'} onPress={() => void send(q)} />
          </View>
        </Card>
      ))}

      {answered.length > 0 && (
        <>
          <View className="mt-4">
            <SectionLabel>Answered</SectionLabel>
          </View>
          {answered.map((q) => (
            <Card key={q.id}>
              <Text className="text-sm font-semibold text-gray-700 dark:text-slate-300">
                {q.text}
              </Text>
              <Text className="mt-1 text-xs text-gray-400 dark:text-slate-500">
                {[q.student_name, `asked ${fmtDate(q.asked_at)}`].filter(Boolean).join(' · ')}
              </Text>
              <Text className="mt-2 rounded-xl bg-teal-50 px-3 py-2 text-sm text-teal-900 dark:bg-teal-950/30 dark:text-teal-200">
                {q.answer}
              </Text>
            </Card>
          ))}
        </>
      )}
    </ScrollView>
  );
}

function NotificationsTab() {
  const all = useNotifications();
  useEffect(() => {
    markAllNotificationsRead();
  }, []);

  return (
    <ScrollView contentContainerClassName="gap-3 pb-10">
      {all.length === 0 && (
        <Card className="flex-row items-center gap-3">
          <Bell size={16} color="#6b7280" />
          <Text className="text-sm text-gray-500 dark:text-slate-400">
            Nothing yet — updates about your portal land here.
          </Text>
        </Card>
      )}
      {all.map((n) => (
        <Card key={n.id} className={n.read ? 'opacity-70' : ''}>
          <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">{n.title}</Text>
          {n.body ? (
            <Text className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-slate-400">
              {n.body}
            </Text>
          ) : null}
          <Text className="mt-1.5 text-xs text-gray-400 dark:text-slate-500">{fmtDate(n.at)}</Text>
        </Card>
      ))}
    </ScrollView>
  );
}

function ProfileTab() {
  const [me, setMe] = useState<MentorMe | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getMentorMe()
      .then(setMe)
      .catch((e) =>
        setError(
          e instanceof ApiError && e.status === 403
            ? 'This page needs a mentor login.'
            : 'Could not reach the backend.',
        ),
      );
  }, []);

  if (error)
    return (
      <Card>
        <Text className="text-sm font-semibold text-red-600 dark:text-red-400">{error}</Text>
      </Card>
    );
  if (!me) return <Text className="text-sm text-gray-500 dark:text-slate-400">Loading…</Text>;

  return (
    <ScrollView contentContainerClassName="gap-3 pb-10">
      <Card className="gap-5">
        <View className="flex-row items-center gap-4">
          <Av initials={initialsOf(me.full_name)} size="lg" color="bg-teal-600" />
          <View className="flex-1">
            <Text className="text-lg font-extrabold text-gray-900 dark:text-slate-100">
              {me.full_name}
            </Text>
            <Text className="text-sm font-semibold text-teal-700 dark:text-teal-400">
              {me.role_title}
            </Text>
            <Text className="text-xs text-gray-500 dark:text-slate-400">
              {[me.default_practice ?? 'Digestive Disease Care', me.default_location]
                .filter(Boolean)
                .join(' · ')}
            </Text>
          </View>
        </View>
        <View>
          <View className="flex-row justify-between border-b border-gray-100 py-2 dark:border-slate-800">
            <Text className="text-sm text-gray-500 dark:text-slate-400">Login email</Text>
            <Text className="text-sm font-semibold text-gray-900 dark:text-slate-100">
              {me.email}
            </Text>
          </View>
          <View className="flex-row justify-between py-2">
            <Text className="text-sm text-gray-500 dark:text-slate-400">Directory listing</Text>
            <Text className="text-sm font-semibold text-gray-900 dark:text-slate-100">
              Visible to students (no email shown)
            </Text>
          </View>
        </View>
        <Text className="rounded-xl bg-gray-50 px-4 py-3 text-xs leading-relaxed text-gray-500 dark:bg-slate-800/50 dark:text-slate-400">
          To change your password, log out and use &ldquo;Forgot password&rdquo; with your login
          email. Profile details (role, site) are managed by the program admin.
        </Text>
      </Card>
    </ScrollView>
  );
}

export default function MentorPortalHome() {
  const insets = useSafeAreaInsets();
  const account = useAccount();
  const [tab, setTab] = useState<TabId>('questions');

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950">
      <View
        className="border-b border-gray-100 bg-white px-5 pb-3 dark:border-slate-800 dark:bg-slate-900"
        style={{ paddingTop: insets.top + 12 }}
      >
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="font-display text-xl font-extrabold text-gray-900 dark:text-slate-100">
              Welcome back{account?.name ? `, ${account.name.split(' ')[0]}` : ''}
            </Text>
            <Text className="text-xs text-gray-500 dark:text-slate-400">
              {account?.email ?? ''}
            </Text>
          </View>
          <Pressable
            onPress={() => void logout()}
            className="flex-row items-center gap-1.5 rounded-xl bg-gray-100 px-3 py-2 active:opacity-70 dark:bg-slate-800"
          >
            <LogOut size={14} color="#6b7280" />
            <Text className="text-xs font-bold text-gray-600 dark:text-slate-300">Log out</Text>
          </Pressable>
        </View>
        <View className="mt-4 flex-row gap-2">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <Pressable
                key={id}
                onPress={() => setTab(id)}
                className={`flex-row items-center gap-1.5 rounded-full px-3.5 py-2 ${
                  active ? 'bg-teal-600' : 'bg-gray-100 dark:bg-slate-800'
                }`}
              >
                <Icon size={13} color={active ? '#ffffff' : '#6b7280'} />
                <Text
                  className={`text-xs font-bold ${
                    active ? 'text-white' : 'text-gray-600 dark:text-slate-300'
                  }`}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View className="flex-1 px-5 py-4">
          {tab === 'questions' && <QuestionsTab />}
          {tab === 'notifications' && <NotificationsTab />}
          {tab === 'profile' && <ProfileTab />}
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
