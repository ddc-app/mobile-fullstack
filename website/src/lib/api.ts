/**
 * Minimal client for the shadow360 backend.
 *
 * Base URL comes from VITE_API_URL (see .env.local); defaults to the local dev
 * server so it works out of the box. The JWT from login/signup is kept in
 * localStorage and attached to every request.
 */
// Optional-chained so this module also loads under plain Node (no Vite env),
// which the backend's seed-dump scripts rely on.
const API_URL = (import.meta.env?.VITE_API_URL as string | undefined) ?? 'http://localhost:8000';

const TOKEN_KEY = 'shadow360-token';
// The refresh token lives in localStorage like the access token: lowest
// friction, survives reloads, and matches how the app already stores auth.
// Tradeoff (deliberate): localStorage is XSS-readable. If the SPA and API
// ever share an origin, move it to an httpOnly cookie.
const REFRESH_KEY = 'shadow360-refresh';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token: string, refreshToken?: string | null): void {
  localStorage.setItem(TOKEN_KEY, token);
  if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
}
export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// ── Silent refresh (single-flight) ──────────────────────────────────────────
// Refresh tokens are single-use and rotated server-side, which fails badly
// under concurrent 401s: the first refresh consumes the token and every other
// concurrent attempt presents a dead one — logging the student out mid-exam,
// exactly when autosave fires on every answer. So: ONE in-flight refresh,
// shared by every concurrent 401; each request retries once with the new
// token. Per-tab only — a second tab that rotates first is handled by
// re-reading storage before giving up.
let refreshInFlight: Promise<boolean> | null = null;

/** 401s on these are real failures (wrong password, dead reset link), not expiry. */
const isAuthPath = (path: string) => path.startsWith('/auth/');

function sessionDead(): void {
  clearToken();
  if (typeof window !== 'undefined') window.location.assign('/login');
}

async function refreshOnce(): Promise<boolean> {
  const attempt = async (rt: string) => {
    const resp = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: rt }),
    });
    if (!resp.ok) return false;
    const data = JSON.parse(await resp.text());
    setToken(data.access_token, data.refresh_token ?? null);
    return true;
  };
  const rt = localStorage.getItem(REFRESH_KEY);
  if (!rt) return false;
  if (await attempt(rt)) return true;
  // Another tab may have rotated while we held the old token; its new one is
  // in storage now. One re-read, one more attempt — never a loop.
  const current = localStorage.getItem(REFRESH_KEY);
  if (current && current !== rt) return attempt(current);
  return false;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const doFetch = () => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const token = getToken(); // re-read each try: the retry needs the NEW token
    if (token) headers.Authorization = `Bearer ${token}`;
    return fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  };

  const tokenUsed = getToken();
  let resp = await doFetch();

  if (resp.status === 401 && tokenUsed && !isAuthPath(path)) {
    let refreshed: boolean;
    if (getToken() !== tokenUsed) {
      refreshed = true; // a concurrent request already refreshed for us
    } else {
      refreshInFlight ??= refreshOnce().finally(() => {
        refreshInFlight = null;
      });
      refreshed = await refreshInFlight;
    }
    if (refreshed) {
      resp = await doFetch(); // retry exactly once
      // A fresh token still refused means revoked server-side: logout.
      if (resp.status === 401) sessionDead();
    } else {
      sessionDead(); // dead refresh token: clean logout, no retry loop
    }
  }

  const text = await resp.text();
  const data = text ? JSON.parse(text) : null;
  if (!resp.ok) {
    const detail = data?.detail ?? data?.message ?? `Request failed (${resp.status})`;
    // FastAPI validation errors arrive as an array of {loc, msg, type} — show
    // the human sentences, never raw JSON.
    let message =
      typeof detail === 'string'
        ? detail
        : Array.isArray(detail)
          ? detail.map((d: { msg?: string }) => d?.msg).filter(Boolean).join(' ') ||
            `Request failed (${resp.status})`
          : JSON.stringify(detail);
    // 500s carry a correlation id — surfacing it is what makes a report traceable.
    if (data?.error_id) message += ` (ref: ${data.error_id})`;
    throw new ApiError(resp.status, message);
  }
  return data as T;
}

// --- Auth ---

export interface TokenResponse {
  access_token: string;
  refresh_token?: string | null;
  token_type: string;
}

/** Revoke server-side (best-effort) and clear the local session. */
export async function serverLogout(): Promise<void> {
  try {
    await request('POST', '/auth/logout');
  } catch {
    // Offline or already-dead token — local clearing is what matters.
  }
  clearToken();
}

export interface SignupPayload {
  email: string;
  password: string;
  full_name: string;
  school_name: string;
  education_level: 'high_school' | 'undergraduate';
  grade_or_year: number;
  // Required by the backend (extra fields are rejected, missing dob is a 422).
  dob: string;
}

export function signup(payload: SignupPayload): Promise<TokenResponse> {
  return request<TokenResponse>('POST', '/auth/signup', payload);
}

export function login(email: string, password: string): Promise<TokenResponse> {
  return request<TokenResponse>('POST', '/auth/login', { email, password });
}

// --- Email verification & password reset ---

/** Consume a verify-email link's token. */
export function verifyEmail(token: string): Promise<{ detail: string }> {
  return request('POST', '/auth/verify', { token });
}

/** Re-send the verification email for the logged-in account. */
export function resendVerification(): Promise<{ detail: string }> {
  return request('POST', '/auth/resend-verification');
}

export type SupportTopic = 'Technical' | 'Application' | 'Account';

/** Help & Support form — public, no login required. `company` is the bot
 *  honeypot: the form hides it, so a real person always submits it empty. */
export function submitSupportRequest(payload: {
  name: string;
  email: string;
  topic: SupportTopic;
  message: string;
  company?: string;
}): Promise<{ detail: string }> {
  return request('POST', '/support', { company: '', ...payload });
}

/** Always resolves with the same message — never reveals whether the email exists. */
export function forgotPassword(email: string): Promise<{ detail: string }> {
  return request('POST', '/auth/forgot', { email });
}

export function resetPassword(token: string, newPassword: string): Promise<{ detail: string }> {
  return request('POST', '/auth/reset', { token, new_password: newPassword });
}

/**
 * In-session password change. The server revokes every other session; the
 * response carries fresh tokens for THIS device, which we store immediately —
 * without that, the very next request would 401 into a forced logout.
 */
export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const data = await request<TokenResponse>('POST', '/auth/change-password', {
    current_password: currentPassword,
    new_password: newPassword,
  });
  setToken(data.access_token, data.refresh_token ?? null);
}

/** Password-confirmed email change; the new address must re-verify. */
export function changeEmail(password: string, newEmail: string): Promise<{ detail: string }> {
  return request('POST', '/auth/change-email', { password, new_email: newEmail });
}

/** Permanent, password-confirmed account deletion (App Store 5.1.1(v)). */
export function deleteAccount(password: string): Promise<{ detail: string }> {
  return request('POST', '/auth/delete-account', { password });
}

// --- Me ---

export interface Eligibility {
  eligible: boolean;
  modules_complete: boolean;
  certified: boolean;
  completed_module_codes: string[];
  required_module_codes: string[];
  reason: string | null;
}

export type TrackCode = 'doctor' | 'nurse' | 'technician' | 'it' | 'data';
export type FocusCode = 'specific' | 'general' | 'exploring' | 'open';

export interface OnboardingState {
  completed: boolean;
  tracks: string[];
  focus: string | null;
  knowledge_level: string | null;
}

export interface OnboardingPayload {
  tracks: TrackCode[];
  focus?: FocusCode;
  answers?: { q: string; a: boolean }[];
}

/** Store the signup questionnaire. Re-submitting replaces prior answers. */
export function submitOnboarding(payload: OnboardingPayload): Promise<Me> {
  return request<Me>('POST', '/me/onboarding', payload);
}

export interface Me {
  user: { id: number; email: string; full_name: string; role: string; email_verified: boolean };
  onboarding: OnboardingState;
  eligibility: Eligibility;
  availability: { days: string[]; blocks: string[] };
  profile: {
    school: string | null;
    grade_or_year: number | null;
    education_level: string | null;
    /** Where consent packets are addressed (minors). */
    parent_name?: string | null;
    parent_email?: string | null;
    /** Server-computed from dob — drives the onboarding parent step. */
    is_minor?: boolean;
  } | null;
}

export function getMe(): Promise<Me> {
  return request<Me>('GET', '/me');
}

/** Edit name / school / grade (partial update). Returns the fresh /me. */
export function updateProfile(fields: {
  full_name?: string;
  school_name?: string;
  education_level?: 'high_school' | 'undergraduate';
  grade_or_year?: number;
  parent_name?: string;
  parent_email?: string;
}): Promise<Me> {
  return request<Me>('PUT', '/me/profile', fields);
}

// --- Academy ---

export interface ModuleSummary {
  code: string;
  number: number;
  title: string;
  completed: boolean;
}

interface AcademyList {
  modules: ModuleSummary[];
  completed_count: number;
  total_required: number;
  modules_complete: boolean;
}

/** Server-recorded completion, as a map of module code -> completed. */
export async function getAcademyProgress(): Promise<Record<string, boolean>> {
  const data = await request<AcademyList>('GET', '/academy/modules');
  const map: Record<string, boolean> = {};
  for (const m of data.modules) map[m.code] = m.completed;
  return map;
}

/** Idempotently mark a module complete (writes a server record). */
export function completeModule(code: string): Promise<unknown> {
  return request('POST', `/academy/modules/${code}/complete`);
}

// --- Assessment ---
// The server draws the exam (no answer key in the payload), enforces the
// 60-minute deadline, and scores on submit.

export interface AttemptQuestion {
  question_id: number;
  module_code: string;
  situation: string | null;
  prompt: string;
  options: string[];
  selected_index: number | null; // saved answer, for resume
}

export interface Attempt {
  id: number;
  started_at: string;
  expires_at: string;
  seconds_remaining: number;
  submitted: boolean;
  questions: AttemptQuestion[];
  score_pct: number | null;
  passed: boolean | null;
  per_module: Record<string, { correct: number; total: number }> | null;
}

export interface ReviewItem {
  question_id: number;
  module_code: string;
  prompt: string;
  options: string[];
  your_index: number | null;
  correct_index: number;
  is_correct: boolean;
  explanation: string | null;
}

export interface SubmitResult {
  attempt_id: number;
  score_pct: number;
  passed: boolean;
  correct: number;
  total: number;
  per_module: Record<string, { correct: number; total: number }>;
  certified: boolean;
  certificate: { serial: string; issued_at: string } | null;
  review: ReviewItem[];
}

/** Start a new attempt, or resume the open one (server decides). */
export function startAttempt(): Promise<Attempt> {
  return request<Attempt>('POST', '/assessment/attempts');
}

/** Autosave answers (indexes into each question's shuffled options). */
export function saveAttemptAnswers(
  attemptId: number,
  answers: { question_id: number; selected_index: number | null }[],
): Promise<Attempt> {
  return request<Attempt>('PATCH', `/assessment/attempts/${attemptId}/answers`, { answers });
}

/** Submit for server-side scoring; issues the certificate at >= 85%. */
export function submitAttempt(attemptId: number): Promise<SubmitResult> {
  return request<SubmitResult>('POST', `/assessment/attempts/${attemptId}/submit`);
}

// --- Shifts & applications ---

/** A shadowing location: where it is, when it's open, who works there. */
export interface ApiSite {
  id: string;
  name: string;
  short_name: string;
  address: string;
  city: string;
  state: string;
  postal_code: string | null;
  days: string[];
  opens_at: string;
  closes_at: string;
  roles: string[];
  focus: string | null;
}

export interface ApiShift {
  id: string; // slug
  title: string;
  practice: string | null;
  location: string | null;
  mentor: string | null;
  mentor_role: string | null;
  experience: string | null; // intro | standard | longitudinal
  day: string | null;
  block: string | null;
  date: string | null;
  shift_date: string | null; // real ISO date (YYYY-MM-DD); `date` is display text
  // Site-based shifts: the place, and the window this offering runs for.
  site: ApiSite | null;
  available_from: string | null;
  available_until: string | null;
  /** Booking releases on a rolling basis, so what students can pick today
   *  stops short of available_until. This cutoff moves forward on its own
   *  every day. Null on legacy one-off shifts. */
  booking_open_through: string | null;
  about: string;
  // On a site shift these are PER DAY: spots_total is how many students that
  // location takes on any one date, spots_remaining is what's left on
  // next_available_date. Legacy one-off shifts count across the whole offering.
  spots_total: number;
  spots_remaining: number;
  spots_are_per_day: boolean;
  next_available_date: string | null;
  // The whole-offering headcount cap — a SEPARATE, smaller ceiling from
  // per-day seats: how many distinct students this offering will ever enroll
  // across its entire run, regardless of which day they picked. is_full reads
  // true when EITHER the per-day capacity is exhausted for the whole window OR
  // this roster cap is hit, so a shift can show is_full: true with
  // spots_remaining that would otherwise look nonzero — don't infer roster
  // state from spots_remaining, the server already zeroes it out either way.
  students_enrolled: number;
  students_max: number;
  is_full: boolean;
  recommended: boolean;
}

/** Past-dated shift (list endpoints already hide these; direct links don't). */
export function shiftHasPassed(s: { shift_date: string | null }): boolean {
  if (!s.shift_date) return false;
  return s.shift_date < new Date().toLocaleDateString('en-CA'); // local YYYY-MM-DD
}

export interface ShiftRequirements {
  modules_complete: boolean;
  certified: boolean;
  eligible: boolean;
  parent_consent_required: boolean;
  hipaa_signed: boolean;
  parent_consent_signed: boolean;
  vaccination_signed: boolean;
  missing_documents: string[];
  checklist: string[];
}

export interface ApiShiftDetail extends ApiShift {
  requirements: ShiftRequirements;
  already_applied: boolean;
  application_status: string | null;
  can_apply: boolean;
  /** You hold the max upcoming shift-days — applying is paused until one
   *  finishes. */
  at_shift_limit: boolean;
}

export function getShifts(): Promise<ApiShift[]> {
  return request<ApiShift[]>('GET', '/shifts');
}

export function getShiftDetail(slug: string): Promise<ApiShiftDetail> {
  return request<ApiShiftDetail>('GET', `/shifts/${slug}`);
}

/** One day on a shift's calendar. Days the server omits are not bookable at
 * all — closed, outside the window, or inside the lead time. */
export interface ApiDayAvailability {
  date: string; // YYYY-MM-DD
  spots_total: number;
  spots_remaining: number;
  available: boolean;
  /** How many more days YOU may still book that calendar week (2-per-week
   *  cap minus days you already hold). 0 = your week is full. */
  week_remaining: number;
}

export interface ApiShiftAvailability {
  shift: string;
  range_start: string;
  range_end: string;
  window_start: string | null;
  window_end: string | null;
  earliest_bookable: string;
  days: ApiDayAvailability[];
  your_dates: string[];
  /** How many more days you may book AT ALL right now (10-at-a-time cap). */
  slots_remaining: number;
}

/** The calendar behind the date picker. `from`/`to` are YYYY-MM-DD; the server
 * caps the span (92 days), so ask a month or two at a time. */
export function getShiftAvailability(
  slug: string,
  from: string,
  to: string,
): Promise<ApiShiftAvailability> {
  return request<ApiShiftAvailability>(
    'GET',
    `/shifts/${slug}/availability?from=${from}&to=${to}`,
  );
}

/** Server-gated apply: 403 when ineligible or missing documents, 409 when a
 * day filled up or the row already exists, 422 when a date isn't valid for
 * this offering. Site shifts REQUIRE at least one date — every picked day is
 * attended and holds its own seat; one bad day rejects the whole application.
 * Answers are advisory context for the reviewing admin (max 8, 500 chars each). */
export function applyToShift(
  slug: string,
  answers?: { q: string; a: string }[],
  dates?: string[],
): Promise<unknown> {
  const body: { answers?: { q: string; a: string }[]; dates?: string[] } = {};
  if (answers && answers.length) body.answers = answers;
  if (dates && dates.length) body.dates = dates;
  return request('POST', `/shifts/${slug}/applications`, body);
}

/** "Mon, Aug 17, 2026" — the one place a picked date is spelled out. Parses as
 * local time; `new Date('2026-08-17')` would be UTC and can slip a day back. */
export function formatPickedDate(
  iso: string,
  opts?: { short?: boolean; noWeekday?: boolean },
): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', {
    weekday: opts?.short || opts?.noWeekday ? undefined : 'short',
    month: 'short',
    day: 'numeric',
    year: opts?.short ? undefined : 'numeric',
  });
}

/** "Tue, Sep 15, 2026"; `short` drops the weekday and year ("Sep 15");
 *  `noWeekday` keeps the year but drops the weekday ("Sep 15, 2026"). */
export function formatPickedDates(isos: string[]): string {
  if (isos.length === 0) return '';
  if (isos.length === 1) return formatPickedDate(isos[0]);
  return isos.map((d) => formatPickedDate(d, { short: true })).join(', ');
}

/** Persist availability server-side (drives shift recommendations + /me). */
export function putAvailability(days: string[], blocks: string[]): Promise<unknown> {
  return request('PUT', '/me/availability', { days, blocks });
}

// --- My applications & post-shift ---

export interface MyApplication {
  id: number;
  status: string; // pending | approved | declined | canceled
  applied_at: string;
  reviewed_at: string | null;
  shift: {
    id: string; // slug
    title: string;
    location: string | null;
    day: string | null;
    block: string | null;
    date: string | null;
    /** The days the student picked (site shifts), sorted. Empty on one-offs. */
    requested_dates: string[];
  };
  reflection: string | null;
  hours_verified: number | null;
  /** Latest consent-packet status (sent/viewed/partially_signed/completed/
   *  declined/voided/expired), or null when no packet was ever sent. */
  consent_packet: string | null;
}

/** Student-facing wording for consent-packet states. */
export const PACKET_STATUS_LABEL: Record<string, string> = {
  sent: 'Consent packet emailed to your parent',
  viewed: 'Your parent has opened the packet',
  partially_signed: 'Signatures in progress',
  completed: 'All signatures in',
  declined: 'Your parent declined — the program will follow up',
  voided: 'Packet withdrawn',
  expired: 'Packet expired — ask the program to resend',
};

export function getMyApplications(): Promise<MyApplication[]> {
  return request<MyApplication[]>('GET', '/me/applications');
}

/** Student-facing wording for server application statuses. awaiting_consent is
 * a state, not a task — the parent-consent flow doesn't exist yet, so the
 * wording must not imply there's something to click. */
export const APPLICATION_STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  approved: 'Approved',
  awaiting_consent: 'Approved — waiting on parent consent',
  declined: 'Declined',
  canceled: 'Canceled',
  missed: 'Missed',
};

/** Student reflection on an approved shift (server application id). */
export function submitReflection(applicationId: number, text: string): Promise<unknown> {
  return request('POST', `/applications/${applicationId}/reflection`, { text });
}

// --- Compliance documents ---

export type DocumentKind = 'hipaa' | 'parent_consent' | 'vaccination';

export interface MyDocuments {
  hipaa_signed: boolean;
  parent_consent_signed: boolean;
  vaccination_signed: boolean;
  parent_consent_required: boolean;
  missing_documents: string[];
}

export function getMyDocuments(): Promise<MyDocuments> {
  return request<MyDocuments>('GET', '/me/documents');
}

/** Record a signed document server-side (unlocks the apply gate). */
export function signDocument(kind: DocumentKind): Promise<MyDocuments> {
  return request<MyDocuments>('POST', '/me/documents', { kind });
}

// --- Health records ---
// Three steps, and the middle one deliberately does NOT go through request():
// the file bytes travel browser -> Google Drive, never through our API. Sending
// them via request() would attach our Authorization header to Google and
// prepend our base URL.

export type HealthUploadStatus = 'pending' | 'accepted' | 'rejected';

export interface HealthUploadRecord {
  requirement_id: string;
  file_name: string;
  size_bytes: number;
  mime_type: string;
  status: HealthUploadStatus;
  /** Why it was rejected. The student has to see this to know what to redo. */
  review_note: string | null;
  uploaded_at: string;
  reviewed_at: string | null;
  /** Admin payloads only — students never receive the Drive link. */
  view_url: string | null;
}

export interface HealthRequirementStatus {
  id: string;
  name: string;
  /** Server-side grouping label; the UI owns the long descriptions. */
  group: string;
  upload: HealthUploadRecord | null;
}

export interface HealthStatus {
  requirements: HealthRequirementStatus[];
  /** Accepted by a reviewer — uploading alone never counts. */
  accepted_count: number;
  total_count: number;
  all_accepted: boolean;
  max_bytes: number;
  accepted_types: string[];
}

export function getHealthStatus(): Promise<HealthStatus> {
  return request<HealthStatus>('GET', '/me/health');
}

export interface UploadTicket {
  /** Short-lived Google resumable-upload session URI. Not our origin. */
  upload_url: string;
  folder_id: string;
}

/** Step 1: ask the server for a URL the browser may PUT the file to. Nothing
 * is recorded yet — an abandoned ticket leaves no row behind. */
export function createHealthUploadTicket(
  requirementId: string,
  fileName: string,
  mimeType: string,
): Promise<UploadTicket> {
  return request<UploadTicket>('POST', `/me/health/${requirementId}/upload-ticket`, {
    file_name: fileName,
    mime_type: mimeType,
  });
}

/**
 * Step 2: the bytes go straight to Google. A bare fetch on purpose — no base
 * URL, no Authorization header, no refresh logic. Resolves with the Drive file
 * id from Google's response body.
 */
export async function uploadFileToDrive(uploadUrl: string, file: File): Promise<string> {
  let resp: Response;
  try {
    resp = await fetch(uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type || 'application/octet-stream' },
      body: file,
    });
  } catch {
    // A CORS rejection and a dead network look identical here by design.
    throw new ApiError(0, 'The file could not be sent to Google Drive. Check your connection and try again.');
  }
  const text = await resp.text();
  if (!resp.ok) {
    throw new ApiError(resp.status, `Google Drive refused the upload (${resp.status}). Try again.`);
  }
  let fileId: unknown;
  try {
    fileId = (JSON.parse(text) as { id?: unknown }).id;
  } catch {
    fileId = undefined;
  }
  if (typeof fileId !== 'string' || !fileId) {
    throw new ApiError(resp.status, 'Drive accepted the file but returned no file id — nothing was recorded.');
  }
  return fileId;
}

/** Step 3: hand the Drive file id back. The server re-checks it really landed
 * in this student's folder before writing a row. Lands as `pending`. */
export function confirmHealthUpload(
  requirementId: string,
  fileId: string,
): Promise<HealthUploadRecord> {
  return request<HealthUploadRecord>('POST', `/me/health/${requirementId}/confirm`, {
    file_id: fileId,
  });
}

/** Remove the record (and the Drive file). 404 when nothing was uploaded. */
export function deleteHealthUpload(requirementId: string): Promise<void> {
  return request<void>('DELETE', `/me/health/${requirementId}`);
}

export interface AdminHealthUpload extends HealthUploadRecord {
  id: number;
  student_id: number;
  student_name: string;
  requirement_name: string;
  /** Always present for admins: a Drive link the reviewer opens under their
   * own Workspace login. We never proxy the file. */
  view_url: string;
}

export function getAdminHealthQueue(pendingOnly = true): Promise<AdminHealthUpload[]> {
  return request<AdminHealthUpload[]>('GET', `/admin/health?pending_only=${pendingOnly}`);
}

/** Accept or reject one record. A rejection without a note is a 422 — the
 * caller must collect one first. */
export function reviewHealthUpload(
  uploadId: number,
  accept: boolean,
  note?: string,
): Promise<AdminHealthUpload> {
  return request<AdminHealthUpload>('POST', `/admin/health/${uploadId}/review`, {
    accept,
    note: note ?? null,
  });
}

// --- Admin (requires an admin account) ---

export interface AdminApplication {
  id: number;
  status: string; // pending | approved | declined | canceled
  applied_at: string;
  reviewed_at: string | null;
  student: { id: number; name: string; email: string; school: string | null };
  shift: {
    id: string;
    title: string;
    location: string | null;
    day: string | null;
    block: string | null;
    date: string | null;
    /** The days the student picked (site shifts), sorted. Empty on one-offs. */
    requested_dates: string[];
  };
  answers: { q: string; a: string }[];
  consent_packet: string | null;
}

export function getAdminApplications(): Promise<AdminApplication[]> {
  return request<AdminApplication[]>('GET', '/admin/applications');
}

// --- Mentor portal (requires a mentor account) ---

export interface MentorShift {
  slug: string;
  title: string;
  status: string; // published | draft
  day: string | null;
  block: string | null;
  date: string | null;
  shift_date: string | null;
  location: string | null;
  spots_total: number;
  seats_held: number;
}

export interface MentorApplicant {
  application_id: number;
  status: string;
  applied_at: string;
  student_name: string;
  student_school: string | null;
  student_grade: number | null;
  certified: boolean;
  answers: { q: string; a: string }[];
  shift_slug: string;
  shift_title: string;
  shift_date: string | null;
  /** The days this student picked — what the mentor actually needs to know. */
  requested_dates: string[];
  reflection: string | null;
  hours_earned: number | null;
  hours_verified: boolean;
}

export interface MentorMe {
  external_id: string;
  full_name: string;
  role_title: string;
  email: string | null;
  default_practice: string | null;
  default_location: string | null;
}

export function getMentorMe(): Promise<MentorMe> {
  return request<MentorMe>('GET', '/mentor/me');
}
export function getMentorShifts(): Promise<MentorShift[]> {
  return request<MentorShift[]>('GET', '/mentor/shifts');
}
export function getMentorApplicants(): Promise<MentorApplicant[]> {
  return request<MentorApplicant[]>('GET', '/mentor/applicants');
}
/** Attest a hosted shift happened. Once per placement, hosting mentor only. */
export function verifyApplicationHours(applicationId: number, hours: number): Promise<MentorApplicant> {
  return request<MentorApplicant>('POST', `/mentor/applications/${applicationId}/verify`, { hours });
}

// --- Questions (student -> mentor; admin oversight) ---

export interface Question {
  id: number;
  text: string;
  asked_at: string;
  answer: string | null;
  answered_at: string | null;
  answered_by: string | null;
  mentor_slug: string | null;
  mentor_name: string | null;
  student_name: string | null;
  student_school: string | null;
}

export function askQuestion(mentorSlug: string, text: string): Promise<Question> {
  return request<Question>('POST', '/questions', { mentor_id: mentorSlug, text });
}
export function getMyQuestions(): Promise<Question[]> {
  return request<Question[]>('GET', '/me/questions');
}
export function getMentorInbox(): Promise<Question[]> {
  return request<Question[]>('GET', '/mentor/questions');
}
export function getAdminQuestions(): Promise<Question[]> {
  return request<Question[]>('GET', '/admin/questions');
}
export function answerQuestion(id: number, text: string): Promise<Question> {
  return request<Question>('POST', `/questions/${id}/answer`, { text });
}

/** Approve consumes a spot; a full shift returns 409. */
export function reviewApplication(
  id: number,
  action: 'approve' | 'decline' | 'confirm' | 'missed',
): Promise<AdminApplication> {
  return request<AdminApplication>('PATCH', `/applications/${id}`, { action });
}

/** One student, whole: age, documents on file, and the envelope per placement.
 *  Answers "why has this student no packet?" without a database session —
 *  no other endpoint carries age and documents together. */
export interface AdminStudentDocument {
  kind: string;
  opportunity_id: number | null;
  valid_until: string | null;
  signed_at: string;
}

export interface AdminStudentEnvelope {
  booking_id: number;
  status: string;
  /** Set = the parent it was addressed to; null marks an adult packet. */
  signer_email: string | null;
  sent_at: string;
  completed_at: string | null;
}

export interface AdminStudentPlacement {
  id: number;
  status: string;
  shift_title: string;
  shift_slug: string;
  requested_dates: string[];
  envelope: AdminStudentEnvelope | null;
}

export interface AdminStudentDetail {
  id: number;
  name: string;
  email: string;
  school: string | null;
  dob: string | null;
  age: number | null;
  is_minor: boolean;
  parent_name: string | null;
  parent_email: string | null;
  certified: boolean;
  modules_completed: number;
  documents: AdminStudentDocument[];
  placements: AdminStudentPlacement[];
}

export function getAdminStudent(id: number): Promise<AdminStudentDetail> {
  return request<AdminStudentDetail>('GET', `/admin/students/${id}`);
}

/** Send (or resend) the parent consent packet for a parked placement. */
export function adminSendPacket(id: number): Promise<AdminApplication> {
  return request<AdminApplication>('POST', `/applications/${id}/send-packet`);
}

export interface PipelineStudent {
  id: number;
  name: string;
  email: string;
  school: string | null;
  modules_completed: number;
  certified: boolean;
  eligible: boolean;
  applications: Record<string, number>;
  total_hours: number;
}

export function getPipeline(): Promise<PipelineStudent[]> {
  return request<PipelineStudent[]>('GET', '/admin/pipeline');
}

/** Approved placements held by minors with no valid consent on file. */
export interface ConsentGap {
  application_id: number;
  student_id: number;
  student_name: string;
  student_email: string;
  shift_slug: string;
  shift_title: string;
  shift_date: string | null;
}

export function getConsentGaps(): Promise<ConsentGap[]> {
  return request<ConsentGap[]>('GET', '/admin/consent-gaps');
}

/** Admin-only: the mentor roster (the ONLY payload that carries mentor emails). */
export interface MentorRecord {
  id: number;
  external_id: string;
  full_name: string;
  role_title: string;
  email: string | null;
  default_practice: string | null;
  default_location: string | null;
  active: boolean;
}

export function getMentors(): Promise<MentorRecord[]> {
  return request<MentorRecord[]>('GET', '/mentors');
}

/** Create the roster row AND login account in one call. The response carries
 *  a one-time password which must never be displayed or stored — the typed
 *  return deliberately omits it; mentors get access via the reset email. */
export function adminCreateMentor(fields: {
  full_name: string;
  role_title: string;
  email: string;
}): Promise<MentorRecord> {
  return request<MentorRecord>('POST', '/admin/mentors', fields);
}

/** Soft delete: the mentor disappears from rosters but past shifts survive. */
export function adminDeactivateMentor(id: number): Promise<{ id: number; active: boolean }> {
  return request('DELETE', `/admin/mentors/${id}`);
}

/** Sends the mentor a reset-link email — the only path to their password. */
export function adminSendMentorReset(id: number): Promise<{ detail: string }> {
  return request('POST', `/admin/mentors/${id}/reset`);
}

/** Provision a login for a roster mentor that predates accounts. The response
 *  carries a generated password — ignored for the same reason as above. */
export function provisionMentorAccount(id: number): Promise<unknown> {
  return request('POST', `/mentors/${id}/account`);
}

/** Student-facing mentor card — no contact details, by design. */
export interface DirectoryMentor {
  id: string; // slug
  full_name: string;
  role_title: string;
  practice: string | null;
  location: string | null;
  /** A few sentences from the practice's own team page; null = none. */
  bio: string | null;
}

export function getMentorDirectory(): Promise<DirectoryMentor[]> {
  return request<DirectoryMentor[]>('GET', '/mentors/directory');
}

export interface AdminShiftCreate {
  title?: string;          // derived from the site when site_id is given
  site_id?: string;        // site slug — the current model
  available_from?: string;
  available_until?: string;
  about?: string;          // falls back to the site's own description
  experience: string;
  day?: string;
  block?: string;
  date?: string; // display label, e.g. "Aug 21"
  shift_date?: string; // real ISO date — drives past-shift hiding
  spots?: number;
  practice?: string;
  location?: string;
  mentor?: string;
  mentor_role?: string;
  mentor_id?: number; // linked roster record (preferred over the strings)
}

export function getSites(): Promise<ApiSite[]> {
  return request<ApiSite[]>('GET', '/sites');
}

export function adminPostShift(fields: AdminShiftCreate): Promise<ApiShift> {
  return request<ApiShift>('POST', '/shifts', fields);
}

/** Retire a slot: it leaves Explore, and every open request on it becomes
 * Canceled (visible to the student). Returns how many were canceled. */
export function adminDeleteShift(slug: string): Promise<{ slug: string; canceled_bookings: number }> {
  return request('DELETE', `/shifts/${slug}`);
}

/** Strike ONE day from a slot. Open bookings naming it are canceled whole —
 * the student applied for their set of days, not a subset. */
export function adminDeleteShiftDay(
  slug: string,
  isoDate: string,
): Promise<{ slug: string; date: string; canceled_bookings: number }> {
  return request('DELETE', `/shifts/${slug}/days/${isoDate}`);
}

// --- AI Advisor ---
// Stateless: the server has no conversation memory, so every call resends the
// transcript so far as `history`. The server itself trims to the last 20
// turns; send the whole thing you have, don't pre-trim client-side.

export interface AdvisorTurn {
  role: 'user' | 'model';
  text: string;
}

export function sendAdvisorMessage(
  message: string,
  history: AdvisorTurn[],
): Promise<{ reply: string }> {
  return request('POST', '/me/advisor/chat', { message, history });
}
