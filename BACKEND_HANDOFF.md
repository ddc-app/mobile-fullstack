# shadow360 — Backend Handoff & Spec

> Context handoff from the frontend build. Copy this file into the **backend** repo
> (root, or `docs/`). At the start of a Claude Code session there, say
> *"read BACKEND_HANDOFF.md"* — or add a one-line `CLAUDE.md` pointing to it so it
> loads automatically. This is the single source of truth for what the backend must do.

---

## 1. What shadow360 is

A healthcare **career-exploration platform for students**. The core mechanic is a funnel:

**Learn → Demonstrate Readiness → Unlock Shadowing.**

1. **Learn** — a 9-module "Readiness Academy" (HIPAA, professionalism, safety, ethics, etc.), each with an ungraded quick check.
2. **Demonstrate Readiness** — a timed, randomized **50-question assessment**; passing (≥85%) earns a **Readiness Certificate** + "Shadow360 Ready" badge.
3. **Unlock Shadowing** — certified students can **apply to real shadowing shifts** at partner practices (the launch partner is Digestive Disease Care / DDC on Long Island, NY).

Domain: **shadow360.app** (bought, not yet deployed; target host Vercel).

## 2. Current state (what already exists)

- **Website** — a **Vite + React + TypeScript SPA** (Tailwind v4, React Router `BrowserRouter`), in the `website/` folder of the frontend repo (`github.com/ddc-app/mobile`). Fully built: landing page, the 9 Academy modules with rich lessons, the assessment, the Explore/shifts flow, mentors, profile, admin mock screens.
- **Native app** — an Expo/React Native UI prototype in `src/app/` of the same repo, behind the website in feature completeness.
- **No backend yet.** Everything is **client-side only**. All "persistence" is browser `localStorage`, and all content (including the assessment answer key) ships inside the JS bundle.

**The backend replaces the localStorage layer and the bundled content/answer-key with real, trustworthy services.**

## 3. Why the backend exists (integrity gaps to close)

These are fine for a demo but are the backend's whole reason to exist. Each is trivially cheatable today from browser DevTools:

- **The assessment answer key ships to the browser.** `assessment.ts` bundles all 54 questions *with* correct answers. → Questions move to the DB; the API serves them **without answers**; scoring happens **server-side**.
- **The exam timer is client-enforced.** → Server stamps `started_at` / `expires_at` and rejects or clamps late submissions.
- **Progress and the "passed" flag are editable localStorage.** → Module completions and certification become **server records**; the certificate is an immutable row, not a boolean.
- **Eligibility is checked in the UI only.** → The API must **re-validate** modules + certification on every `POST /applications`. Never trust the client gate.
- **Exam randomization is client-side.** → Server draws the 50 questions per attempt and persists the draw (also makes attempts resumable after refresh).
- **All content is hardcoded TypeScript.** → Modules, questions, and shifts move to tables with admin CRUD; the current TS files become **seed data**.

## 4. Frontend contracts the backend must satisfy

The frontend already defines the exact shapes. The three custom hooks / helpers below are the **seams** where API calls will slot in — pages don't touch `localStorage` directly, so swapping storage for `fetch` is localized.

| Frontend today | localStorage key | Becomes |
|---|---|---|
| `useAcademyProgress()` in `website/src/lib/academy.ts` | `shadow360-academy-progress` (`Record<moduleId, boolean>`) | `MODULE_PROGRESS` rows via `POST /academy/modules/:id/complete` |
| `saveResult()` / `loadResult()` in `website/src/lib/assessment.ts` | `shadow360-assessment-result` | `ASSESSMENT_ATTEMPT` history + immutable `CERTIFICATE` |
| `useShiftPrefs()` in `website/src/lib/shifts.ts` | `shadow360-shift-prefs` (`{days: DayCode[], blocks: TimeBlockId[]}`) | `STUDENT_PROFILE.availability` via `PUT /me/availability` |
| `useEligibility()` in `website/src/pages/Explore.tsx` | *(computed client-side)* | Server-computed on `GET /me`; re-checked on every application |

**Key rules encoded in the frontend (preserve these):**

- **Modules:** IDs are `m1`…`m9` (teaching) + `m10` (the assessment/certification screen, flagged `assessment: true`). Eligibility = *all of m1–m9 complete* **AND** *assessment passed*.
- **Assessment:** `EXAM_SIZE = 50`, drawn from a **54-question bank**, `EXAM_MINUTES = 60`, `PASS_PCT = 85`. Authoring convention in the bank: **`options[0]` is always the correct answer**; the builder shuffles option order at runtime. Bank questions carry `module` (`m1`–`m9`), optional `situation` (scenario), `question`, `options`, `explanation`.
- **Result is sticky:** once `passed` is true, a lower retake score must **not** revoke it (see `saveResult()`). Certification, once earned, persists.
- **Shifts** (`website/src/lib/shifts.ts`): three tiers — `intro` (4h), `standard` (8h), `longitudinal` (3–5 visits / 24–40h). Schedule vocabulary: days `Mon`–`Sat`, time blocks `morning` (8–12) / `afternoon` (1–5) / `full` (8–5). A shift is **recommended** when it matches the student's preferred days AND blocks (`matchesPrefs`). Requirements checklist: modules + assessment (auto-checked live) plus HIPAA agreement, parent consent (if under 18), vaccination (if applicable), dress code, closed-toe shoes, photo ID.

## 5. Data model

```mermaid
erDiagram
  USER ||--o| STUDENT_PROFILE : has
  USER ||--o{ MODULE_PROGRESS : completes
  USER ||--o{ ASSESSMENT_ATTEMPT : takes
  USER ||--o| CERTIFICATE : earns
  USER ||--o{ APPLICATION : submits
  USER ||--o{ DOCUMENT : signs
  PRACTICE ||--o{ LOCATION : operates
  PRACTICE ||--o{ MENTOR : employs
  LOCATION ||--o{ SHIFT : hosts
  MENTOR ||--o{ SHIFT : leads
  SHIFT ||--o{ APPLICATION : receives
  APPLICATION ||--o| HOURS_LOG : produces
  APPLICATION ||--o| REFLECTION : produces
  ASSESSMENT_ATTEMPT ||--o{ ATTEMPT_ANSWER : contains
  QUESTION ||--o{ ATTEMPT_ANSWER : referenced_by

  USER { uuid id PK; string email; string role "student|mentor|admin"; string name }
  STUDENT_PROFILE { uuid user_id FK; string school; date dob "drives parent-consent"; json availability }
  MODULE_PROGRESS { uuid user_id FK; string module_id "m1..m9"; timestamp completed_at }
  QUESTION { uuid id PK; string module_id; text question; json options; int correct_index "never sent to clients"; text explanation; bool active }
  ASSESSMENT_ATTEMPT { uuid id PK; uuid user_id FK; json question_ids "server draw"; timestamp started_at; timestamp expires_at; int score_pct; bool passed; json per_module_breakdown }
  CERTIFICATE { uuid id PK; uuid user_id FK; uuid attempt_id FK; timestamp issued_at; string serial }
  SHIFT { uuid id PK; uuid location_id FK; uuid mentor_id FK; string tier; string day_of_week; string time_block; date date; int spots; text about; string status "open|full|closed" }
  APPLICATION { uuid id PK; uuid user_id FK; uuid shift_id FK; string status "pending|approved|declined|completed"; timestamp applied_at }
  HOURS_LOG { uuid application_id FK; numeric hours; uuid verified_by; timestamp verified_at }
  DOCUMENT { uuid id PK; uuid user_id FK; string kind "hipaa|parent_consent|vaccination"; string file_url; timestamp signed_at }
```

## 6. API surface (sketch)

| Area | Endpoint | Notes |
|---|---|---|
| Auth | `POST /auth/signup`, `POST /auth/login` | Role on the user (student/mentor/admin). |
| Auth | `GET /me` | Profile + **server-computed eligibility** (modules done, certified). |
| Academy | `GET /academy/modules` | Lesson content + quick-check questions (quick checks are low-stakes; shipping their answers is fine). |
| Academy | `POST /academy/modules/:id/complete` | Idempotent write to `MODULE_PROGRESS`. |
| Assessment | `POST /assessment/attempts` | Server draws 50 questions (no answers), stamps `expires_at = now + 60m`, returns attempt + questions. |
| Assessment | `PATCH /assessment/attempts/:id/answers` | Autosave → refresh-proof. |
| Assessment | `POST /assessment/attempts/:id/submit` | Server scores, enforces deadline, writes breakdown; at ≥85% issues `CERTIFICATE` + flips eligibility. |
| Shifts | `GET /shifts?day=&block=&tier=` | Filters mirror Explore UI; recommendation = filter by saved availability. |
| Shifts | `PUT /me/availability` | Replaces `shadow360-shift-prefs`. |
| Shifts | `POST /shifts/:id/applications` | **Re-checks eligibility + documents server-side**; decrement spots on approval, not application. |
| Post-shift | `POST /applications/:id/reflection` | Student reflection. |
| Post-shift | `POST /applications/:id/verify-hours` | Mentor/admin only → verified `HOURS_LOG` (feeds the portfolio). |
| Admin | `POST /shifts`, `PATCH /applications/:id` | Post slots, approve/decline (matches existing admin mock screens). |
| Admin | `GET /admin/pipeline` | Students by hours, interests, status. |

## 7. Assessment + application flow (server-side)

```mermaid
sequenceDiagram
  participant S as Student (SPA)
  participant A as API
  participant D as DB
  S->>A: POST /assessment/attempts
  A->>D: draw 50 questions, store attempt with expires_at
  A-->>S: attempt id + questions (no answer key)
  loop during exam
    S->>A: PATCH answers (autosave)
  end
  S->>A: POST submit
  A->>D: check deadline, score against answer key
  alt score >= 85%
    A->>D: issue CERTIFICATE, mark certified
  end
  A-->>S: score, pass/fail, per-module breakdown
  S->>A: POST /shifts/:id/applications
  A->>D: re-verify certification + documents
  A-->>S: application pending review
  Note over A,D: Admin approves → spots decrement → shift day → mentor verifies hours
```

## 8. Seed content (lives in the frontend repo)

Migrate these TS files into DB tables; they are the initial seed data:

- **`website/src/lib/academy.ts`** — the 9 module lessons (`ACADEMY_MODULES`) + their quick-check quizzes.
- **`website/src/lib/assessment.ts`** — the 54-question `ASSESSMENT_BANK` (**strip `options[0]`-is-correct convention into an explicit `correct_index` when seeding**), plus `EXAM_SIZE`/`EXAM_MINUTES`/`PASS_PCT`.
- **`website/src/lib/shifts.ts`** — `EXPERIENCES` (tiers), `SHIFTS` (placeholder shifts, DDC locations), `STATIC_REQUIREMENTS`, schedule vocabulary. **Shifts are placeholders** — the client is sending real ones later.

## 9. Stack & deployment (decided)

- **API:** FastAPI + SQLAlchemy 2.0 + Uvicorn (already scaffolded in this repo).
- **Database:** Render managed **PostgreSQL**.
- **Container:** **Docker** — the API ships as a `Dockerfile` image.
- **Hosting:** **Render** (Scale plan) Web Service, built from this repo's Dockerfile. The frontend is separate on **Vercel** (`shadow360.app`) and calls this API.

Render specifics to get right:
- **Bind to `0.0.0.0:$PORT`.** Render injects `$PORT`; `main.py` currently hardcodes `8000` — read it from the env instead.
- **`DATABASE_URL`** comes from the Render Postgres addon. Render hands out a `postgres://…` URL, but SQLAlchemy/psycopg wants `postgresql+psycopg://…` — rewrite the scheme at startup (common gotcha).
- **Health check:** Render pings a path; the existing `GET /` works.
- **Migrations:** use **Alembic**, not `Base.metadata.create_all`, in production; run migrations on deploy.
- **CORS:** allow `https://shadow360.app`, Vercel preview URLs, and `http://localhost:5173` (Vite dev).
- **Secrets** (`DATABASE_URL`, JWT secret, etc.) live in Render env vars, never committed.
- A **`render.yaml`** blueprint can declare the web service + Postgres together for reproducible setup.
- **Auth:** sessions or JWT; role on the user.
- The `.app` TLD forces HTTPS (Render and Vercel both provide free TLS).

## 10. Build order (recommended)

1. **Auth + `GET /me`** — identity and server-computed eligibility.
2. **Assessment service** — the trust anchor everything downstream depends on (attempts, autosave, server scoring, certificate issuance).
3. **Academy progress** — module completion records.
4. **Shifts + applications** — listing, availability, gated apply with server-side re-validation.
5. **Post-shift** — reflections, mentor hours verification, documents/compliance.
6. **Admin** — shift CRUD, application review, pipeline.

## 11. To pull exact shapes, read these frontend files

If you clone the frontend repo next to the backend, point Claude at these for precise types/enums:
`website/src/lib/academy.ts`, `website/src/lib/assessment.ts`, `website/src/lib/shifts.ts`, `website/src/pages/Explore.tsx` (the `useEligibility` gate), `website/src/pages/Assessment.tsx` (exam/result behavior).

---
*Full interactive version (diagrams, client-side map, migration table) was also published as a Claude artifact during the frontend build — ask the frontend owner for the link if you want the rendered view.*
