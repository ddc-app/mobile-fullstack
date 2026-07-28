import { CheckCircle2, FileText, Info, PenLine, Trash2, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useRef, useState } from 'react';

import { Card, PageTitle, ProgressBar, SectionLabel, Tag } from '../components/ui';
import { useConsent } from '../lib/consent';
import {
  ALL_HEALTH_REQUIREMENTS,
  HEALTH_GROUPS,
  recordHealthUpload,
  removeHealthUpload,
  useHealthDocs,
  type HealthRequirement,
} from '../lib/health';

function RequirementRow({ req }: { req: HealthRequirement }) {
  const docs = useHealthDocs();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState(false);
  const upload = docs[req.id];

  const onFile = (file: File | undefined) => {
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError(true);
      return;
    }
    setError(false);
    recordHealthUpload(req.id, file);
  };

  return (
    <div className="flex items-start gap-3 py-4">
      <span
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
          upload
            ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400'
            : 'bg-gray-100 text-gray-400 dark:bg-slate-800 dark:text-slate-500'
        }`}
      >
        {upload ? <CheckCircle2 size={17} /> : <FileText size={16} />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{req.name}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-gray-500 dark:text-slate-400">{req.desc}</p>
        {upload && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <FileText size={12} /> {upload.fileName}
            <span className="font-normal text-gray-400 dark:text-slate-500">
              · {upload.sizeKb} KB · uploaded {upload.uploadedAt}
            </span>
          </p>
        )}
        {error && <p className="mt-1.5 text-xs font-semibold text-red-500">PDF files only.</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            onFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={`flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
            upload
              ? 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          <Upload size={13} /> {upload ? 'Replace' : 'Upload PDF'}
        </button>
        {upload && (
          <button
            type="button"
            aria-label={`Remove ${req.name} upload`}
            onClick={() => removeHealthUpload(req.id)}
            className="cursor-pointer rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

export function HealthRequirements() {
  const docs = useHealthDocs();
  const consent = useConsent();
  const done = ALL_HEALTH_REQUIREMENTS.filter((r) => docs[r.id]).length;
  const total = ALL_HEALTH_REQUIREMENTS.length;
  const complete = done === total;

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle
        title="Health Requirements"
        sub="Before your first shift, upload proof of each item below as a PDF. Your care team can't host you until these are in."
      />

      {/* Consent & waiver */}
      <Link
        to="/app/consent"
        className={`mb-4 flex items-center gap-3 rounded-2xl border p-4 transition-shadow hover:shadow-md ${
          consent
            ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/20'
            : 'border-amber-200 bg-amber-50/60 dark:border-amber-900/60 dark:bg-amber-950/20'
        }`}
      >
        <PenLine
          size={18}
          className={`shrink-0 ${consent ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-gray-900 dark:text-slate-100">
            Consent, assumption of risk & release of liability
          </p>
          <p className="text-xs text-gray-600 dark:text-slate-400">
            {consent
              ? `Signed by ${consent.studentName}${consent.parentName ? ` and ${consent.parentName}` : ''} on ${consent.signedAt}`
              : 'Not signed yet. You and your parent or guardian sign it electronically, tap to review and sign.'}
          </p>
        </div>
        <Tag label={consent ? 'Signed' : 'Action needed'} tone={consent ? 'green' : 'amber'} />
      </Link>

      {/* Progress */}
      <Card className="mb-6 flex items-center gap-4">
        <div className="flex-1">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-sm font-bold text-gray-900 dark:text-slate-100">
              {done} of {total} uploaded
            </span>
            <Tag
              label={complete ? 'Complete' : `${total - done} remaining`}
              tone={complete ? 'green' : 'amber'}
            />
          </div>
          <ProgressBar pct={(done / total) * 100} />
        </div>
      </Card>

      {HEALTH_GROUPS.map((group) => (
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
                <RequirementRow key={req.id} req={req} />
              ))}
            </div>
          </Card>
        </div>
      ))}

      <p className="text-center text-xs text-gray-400 dark:text-slate-500">
        Demo note: file contents aren't stored yet, only your checklist progress. Secure document
        storage arrives with student accounts.
      </p>
    </div>
  );
}
