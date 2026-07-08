import { Send, Star } from 'lucide-react-native';
import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Palette as C } from '@/constants/design';

type Msg = { from: 'ai' | 'user'; text: string };

const INITIAL_MSGS: Msg[] = [
  {
    from: 'ai',
    text: "Hi Jordan! I'm your AI Advisor. I'm here to help you navigate your healthcare career journey. What's on your mind?",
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
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <View style={styles.headerIcon}>
          <Star size={18} color={C.white} fill={C.white} />
        </View>
        <View>
          <Text style={styles.headerTitle}>AI Career Advisor</Text>
          <Text style={styles.headerStatus}>● Online</Text>
        </View>
      </View>
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
      >
        {msgs.map((m, i) => (
          <View
            key={i}
            style={[styles.msgRow, m.from === 'user' ? styles.msgRowUser : styles.msgRowAi]}
          >
            <View style={[styles.bubble, m.from === 'user' ? styles.bubbleUser : styles.bubbleAi]}>
              <Text style={[styles.msgText, { color: m.from === 'user' ? C.white : C.gray900 }]}>
                {m.text}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsBar}
        contentContainerStyle={styles.chipsContent}
      >
        {CHIPS.map((c) => (
          <Pressable key={c} onPress={() => send(c)} style={styles.chip}>
            <Text style={styles.chipText}>{c}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <View style={styles.inputBar}>
        <TextInput
          value={input}
          onChangeText={setInput}
          onSubmitEditing={() => send(input)}
          placeholder="Ask anything..."
          placeholderTextColor={C.gray400}
          style={styles.input}
        />
        <Pressable onPress={() => send(input)} style={styles.sendBtn}>
          <Send size={15} color={C.white} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.gray200,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.primary,
  },
  headerTitle: {
    fontWeight: '700',
    fontSize: 14,
    color: C.gray900,
  },
  headerStatus: {
    fontSize: 12,
    fontWeight: '600',
    color: C.green,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  msgRow: {
    flexDirection: 'row',
  },
  msgRowUser: {
    justifyContent: 'flex-end',
  },
  msgRowAi: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '78%',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  bubbleUser: {
    backgroundColor: C.primary,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 4,
  },
  bubbleAi: {
    backgroundColor: C.gray100,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 18,
  },
  msgText: {
    fontSize: 14,
    lineHeight: 21,
  },
  chipsBar: {
    flexGrow: 0,
  },
  chipsContent: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: C.primaryLight,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: C.primary,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: C.gray200,
  },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    fontSize: 14,
    backgroundColor: C.gray100,
    color: C.gray900,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.primary,
  },
});
