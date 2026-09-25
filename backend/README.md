# Baseline API (Django)

REST backend for the Baseline platform: the **Admin** and **Coach** web panels (`apps/web`) and the
**Athlete** app (`apps/mobile`). Django 5.2 LTS + Django REST Framework, JWT auth, OpenAPI docs.

JSON is **camelCase** both ways (it matches `apps/web/src/data/types.ts`); dates are ISO strings and the
clients format them (Jalali calendar, Persian digits).

## Run it

Needs Python 3.11+.

```bash
cd backend
python -m venv .venv
source .venv/bin/activate            # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
cp .env.example .env                 # optional; every setting has a dev default
python manage.py migrate
python manage.py seed_demo           # demo data from the designs (password: baseline-demo)
python manage.py runserver           # http://localhost:8000
```

- API docs (Swagger UI): http://localhost:8000/api/docs/ · OpenAPI schema: `/api/schema/`
- Django admin: http://localhost:8000/django-admin/ (sign in as `sina@baseline.app`)
- Tests: `pytest` · lint: `ruff check . && ruff format --check .`

Demo accounts (password `baseline-demo`):

| Role | Email |
| --- | --- |
| Super admin | `sina@baseline.app` |
| Support admin | `support@baseline.app` |
| Coach (Ali Fitness) | `ali@alifitness.app` |
| Athlete | `ali.rostami@gmail.com` (week 4 of «عضله‌سازی ۸ هفته», 3 weeks of history) |

SQLite is the default. For PostgreSQL set `DATABASE_URL=postgres://user:pass@host:5432/db`. In
production set `DJANGO_DEBUG=false`, `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`,
`FRONTEND_URL` and SMTP (`EMAIL_HOST`, …; without it emails print to the console), and run
`python manage.py daily_jobs` once a day (cron).

## Auth

`POST /api/auth/login/` `{email, password, role?}` → `{access, refresh, user}`. Send
`Authorization: Bearer <access>`; refresh with `POST /api/auth/refresh/` `{refresh}` (rotating).
`role` makes a panel refuse other accounts (e.g. an athlete on `/coach/login` → 403 `wrong_role`).

- Access tokens last 15 min, refresh tokens 7 days (env `ACCESS_TOKEN_MINUTES`, `REFRESH_TOKEN_DAYS`).
- **Ending sessions**: every token carries the user's session epoch. Password changes (own, admin or
  reset link), deactivation and `logout {all: true}` bump it, so every older token stops working at once.
- A coach whose account expired or was deactivated, and athletes who are inactive or paused, are refused
  on the next request. The error `code` says why.
- **Links**: invites last 7 days and resets 24 hours, and each works once. Only a SHA-256 hash of the token
  is stored. Issuing a new link revokes the old ones. Self-service forgot-password always answers 204 and
  only ever *emails* the link. Admins and coaches can instead get a link back to copy (`send: false`),
  and every copy is audit-logged.
- Auth endpoints are rate-limited (20/min per IP).

Errors keep DRF's field messages and add a top-level `code` (`invalid_credentials`, `wrong_role`,
`coach_inactive`, `session_ended`, `invite_expired`, `cap_reached`, `conflict`, …).

## Roles & data access

| | Admin | Coach | Athlete |
| --- | --- | --- | --- |
| Coach workspaces, branding, validity | ✔ (matrix) | own profile | — |
| Athlete accounts | ✔ all (matrix) | own athletes | self |
| Health profile | **never** | own athletes (audit-logged) | self |
| Programs, logs, nutrition, recovery, measurements, chat | **never** | own athletes | self |

Admin rights come from the editable **permission matrix** in A08 (`/api/admin/settings/`). Its keys are
`cm` (coaches), `br` (branding), `ath` (athlete accounts), `rep` (stats), `audit` (audit log) and `adm`
(admin users), each set separately for super and support admins. Querysets are scoped per role, so
another coach's athlete returns 404.

## Endpoints

| Area | Endpoints |
| --- | --- |
| Auth | `auth/login` · `auth/refresh` · `auth/logout` · `auth/me` (GET/PATCH: name, phone `09…`, photo, theme) · `auth/password` · `auth/forgot-password` · `auth/reset-password` · `auth/invites/{token}` (GET info / POST accept) |
| Admin | `coaches` (list/create/patch, `?status=active\|inactive\|expiring…`) · `coaches/{id}/extend` · `…/status` · `…/invite` · `admin/users/{userId}/password` · `…/reset-link` · `admin/admins` · `admin/settings` · `admin/audit-events` · `admin/stats` |
| Coach | `coach/profile` · `coach/dashboard` · `athletes` (+ `bulk-status`, `{id}/invite`, `{id}/health`, `{id}/transfer` for admins) · `tests` · `exercises` · `programs` (+ `{id}/assign`, `{id}/duplicate`) · `workouts` (+ `{id}/feedback`) · `records` · `nutrition-plans/{athleteId}` · `test-results` · `coach/threads` |
| Athlete | `me/athlete` · `me/health` · `me/today` · `workouts/start` · `sets/{id}` (PATCH) · `workouts/{id}/finish` · `me/nutrition?date=` · `meal-logs` · `me/water` · `nutrition-plans/me` · `recovery` · `measurements` (+ `batch`, `latest`) · `records` · `messages` (+ `read`, `?after=` polling) |

The full request and response shapes are in `/api/docs/`. Lists are paginated as
`{count, next, previous, results}` (`?page=`, `?page_size=`), and most lists accept `athlete`, `from`,
`to`, `search` and `ordering`.

## Domain notes

- **Programs**: the builder tree (weeks → days → exercises → sets) is stored whole as validated JSON and
  saved whole, which is how the builder works. Assigning a program copies it for each athlete, so later
  template edits never reach an athlete's copy. Editing an athlete's copy marks it `customized`. Saving a
  template bumps its `version`. The week is Saturday-first, and Friday is a training day.
- **Set logging**: starting a session prefills every prescribed set as a target. Ticking a set means it
  was done as prescribed. `actualReps`/`actualValue` are stored only when they differ from the target.
- **PRs**: a done kg set is a PR when its load beats the best earlier load for at least as many reps; it is
  stored as e.g. `8RM` together with the previous best. The first log of an exercise sets the baseline.
  Undoing the set removes the PR. Coaches can also record PRs by hand.
- **Nutrition**: foods are stored as per-100 g values × grams, and totals are computed. Eaten totals
  count followed meals at 100 %, partial at 50 % and skipped at 0. Editing a plan keeps meal ids, so the
  logs stay valid.
- **Stats** (`athlete.stats`, dashboard): adherence, strength change and the attention flag are
  computed from logged data only; when there is nothing to compute from, the value is `null`.
- **Coach validity**: it starts when the coach accepts the invite. Extending adds days to the later of
  today and the end date. An expired account is inactive immediately, and `daily_jobs` makes that
  permanent, emails the N-days reminder, and closes unfinished or missed sessions.

## Layout

```
config/      settings (env-driven), urls
core/        permissions & row scoping, audit log, platform settings (permission matrix), uploads,
             management commands (seed_demo, daily_jobs)
accounts/    User (email login, role, session epoch), invites, reset tokens, auth & admin-user views
coaching/    Coach workspace, Athlete, HealthProfile, TestDefinition, derived stats
training/    Exercise, Program, WorkoutLog, LoggedSet, PersonalRecord; today/start/log/finish
tracking/    NutritionPlan/Meal/FoodItem, MealLog, WaterLog, RecoveryCheckIn, Measurement, TestResult
messaging/   coach ↔ athlete chat
tests/       pytest suite (auth, admin, coach, athlete, commands)
```

## Not done yet

- The web and mobile apps still use their mock data layers. Next step: point `apps/web/src/data/api.ts`
  and `apps/mobile/src/data` at this API.
- The two-factor flag is stored and shown, but TOTP enrolment and verification are not implemented.
- Chat uses polling (`?after=`); there are no WebSockets or push notifications.
- Uploads go to the local `media/` folder. Use object storage (e.g. `django-storages`) in production.
