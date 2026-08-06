/**
 * The student's health-record checklist, backed by the API.
 *
 * Uploading is not clearing: every record lands `pending` and a human at the
 * program reads it. The copy on this page has to say so, and the summary must
 * never call a student cleared on the strength of files merely sent.
 *
 * The file bytes go browser -> Google Drive directly (see api.ts): ticket,
 * PUT, confirm. Our API never sees them.
 */
import { AlertCircle, CheckCircle2, Clock, FileText, Info, Trash2, Upload } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Card, PageTitle, ProgressBar, SectionLabel, Tag } from '../components/ui';
import {
  ApiError,
  confirmHealthUpload,
  createHealthUploadTicket,
  deleteHealthUpload,
  getHealthStatus,
  uploadFileToDrive,
  type HealthRequirementStatus,
  type HealthStatus,
} from '../lib/api';
import { HEALTH_GROUPS, refreshHealthDocs, type HealthRequirement } from '../lib/health';

/** Long-form guidance for a requirement, when this UI has one for it. */
const DESC_BY_ID: Record<string, string> = Object.fromEntries(
  HEALTH_GROUPS.flatMap((g) => g.items).map((r: HealthRequirement) => [r.id, r.desc]),
);

const fmtSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

/** "PDF, JPEG, PNG, HEIC" from the server's mime list — no hardcoded set. */
const typeLabels = (mimeTypes: string[]) => {
  const seen = new Set<string>();
  for (const t of mimeTypes) {
    const sub = t.split('/')[1] ?? t;
    seen.add(sub.replace(/^x-/, '').toUpperCase());
  }
  return [...seen].join(', ');
};

const STATUS_TAG = {
  accepted: { label: 'Accepted', tone: 'green' },
  pending: { label: 'In review', tone: 'amber' },
  rejected: { label: 'Needs redoing', tone: 'red' },
} as const;

function RequirementRow({
  req,
  status,
  busyStep,
  error,
  onPick,
  onRemove,
}: {
  req: HealthRequirementStatus;
  status: HealthStatus;
  busyStep: string | null;
  error: string | null;
  onPick: (file: File) => void;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const upload = req.upload;
  const desc = DESC_BY_ID[req.id];
  const busy = busyStep !== null;

  const icon =
    upload?.status === 'accepted' ? (
      <CheckCircle2 size={17} />
    ) : upload?.status === 'rejected' ? (
      <AlertCircle size={17} />
    ) : upload ? (
      <Clock size={16} />
    ) : (
      <FileText size={16} />
    );

  const iconClass =
    upload?.status === 'accepted'
      ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400'
      : upload?.status === 'rejected'
        ? 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400'
        : upload
          ? 'bg-orange-50 text-amber-600 dark:bg-orange-950/40 dark:text-amber-400'
          : 'bg-gray-100 text-gray-400 dark:bg-slate-800 dark:text-slate-500';

  return (
    <div className="flex items-start gap-3 py-4">
      <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{req.name}</p>
          {upload && (
            <Tag label={STATUS_TAG[upload.status].label} tone={STATUS_TAG[upload.status].tone} />
          )}
        </div>
        {desc && (
          <p className="mt-0.5 text-xs leading-relaxed text-gray-500 dark:text-slate-400">{desc}</p>
        )}
        {upload && (
          <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-gray-700 dark:text-slate-300">
            <FileText size={12} /> {upload.file_name}
            <span className="font-normal text-gray-400 dark:text-slate-500">
              · {fmtSize(upload.size_bytes)} · sent {fmtDate(upload.uploaded_at)}
            </span>
          </p>
        )}
        {upload?.status === 'pending' && (
          <p className="mt-1 text-xs text-amber-700 dark:text-amber-400">
            Sent to the program. Someone reviews it by hand — this is not instant.
          </p>
        )}
        {upload?.status === 'rejected' && (
          <p className="mt-1 rounded-lg bg-red-50 px-3 py-2 text-xs leading-relaxed font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">
            Rejected{upload.reviewed_at ? ` on ${fmtDate(upload.reviewed_at)}` : ''}:{' '}
            {upload.review_note ?? 'no reason was recorded — ask the program.'}
          </p>
        )}
        {busyStep && (
          <p className="mt-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400">{busyStep}</p>
        )}
        {error && <p className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">{error}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept={status.accepted_types.join(',')}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) onPick(file);
          }}
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className={`flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors disabled:cursor-wait disabled:opacity-50 ${
            upload
              ? 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          <Upload size={13} /> {busy ? 'Working…' : upload ? 'Replace' : 'Upload'}
        </button>
        {upload && (
          <button
            type="button"
            disabled={busy}
            aria-label={`Remove ${req.name} upload`}
            onClick={onRemove}
            className="cursor-pointer rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-500 disabled:opacity-50 dark:hover:bg-red-950/40"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

export function HealthRequirements() {
  const [status, setStatus] = useState<HealthStatus | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [steps, setSteps] = useState<Record<string, string | null>>({});
  const [errors, setErrors] = useState<Record<string, string | null>>({});

  const load = useCallback(async () => {
    try {
      setStatus(await getHealthStatus());
      setLoadError(null);
    } catch (e) {
      setLoadError(
        e instanceof ApiError
          ? e.message
          : 'Could not reach the backend — your checklist could not be loaded.',
      );
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const setStep = (id: string, step: string | null) =>
    setSteps((s) => ({ ...s, [id]: step }));
  const setError = (id: string, message: string | null) =>
    setErrors((s) => ({ ...s, [id]: message }));

  const upload = async (req: HealthRequirementStatus, file: File) => {
    if (!status) return;
    setError(req.id, null);

    if (file.size > status.max_bytes) {
      setError(
        req.id,
        `That file is ${fmtSize(file.size)} — the limit is ${fmtSize(status.max_bytes)}. Try a smaller scan or photo.`,
      );
      return;
    }
    if (file.type && !status.accepted_types.includes(file.type)) {
      setError(req.id, `${file.type} isn't accepted. Send a ${typeLabels(status.accepted_types)} file.`);
      return;
    }

    try {
      setStep(req.id, 'Getting an upload link…');
      const ticket = await createHealthUploadTicket(req.id, file.name, file.type);
      setStep(req.id, 'Sending the file to Google Drive…');
      const fileId = await uploadFileToDrive(ticket.upload_url, file);
      setStep(req.id, 'Recording it on your file…');
      await confirmHealthUpload(req.id, fileId);
      await load();
      refreshHealthDocs();
    } catch (e) {
      setError(req.id, e instanceof ApiError ? e.message : 'The upload failed. Try again.');
    } finally {
      setStep(req.id, null);
    }
  };

  const remove = async (req: HealthRequirementStatus) => {
    setError(req.id, null);
    setStep(req.id, 'Removing…');
    try {
      await deleteHealthUpload(req.id);
      await load();
      refreshHealthDocs();
    } catch (e) {
      setError(req.id, e instanceof ApiError ? e.message : 'Could not remove that record.');
    } finally {
      setStep(req.id, null);
    }
  };

  if (loadError && !status) {
    return (
      <div className="mx-auto max-w-3xl">
        <PageTitle title="Health Requirements" />
        <Card className="text-sm font-semibold text-red-600 dark:text-red-400">{loadError}</Card>
      </div>
    );
  }

  if (!status) {
    return (
      <div className="mx-auto max-w-3xl">
        <PageTitle title="Health Requirements" />
        <Card className="text-sm text-gray-500 dark:text-slate-400">Loading your checklist…</Card>
      </div>
    );
  }

  const byId = new Map(status.requirements.map((r) => [r.id, r]));
  const pendingCount = status.requirements.filter((r) => r.upload?.status === 'pending').length;
  const rejectedCount = status.requirements.filter((r) => r.upload?.status === 'rejected').length;
  const missingCount = status.requirements.filter((r) => !r.upload).length;

  // Every requirement the server knows about must be rendered, including any
  // this UI has no group for — the server owns the list.
  const grouped = HEALTH_GROUPS.map((g) => ({
    id: g.id,
    title: g.title,
    note: g.note,
    items: g.items.map((i) => byId.get(i.id)).filter((r): r is HealthRequirementStatus => !!r),
  }));
  const placed = new Set(grouped.flatMap((g) => g.items.map((r) => r.id)));
  const unplaced = status.requirements.filter((r) => !placed.has(r.id));
  if (unplaced.length) {
    grouped.push({ id: 'other', title: 'Other requirements', note: undefined, items: unplaced });
  }

  const blockers: string[] = [];
  if (missingCount) blockers.push(`${missingCount} not uploaded yet`);
  if (pendingCount) blockers.push(`${pendingCount} waiting on the program's review`);
  if (rejectedCount) blockers.push(`${rejectedCount} rejected and needing a new document`);

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle
        title="Health Requirements"
        sub={`Upload proof of each item below (${typeLabels(status.accepted_types)}, up to ${fmtSize(status.max_bytes)}). The program reviews each record by hand — sending a file doesn't clear you.`}
      />

      {loadError && (
        <Card className="mb-4 text-sm font-semibold text-red-600 dark:text-red-400">{loadError}</Card>
      )}

      {/* Progress — accepted only. Pending is not progress you can walk into a
          clinic on. */}
      <Card className="mb-6 flex items-center gap-4">
        <div className="flex-1">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-sm font-bold text-gray-900 dark:text-slate-100">
              {status.accepted_count} of {status.total_count} accepted
            </span>
            <Tag
              label={status.all_accepted ? 'Cleared' : `${status.total_count - status.accepted_count} outstanding`}
              tone={status.all_accepted ? 'green' : rejectedCount ? 'red' : 'amber'}
            />
          </div>
          <ProgressBar
            pct={(status.accepted_count / Math.max(1, status.total_count)) * 100}
            color={status.all_accepted ? 'bg-emerald-500' : 'bg-blue-600'}
          />
          <p className="mt-2 text-xs leading-relaxed text-gray-500 dark:text-slate-400">
            {status.all_accepted
              ? 'Every record is accepted — health requirements no longer block your first shift.'
              : `Still blocking your first shift: ${blockers.join(', ')}.`}
          </p>
        </div>
      </Card>

      {grouped.map((group) => (
        <div key={group.id} className="mb-6">
          <SectionLabel>{group.title}</SectionLabel>
          {group.note && (
            <div className="mb-3 flex gap-2.5 rounded-xl bg-amber-50 p-3 dark:bg-amber-950/30">
              <Info size={15} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
              <p className="text-xs leading-relaxed text-amber-900 dark:text-amber-200">{group.note}</p>
            </div>
          )}
          <Card className="!p-0">
            <div className="divide-y divide-gray-100 px-5 dark:divide-slate-800">
              {group.items.map((req) => (
                <RequirementRow
                  key={req.id}
                  req={req}
                  status={status}
                  busyStep={steps[req.id] ?? null}
                  error={errors[req.id] ?? null}
                  onPick={(file) => upload(req, file)}
                  onRemove={() => remove(req)}
                />
              ))}
            </div>
          </Card>
        </div>
      ))}

      <p className="text-center text-xs leading-relaxed text-gray-400 dark:text-slate-500">
        Your files go straight to the program's secure Google Drive — they never pass through this
        site's servers. Replacing a record puts it back in review, even if it was already accepted.
        Removing one deletes the stored file.
      </p>
    </div>
  );
}
