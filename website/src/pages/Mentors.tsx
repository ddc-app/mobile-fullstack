/**
 * The mentor directory students browse.
 *
 * Fed by GET /mentors/directory — the real roster, without contact details
 * (emails are admin-only). Everything rendered here is a fact the program
 * actually holds about a mentor: name, credential, and site. No invented
 * years-of-experience, mentee counts, ratings, or quotes — these are real
 * clinicians, and made-up statistics about them would be a liability, not
 * a nicer card.
 */
import { CheckCircle, ChevronRight, MapPin, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { Av, Btn, Card, PageTitle, SectionLabel, Tag } from '../components/ui';
import {
  ApiError,
  askQuestion,
  getMentorDirectory,
  getMyQuestions,
  type DirectoryMentor,
  type Question,
} from '../lib/api';

const initialsOf = (name: string) =>
  name
    .replace(/^Dr\.?\s+/i, '')
    .split(/[\s,]+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase() || '?';

// Stable per-mentor color so a card looks the same on every visit.
const PALETTE = [
  { solid: 'bg-blue-600', text: 'text-blue-600 dark:text-blue-400' },
  { solid: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400' },
  { solid: 'bg-violet-500', text: 'text-violet-600 dark:text-violet-400' },
  { solid: 'bg-amber-500', text: 'text-amber-600 dark:text-amber-400' },
  { solid: 'bg-rose-500', text: 'text-rose-600 dark:text-rose-400' },
  { solid: 'bg-cyan-500', text: 'text-cyan-600 dark:text-cyan-400' },
];
const colorOf = (slug: string) => {
  let hash = 0;
  for (const ch of slug) hash = (hash * 31 + ch.charCodeAt(0)) % 997;
  return PALETTE[hash % PALETTE.length];
};

/** "MD" -> "Physician" etc., so a student isn't left decoding initials. */
const CREDENTIAL_LABEL: Record<string, string> = {
  MD: 'Physician',
  DO: 'Physician (DO)',
  PA: 'Physician Assistant',
  NP: 'Nurse Practitioner',
  RN: 'Registered Nurse',
};
const describe = (role: string) => CREDENTIAL_LABEL[role.toUpperCase()] ?? role;

/** Load the roster once per mount; shared by all three screens here. */
function useDirectory() {
  const [mentors, setMentors] = useState<DirectoryMentor[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    getMentorDirectory()
      .then(setMentors)
      .catch((e) =>
        setError(
          e instanceof ApiError && e.status === 401
            ? 'Log in to see the mentor directory.'
            : 'Could not load mentors — is the backend running?',
        ),
      );
  }, []);
  return { mentors, error };
}

export function Mentors() {
  const { mentors, error } = useDirectory();
  const [query, setQuery] = useState('');
  const [credential, setCredential] = useState<string>('all');

  const credentials = useMemo(() => {
    const counts = new Map<string, number>();
    for (const m of mentors ?? []) {
      const key = m.role_title.toUpperCase();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [mentors]);

  const shown = (mentors ?? []).filter((m) => {
    const matchesCredential =
      credential === 'all' || m.role_title.toUpperCase() === credential;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      m.full_name.toLowerCase().includes(q) ||
      m.role_title.toLowerCase().includes(q) ||
      (m.location ?? '').toLowerCase().includes(q);
    return matchesCredential && matchesQuery;
  });

  return (
    <div>
      <PageTitle
        title="Mentors"
        sub="The clinicians and staff who host shadowing shifts at Digestive Disease Care."
      />

      {error && <Card className="mb-4 text-sm font-semibold text-red-600 dark:text-red-400">{error}</Card>}
      {!mentors && !error && (
        <Card className="text-sm text-gray-500 dark:text-slate-400">Loading mentors…</Card>
      )}

      {mentors && (
        <>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative flex-1">
              <Search
                size={15}
                className="absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-400 dark:text-slate-500"
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, role, or location"
                className="w-full rounded-xl bg-gray-100 py-2.5 pr-4 pl-9 text-sm outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800"
              />
            </label>
            <span className="text-xs font-semibold text-gray-400 dark:text-slate-500">
              {shown.length} of {mentors.length}
            </span>
          </div>

          <div className="mb-5 flex flex-wrap gap-2">
            {[['all', mentors.length] as const, ...credentials].map(([code, count]) => (
              <button
                key={code}
                type="button"
                onClick={() => setCredential(code)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  credential === code
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {code === 'all' ? 'All' : code} ({count})
              </button>
            ))}
          </div>

          {shown.length === 0 ? (
            <Card className="text-sm text-gray-500 dark:text-slate-400">
              No mentors match that search.
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((m) => {
                const color = colorOf(m.id);
                return (
                  <Link key={m.id} to={`/app/mentors/${m.id}`}>
                    <Card className="h-full transition-shadow hover:shadow-md">
                      <div className="flex items-center gap-3.5">
                        <Av initials={initialsOf(m.full_name)} color={color.solid} size="lg" />
                        <div className="min-w-0">
                          <p className="truncate font-bold text-gray-900 dark:text-slate-100">
                            {m.full_name}
                          </p>
                          <p className={`text-xs font-semibold ${color.text}`}>
                            {describe(m.role_title)}
                          </p>
                        </div>
                        <ChevronRight
                          size={16}
                          className="ml-auto shrink-0 text-gray-300 dark:text-slate-600"
                        />
                      </div>
                      {m.location && (
                        <p className="mt-3 flex items-center gap-1.5 text-xs text-gray-500 dark:text-slate-400">
                          <MapPin size={12} className="shrink-0" /> {m.location}
                        </p>
                      )}
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function MentorProfile() {
  const { id } = useParams();
  const { mentors, error } = useDirectory();
  const mentor = mentors?.find((m) => m.id === id);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl">
        <Card className="text-sm font-semibold text-red-600 dark:text-red-400">{error}</Card>
      </div>
    );
  }
  if (!mentors) {
    return (
      <div className="mx-auto max-w-3xl">
        <Card className="text-sm text-gray-500 dark:text-slate-400">Loading…</Card>
      </div>
    );
  }
  if (!mentor) {
    return (
      <div className="mx-auto max-w-3xl">
        <Card className="!p-8 text-center">
          <p className="text-sm font-semibold text-gray-700 dark:text-slate-300">
            That mentor isn&apos;t in the directory.
          </p>
          <Btn label="Back to Mentors" variant="secondary" to="/app/mentors" className="mt-4" />
        </Card>
      </div>
    );
  }

  const color = colorOf(mentor.id);
  return (
    <div className="mx-auto max-w-3xl">
      <Card className="!p-8">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <Av initials={initialsOf(mentor.full_name)} color={color.solid} size="xl" />
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">
              {mentor.full_name}
            </h1>
            <p className={`font-semibold ${color.text}`}>{describe(mentor.role_title)}</p>
            <p className="text-sm text-gray-500 dark:text-slate-400">
              {mentor.practice ?? 'Digestive Disease Care'}
            </p>
            {mentor.location && (
              <p className="mt-1 flex items-center justify-center gap-1.5 text-xs text-gray-400 sm:justify-start dark:text-slate-500">
                <MapPin size={12} /> {mentor.location}
              </p>
            )}
            <div className="mt-2 flex flex-wrap justify-center gap-2 sm:justify-start">
              <Tag label={mentor.role_title} tone="blue" />
            </div>
          </div>
          <div className="sm:ml-auto">
            <Btn label="Ask a Question" to={`/app/ask/${mentor.id}`} />
          </div>
        </div>

        <div className="mt-8">
          <SectionLabel>About</SectionLabel>
          <p className="leading-relaxed text-gray-700 dark:text-slate-300">
            {mentor.full_name} hosts shadowing shifts through Shadow360 at{' '}
            {mentor.practice ?? 'Digestive Disease Care'}. Watch Explore for open slots — shift
            listings show the day, time block, and what you&apos;ll observe.
          </p>
        </div>

        <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-5 dark:border-slate-700 dark:bg-slate-800/50">
          <p className="text-sm text-gray-600 dark:text-slate-400">
            Mentor profiles are being expanded — bios and specialties are coming. For now, the
            best way to learn about a mentor&apos;s work is to shadow a shift or ask them a
            question directly.
          </p>
        </div>
        <YourQuestions mentorSlug={mentor.id} />
      </Card>
    </div>
  );
}

/** The logged-in student's Q&A with this mentor — answers appear here. */
function YourQuestions({ mentorSlug }: { mentorSlug: string }) {
  const [questions, setQuestions] = useState<Question[] | null>(null);
  useEffect(() => {
    getMyQuestions()
      .then((all) => setQuestions(all.filter((q) => q.mentor_slug === mentorSlug)))
      .catch(() => setQuestions([]));
  }, [mentorSlug]);

  if (!questions || questions.length === 0) return null;
  return (
    <div className="mt-6">
      <SectionLabel>Your questions</SectionLabel>
      <div className="flex flex-col gap-2">
        {questions.map((q) => (
          <div key={q.id} className="rounded-2xl bg-gray-50 p-4 dark:bg-slate-800/50">
            <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">{q.text}</p>
            {q.answer ? (
              <p className="mt-2 rounded-xl bg-white px-3 py-2 text-sm text-gray-700 dark:bg-slate-900 dark:text-slate-300">
                {q.answer}
              </p>
            ) : (
              <p className="mt-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                Waiting for a reply
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const MAX = 300;

export function AskQuestion() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { mentors } = useDirectory();
  const mentor = mentors?.find((m) => m.id === id);
  const [text, setText] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const name = mentor?.full_name ?? 'Your mentor';

  const submit = async () => {
    if (!text.trim() || !mentor || busy) return;
    setBusy(true);
    setError(null);
    try {
      await askQuestion(mentor.id, text.trim());
      setSent(true);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not send — check your connection.');
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div className="mx-auto max-w-xl">
        <Card className="flex flex-col items-center !p-10 text-center">
          <span className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/40">
            <CheckCircle size={52} className="text-emerald-500" />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold text-gray-900 dark:text-slate-100">
            Question Sent!
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-500 dark:text-slate-400">
            {name} will see it in their portal. The answer appears on their mentor page under
            &ldquo;Your questions&rdquo;.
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
        {mentor && (
          <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
            <Av initials={initialsOf(mentor.full_name)} color={colorOf(mentor.id).solid} />
            <div>
              <p className="text-sm font-bold text-gray-900 dark:text-slate-100">
                {mentor.full_name}
              </p>
              <p className={`text-xs font-semibold ${colorOf(mentor.id).text}`}>
                {describe(mentor.role_title)}
              </p>
            </div>
          </div>
        )}
        <p className="mt-5 text-sm font-bold text-gray-900 dark:text-slate-100">
          What would you like to ask?
        </p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX))}
          placeholder="e.g. What's a typical day like in your role?"
          rows={6}
          className="mt-2 w-full resize-none rounded-2xl border-2 border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800/50"
        />
        <p className="mt-1 text-right text-xs font-medium text-gray-400 dark:text-slate-500">
          {text.length}/{MAX}
        </p>
        <p className="mt-2 text-xs text-gray-500 dark:text-slate-400">
          Keep it specific, mentors give the best answers to focused questions.
        </p>
        {error && (
          <p className="mt-2 text-sm font-semibold text-red-600 dark:text-red-400">{error}</p>
        )}
        <Btn
          label={busy ? 'Sending…' : 'Send Question'}
          onClick={submit}
          className="mt-5 w-full"
        />
      </Card>
    </div>
  );
}
