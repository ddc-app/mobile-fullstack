import { CheckCircle2, Download, FileSignature, FileText, Trash2, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { Card, PageTitle, SectionLabel, Tag } from '../components/ui';
import {
  AGREEMENT_FORMS,
  recordAgreementUpload,
  removeAgreementUpload,
  useAgreementUploads,
  type AgreementForm,
} from '../lib/agreements';
import { getMyDocuments, signDocument, type DocumentKind } from '../lib/api';

/** Which backend document each agreement form signs. */
const KIND_BY_FORM: Record<string, DocumentKind> = {
  consent: 'parent_consent',
  hipaa: 'hipaa',
};

function AgreementRow({
  form,
  serverSigned,
  onSigned,
}: {
  form: AgreementForm;
  serverSigned: boolean;
  onSigned: (formId: string) => void;
}) {
  const uploads = useAgreementUploads();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState(false);
  const upload = uploads[form.id];
  const signed = Boolean(upload) || serverSigned;

  const onFile = (file: File | undefined) => {
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError(true);
      return;
    }
    setError(false);
    recordAgreementUpload(form.id, file);
    onSigned(form.id); // records the signature server-side (unlocks applying)
  };

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            signed
              ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400'
              : 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400'
          }`}
        >
          {signed ? <CheckCircle2 size={19} /> : <FileSignature size={18} />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm leading-snug font-bold text-gray-900 dark:text-slate-100">
              {form.name}
            </p>
            <Tag label={signed ? (upload ? 'Uploaded' : 'On file') : 'Action needed'} tone={signed ? 'green' : 'amber'} />
          </div>
          <p className="mt-1 text-xs leading-relaxed text-gray-500 dark:text-slate-400">{form.desc}</p>
          {upload && (
            <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <FileText size={12} /> {upload.fileName}
              <span className="font-normal text-gray-400 dark:text-slate-500">
                · {upload.sizeKb} KB · uploaded {upload.uploadedAt}
              </span>
            </p>
          )}
          {!upload && serverSigned && (
            <p className="mt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              Signed and on file with the program.
            </p>
          )}
          {error && <p className="mt-2 text-xs font-semibold text-red-500">PDF files only.</p>}
        </div>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-3 dark:border-slate-800">
        <Link
          to={form.formPath}
          className="flex items-center gap-1.5 rounded-xl bg-gray-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-gray-700 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
        >
          <Download size={13} /> View & download form
        </Link>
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
          className={`flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
            upload
              ? 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          <Upload size={13} /> {upload ? 'Replace signed PDF' : 'Upload signed PDF'}
        </button>
        {upload && (
          <button
            type="button"
            aria-label={`Remove ${form.name} upload`}
            onClick={() => removeAgreementUpload(form.id)}
            className="cursor-pointer rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </Card>
  );
}

export function Agreements() {
  const uploads = useAgreementUploads();
  const [serverSigned, setServerSigned] = useState<Record<string, boolean>>({});

  // The backend is the authority the apply gate checks — reflect its state here.
  useEffect(() => {
    getMyDocuments()
      .then((d) =>
        setServerSigned({ consent: d.parent_consent_signed, hipaa: d.hipaa_signed }),
      )
      .catch(() => {}); // not signed in — rows fall back to local uploads only
  }, []);

  const onSigned = (formId: string) => {
    const kind = KIND_BY_FORM[formId];
    if (!kind) return;
    setServerSigned((s) => ({ ...s, [formId]: true })); // optimistic
    signDocument(kind).catch(() => {});
  };

  const done = AGREEMENT_FORMS.filter((f) => uploads[f.id] || serverSigned[f.id]).length;

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle
        title="Agreements"
        sub="Two documents must be signed and on file before your first shift. Download each form, review it with your parent or guardian, sign it, and upload the signed copy back as a PDF."
      />

      <Card className="mb-6">
        <SectionLabel>How it works</SectionLabel>
        <ol className="flex flex-col gap-2">
          {[
            'Open a form below and use Print / Save as PDF to download it.',
            'Read it carefully and fill it in. If you are under 18, your parent or guardian must sign too.',
            'Scan or photograph the signed form as a PDF and upload it back here.',
          ].map((step, i) => (
            <li key={step} className="flex gap-3 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </Card>

      <div className="mb-4 flex items-center justify-between">
        <SectionLabel>Your agreements</SectionLabel>
        <Tag
          label={done === AGREEMENT_FORMS.length ? 'All signed' : `${done} of ${AGREEMENT_FORMS.length} uploaded`}
          tone={done === AGREEMENT_FORMS.length ? 'green' : 'amber'}
        />
      </div>
      <div className="flex flex-col gap-4">
        {AGREEMENT_FORMS.map((form) => (
          <AgreementRow
            key={form.id}
            form={form}
            serverSigned={Boolean(serverSigned[form.id])}
            onSigned={onSigned}
          />
        ))}
      </div>

      <p className="mt-6 text-center text-xs text-gray-400 dark:text-slate-500">
        Demo note: file contents aren't stored yet, only your checklist progress. Secure document
        storage and countersigning by the practice arrive with student accounts.
      </p>
    </div>
  );
}
