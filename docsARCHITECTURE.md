## 1. Backend کجا قرار می‌گیرد؟

**Django Backend روی یک Server/Cloud اجرا می‌شود.**

ساختار کلی:

```text
                    INTERNET
                       │
              ┌────────┴────────┐
              │                 │
        React Web        React Native App
              │                 │
              └────────┬────────┘
                       │
                     HTTPS
                       ↓
                Django REST API
                       │
             ┌─────────┴─────────┐
             ↓                   ↓
        PostgreSQL          Media Storage
```

برای MVP، Backend مسئول همه Logicهای اصلی است:

* Authentication
* Users
* Coaches
* Athletes
* Exercises
* Programs
* Workouts
* Nutrition
* Recovery
* Measurements
* Progress
* Analytics
* Permissions



---

# 2. Database کجا قرار می‌گیرد؟

من پیشنهاد می‌کنم:

**PostgreSQL در کنار Backend، روی Cloud/Managed Database قرار بگیرد.**

در MVP مثلاً می‌توانیم از یک PostgreSQL Managed استفاده کنیم.

معماری:

```text
React Web
    ↓
Django API
    ↓
PostgreSQL
```

و React Native هم:

```text
React Native
      ↓
Django API
      ↓
PostgreSQL
```

### نکته خیلی مهم

Frontend **مستقیم به PostgreSQL وصل نمی‌شود.**

یعنی این کار ممنوع:

```text
React → PostgreSQL
```

باید همیشه:

```text
React → Django → PostgreSQL
```

باشد.

علتش امنیت و کنترل Business Logic است.

---

# 3. Media کجا می‌رود؟

Media شامل:

* ویدئوی حرکات
* عکس حرکات
* لوگوی مربی
* عکس پروفایل
* فایل‌های احتمالی

است.

این‌ها را داخل PostgreSQL ذخیره نمی‌کنیم.

بهتر است:

```text
Django
   ↓
Object Storage
   ↓
Video / Images
```

داشته باشیم.

مثلاً ساختار:

```text
media/
   coaches/
      coach_1/
         logo.png

   exercises/
      exercise_15/
         video.mp4
         thumbnail.jpg

   athletes/
      athlete_20/
         profile.jpg
```

Database فقط اطلاعات فایل را نگه می‌دارد:

```text
exercise_id = 15
video_url = ...
thumbnail_url = ...
```

خود فایل در Storage است.

### چرا؟

چون ویدئوها حجیم هستند و برای Storage و CDN مناسب‌ترند.

---

# 4. Authentication کجا انجام می‌شود؟

**داخل Django Backend.**

مربی و شاگرد از طریق Frontend وارد می‌شوند:

```text
React / React Native
        ↓
POST /api/auth/login
        ↓
Django
        ↓
Check username/password
        ↓
Create Token
        ↓
Return Token
```

مثلاً:

```json
{
  "access": "...",
  "refresh": "..."
}
```

بعد Frontend توکن را نگه می‌دارد و در درخواست‌های بعدی می‌فرستد.

مثلاً:

```text
Authorization: Bearer <token>
```

---

# 5. Roleها کجا کنترل می‌شوند؟

مثلاً اگر:

```text
Athlete
```

باشد و با یک درخواست دستی تلاش کند:

```text
GET /api/admin/coaches/
```

Backend باید بگوید:

```text
403 Forbidden
```

پس:

```text
Frontend
   ↓
UI restriction

Backend
   ↓
REAL security
```

است.

---

# 6. Multi-Tenant بودن کجا پیاده می‌شود؟

```text
Coach A
   ├── Athlete 1
   ├── Athlete 2
   └── Athlete 3

Coach B
   ├── Athlete 4
   └── Athlete 5
```

فرض کنیم:

```text
GET /api/athletes/
```

را Coach A صدا بزند.

Backend فقط:

```text
Athlete 1
Athlete 2
Athlete 3
```

را برگرداند.

هرگز:

```text
Athlete 4
Athlete 5
```

را ندهد.

این باید در **Backend Permission + Query Filtering** کنترل شود.

---

# 7. API چطور مصرف می‌شود؟

API پل ارتباطی بین Django و دو Frontend است.

```text
                Django
                  │
          REST API / JSON
            ┌─────┴─────┐
            ↓           ↓
        React Web   React Native
```

مثلاً Coach در React می‌خواهد لیست شاگردها را بگیرد:

```http
GET /api/athletes/
```

Django:

```json
{
  "results": [
    {
      "id": 1,
      "name": "Ali"
    },
    {
      "id": 2,
      "name": "Reza"
    }
  ]
}
```

React آن را در جدول نمایش می‌دهد.

همین API می‌تواند توسط React Native هم استفاده شود، البته Endpoint مناسب نقش/کاربر.

---

# 8. API Contract چه شکلی باشد؟

این را از اول مشخص می‌کنیم.

مثلاً:

```text
/api/auth/login
/api/auth/logout

/api/coaches/me

/api/athletes
/api/athletes/{id}

/api/exercises
/api/exercises/{id}

/api/programs
/api/programs/{id}

/api/workouts
/api/workouts/{id}

/api/nutrition
/api/recovery

/api/measurements
/api/progress
/api/records

/api/branding
```


---

# 9. Development و Production چگونه جدا شوند؟

ما حداقل دو Environment داریم:

```text
DEVELOPMENT
PRODUCTION
```

و بعداً بهتر است:

```text
DEVELOPMENT
STAGING
PRODUCTION
```

داشته باشیم.

---

## Development

برای کار روزانه شما سه نفر:

```text
Developer Laptop
      ↓
Local Django
      ↓
Local/Postgres Dev DB
```

و Frontend:

```text
React → Local API
React Native → Local API
```

---

## Production

وقتی نسخه قابل انتشار شد:

```text
React Web
      ↓
Production Django
      ↓
Production PostgreSQL
```


```text
React Native
      ↓
Production Django
```

---

# 10. آیا Development Database و Production Database یکی باشند؟

**نه.**

```text
Dev DB       ≠       Production DB
```


---

# 11. فایل‌های Environment

برای هر Environment تنظیمات مخصوص داریم.

مثلاً Development:

```text
DATABASE_URL=dev_database
API_URL=http://localhost:8000
DEBUG=True
```

Production:

```text
DATABASE_URL=production_database
API_URL=https://api.example.com
DEBUG=False
```
---

# 12. ساختار کلی نهایی

```text
                         ┌─────────────────┐
                         │   React Web     │
                         │  Coach Panel    │
                         └────────┬────────┘
                                  │
                                  │ HTTPS / REST API
                                  ↓
                         ┌─────────────────┐
                         │ Django Backend  │
                         │                 │
                         │ Auth            │
                         │ Permissions     │
                         │ Business Logic  │
                         │ Analytics       │
                         │ API             │
                         └───────┬─────────┘
                                 │
                   ┌─────────────┴─────────────┐
                   ↓                           ↓
          ┌─────────────────┐        ┌─────────────────┐
          │  PostgreSQL     │        │ Object Storage  │
          │                 │        │                 │
          │ Users           │        │ Videos          │
          │ Athletes        │        │ Images          │
          │ Programs        │        │ Logos           │
          │ Workouts        │        └─────────────────┘
          │ Metrics         │
          │ Progress        │
          └─────────────────┘
                                 ↑
                                 │
                         HTTPS / REST API
                                 │
                         ┌───────┴────────┐
                         │ React Native   │
                         │ Athlete App    │
                         └────────────────┘
```

---

# 13. تکنولوژی‌هایی که فعلاً برای معماری قطعی می‌کنم

با توجه به تیم فعلی:

| بخش             | تکنولوژی                               |
| --------------- | -------------------------------------- |
| Backend         | Django + Django REST Framework         |
| Database        | PostgreSQL                             |
| Coach Web       | React                                  |
| Athlete Mobile  | React Native                           |
| API             | REST / JSON                            |
| Authentication  | Django-based Token/JWT Auth            |
| Media           | Object Storage                         |
| Version Control | Git + GitHub                           |
| Development     | Local                                  |
| Production      | Cloud Server                           |
| Analytics       | Backend calculations + Frontend charts |

---



```text
          Django
       ┌───────────┐
       │ Auth      │
       │ Athletes  │
       │ Programs  │
       │ Workouts  │
       │ Analytics │
       │ Nutrition │
       │ Recovery  │
       └───────────┘
```


