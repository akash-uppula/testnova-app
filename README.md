# TestNova student app

Next.js (App Router, TypeScript, Tailwind) with route handlers as the backend, Prisma and SQLite.
Built so far: M01 onboarding and diagnostic, M02 Today, M03 syllabus.

## Run

```
npm install
copy .env.example .env
npm run db:setup
npm run dev
```

Open http://localhost:3000. Demo accounts, both with password `demo-pass-123`:

- `asha@demo.testnova.local` (has one sample revision task)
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
| `POST /tests` | `{"kind":"diagnostic"}` starts or resumes the quiz |
| `GET /tests/{id}`, `POST .../answer`, `POST .../submit`, `GET .../result` | Keys are returned only after submit |

Errors look like `{"error":{"code":"...","message":"..."}}`.

## Known limits

- All syllabus and question content is demo data and needs review by a subject expert.
- Due revision is a labelled sample until M11 exists.
- The topic page is a small part of M06: no notes, materials or topic practice yet.
- Telugu and Hindi cover topic names and some questions. Buttons and menus are in English.
- Sign-in has no password reset, email verification or rate limiting.
