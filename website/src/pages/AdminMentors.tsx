/**
 * Admin > Mentors — view the mentor roster and manage accounts.
 *
 * Fully live: the roster is GET /mentors; create is POST /admin/mentors
 * (the one-time password in its response is never displayed or stored —
 * mentors only ever get a password through the reset-link email); remove is
 * DELETE /admin/mentors/:id (soft delete); Reset Password first provisions a
 * login for pre-account roster mentors (POST /mentors/:id/account), then
 * POST /admin/mentors/:id/reset emails them the link to set their own.
 */
import { KeyRound, Mail, Search, Trash2, Users as UsersIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { Av, Btn, Card, Field, PageTitle, Tag } from '../components/ui';
import {
  ApiError,
  adminCreateMentor,
  adminDeactivateMentor,
  adminSendMentorReset,
  getMentors,
  provisionMentorAccount,
  type MentorRecord,
} from '../lib/api';
import { sanitizeName } from '../lib/name-input';
import { stripEmojis } from '../lib/strip-emoji';

type Mentor = MentorRecord;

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
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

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

  const submitAdd = async () => {
    const full_name = `${firstName.trim()} ${lastName.trim()}`.trim();
    if (!firstName.trim() || !lastName.trim()) return setFormError('Enter a first and last name.');
    if (!title.trim()) return setFormError('Enter a title (e.g. GI, Cardiology, RN).');
    if (!email.trim() || !email.includes('@')) return setFormError('Enter a valid email.');

    try {
      // The response also carries a one-time password; the typed client drops
      // it — the mentor only ever gets a password via the reset email below.
      const created = await adminCreateMentor({
        full_name,
        role_title: title.trim(),
        email: email.trim(),
      });
      setMentors((list) => [...(list ?? []), created]);
      setJustAddedId(created.id);
      setShowAdd(false);
      resetForm();
    } catch (e) {
      setFormError(e instanceof ApiError ? e.message : 'Could not create the mentor. Try again.');
    }
  };

  const confirmDelete = async (id: number) => {
    setActionError(null);
    setBusyId(id);
    try {
      await adminDeactivateMentor(id);
      setMentors((list) => (list ?? []).map((m) => (m.id === id ? { ...m, active: false } : m)));
      setConfirmDeleteId(null);
    } catch (e) {
      setActionError(e instanceof ApiError ? e.message : 'Could not remove the mentor.');
    } finally {
      setBusyId(null);
    }
  };

  const sendReset = async (id: number) => {
    setActionError(null);
    setBusyId(id);
    try {
      try {
        await adminSendMentorReset(id);
      } catch (e) {
        // Roster mentors from before login accounts existed need one
        // provisioned first; do it transparently and retry the email.
        if (e instanceof ApiError && e.status === 400) {
          await provisionMentorAccount(id);
          await adminSendMentorReset(id);
        } else {
          throw e;
        }
      }
      setResetSentId(id);
    } catch (e) {
      setActionError(e instanceof ApiError ? e.message : 'Could not send the reset email.');
    } finally {
      setBusyId(null);
    }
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

      {actionError && (
        <Card className="mb-4 text-sm font-semibold text-red-600 dark:text-red-400">{actionError}</Card>
      )}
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
                <Btn
                  label={busyId === m.id ? 'Removing…' : 'Confirm'}
                  variant="danger"
                  onClick={() => void confirmDelete(m.id)}
                />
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
                    onClick={() => void sendReset(m.id)}
                    disabled={!m.email || busyId === m.id}
                    className="flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <KeyRound size={14} /> {busyId === m.id ? 'Sending…' : 'Reset Password'}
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
