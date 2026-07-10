import { Award, CheckCircle, ChevronRight, Clock, Users } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { Av, Btn, Card, PageTitle, SectionLabel, Tag } from '../components/ui';
import { MENTORS } from '../lib/data';

export function Mentors() {
  return (
    <div>
      <PageTitle title="Mentors" sub="Working professionals ready to answer your questions." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MENTORS.map((m) => (
          <Link key={m.id} to={`/app/mentors/${m.id}`}>
            <Card className="h-full transition-shadow hover:shadow-md">
              <div className="flex items-center gap-4">
                <Av initials={m.initials} color={m.color} size="lg" />
                <div className="min-w-0">
                  <p className="font-bold text-gray-900 dark:text-slate-100">{m.name}</p>
                  <p className={`text-xs font-semibold ${m.text}`}>{m.role}</p>
                </div>
                <ChevronRight size={16} className="ml-auto shrink-0 text-gray-300 dark:text-slate-600" />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-gray-500 dark:text-slate-400">{m.desc}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function MentorProfile() {
  const { id } = useParams();
  const mentor = MENTORS.find((m) => m.id === id) ?? MENTORS[0];
  return (
    <div className="mx-auto max-w-3xl">
      <Card className="!p-8">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <Av initials={mentor.initials} color={mentor.color} size="xl" />
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">{mentor.name}</h1>
            <p className={`font-semibold ${mentor.text}`}>{mentor.role}</p>
            <p className="text-sm text-gray-500 dark:text-slate-400">{mentor.org}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-2 sm:justify-start">
              {mentor.tags.map((t) => (
                <Tag key={t} label={t} tone="blue" />
              ))}
            </div>
          </div>
          <div className="sm:ml-auto">
            <Btn label="Ask a Question" to={`/app/ask/${mentor.id}`} />
          </div>
        </div>
        <div className="mt-8 grid grid-cols-3 gap-4">
          {[
            { icon: Clock, label: 'Years', value: String(mentor.stats.years) },
            { icon: Users, label: 'Mentees', value: String(mentor.stats.mentees) },
            { icon: Award, label: 'Rating', value: String(mentor.stats.rating) },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex flex-col items-center gap-1 rounded-2xl bg-gray-50 dark:bg-slate-800/50 p-4">
              <Icon size={16} className={mentor.text} />
              <span className="text-xl font-extrabold text-gray-900 dark:text-slate-100">{value}</span>
              <span className="text-xs font-medium text-gray-500 dark:text-slate-400">{label}</span>
            </div>
          ))}
        </div>
        <div className="mt-8">
          <SectionLabel>About</SectionLabel>
          <p className="leading-relaxed text-gray-700 dark:text-slate-300">{mentor.about}</p>
        </div>
        <div className="mt-6 rounded-2xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 p-5">
          <p className="text-3xl leading-none text-gray-300 dark:text-slate-600">&ldquo;</p>
          <p className="-mt-2 leading-relaxed text-gray-600 dark:text-slate-400 italic">{mentor.quote}</p>
          <p className="mt-2 text-xs font-bold text-gray-400 dark:text-slate-500">— {mentor.name}</p>
        </div>
      </Card>
    </div>
  );
}

const MAX = 300;

export function AskQuestion() {
  const { id } = useParams();
  const navigate = useNavigate();
  const mentor = MENTORS.find((m) => m.id === id) ?? MENTORS[0];
  const [text, setText] = useState('');
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="mx-auto max-w-xl">
        <Card className="flex flex-col items-center !p-10 text-center">
          <span className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/40">
            <CheckCircle size={52} className="text-emerald-500" />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold text-gray-900 dark:text-slate-100">Question Sent!</h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-500 dark:text-slate-400">
            {mentor.name} usually replies within 2 days. You&apos;ll get a notification when they
            answer.
          </p>
          <Btn label="Done" onClick={() => navigate('/app/mentors')} className="mt-8 w-full" />
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <PageTitle title="Ask a Question" />
      <Card>
        <div className="flex items-center gap-3 rounded-2xl border border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/50 p-3">
          <Av initials={mentor.initials} color={mentor.color} />
          <div>
            <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{mentor.name}</p>
            <p className={`text-xs font-semibold ${mentor.text}`}>{mentor.role}</p>
          </div>
        </div>
        <p className="mt-5 text-sm font-bold text-gray-900 dark:text-slate-100">What would you like to ask?</p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX))}
          placeholder="e.g. What's a typical day like in your role?"
          rows={6}
          className="mt-2 w-full resize-none rounded-2xl border-2 border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 px-4 py-3 text-sm outline-none focus:border-blue-500"
        />
        <p className="mt-1 text-right text-xs font-medium text-gray-400 dark:text-slate-500">
          {text.length}/{MAX}
        </p>
        <p className="mt-2 text-xs text-gray-500 dark:text-slate-400">
          Keep it specific — mentors give the best answers to focused questions.
        </p>
        <Btn label="Send Question" onClick={() => text.trim() && setSent(true)} className="mt-5 w-full" />
      </Card>
    </div>
  );
}
