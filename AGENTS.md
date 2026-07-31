# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code.

# website/ (the SPA)

- Pre-commit hook runs typecheck + build + the answer-key bundle check
  (`website/scripts/check-bundle.mjs`). A commit that fails any of them
  cannot land. Bypass (`--no-verify`) only for true emergencies, and say so
  in the message.
- The exam answer key must never ship to the client: the authored bank in
  `website/src/lib/assessment.ts` uses options[0]-is-correct, so ANY bank
  content in the bundle is a leak. The bundle check greps content strings —
  identifier greps are useless after minification.
- Manual test path: `website/SMOKE.md`. The mentor portal is demo-only
  (seed personas, no backend) — see the note in SMOKE.md.

## New checks must be proven to fail

Any new test, guard, or verification script: plant the failure it exists to
catch, confirm it fires, then revert. A check that has only ever been observed
passing has not been verified — it may be incapable of failing. (Identifier
greps in the minified bundle "verified" the answer key was absent while being
incapable of detecting it.)
