برای هر Feature مشخص می‌کنیم:

Method
Endpoint
Auth
Request
Response
Errors

مثلاً:

GET /api/athletes/me/workouts/today/

Response نمونه:

{
  "date": "2026-09-04",
  "workout": {
    "id": 12,
    "title": "Chest Day",
    "exercises": []
  }
}

برای MVP حداقل Endpointهای اصلی را مشخص می‌کنیم:

/auth
/coaches
/athletes
/exercises
/metrics
/programs
/workouts
/nutrition
/recovery
/measurements
/progress
/records
/branding
/admin