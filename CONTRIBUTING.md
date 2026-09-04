# Naming Convention پروژه

## 1. قوانین عمومی

زبان کدنویسی و نام‌گذاری پروژه **English** باشد.

برای نام‌ها از این سبک‌ها استفاده می‌کنیم:

| مورد                       | استاندارد                   | مثال                 |
| -------------------------- | --------------------------- | -------------------- |
| Python variables/functions | `snake_case`                | `athlete_profile`    |
| Python classes/models      | `PascalCase`                | `AthleteProfile`     |
| JS/TS variables/functions  | `camelCase`                 | `athleteProfile`     |
| React Components           | `PascalCase`                | `AthleteProfile`     |
| React files                | `PascalCase` برای Component | `AthleteProfile.tsx` |
| Hooks                      | `camelCase` با `use`        | `useAthleteProfile`  |
| Constants                  | `UPPER_SNAKE_CASE`          | `API_BASE_URL`       |
| Database tables            | `snake_case`                | `workout_sessions`   |
| Database columns           | `snake_case`                | `created_at`         |
| API endpoints              | lowercase plural            | `/api/athletes/`     |

---

# 2. Django Backend

## Django Apps

اسم Appها را این‌طور می‌گذاریم:

```text
accounts
coaches
athletes
exercises
programs
workouts
nutrition
recovery
measurements
analytics
branding
media
admin_panel
```

نکته: `admin` را برای App اصلی خودمان استفاده نمی‌کنیم چون با Django Admin قاطی می‌شود.

---

# 3. Django Models

Modelها با **PascalCase و مفرد**.

مثلاً:

```python
class Coach:
    ...
    
class Athlete:
    ...
    
class Exercise:
    ...
    
class Program:
    ...
    
class WorkoutSession:
    ...
    
class WorkoutResult:
    ...
    
class NutritionPlan:
    ...
    
class RecoveryPlan:
    ...
    
class Measurement:
    ...
    
class PersonalRecord:
    ...
```

نه:

```python
class athletes:
```

و نه:

```python
class athletes_data:
```

---

# 4. Database Tables

Django خودش table name استاندارد می‌سازد، ولی اگر دستی تعریف کنیم:

```text
coaches
athletes
exercises
programs
program_weeks
program_days
program_exercises
workout_sessions
workout_results
nutrition_plans
recovery_plans
measurements
personal_records
```

همه:

**lowercase + snake_case + plural**

---

# 5. Database Columns

همیشه:

```text
snake_case
```

مثلاً:

```text
first_name
last_name
date_of_birth
created_at
updated_at
coach_id
athlete_id
program_id
exercise_id
```

نه:

```text
firstName
dateOfBirth
```

این قسمت مخصوص Backend است.

---

# 6. API

APIها را RESTful و ساده نگه می‌داریم.

### Authentication

```text
POST /api/auth/login/
POST /api/auth/logout/
POST /api/auth/refresh/
POST /api/auth/password/change/
POST /api/auth/password/reset/
```

### Athletes

```text
GET    /api/athletes/
POST   /api/athletes/
GET    /api/athletes/{id}/
PATCH  /api/athletes/{id}/
DELETE /api/athletes/{id}/
```

### Exercises

```text
GET    /api/exercises/
POST   /api/exercises/
GET    /api/exercises/{id}/
PATCH  /api/exercises/{id}/
DELETE /api/exercises/{id}/
```

### Programs

```text
GET    /api/programs/
POST   /api/programs/
GET    /api/programs/{id}/
PATCH  /api/programs/{id}/
DELETE /api/programs/{id}/
```

### Workouts

```text
GET /api/workouts/
GET /api/workouts/today/
GET /api/workouts/{id}/
POST /api/workouts/{id}/start/
POST /api/workouts/{id}/complete/
```

### Progress

```text
GET /api/athletes/{id}/progress/
GET /api/athletes/{id}/records/
GET /api/athletes/{id}/measurements/
```

---

# 7. API Actions

برای Actionهایی که CRUD معمولی نیستند، اسم فعل را واضح می‌گذاریم:

```text
/start/
/complete/
/assign/
/duplicate/
```

مثلاً:

```text
POST /api/programs/{id}/assign/
POST /api/programs/{id}/duplicate/
```

---

# 8. React Web

اینجا از **TypeScript** استفاده کنیم.

ساختار Componentها:

```text
components/
pages/
layouts/
hooks/
services/
types/
utils/
constants/
```

---

## Components

همه Componentها:

**PascalCase**

```text
AthleteCard.tsx
AthleteTable.tsx
ExerciseCard.tsx
ProgramBuilder.tsx
WorkoutSummary.tsx
ProgressChart.tsx
MetricInput.tsx
```

---

# 9. Pages

صفحه‌ها هم:

```text
DashboardPage.tsx
AthletesPage.tsx
AthleteProfilePage.tsx
ExercisesPage.tsx
ProgramsPage.tsx
ProgramBuilderPage.tsx
NutritionPage.tsx
RecoveryPage.tsx
ProgressPage.tsx
SettingsPage.tsx
```

---

# 10. Hooks

همیشه:

```text
use + PascalCase
```

مثلاً:

```text
useAuth.ts
useAthletes.ts
useExercises.ts
usePrograms.ts
useWorkouts.ts
useProgress.ts
useBranding.ts
```

در استفاده:

```typescript
const { athletes } = useAthletes();
```

---

# 11. Services

ارتباط API را داخل Componentها پخش نمی‌کنیم.

مثلاً:

```text
services/
├── authService.ts
├── athleteService.ts
├── exerciseService.ts
├── programService.ts
├── workoutService.ts
├── nutritionService.ts
├── recoveryService.ts
├── progressService.ts
└── brandingService.ts
```

مثلاً:

```typescript
athleteService.getAthletes()
```

---

# 12. Types

برای TypeScript:

```text
types/
├── auth.ts
├── coach.ts
├── athlete.ts
├── exercise.ts
├── program.ts
├── workout.ts
├── nutrition.ts
├── recovery.ts
├── progress.ts
└── branding.ts
```

مثلاً:

```typescript
interface Athlete {
  id: number;
  firstName: string;
  lastName: string;
}
```

---

# 13. React Native

برای Mobile هم **TypeScript**.

ساختار:

```text
src/
├── screens/
├── components/
├── navigation/
├── hooks/
├── services/
├── types/
├── utils/
├── constants/
└── assets/
```

---

# 14. Mobile Screens

اسم Screenها:

```text
LoginScreen.tsx
HomeScreen.tsx
TodayWorkoutScreen.tsx
WorkoutScreen.tsx
ExerciseScreen.tsx
WorkoutSummaryScreen.tsx
NutritionScreen.tsx
RecoveryScreen.tsx
ProgressScreen.tsx
RecordsScreen.tsx
MeasurementsScreen.tsx
ProfileScreen.tsx
```

---

# 15. Mobile Components

مثلاً:

```text
ExerciseCard.tsx
SetInput.tsx
MetricInput.tsx
ProgressCard.tsx
RecordCard.tsx
WorkoutHeader.tsx
NutritionCard.tsx
RecoveryCard.tsx
```

---

# 16. Variable و Function

در React و React Native:

```typescript
const athleteName = "Ali";
const workoutDate = new Date();
const isWorkoutCompleted = true;
```

Function:

```typescript
getAthlete()
getWorkout()
calculateProgress()
formatWeight()
handleWorkoutComplete()
```

---

# 17. Boolean

برای Boolean اسم همیشه با یکی از این‌ها شروع شود:

```text
is
has
can
should
```

مثلاً:

```text
isActive
isCompleted
isLoading
hasVideo
hasPermission
canEdit
canDelete
```

نه:

```text
active
completed
loading
```

به‌خصوص در Stateها.

---

# 18. IDها

در Frontend:

```text
athleteId
coachId
exerciseId
programId
workoutId
metricId
```

نه:

```text
id1
id2
userId2
```

وقتی ID مربوط به Entity مشخص است، اسم Entity را هم بیاوریم.

---

# 19. Event Handlerها

در React:

```text
handleLogin
handleSubmit
handleDelete
handleSave
handleWorkoutComplete
handleExerciseSelect
```

و برای Callbackهای Props:

```text
onSave
onDelete
onSelect
onComplete
```

مثلاً:

```tsx
<ExerciseCard
  onSelect={handleExerciseSelect}
/>
```

---

# 20. Constants

ثابت‌ها:

```text
API_BASE_URL
MAX_FILE_SIZE
DEFAULT_PAGE_SIZE
MAX_WORKOUT_DURATION
```

داخل:

```text
constants/
```

مثلاً:

```text
constants/app.ts
constants/api.ts
constants/workout.ts
```

---

# 21. Git Branch

برای سه نفر:

```text
main
develop
```

و Branchهای کاری:

```text
feature/auth
feature/athlete-management
feature/exercise-library
feature/program-builder
feature/workout-player
feature/progress-dashboard
```

Bug:

```text
fix/login-error
fix/workout-calculation
fix/athlete-permission
```

Refactor:

```text
refactor/api-client
refactor/workout-service
```

---

# 22. Commit Message

یک استاندارد ساده:

```text
feat: add athlete management
feat: add workout logging
fix: prevent cross-coach athlete access
fix: correct progress calculation
refactor: improve API client
docs: update API contract
test: add workout API tests
```

فرمت:

```text
type: description
```

Typeهای مجاز:

```text
feat
fix
refactor
test
docs
chore
```

---

# 23. File Naming

### React / React Native

Component:

```text
AthleteCard.tsx
```

Hook:

```text
useAthletes.ts
```

Service:

```text
athleteService.ts
```

Utility:

```text
formatWeight.ts
```

Type:

```text
athlete.ts
```

---

# 24. مهم‌ترین قانون پروژه

یک Entity در کل پروژه باید **یک اسم ثابت** داشته باشد.

مثلاً ما انتخاب کردیم:

```text
Athlete
```

بنابراین همه‌جا:

```text
Athlete
athlete
athletes
athleteId
```
### واژه استاندارد ما:

> **Athlete**

# 25. Dictionary رسمی پروژه

| مفهوم             | نام رسمی          |
| ----------------- | ----------------- |
| مربی              | `Coach`           |
| شاگرد             | `Athlete`         |
| ورزش              | `Sport`           |
| حرکت              | `Exercise`        |
| معیار اندازه‌گیری | `Metric`          |
| برنامه            | `Program`         |
| قالب برنامه       | `ProgramTemplate` |
| هفته              | `ProgramWeek`     |
| روز               | `ProgramDay`      |
| تمرین اجراشده     | `WorkoutSession`  |
| نتیجه تمرین       | `WorkoutResult`   |
| اندازه‌گیری بدن   | `Measurement`     |
| تغذیه             | `Nutrition`       |
| برنامه تغذیه      | `NutritionPlan`   |
| ریکاوری           | `Recovery`        |
| برنامه ریکاوری    | `RecoveryPlan`    |
| پیشرفت            | `Progress`        |
| رکورد شخصی        | `PersonalRecord`  |
| برند              | `Branding`        |
| مدیر سیستم        | `Admin`           |



