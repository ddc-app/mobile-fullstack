/**
 * Admin > Mentors — view the mentor roster and manage accounts.
 *
 * The roster list is real (GET /mentors, the same endpoint the slot-posting
 * form uses). Creating a mentor, deleting one, and sending a password-reset
 * email are NOT wired to the backend yet — there is no API for any of the
 * three today (confirmed against website/src/lib/api.ts). Those actions are
 * stubbed locally so the admin flow can be reviewed and the UI is ready to
 * wire up the moment the backend adds:
 *   - POST /admin/mentors            (create — returns the new mentor AND a
 *     one-time password in the response. That password must never be
 *     displayed, logged, or stored client-side — ignore it entirely and just
 *     add the mentor to the list. No email goes out on creation.)
 *   - DELETE /admin/mentors/:id      (delete)
 *   - POST /admin/mentors/:id/reset  (sends the mentor a reset-link email so
 *     they pick their own password — this is the ONLY path a mentor's
 *     password reaches them. The admin clicks this right after adding
 *     someone, and any time after.)
 *
 * This mirrors how other not-yet-online admin screens are handled (see
 * AdminApprovals / MentorRequests) — say plainly what isn't real yet rather
 * than silently faking it.
 */
import { KeyRound, Mail, Search, Trash2, Users as UsersIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { Av, Btn, Card, Field, PageTitle, Tag } from '../components/ui';
import { ApiError, getMentors, type MentorRecord } from '../lib/api';
import { sanitizeName } from '../lib/name-input';
import { stripEmojis } from '../lib/strip-emoji';

/** Entries added through the local "Add new mentor" form carry `local: true`
 *  so they can be told apart from the real roster fetched from the backend. */
type Mentor = MentorRecord & { local?: boolean };

function initials(name: string): string {
  const words = name.split(' ').filter(Boolean);
  return (words[0]?.[0] ?? '') + (words.length > 1 ? (words[words.length - 1]?.[0] ?? '') : '');
}

export function AdminMentors() {
  const [mentors, setMentors] = useState<Mentor[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [resetSentId, setResetSentId] = useState<number | null>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [title, setTitle] = useState('');
  const [email, setEmail] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [justAddedId, setJustAddedId] = useState<number | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    getMentors()
      .then(setMentors)
      .catch((e) => {
        setLoadError(e instanceof ApiError ? e.message : 'Could not load the mentor roster.');
        setMentors([]);
      });
  }, []);

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setTitle('');
    setEmail('');
    setFormError(null);
  };

  const submitAdd = () => {
    const full_name = `${firstName.trim()} ${lastName.trim()}`.trim();
    if (!firstName.trim() || !lastName.trim()) return setFormError('Enter a first and last name.');
    if (!title.trim()) return setFormError('Enter a title (e.g. GI, Cardiology, RN).');
    if (!email.trim() || !email.includes('@')) return setFormError('Enter a valid email.');

    // A real create call returns the new mentor plus a one-time password —
    // that password is never touched here; it's discarded, and the mentor
    // only ever gets their password via the Reset Password email below.
    const id = Date.now(); // local-only stand-in for the backend's real id
    const entry: Mentor = {
      id,
      external_id: `local-${id}`,
      full_name,
      role_title: title.trim(),
      email: email.trim(),
      default_practice: null,
      default_location: null,
      active: true,
      local: true,
    };
    setMentors((list) => [...(list ?? []), entry]);
    setJustAddedId(id);
    setShowAdd(false);
    resetForm();
  };

  const confirmDelete = (id: number) => {
    setMentors((list) => (list ?? []).filter((m) => m.id !== id));
    setConfirmDeleteId(null);
  };

  const visible = useMemo(() => {
    const sorted = [...(mentors ?? [])].sort((a, b) => b.id - a.id); // newest first
    const needle = query.trim().toLowerCase();
    if (!needle) return sorted;
    return sorted.filter(
      (m) => m.full_name.toLowerCase().includes(needle) || m.role_title.toLowerCase().includes(needle),
    );
  }, [mentors, query]);

  return (
    <div>
      <PageTitle
        title="Mentors"
        sub="Mentor accounts and login access."
        right={
          <Btn
            label={showAdd ? 'Cancel' : '+ Add New Mentor'}
            variant={showAdd ? 'secondary' : 'primary'}
            onClick={() => {
              setShowAdd((v) => !v);
              setJustAddedId(null);
              resetForm();
            }}
          />
        }
      />

      <Card className="mb-6 border-amber-200! bg-amber-50/60! dark:border-amber-900/60! dark:bg-amber-950/20!">
        <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
          Account creation, deletion, and reset emails aren&apos;t wired to the backend yet.
        </p>
        <p className="mt-1 text-xs text-amber-700 dark:text-amber-400">
          The roster below is real, but adding, removing, or sending a password reset only changes
          what you see in this browser tab — no account, email, or deletion actually happens until
          those endpoints exist on the server.
        </p>
      </Card>

      {justAddedId !== null && (
        <Card className="mb-6 border-blue-100! bg-blue-50! dark:border-blue-900! dark:bg-blue-950/40!">
          <p className="text-sm font-semibold text-blue-800 dark:text-blue-300">
            Mentor added. No email has gone out yet — click Reset Password below to send them a
            link to set their own password.
          </p>
        </Card>
      )}

      {showAdd && (
        <Card className="mb-6">
          <p className="mb-4 text-sm font-bold text-gray-900 dark:text-slate-100">New mentor</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="First Name"
              value={firstName}
              onChange={(t) => setFirstName(sanitizeName(t))}
            />
            <Field
              label="Last Name"
              value={lastName}
              onChange={(t) => setLastName(sanitizeName(t))}
            />
            <Field
              label="Title"
              placeholder="e.g. GI, Cardiology, RN"
              value={title}
              onChange={setTitle}
            />
            <Field
              label="Email"
              type="email"
              value={email}
              onChange={(t) => setEmail(stripEmojis(t))}
            />
          </div>
          {formError && (
            <p className="mt-3 text-sm font-semibold text-red-600 dark:text-red-400">{formError}</p>
          )}
          <div className="mt-4 flex gap-3">
            <Btn label="Add Mentor" onClick={submitAdd} />
            <Btn
              label="Cancel"
              variant="secondary"
              onClick={() => {
                setShowAdd(false);
                resetForm();
              }}
            />
          </div>
        </Card>
      )}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <Search
            size={15}
            className="absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-400 dark:text-slate-500"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or title"
            className="w-full rounded-xl bg-gray-100 py-2.5 pr-4 pl-9 text-sm outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800"
          />
        </label>
        {mentors && (
          <span className="text-xs font-semibold text-gray-400 dark:text-slate-500">
            {visible.length} of {mentors.length}
          </span>
        )}
      </div>

      <Card className="!p-0">
        <p className="border-b border-gray-200 px-5 py-4 text-sm font-bold text-gray-900 dark:border-slate-700 dark:text-slate-100">
          Roster
        </p>
        {loadError && (
          <p className="px-5 py-4 text-sm font-semibold text-red-600 dark:text-red-400">{loadError}</p>
        )}
        {mentors && mentors.length === 0 && !loadError && (
          <p className="flex items-center gap-2 px-5 py-6 text-sm text-gray-500 dark:text-slate-400">
            <UsersIcon size={16} /> No mentors yet.
          </p>
        )}
        {mentors && mentors.length > 0 && visible.length === 0 && (
          <p className="px-5 py-6 text-sm text-gray-500 dark:text-slate-400">
            No mentors match &ldquo;{query}&rdquo;.
          </p>
        )}
        {visible.map((m, i, arr) => (
          <div
            key={m.id}
            className={`flex items-center gap-3 px-5 py-4 ${
              i < arr.length - 1 ? 'border-b border-gray-100 dark:border-slate-800' : ''
            }`}
          >
            <Av initials={initials(m.full_name) || '?'} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-sm font-bold text-gray-900 dark:text-slate-100">
                  {m.full_name}
                </p>
                <Tag label={m.role_title} tone="blue" />
                {!m.active && <Tag label="Inactive" tone="gray" />}
                {m.local && <Tag label="Local only" tone="amber" />}
              </div>
              <p className="truncate text-xs text-gray-500 dark:text-slate-400">
                {m.email ?? 'No email on file'}
              </p>
            </div>

            {confirmDeleteId === m.id ? (
              <div className="flex shrink-0 items-center gap-2">
                <span className="text-xs font-semibold text-gray-500 dark:text-slate-400">
                  Remove {m.full_name}?
                </span>
                <Btn label="Confirm" variant="danger" onClick={() => confirmDelete(m.id)} />
                <Btn label="Cancel" variant="secondary" onClick={() => setConfirmDeleteId(null)} />
              </div>
            ) : (
              <div className="flex shrink-0 items-center gap-2">
                {resetSentId === m.id ? (
                  <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <Mail size={14} /> Reset email sent
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setResetSentId(m.id)}
                    disabled={!m.email}
                    className="flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <KeyRound size={14} /> Reset Password
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(m.id)}
                  aria-label={`Delete ${m.full_name}`}
                  className="flex cursor-pointer items-center justify-center rounded-xl p-2 text-red-500 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            )}
          </div>
        ))}
      </Card>
    </div>
  );
}
