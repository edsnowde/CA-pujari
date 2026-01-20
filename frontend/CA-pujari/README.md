# Florix — Trading Education Site (Shobha Pujari)

## Project Summary
- **Description:** A Next.js (App Router) TypeScript website built as a trading-education site for "Shobha Pujari" — a Chartered Accountant and trading educator. It provides pages for courses, webinars, community, contact, and more, plus a collection of UI components and utilities.
- **Key pages:** home, about, community, contact, courses, webinars (located under the `app/` folder).
- **Main features:** responsive UI, Tailwind CSS, Radix UI components, Vercel analytics, and a number of reusable React UI components in the `components/` and `components/ui/` folders.

## Tech stack
# CA-Pujari — Frontend (Next.js)

Simple, focused README for development and local testing of the frontend.

## Overview
- This folder contains the Next.js frontend for the CA-Pujari site (App Router, TypeScript). Pages live under `app/` and reusable UI components are in `components/`.

## What this repo expects
- A running backend API (FastAPI) at the project's `backend/` folder.
- A Firebase project configuration for client auth (update `lib/firebase.ts`).

## Prerequisites
- Node.js 18+ or compatible
- pnpm (recommended) or npm

## Quick start (development)
1. Install dependencies

PowerShell
```powershell
pnpm install
```

2. Set up Firebase client config
- Edit `lib/firebase.ts` to include your Firebase project's config values (apiKey, authDomain, etc.).

3. Run development server

PowerShell
```powershell
pnpm dev
```

Open http://localhost:3000

## Running the backend (local)
- The backend is a FastAPI app in `../backend` and should be run separately. Typical steps (PowerShell):

PowerShell
```powershell
cd ..\backend
myenv\Scripts\activate   # activate the provided venv on Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The frontend expects the backend to expose API routes (e.g. `/api/v1/users/profile`).

## Important notes about authentication and users
- Client-side sign-ins (Firebase Web SDK) are implemented in the frontend, but the backend also verifies ID tokens and will create a Firestore `users` document if missing. The backend safeguard lives in `backend/app/dependencies/auth.py`.
- Ensure `backend/credentials/firebase_service_account.json` is present and points to the correct service account when running the backend.

## Admin analytics and a Users list
- An admin analytics page now fetches `courses`, `webinars`, `registrations`, and `users` from Firestore and shows a simple Users section listing name, email, role, and created_at. See `app/admin/analytics/page.tsx`.

## Where to look
- Pages: `app/`
- Components: `components/` and `components/ui/`
- Firebase init: `lib/firebase.ts`
- API helper: `lib/api.ts`
- Admin pages: `app/admin/` (analytics and admin home)

## Troubleshooting
- If you see unresolved Git merge markers (`<<<<<<<`, `=======`, `>>>>>>>`) run:

PowerShell
```powershell
git diff --name-only --diff-filter=U
```

- Fix conflicted files, then `git add` and `git commit`.

## Next steps I can help with
- Update `lib/firebase.ts` with your Firebase config
- Start the backend and frontend dev servers and verify end-to-end auth and user creation
- Resolve any merge conflicts found in the repo

If you want me to update any additional README (for the backend) or include deployment notes, say so and I will add them.
