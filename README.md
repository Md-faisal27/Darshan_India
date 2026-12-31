# Darshan

A voice-first heritage travel companion for exploring Indian cities with audio stories, cited Q&A, live 6-language translation, and menu/signboard OCR translation.

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS
- **Backend:** Node.js + Express 5 (`server/`)
- **Database:** MongoDB Atlas (Mongoose) with local JSON fallback for dev
- **Auth:** Email & Password (`scrypt` + signed `HttpOnly` sessions) and Google OAuth 2.0
- **Maps & OCR:** Leaflet / OpenStreetMap (optional Google Maps), Tesseract.js, MyMemory Translation

## Features

- **Cities & Landmarks (`/cities`, `/cities/[slug]`):** Browse heritage sites with category filters, audio previews, and Guide handoff.
- **Guide (`/app/guide`):** Proximity audio stories and grounded, source-cited Q&A with text fallback.
- **Translate (`/app/translate`):** Two-way speech and text translation across 6 languages (`en`, `hi`, `es`, `fr`, `de`, `ja`).
- **Scan (`/app/scan`):** Camera or photo upload to translate food menus and signboards while preserving prices.
- **Account (`/app/account`):** Preferences, issue reporting, data export, and permanent account deletion.
- **Admin Console (`/admin`):** Role-gated management for cities (Indian States/UTs dropdowns), landmarks (interactive map picker), reports, and live analytics.

## Getting Started

```bash
npm install
cp .env.example .env.local
```

Set `MONGODB_URI`, `WAYVOICE_SESSION_SECRET`, and (optional) Google OAuth keys in `.env.local`, then seed the database:

```bash
npm run db:seed
npm run admin:set-password -- admin admin@example.com "YourStrongPassword123!"
npm run dev
```

Open `http://localhost:3000`.

## Scripts

```bash
npm run dev        # Run API + Web in dev mode
npm run build      # Build production Next.js app
npm run start      # Run production API + Web
npm run typecheck  # TypeScript check
npm run lint       # ESLint check
npm test           # Unit tests
npm run test:api   # Live API & RBAC checks
```
