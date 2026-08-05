import { Send, Star } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MenuButton } from '@/components/sidebar';
import { BackToHomeButton } from '@/components/ui';
import { STUDENT } from '@/constants/program';

type Msg = { from: 'ai' | 'user'; text: string };

const INITIAL_MSGS: Msg[] = [
  {
    from: 'ai',
    text: `Hi ${STUDENT.name.split(' ')[0]}! I'm your AI Advisor. I'm here to help you navigate your healthcare career journey. What's on your mind?`,
  },
  { from: 'user', text: "I'm not sure if I should focus on emergency medicine or pediatrics." },
  {
    from: 'ai',
    text: "Both are incredibly rewarding! Based on your interest profile, you've bookmarked both. Have you had a chance to shadow in either specialty yet?",
  },
];

const CHIPS = ['What careers fit me?', 'How do I prepare?', 'Tell me about pediatrics'];

export default function AiAdvisorScreen() {
  const insets = useSafeAreaInsets();
  const [input, setInput] = useState('');
  const [msgs, setMsgs] = useState<Msg[]>(INITIAL_MSGS);
  const scrollRef = useRef<ScrollView>(null);

  const send = (text: string) => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { from: 'user', text }]);
    setInput('');
    setTimeout(() => {
      setMsgs((m) => [
        ...m,
        {
          from: 'ai',
          text: 'Great question! Let me help you think through that. Based on your profile, here are some things to consider...',
        },
      ]);
    }, 600);
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white dark:bg-slate-950"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View
        className="flex-row items-center gap-3 border-b border-gray-100 px-5 pb-4 dark:border-slate-800"
        style={{ paddingTop: insets.top + 12 }}
      >
        <BackToHomeButton />
        <MenuButton />
        <View className="h-10 w-10 items-center justify-center rounded-full bg-blue-600">
          <Star size={18} color="#ffffff" fill="#ffffff" />
        </View>
        <View className="flex-1">
          <Text className="text-sm font-bold text-gray-900 dark:text-slate-100">AI Career Advisor</Text>
          <Text className="text-xs font-semibold text-emerald-500">● Online</Text>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        className="flex-1"
        contentContainerClassName="gap-3 px-5 py-4"
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
      >
        {msgs.map((m, i) => (
          <View key={i} className={`flex-row ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
            <View
              className={`max-w-[78%] px-4 py-2.5 ${
                m.from === 'user'
                  ? 'rounded-tl-[18px] rounded-tr-[18px] rounded-br-[4px] rounded-bl-[18px] bg-blue-600'
                  : 'rounded-tl-[18px] rounded-tr-[18px] rounded-br-[18px] rounded-bl-[4px] bg-gray-100 dark:bg-slate-800'
              }`}
            >
              <Text className={`text-sm leading-relaxed ${m.from === 'user' ? 'text-white' : 'text-gray-900 dark:text-slate-100'}`}>
                {m.text}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="grow-0">
        <View className="flex-row gap-2 px-5 py-2">
          {CHIPS.map((c) => (
            <Pressable
              key={c}
              onPress={() => send(c)}
              className="rounded-full bg-blue-50 px-3 py-1.5 active:bg-blue-100 dark:bg-blue-950/40 dark:active:bg-blue-900/40"
            >
              <Text className="text-xs font-semibold text-blue-600 dark:text-blue-400">{c}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <View className="flex-row items-center gap-2 border-t border-gray-200 px-4 py-2 dark:border-slate-700">
        <TextInput
          value={input}
          onChangeText={setInput}
          onSubmitEditing={() => send(input)}
          placeholder="Ask anything..."
          placeholderTextColor="#9ca3af"
          className="flex-1 rounded-full bg-gray-100 px-4 py-2.5 text-sm text-gray-900 dark:bg-slate-800 dark:text-slate-100"
        />
        <Pressable
          onPress={() => send(input)}
          className="h-9 w-9 items-center justify-center rounded-full bg-blue-600 active:bg-blue-700"
        >
          <Send size={15} color="#ffffff" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
