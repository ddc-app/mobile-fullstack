/**
 * The app's client for the shadow360 backend — the native sibling of
 * website/src/lib/api.ts, and the ONLY place that talks to the network.
 *
 * Differences from the website client, all forced by the platform:
 * - Tokens live in AsyncStorage (async) behind an in-memory cache, hydrated
 *   once at startup; `request()` awaits hydration so a cold launch can't fire
 *   an unauthenticated call ahead of the saved session.
 * - There is no window.location. When the session is truly dead (refresh
 *   rotation failed), we clear tokens and notify subscribers; the root layout
 *   decides where to send the user.
 * - Base URL: EXPO_PUBLIC_API_URL if set, else the production API. `localhost`
 *   would be the phone itself, not your laptop — for local backend work set
 *   EXPO_PUBLIC_API_URL to your machine's LAN address (e.g. http://192.168.x.x:8000).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'https://shadow360-api.onrender.com';

// ── Token storage ───────────────────────────────────────────────────────────

const TOKEN_KEY = 'shadow360-token';
const REFRESH_KEY = 'shadow360-refresh';

let accessToken: string | null = null;
let refreshToken: string | null = null;
/** When false, tokens stay in memory only (the "Stay logged in" checkbox). */
let persistTokens = true;

const hydrated: Promise<void> = (async () => {
  try {
    const [t, r] = await Promise.all([
      AsyncStorage.getItem(TOKEN_KEY),
      AsyncStorage.getItem(REFRESH_KEY),
    ]);
    accessToken = accessToken ?? t;
    refreshToken = refreshToken ?? r;
  } catch {
    // Storage unavailable — start signed out.
  }
})();

/** Resolves once the saved session (if any) has been read from disk. */
export function authReady(): Promise<void> {
  return hydrated;
}

export function getToken(): string | null {
  return accessToken;
}

export function setToken(token: string, refresh?: string | null): void {
  accessToken = token;
  if (refresh) refreshToken = refresh;
  if (!persistTokens) return;
  AsyncStorage.setItem(TOKEN_KEY, token).catch(() => {});
  if (refresh) AsyncStorage.setItem(REFRESH_KEY, refresh).catch(() => {});
}

export function clearToken(): void {
  accessToken = null;
  refreshToken = null;
  AsyncStorage.multiRemove([TOKEN_KEY, REFRESH_KEY]).catch(() => {});
}

/** "Stay logged in" — when off, this session never touches disk. */
export function setPersistSession(persist: boolean): void {
  persistTokens = persist;
  if (!persist) AsyncStorage.multiRemove([TOKEN_KEY, REFRESH_KEY]).catch(() => {});
}

// ── Session-death notification ──────────────────────────────────────────────

type Listener = () => void;
const deadListeners = new Set<Listener>();

/** Subscribe to "the session is unrecoverable" (refresh failed / revoked). */
export function onSessionDead(fn: Listener): () => void {
  deadListeners.add(fn);
  return () => {
    deadListeners.delete(fn);
  };
}

function sessionDead(): void {
  clearToken();
  deadListeners.forEach((fn) => fn());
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
// shared by every concurrent 401; each request retries once with the new token.
let refreshInFlight: Promise<boolean> | null = null;

/** 401s on these are real failures (wrong password, dead reset link), not expiry. */
const isAuthPath = (path: string) => path.startsWith('/auth/');

async function refreshOnce(): Promise<boolean> {
  const rt = refreshToken;
  if (!rt) return false;
  try {
    const resp = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: rt }),
    });
    if (!resp.ok) return false;
    const data = JSON.parse(await resp.text());
    setToken(data.access_token, data.refresh_token ?? null);
    return true;
  } catch {
    return false;
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  await hydrated;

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
      if (resp.status === 401) sessionDead(); // fresh token refused: revoked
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
    if (data?.error_id) message += ` (ref: ${data.error_id})`;
    throw new ApiError(resp.status, message);
  }
  return data as T;
}

// ── Auth ────────────────────────────────────────────────────────────────────

export interface TokenResponse {
  access_token: string;
  refresh_token?: string | null;
  token_type: string;
}

export interface SignupPayload {
  email: string;
  password: string;
  full_name: string;
  school_name: string;
  education_level: 'high_school' | 'undergraduate';
  grade_or_year: number;
  dob: string; // ISO YYYY-MM-DD, required by the backend
}

export async function signup(payload: SignupPayload): Promise<TokenResponse> {
  const data = await request<TokenResponse>('POST', '/auth/signup', payload);
  setToken(data.access_token, data.refresh_token ?? null);
  return data;
}

export async function login(email: string, password: string): Promise<TokenResponse> {
  const data = await request<TokenResponse>('POST', '/auth/login', { email, password });
  setToken(data.access_token, data.refresh_token ?? null);
  return data;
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

export function forgotPassword(email: string): Promise<{ detail: string }> {
  return request('POST', '/auth/forgot', { email });
}

export function resendVerification(): Promise<{ detail: string }> {
  return request('POST', '/auth/resend-verification');
}

/** In-session password change; stores the fresh tokens for THIS device. */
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

/** Permanent, password-confirmed account deletion (App Store 5.1.1(v)).
 *  The caller clears local state afterwards — the server side is gone. */
export function deleteAccount(password: string): Promise<{ detail: string }> {
  return request('POST', '/auth/delete-account', { password });
}

// ── Me ──────────────────────────────────────────────────────────────────────

export interface Eligibility {
  eligible: boolean;
  modules_complete: boolean;
  certified: boolean;
  completed_module_codes: string[];
  required_module_codes: string[];
  reason: string | null;
}

export interface OnboardingState {
  completed: boolean;
  tracks: string[];
  focus: string | null;
  knowledge_level: string | null;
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

export type TrackCode = 'doctor' | 'nurse' | 'technician' | 'it' | 'data';
export type FocusCode = 'specific' | 'general' | 'exploring' | 'open';

export interface OnboardingPayload {
  tracks: TrackCode[];
  focus?: FocusCode;
  answers?: { q: string; a: boolean }[];
}

/** Store the signup questionnaire. Re-submitting replaces prior answers. */
export function submitOnboarding(payload: OnboardingPayload): Promise<Me> {
  return request<Me>('POST', '/me/onboarding', payload);
}

// ── Academy ─────────────────────────────────────────────────────────────────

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

/** Server progress as { m1: true, ... } — the shape the local store uses. */
export async function getAcademyProgress(): Promise<Record<string, boolean>> {
  const data = await request<AcademyList>('GET', '/academy/modules');
  return Object.fromEntries(data.modules.map((m) => [m.code, m.completed]));
}

export function completeModule(code: string): Promise<unknown> {
  return request('POST', `/academy/modules/${code}/complete`);
}

// ── Assessment ──────────────────────────────────────────────────────────────

export interface AttemptQuestion {
  question_id: number;
  /** Scenario paragraph for situational questions — the prompt alone reads
   *  as a non sequitur without it ("You should: ..."). */
  situation?: string | null;
  prompt: string;
  options: string[];
  selected_index: number | null;
}

export interface Attempt {
  id: number;
  status: string;
  seconds_remaining: number;
  questions: AttemptQuestion[];
}

export interface SubmitResult {
  attempt_id: number;
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  certificate: { serial: string; issued_at: string } | null;
}

/** Start (or resume) the server-run attempt — the draw and clock live there. */
export function startAttempt(): Promise<Attempt> {
  return request<Attempt>('POST', '/assessment/attempts');
}

export function saveAttemptAnswers(
  attemptId: number,
  answers: { question_id: number; selected_index: number | null }[],
): Promise<unknown> {
  return request('PATCH', `/assessment/attempts/${attemptId}/answers`, { answers });
}

export function submitAttempt(attemptId: number): Promise<SubmitResult> {
  return request<SubmitResult>('POST', `/assessment/attempts/${attemptId}/submit`);
}

// ── Shifts ──────────────────────────────────────────────────────────────────

export interface ApiSite {
  id: string;
  name: string;
  short_name: string;
  address: string;
  city: string;
  state: string;
  postal_code: string;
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
  experience: string | null;
  day: string | null;
  block: string | null;
  date: string | null; // display text
  shift_date: string | null; // real ISO date (one-offs)
  about: string;
  site: ApiSite | null;
  available_from: string | null;
  available_until: string | null;
  booking_open_through: string | null;
  spots_total: number;
  spots_remaining: number;
  spots_are_per_day: boolean;
  next_available_date: string | null;
  // The whole-offering headcount cap — a SEPARATE, smaller ceiling from
  // spots_remaining/spots_total (which are per-day for site shifts): how many
  // distinct students this offering will ever enroll across its entire run.
  students_enrolled: number;
  students_max: number;
  is_full: boolean;
  recommended: boolean;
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
  at_shift_limit: boolean;
  can_apply: boolean;
}

export interface ApiDayAvailability {
  date: string; // ISO
  spots_total: number;
  spots_remaining: number;
  available: boolean;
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
  slots_remaining: number;
}

export function getShifts(): Promise<ApiShift[]> {
  return request<ApiShift[]>('GET', '/shifts');
}

export function getShiftDetail(slug: string): Promise<ApiShiftDetail> {
  return request<ApiShiftDetail>('GET', `/shifts/${slug}`);
}

/** The calendar behind the date picker; only offerable days come back. */
export function getShiftAvailability(
  slug: string,
  from?: string,
  to?: string,
): Promise<ApiShiftAvailability> {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  const qs = params.toString();
  return request<ApiShiftAvailability>('GET', `/shifts/${slug}/availability${qs ? `?${qs}` : ''}`);
}

export function applyToShift(
  slug: string,
  body?: { dates?: string[]; answers?: { q: string; a: string }[] },
): Promise<{ id: number; status: string }> {
  return request('POST', `/shifts/${slug}/applications`, body);
}

export function shiftHasPassed(s: { shift_date: string | null }): boolean {
  if (!s.shift_date) return false;
  return s.shift_date < new Date().toLocaleDateString('en-CA'); // local YYYY-MM-DD
}

// ── My applications & post-shift ────────────────────────────────────────────

export interface MyApplication {
  id: number;
  status: string; // pending | approved | awaiting_consent | declined | canceled | missed
  applied_at: string;
  reviewed_at: string | null;
  shift: {
    id: string; // slug
    title: string;
    location: string | null;
    day: string | null;
    block: string | null;
    date: string | null;
    requested_dates: string[];
  };
  reflection: string | null;
  hours_verified: number | null;
  /** Latest consent-packet status, or null when no packet was ever sent. */
  consent_packet: string | null;
}

export function getMyApplications(): Promise<MyApplication[]> {
  return request<MyApplication[]>('GET', '/me/applications');
}

export function submitReflection(applicationId: number, text: string): Promise<unknown> {
  return request('POST', `/applications/${applicationId}/reflection`, { text });
}

// ── Documents ───────────────────────────────────────────────────────────────

export type DocumentKind = 'hipaa' | 'parent_consent' | 'vaccination';

export interface MyDocuments {
  documents: { kind: DocumentKind; signed_at: string }[];
  hipaa_signed: boolean;
  parent_consent_signed: boolean;
  vaccination_signed: boolean;
  missing_documents: string[];
}

export function getMyDocuments(): Promise<MyDocuments> {
  return request<MyDocuments>('GET', '/me/documents');
}

/**
 * Record a compliance flag. NOTE: 'vaccination' is derived server-side from
 * the health records below — accepted records write it, a rejection or a
 * deletion removes it again. Don't sign it from the client.
 */
export function signDocument(kind: DocumentKind): Promise<MyDocuments> {
  return request<MyDocuments>('POST', '/me/documents', { kind });
}

// ── Health records ──────────────────────────────────────────────────────────
// The file bytes never pass through our API: we ask it for a short-lived
// upload URL, PUT the file straight to Google Drive, then hand the resulting
// file id back for the server to verify. Uploading is not clearing — every
// record lands `pending` until an admin reviews it.

export type HealthUploadStatus = 'pending' | 'accepted' | 'rejected';

export interface HealthUploadRecord {
  requirement_id: string;
  file_name: string;
  size_bytes: number;
  mime_type: string;
  status: HealthUploadStatus;
  /** Why it was rejected — the student has to see this to fix it. */
  review_note: string | null;
  uploaded_at: string;
  reviewed_at: string | null;
}

export interface HealthRequirementStatus {
  id: string;
  name: string;
  group: string;
  upload: HealthUploadRecord | null;
}

export interface HealthStatus {
  requirements: HealthRequirementStatus[];
  accepted_count: number;
  total_count: number;
  all_accepted: boolean;
  max_bytes: number;
  /** MIME types the server will accept — don't hardcode a list next to this. */
  accepted_types: string[];
}

export interface HealthUploadTicket {
  upload_url: string;
  folder_id: string;
}

/** The whole checklist: what's required, and where each record stands. */
export function getHealthStatus(): Promise<HealthStatus> {
  return request<HealthStatus>('GET', '/me/health');
}

/** Step 1: a short-lived URL the client (not this server) sends the bytes to. */
export function createHealthUploadTicket(
  requirementId: string,
  fileName: string,
  mimeType: string,
): Promise<HealthUploadTicket> {
  return request<HealthUploadTicket>(
    'POST',
    `/me/health/${encodeURIComponent(requirementId)}/upload-ticket`,
    { file_name: fileName, mime_type: mimeType },
  );
}

/**
 * Step 2: PUT the bytes straight to Google and return the new file's id.
 *
 * Deliberately a bare `fetch`, NOT `request()`: this URL is Google's, so it
 * must not get our base URL or our Authorization header. The picker hands
 * back a local file uri, and fetching that uri is how React Native turns it
 * into a Blob we can send.
 */
export async function uploadFileToDrive(
  uploadUrl: string,
  file: { uri: string; mimeType: string },
): Promise<string> {
  let blob: Blob;
  try {
    const local = await fetch(file.uri);
    blob = await local.blob();
  } catch {
    throw new ApiError(0, "Couldn't read that file from your device.");
  }

  const resp = await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.mimeType },
    body: blob,
  });
  const text = await resp.text();
  if (!resp.ok) {
    throw new ApiError(resp.status, `The upload didn't finish (${resp.status}). Try again.`);
  }
  let fileId: string | undefined;
  try {
    fileId = (JSON.parse(text) as { id?: string })?.id;
  } catch {
    // Not JSON — fall through to the same error as a missing id.
  }
  if (!fileId) {
    throw new ApiError(resp.status, 'The upload finished but no file id came back. Try again.');
  }
  return fileId;
}

/** Step 3: hand the file id back; the server verifies it before recording. */
export function confirmHealthUpload(
  requirementId: string,
  fileId: string,
): Promise<HealthUploadRecord> {
  return request<HealthUploadRecord>(
    'POST',
    `/me/health/${encodeURIComponent(requirementId)}/confirm`,
    { file_id: fileId },
  );
}

/** Remove a record entirely (the file is deleted from Drive too). */
export function deleteHealthUpload(requirementId: string): Promise<void> {
  return request<void>('DELETE', `/me/health/${encodeURIComponent(requirementId)}`);
}

// ── Mentors & questions ─────────────────────────────────────────────────────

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

// ── Mentor portal (the logged-in mentor's own data) ─────────────────────────
// Mirrors website/src/lib/api.ts's mentor-portal section. Mobile currently
// only has the "My Shifts" home screen — these types/functions are the ones
// that screen needs, not the full set the website portal uses.

export interface MentorMe {
  external_id: string;
  full_name: string;
  role_title: string;
  email: string | null;
  default_practice: string | null;
  default_location: string | null;
}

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
  requested_dates: string[];
  reflection: string | null;
  hours_earned: number | null;
  hours_verified: boolean;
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

export interface Question {
  id: number;
  text: string;
  asked_at: string;
  answer: string | null;
  answered_at: string | null;
  answered_by: string | null;
  mentor_slug: string | null;
  mentor_name: string | null;
  /** Present on the admin listing only. */
  student_name?: string | null;
  student_school?: string | null;
}

export function askQuestion(mentorSlug: string, text: string): Promise<Question> {
  return request<Question>('POST', '/questions', { mentor_id: mentorSlug, text });
}

export function getMyQuestions(): Promise<Question[]> {
  return request<Question[]>('GET', '/me/questions');
}

/** The signed-in mentor's inbox (mentor accounts only). */
export function getMentorInbox(): Promise<Question[]> {
  return request<Question[]>('GET', '/mentor/questions');
}

// ── AI Advisor ──────────────────────────────────────────────────────────────
// Stateless: the server holds no conversation memory, so every call resends
// the transcript so far as `history`. The server trims to its own last-N
// turns regardless of what's sent — don't pre-trim client-side.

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

// ── Admin portal (requires an admin account) ────────────────────────────────
// Mirrors website/src/lib/api.ts — same endpoints, same shapes.

export function getSites(): Promise<ApiSite[]> {
  return request<ApiSite[]>('GET', '/sites');
}

export interface AdminApplication {
  id: number;
  status: string; // pending | approved | awaiting_consent | declined | canceled | missed | completed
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

/** Approve consumes a spot; a full shift returns 409. */
export function reviewApplication(
  id: number,
  action: 'approve' | 'decline' | 'confirm' | 'missed',
): Promise<AdminApplication> {
  return request<AdminApplication>('PATCH', `/applications/${id}`, { action });
}

/** Send (or resend) the consent packet for a parked placement. */
export function adminSendPacket(id: number): Promise<AdminApplication> {
  return request<AdminApplication>('POST', `/applications/${id}/send-packet`);
}

export interface AdminHealthUpload {
  id: number;
  student_id: number;
  student_name: string;
  requirement_id: string;
  requirement_name: string;
  file_name: string;
  size_bytes: number;
  mime_type: string;
  status: string; // pending | accepted | rejected
  review_note: string | null;
  uploaded_at: string;
  reviewed_at: string | null;
  /** A Drive link the reviewer opens under their own Workspace login. */
  view_url: string;
}

export function getAdminHealthQueue(pendingOnly = true): Promise<AdminHealthUpload[]> {
  return request<AdminHealthUpload[]>('GET', `/admin/health?pending_only=${pendingOnly}`);
}

/** Accept or reject one record. A rejection without a note is a 422. */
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

export function getAdminQuestions(): Promise<Question[]> {
  return request<Question[]>('GET', '/admin/questions');
}

export function answerQuestion(id: number, text: string): Promise<Question> {
  return request<Question>('POST', `/questions/${id}/answer`, { text });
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

export interface AdminShiftCreate {
  site_id?: string; // site slug — the current model
  available_from?: string;
  available_until?: string;
  experience: string;
  spots?: number;
}

export function adminPostShift(fields: AdminShiftCreate): Promise<ApiShift> {
  return request<ApiShift>('POST', '/shifts', fields);
}

export function adminDeleteShift(slug: string): Promise<{ slug: string; canceled_bookings: number }> {
  return request('DELETE', `/shifts/${slug}`);
}
