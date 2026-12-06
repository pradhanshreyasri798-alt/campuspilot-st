# CampusPilot AI

CampusPilot AI turns syllabus material into practical study plans, supports quick AI quizzes and flashcards, and includes a Cram Mode to reprioritize a plan. It uses Next.js App Router, TypeScript, Tailwind CSS, SQLite, JWT cookies, and Google Gemini 2.5 Flash with offline fallback generation.

## Run locally

- Install Node.js 20+ and run `npm install`.
- Copy `.env.example` to `.env.local` and set a random `JWT_SECRET` (at least 32 characters).
- Add `GEMINI_API_KEY` from Google AI Studio for live AI; the app works without it using local demo generation.
- Run `npm run dev`, then open `http://localhost:3000`.

A one-click judge demo login is available on the sign-in page. SQLite data is stored in `data/campuspilot.sqlite` locally.

## Deploying to Vercel

Set `JWT_SECRET` and optionally `GEMINI_API_KEY` in Vercel project environment variables. `better-sqlite3` is bundled for Node.js route handlers. Important: Vercel's `/tmp` filesystem is ephemeral and serverless instances do not share SQLite files. This is a hackathon/demo deployment only; use a hosted database adapter for durable production data.
