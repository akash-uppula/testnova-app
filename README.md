# TestNova student app

Next.js (App Router, TypeScript, Tailwind) with route handlers as the backend, Prisma and SQLite.
Built so far: M01 onboarding and diagnostic, M02 Today, M03 syllabus, and first versions of own tests, mock tests, revision and exam comparison.

## Run

```
npm install
copy .env.example .env
npm run db:setup
npm run dev
```

Open http://localhost:3000. Demo accounts, both with password `demo-pass-123`:

- `asha@demo.testnova.local` (has one sample revision topic)
- `ravi@demo.testnova.local`

`npm test` builds the app and runs all tests against a separate `prisma/test.db`.
`npm run test:unit` skips the build and the HTTP tests.
`npm run db:migrate` creates a migration after you edit `prisma/schema.prisma`.

## Layout

| Path | Purpose |
| --- | --- |
| `src/app/api/v1` | Thin route handlers: check the session, validate, call a service |
| `src/server` | Services and database access. Every query is scoped to the signed-in user |
| `src/lib` | Pure rules (scoring, task order, syllabus mapping), API types, the one API client |
| `src/components` | Screens and shared UI |
| `prisma/seed-data.ts` | Demo syllabus, questions and accounts |

## API

Routes are under `/api/v1/student` and need a session cookie from `/api/v1/auth/login` or `/signup`.

| Route | Notes |
| --- | --- |
| `GET, PATCH /settings` | Goal. The first PATCH must be complete |
| `GET /home` | Ordered tasks, snoozed tasks, optional practice |
| `POST /tasks`, `PATCH /tasks/{id}` | Add or change a study task |
| `POST /tasks/{id}/complete`, `/snooze` | Completing is safe to repeat |
| `GET /syllabus` | `exam_id`, `paper_id`, `version_id` are optional |
| `PUT /syllabus/{node_id}/done` | Saves one topic only |
| `GET /topics/{node_id}` | Topic overview and progress |
| `POST /tests` | `kind` is `diagnostic`, `practice` or `mock`. Never repeats a question |
| `GET /tests/options`, `POST /tests/preview` | Topics and unseen question counts for the test builder |
| `GET /revision/due`, `POST /revision/reviews`, `POST /revision/{id}/snooze` | Spaced revision |
| `GET /overlap` | Compares the main exam with a second one |
| `GET /tests/{id}`, `POST .../answer`, `POST .../submit`, `GET .../result` | Keys are returned only after submit |

Errors look like `{"error":{"code":"...","message":"..."}}`.

## Email

Confirmation and password reset emails need `SMTP_URL`, `MAIL_FROM` and `APP_URL` in `.env`.
Without them, `npm run dev` shows the link on screen. A production build sends nothing and logs an error.

## Known limits

- The questions are demo questions written for this app. They are not from the TestNova question bank and are not past questions.
- Some topics have no questions yet. A question is never repeated for a learner, so the supply runs out.
- The syllabus headings follow the official documents. The topics under them, the exam comparison and the Telugu and Hindi text need review by a subject expert.
- Accounts and progress are in this app's own SQLite database. The existing TestNova login and database are not connected.
- Own tests, mock tests, revision and the comparison are first versions of M08, M09, M11 and M04, not the full modules.
- Quotes from the official syllabus stay in English.
