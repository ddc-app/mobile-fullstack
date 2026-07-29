/**
 * Minimal client for the shadow360 backend.
 *
 * Base URL comes from VITE_API_URL (see .env.local); defaults to the local dev
 * server so it works out of the box. The JWT from login/signup is kept in
 * localStorage and attached to every request.
 */
const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:8000';

const TOKEN_KEY = 'shadow360-token';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}
export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const resp = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const text = await resp.text();
  const data = text ? JSON.parse(text) : null;
  if (!resp.ok) {
    const detail = data?.detail ?? data?.message ?? `Request failed (${resp.status})`;
    throw new ApiError(resp.status, typeof detail === 'string' ? detail : JSON.stringify(detail));
  }
  return data as T;
}

// --- Auth ---

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface SignupPayload {
  email: string;
  password: string;
  full_name: string;
  school_name: string;
  education_level: 'high_school' | 'undergraduate';
  grade_or_year: number;
  dob?: string;
}

export function signup(payload: SignupPayload): Promise<TokenResponse> {
  return request<TokenResponse>('POST', '/auth/signup', payload);
}

export function login(email: string, password: string): Promise<TokenResponse> {
  return request<TokenResponse>('POST', '/auth/login', { email, password });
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

export interface Me {
  user: { id: number; email: string; full_name: string; role: string };
  eligibility: Eligibility;
  availability: { days: string[]; blocks: string[] };
}

export function getMe(): Promise<Me> {
  return request<Me>('GET', '/me');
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
