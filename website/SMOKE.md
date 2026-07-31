# Manual smoke path

Run before merging risky frontend changes (there is no automated UI test
suite; the pre-commit hook only typechecks and builds). Both servers local:
`uvicorn main:app --reload` in the backend, `npm run dev` here. Use a fresh
incognito window — old localStorage muddies what's real.

Rule: switch roles by logging out in ONE browser window. Never run student
and admin simultaneously in two tabs — they share the session token.

## The path (~10 min)

1. **Signup** — `/signup`, new email, 8+ char password, pick a grade, set a
   DOB (try an under-13 date first: friendly error). → lands on `/account`
   showing live name/eligibility from the backend.
2. **Academy** — Learn → open module 1 → quick check (options must NOT have
   the answer first every time) → finishing the check marks the module
   complete automatically (card says "Module 1 complete!"). Complete all 9.
3. **Exam** — module m10 → Begin. Answer a few, REFRESH the page: same
   attempt, answers intact, clock still running. Finish and submit → score,
   per-module bars, certificate serial on a pass.
4. **Documents** — Explore → open a shift → requirements show missing
   documents → Agreements: upload PDFs (HIPAA + consent) → Health: upload
   checklist (vaccination signs on the last item).
5. **Apply** — back to the shift → Apply Now → short answers → submit →
   "Application Sent!". My Applications shows it pending.
6. **Admin** — log out → log in `admin@shadow360.app` (lands on `/admin`).
   Applications desk shows the student (Certified tag) → Approve. A minor
   without a currently-valid parent consent parks under "Approved — awaiting
   parent consent" (amber) instead of Decided — that's correct, not a bug.
   The desk's "Consent gaps" panel at the bottom must be visible (green
   "No gaps" card is the healthy state). Pipeline shows the student with
   modules 9/9. Post a Slot → new shift appears.
7. **Back as student** — notification bell lit, My Applications shows
   Approved (or "Approved — waiting on parent consent" for a parked minor —
   a state with no button, by design), Schedule shows the upcoming shift →
   check in → reflection → Portfolio shows the shift pending verification.
8. **Past shift** (optional) — open a direct link to a shift dated in the
   past: the detail page must say "This shift has already taken place" with
   no Apply button, and it must be absent from Explore.

## What "broken" looks like

- "Is the backend running on :8000?" → backend down or CORS origin missing
- Empty Explore/Academy → backend up but unseeded (`python seed_all.py`)
- Sidebar shows "Loading…" forever → /me failing: token/ver mismatch or 401
