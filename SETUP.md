# Frontend setup — start here

You're working on `website/`, the shadow360 web app (Vite + React + TypeScript
+ Tailwind). You do **not** need Python, Postgres, or Docker: your local app
talks to the already-deployed backend over the network.

## 1. Install (two things)

- **Node 20+** — `brew install node`, or the installer from nodejs.org
- **git** — already on macOS, or `brew install git`

## 2. Clone and run

```bash
git clone https://github.com/ddc-app/mobile.git
cd mobile

# Turn on the pre-commit checks. Git does NOT do this automatically on
# clone, and without it you can commit code that doesn't compile.
git config core.hooksPath .githooks

cd website
npm install
echo "VITE_API_URL=https://shadow360-api.onrender.com" > .env.local
npm run dev
```

Open http://localhost:5173. `.env.local` is gitignored — never commit it.

## 3. Log in

| | |
|---|---|
| Email | `dev.frontend@shadow360.app` |
| Password | `Shadow360-Dev-2026` |

This account is deliberately set up to reach every student screen: email
verified, all 9 modules done, assessment passed (so you're certified), and
compliance documents signed. That means Explore, Apply, Schedule, Portfolio,
Mentors, and Questions all render with real content instead of empty gates.

## 4. Read this before you click things

**You are pointed at the live production backend.** There is no separate dev
server yet. What you see is real data — 41 real mentors, real shifts, real
student records.

- ✅ Safe: browsing, styling, layout, copy, responsive work, dark mode,
  anything visual
- ⚠️ Creates real records: applying to a shift, asking a mentor a question,
  submitting a reflection. Harmless-ish, but it's real rows in a real database
- ❌ You can't reach admin or mentor screens with this account, on purpose.
  That's the guardrail — don't ask for the admin password yet

A separate staging backend is coming. Once it exists you'll change one line in
`.env.local` and can break whatever you like.

## 5. How to work

Short-lived branches off `main`, then a pull request — nobody commits straight
to `main`.

```bash
git checkout -b fix/explore-card-spacing
# ... edit ...
git commit -m "..."     # hooks run here: typecheck, build, two safety checks
git push -u origin fix/explore-card-spacing
```

The pre-commit hook takes ~10 seconds and runs four things: TypeScript
typecheck, a production build, a check that the exam answer key never ships to
the browser, and a token-refresh concurrency test. If it fails, the commit is
blocked — that's the point. Don't use `--no-verify` without saying so.

## 6. The map

```
website/src/
  pages/       one file per screen — most of your work lives here
  components/  shared UI (ui.tsx has Card, Btn, Tag, Av, PageTitle)
  layouts/     the three shells: student app, admin, mentor
  lib/
    api.ts     the ONLY place that talks to the backend. Shared seam —
               coordinate before changing it
    shifts.ts  display vocabulary: days, time blocks, experience tiers
    data.ts    career tracks
  index.css    theme tokens (fonts, colors, dark mode)
```

Styling is Tailwind utility classes inline — there are no component CSS files
to hunt for. Dark mode is `dark:` variants; check both when you change colors.

`website/SMOKE.md` is the manual test path — worth walking once to see the
whole product end to end.

## 7. The mobile app (optional)

`src/` is a second app in this repo: the shadow360 native app (Expo SDK 54,
expo-router, NativeWind). It has its own dependency tree at the repo root,
separate from `website/node_modules`.

```bash
cd ..            # back to the repo root — section 2 left you in website/
npm install      # root deps, separate from website/node_modules
npm run web      # opens in a browser — no simulator or Xcode needed
```

`npm run ios` / `npm run android` need a simulator; `npm run web` doesn't, so
start there. `npx expo-doctor` is the fastest health check if something looks off.

**On a phone, mind the Expo Go version.** Expo Go only ever supports *one* SDK —
the latest — so the copy in the App Store today will refuse this project with
"Project is incompatible with this version of Expo Go". You need the **SDK 54**
client specifically. On Android and on simulators, `npx expo start` can install
the matching older client for you; on a physical iPhone you can't, because iOS
only allows the latest App Store build. If your Expo Go auto-updates, phone
testing stops working until you either move the project forward or switch to a
development build (`npx expo run:ios`), which pins the client to this project
and drops the Expo Go coupling entirely.

**You do not need to set up NativeWind or Tailwind yourself.** The config is
committed — `metro.config.js`, `postcss.config.mjs`, `nativewind-env.d.ts`, and
`src/global.css` — and `npm install` brings down the rest. But two pieces of it
look like clutter and are not, because **both fail silently** if removed:

- **`src/app/_layout.tsx` imports `@/global.css`.** NativeWind only compiles a
  stylesheet that's reachable in the module graph. If nothing imports it, the
  build still succeeds, the bundle still runs, and every `className` quietly
  resolves to no style at all. It was orphaned exactly this way once already.
- **`package.json` pins `lightningcss` to `1.30.1` under `overrides`.** Without
  the pin, NativeWind v5 can't parse `global.css` and the native build dies with
  `failed to deserialize; expected an object-like struct named Specifier`.

NativeWind is on a **v5 pre-release**, deliberately: it's the version built for
Tailwind 4, which is what `website/` uses. That lets both apps eventually share
one set of design tokens instead of two hand-synced ones. The cost is that
occasional breakage is expected — check the NativeWind releases before assuming
it's your code.

Two things bite on a fresh clone:

- `expo-env.d.ts` is gitignored and generated. Until you've run `npm run web`
  (or any `expo start`) once, `npx tsc --noEmit` fails with a missing-CSS-module
  error that has nothing to do with your changes.
- The mobile app currently has **no backend wiring** — no `.env.local`, no API
  calls. It's mid-migration onto the same API the website uses; until that lands,
  don't trust anything it shows you.

## 8. Conventions worth absorbing

- **Never invent data to fill a screen.** If the backend doesn't have it, the
  UI says so plainly ("not online yet") rather than showing plausible
  placeholders. There's history here: fake mentor stats and fake students were
  removed for exactly this reason.
- **The exam answer key must never reach the browser.** A build check enforces
  it; if it ever fails, don't work around it — ask.
- Match the file you're editing: comment density, naming, and idiom vary a
  little between areas, and consistency within a file beats global uniformity.
