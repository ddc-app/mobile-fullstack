# shadow360

**Healthcare career exploration and physician shadowing for high school students.**

shadow360 takes students from "I think I'm interested in medicine" to standing in a real clinical setting. Students work through a nine-module Academy covering healthcare careers, privacy, professionalism, and safety, then pass a timed 50-question Readiness Assessment to earn their Readiness Certificate and unlock shadowing eligibility at our partner locations across Long Island and beyond.

Built to open doors that are usually closed to students without connections in medicine.

- 🌐 **Website:** [shadow360.app](https://shadow360.app)
- 📱 **iOS app:** [Download on the App Store](https://apps.apple.com/app/id6807460128)

## About this repo

shadow360 is a full-stack product: a native iOS app, a web app, and a FastAPI backend, shipped to real users on the App Store and at shadow360.app.

| Path | What it is |
|------|------------|
| `src/` | Native iOS app (Expo / React Native, file-based routing via Expo Router) |
| `website/` | Web app (React 19 + Vite + TypeScript, deployed to shadow360.app) |
| `assets/` | Shared images, videos, and logos |

## Features

- **Academy:** nine learning modules on healthcare careers, HIPAA and patient privacy, professionalism, and clinical etiquette
- **Readiness Assessment:** a timed, randomized 50-question exam (85% to pass) that gates shadowing eligibility
- **Shadowing applications:** students apply to shadow at partner locations, with parent consent and agreements built into the flow
- **Mentor portal:** tools for the physicians and staff who host students
- **Career explorer:** browse healthcare career paths, from physician specialties to allied health
- **Student ambassadors and testimonials:** real students sharing their experience, in their own words
- **Admin dashboard:** program management for the shadow360 team

## Tech stack

- **Mobile:** Expo SDK 54, React Native 0.81, Expo Router, NativeWind
- **Web:** React 19, TypeScript, Vite, React Router 7, Tailwind CSS
- **Backend:** FastAPI + PostgreSQL, deployed on Render
- **Releases:** EAS Build → TestFlight → App Store; website deployed via Vercel

## Running locally

**Website**

```bash
cd website
npm install
npm run dev
```

**Mobile app**

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go, or press `i` for the iOS simulator.
