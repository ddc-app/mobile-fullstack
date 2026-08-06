import { Send, Star } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { ApiError, sendAdvisorMessage, type AdvisorTurn } from '../lib/api';
import { currentUser } from '../lib/user';

type Msg = { from: 'ai' | 'user'; text: string };

const firstName = () => currentUser()?.name.split(' ')[0] ?? 'there';

const INITIAL_MESSAGES = (): Msg[] => [
  {
    from: 'ai',
    text: `Hi ${firstName()}! I'm your AI Advisor. I'm here to help you navigate your healthcare career journey. What's on your mind?`,
  },
];

const CHIPS = ['What careers fit me?', 'How do I prepare?', 'Tell me about pediatrics'];

/** Local `Msg` -> API `AdvisorTurn` shape for the resent transcript. */
const toHistory = (msgs: Msg[]): AdvisorTurn[] =>
  msgs.map((m) => ({ role: m.from === 'user' ? 'user' : 'model', text: m.text }));

export function Advisor() {
  const [msgs, setMsgs] = useState<Msg[]>(() => INITIAL_MESSAGES());
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [msgs, thinking]);

  const send = async (text: string) => {
    if (!text.trim() || thinking) return;
    const history = toHistory(msgs);
    setMsgs((m) => [...m, { from: 'user', text }]);
    setInput('');
    setThinking(true);
    try {
      const { reply } = await sendAdvisorMessage(text, history);
      setMsgs((m) => [...m, { from: 'ai', text: reply }]);
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Something went wrong reaching the advisor. Try again.';
      setMsgs((m) => [...m, { from: 'ai', text: message }]);
    } finally {
      setThinking(false);
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-8rem)] max-w-3xl flex-col rounded-3xl border border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
      <div className="flex items-center gap-3 border-b border-gray-200 dark:border-slate-700 px-6 py-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600">
          <Star size={18} className="fill-white text-white" />
        </span>
        <div>
          <p className="text-sm font-bold text-gray-900 dark:text-slate-100">AI Career Advisor</p>
          <p className="text-xs font-semibold text-emerald-500">● Online</p>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="flex flex-col gap-3">
          {msgs.map((m, i) => (
            <div key={i} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[75%] px-4 py-2.5 text-sm leading-relaxed ${
                  m.from === 'user'
                    ? 'rounded-[18px_18px_4px_18px] bg-blue-600 text-white'
                    : 'rounded-[18px_18px_18px_4px] bg-gray-100 dark:bg-slate-800 text-gray-900 dark:text-slate-100'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {thinking && (
            <div className="flex justify-start">
              <div className="flex items-center gap-1 rounded-[18px_18px_18px_4px] bg-gray-100 dark:bg-slate-800 px-4 py-3">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400 dark:bg-slate-500 [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400 dark:bg-slate-500 [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400 dark:bg-slate-500" />
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>
      </div>
      <div className="flex gap-2 overflow-x-auto px-6 py-2">
        {CHIPS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => send(c)}
            disabled={thinking}
            className="cursor-pointer rounded-full bg-blue-50 dark:bg-blue-950/40 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {c}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2 border-t border-gray-200 dark:border-slate-700 px-4 py-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send(input)}
          placeholder={thinking ? 'Waiting for a reply…' : 'Ask anything...'}
          disabled={thinking}
          className="flex-1 rounded-full bg-gray-100 dark:bg-slate-800 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
        />
        <button
          type="button"
          onClick={() => send(input)}
          disabled={thinking}
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-blue-600 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send size={15} className="text-white" />
        </button>
      </div>
    </div>
  );
}
