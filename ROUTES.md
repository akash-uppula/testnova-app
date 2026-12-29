# TestNova Routes

Short reference of every page and API route in `testnova-app` (M01–M03, with first versions of tests, revision and comparison).

## Page Routes

| Route | Access | What it contains |
| --- | --- | --- |
| `/` | Public | Redirects to `/today`. |
| `/login` | Public | Sign-in form (`AuthForm`). Redirects to `/today` if already signed in. |
| `/signup` | Public | Account creation form (`AuthForm`). Redirects to `/today` if already signed in. |
| `/forgot-password` | Public | Request a password reset link by email. |
| `/reset-password` | Public | Choose a new password using a one-time reset token. |
| `/verify-email` | Public | Verifies a learner's email address using the sign-up verification token. |
| `/onboarding` | Signed-in | **M01** goal setup (primary/secondary exam, level, language, daily hours) and prompt to start or skip the starting quiz. |
| `/today` | Onboarded | **M02** Today dashboard: first action card, due revision, unfinished tests, planned study, snooze, time-limit filter (30/15/5 min), and topic picker. |
| `/syllabus` | Onboarded | **M03** Unified syllabus: exam/paper/version selectors, searchable topic tree, per-topic studied checkboxes, reviewed leaf counts, and version-change flags. |
| `/topics/[node_id]` | Onboarded | Topic detail page: breadcrumbs, overview, official source reference, studied vs. tested counts, and Mark studied / Finish session buttons. |
| `/tests` | Onboarded | Unfinished tests, mock test, and a builder for own tests. |
| `/tests/[id]` | Onboarded | Test runner with timer, question palette, mark for review and submit summary, then the result. |
| `/revision` | Onboarded | Recall a due topic, see its notes, and say whether it was remembered. |
| `/compare` | Onboarded | Topics shared between the main exam and a second exam. |
| `/diagnostic/[id]` | Onboarded | Starting quiz runner (auto-saves choices, no early key reveal) and post-submit result view (score, topic counts, unknown topics, explanations, suggested first task). |
| `/settings` | Onboarded | Edit saved exam goal, language, level, and daily hours; view result or start/resume the starting quiz. |

## API Routes

### Auth (`/api/v1/auth`)

| Method & Route | What it does |
| --- | --- |
| `POST /api/v1/auth/login` | Verifies email/password (with 5-attempt lockout) and sets the HTTP-only session cookie. |
| `POST /api/v1/auth/signup` | Creates a new user account, generates an email verification token, and signs the user in. |
| `POST /api/v1/auth/logout` | Deletes the active session in SQLite and clears the session cookie. |
| `POST /api/v1/auth/forgot-password` | Creates a one-time password reset token for the given email. |
| `POST /api/v1/auth/reset-password` | Validates the reset token, updates the password, clears lockout, and revokes old sessions. |
| `POST /api/v1/auth/verify-email` | Validates the email verification token and marks the user's email verified. |
| `POST /api/v1/auth/resend-verification` | Emails a new confirmation link to the signed-in user, at most once a minute. |

### Student (`/api/v1/student`)

All routes below require a valid session cookie and scope every query to the signed-in user.

| Method & Route | What it does |
| --- | --- |
| `GET /api/v1/student/settings` | Returns onboarding status, saved settings, diagnostic state, starter task, and available exams. |
| `PATCH /api/v1/student/settings` | Saves or updates goal settings (or marks diagnostic skipped) and ensures a starter task exists. |
| `GET /api/v1/student/home` | Returns prioritised pending tasks (attempts, due work, planned study), snoozed tasks, and optional practice. |
| `POST /api/v1/student/tasks` | Adds a planned study task for a chosen leaf topic and duration. |
| `PATCH /api/v1/student/tasks/[id]` | Updates a pending study task's topic and duration. |
| `POST /api/v1/student/tasks/[id]/complete` | Marks a pending task as done (idempotent). |
| `POST /api/v1/student/tasks/[id]/snooze` | Snoozes a pending task until an ISO timestamp, or unsnoozes when `until` is `null`. |
| `GET /api/v1/student/syllabus` | Returns exam/paper/version selectors, localized syllabus tree nodes with change metadata, and reviewed leaf counts. Supports `exam_id`, `paper_id`, `version_id` query params. |
| `PUT /api/v1/student/syllabus/[node_id]/done` | Sets studied state for one leaf topic (never touches siblings) and finishes its pending study tasks when marked done. |
| `GET /api/v1/student/topics/[node_id]` | Returns topic overview, breadcrumbs, official reference, studied/tested counts, and pending tasks. |
| `POST /api/v1/student/tests` | Starts a quiz, own test or mock test (`kind`: `diagnostic`, `practice`, `mock`) from questions the learner has not seen. An open quiz or mock test is returned instead of a new one. |
| `GET /api/v1/student/tests/[id]` | Returns quiz questions and saved choices without answer keys or explanations. |
| `POST /api/v1/student/tests/[id]/answer` | Saves or clears a learner's chosen option for one question while the attempt is in progress. |
| `POST /api/v1/student/tests/[id]/submit` | Submits the quiz once (idempotent), computes scores server-side, and creates a suggested first task for observed gaps. |
| `GET /api/v1/student/tests/[id]/result` | Returns score breakdown, per-topic counts, untested (`unknown`) topics, answer explanations, and suggested task (only after submit). |
| `GET /api/v1/student/tests/options` | Topics, unseen question counts, sources, mock test rules and open tests. |
| `POST /api/v1/student/tests/preview` | How many unseen questions match the chosen topics and sources. |
| `GET /api/v1/student/revision/due` | Overdue, due today, upcoming and snoozed topics. |
| `POST /api/v1/student/revision/reviews` | Saves whether a topic was remembered and sets its next date (safe to repeat). |
| `POST /api/v1/student/revision/[id]/snooze` | Puts a revision topic off until a time, or brings it back. |
| `GET /api/v1/student/overlap` | Versioned syllabus overlap summary, branch rollups, and personal transfer counts (`target_exam_id`, `source_paper`, `target_paper`, `node_id`). |
| `GET /api/v1/student/overlap/evidence` | Versioned mapping rationale, locators, reviewer metadata, and verified matching questions for one target topic. |
| `GET /api/v1/student/overlap/gaps` | Remaining target requirements (unstudied shared, adaptation, target-only, and review-pending topics). |
| `POST /api/v1/student/overlap/plan-preview` | Previews adding selected gap topics to Today (`confirm: false` writes nothing; `confirm: true` adds planned tasks without changing the primary goal). |
