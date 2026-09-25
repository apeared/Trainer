"""Demo data mirroring the designs: admins, coach workspaces, the Ali Fitness library and program, and the
athlete «علی رستمی» with three weeks of history (logs, PRs, nutrition, recovery, measurements, chat)."""

import random
from datetime import date, time, timedelta

from django.conf import settings
from django.core.management import call_command
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from accounts.models import User
from coaching.models import Athlete, Coach, HealthProfile, TestDefinition
from core.models import PlatformSettings
from messaging.models import Message
from tracking.models import FoodItem, Meal, MealLog, Measurement, NutritionPlan, RecoveryCheckIn, TestResult, WaterLog
from training import services
from training.models import PY_WEEKDAY, WEEKDAYS, Exercise, Program

DEMO_PASSWORD = "baseline-demo"

COACHES = [
    # email, name, app, theme, primary, sport, status, cap, validity days, days until expiry (None = not activated)
    ("ali@alifitness.app", "علی احمدی", "Ali Fitness", "ali-fitness", "#0F6B5B", "fitness", "active", 50, 90, 42),
    ("mina@northline.app", "مینا شریعتی", "Northline Endurance", "northline", "#8E1B3A", "endurance", "active", None, None, None),
    ("kaveh@kova.app", "کاوه نیک‌پور", "Kova Athletics", "kova", "#F5C400", "fitness", "draft", 30, 90, None),
    ("arash@apex.app", "آرش عبادی", "Apex Coaching", "", "#FF9A1F", "fitness", "active", 40, 60, 2),
    ("shirin@stridelab.app", "شیرین رحیمی", "StrideLab", "", "#FF9A1F", "endurance", "active", 25, 30, -3),
]

EXERCISES = [
    # key, name, cat, equip, difficulty, video duration, metrics
    ("bench", "پرس سینه هالتر", "chest", "barbell", "intermediate", "0:42", ["ست", "تکرار", "وزنه", "استراحت", "RPE"]),
    ("incline", "پرس بالاسینه دمبل", "chest", "dumbbell", "intermediate", "0:38", ["ست", "تکرار", "وزنه", "استراحت"]),
    ("fly", "قفسه سینه کابل", "chest", "cable", "beginner", "", ["ست", "تکرار", "وزنه", "استراحت"]),
    ("pushup", "شنا سوئدی", "chest", "bodyweight", "beginner", "0:20", ["ست", "تکرار"]),
    ("squat", "اسکوات هالتر", "legs", "barbell", "advanced", "1:05", ["ست", "تکرار", "وزنه", "استراحت", "RPE"]),
    ("rdl", "ددلیفت رومانیایی", "legs", "barbell", "intermediate", "0:51", ["ست", "تکرار", "وزنه", "RPE"]),
    ("lunge", "لانج راه‌رفتنی", "legs", "dumbbell", "beginner", "", ["ست", "تکرار", "وزنه"]),
    ("lat", "لت پول‌داون", "back", "cable", "beginner", "", ["ست", "تکرار", "وزنه", "استراحت"]),
    ("row", "زیربغل دمبل تک‌دست", "back", "dumbbell", "beginner", "0:33", ["ست", "تکرار", "وزنه"]),
    ("pullup", "بارفیکس", "back", "bodyweight", "advanced", "0:27", ["ست", "تکرار", "وزنه اضافه"]),
    ("pushdown", "پشت بازو سیم‌کش", "arms", "cable", "beginner", "0:29", ["ست", "تکرار", "وزنه"]),
    ("curl", "جلو بازو دمبل", "arms", "dumbbell", "beginner", "0:25", ["ست", "تکرار", "وزنه"]),
    ("ohp", "پرس سرشانه دمبل", "shoulders", "dumbbell", "intermediate", "0:36", ["ست", "تکرار", "وزنه", "استراحت"]),
    ("lateral", "نشر جانب دمبل", "shoulders", "dumbbell", "beginner", "", ["ست", "تکرار", "وزنه"]),
    ("treadmill", "اینتروال تردمیل", "conditioning", "machine", "intermediate", "", ["مدت", "مسافت", "ضربان قلب", "RPE"]),
    ("boxjump", "پرش روی جعبه", "power", "box", "intermediate", "0:24", ["ست", "تکرار", "ارتفاع"]),
]
CUES = {
    "bench": ["کتف‌ها را جمع و به نیمکت بچسبان", "میله را تا وسط سینه پایین بیاور", "پاها محکم روی زمین"],
    "incline": ["شیب نیمکت ۳۰ درجه", "آرنج‌ها ۴۵ درجه از بدن", "پایین آوردن کنترل‌شده، ۲ ثانیه"],
    "pushdown": ["آرنج‌ها کنار بدن ثابت", "در پایین حرکت یک ثانیه مکث", "بالا آوردن کنترل‌شده"],
}

# weekday → (focus, [(exercise, sets, reps, start kg, rest s)])
PLAN = {
    "sat": ("سینه + پشت بازو", [("bench", 4, "8", 60, 90), ("incline", 4, "10", 22, 75), ("fly", 3, "12", 15, 60), ("pushdown", 4, "12", 25, 60)]),
    "sun": ("پشت + جلو بازو", [("lat", 4, "10", 55, 75), ("row", 4, "10", 26, 75), ("curl", 3, "12", 12, 60)]),
    "mon": ("پا", [("squat", 4, "8", 80, 120), ("rdl", 3, "10", 70, 90), ("lunge", 3, "12", 16, 60)]),
    "wed": ("سرشانه", [("ohp", 4, "10", 18, 75), ("lateral", 3, "15", 8, 45)]),
    "thu": ("تمام بدن", [("bench", 3, "8", 60, 90), ("squat", 3, "8", 80, 120), ("row", 3, "10", 26, 75)]),
}

ATHLETES = [
    ("reza.karimi@mail.com", "رضا کریمی", "str", "m"),
    ("amir.hosseini@mail.com", "امیر حسینی", "gain", "m"),
    ("sara.moradi@mail.com", "سارا مرادی", "loss", "f"),
    ("neda.jafari@mail.com", "ندا جعفری", "gen", "f"),
    ("hamid.rezaei@mail.com", "حمید رضایی", "gain", "m"),
]

# name, time, [(food, grams, kcal, protein, carbs, fat per 100 g)]
MEALS = [
    ("صبحانه", time(7, 30), [("تخم‌مرغ", 150, 155, 13, 1.1, 11), ("نان سبوس‌دار", 80, 250, 9, 45, 3.5), ("شیر کم‌چرب", 250, 50, 3.4, 5, 1.5)]),
    ("ناهار", time(13, 0), [("سینه مرغ", 200, 165, 31, 0, 3.6), ("برنج پخته", 200, 130, 2.7, 28, 0.3), ("سالاد با روغن زیتون", 150, 90, 1, 5, 7)]),
    ("میان‌وعده", time(16, 30), [("ماست یونانی", 200, 97, 9, 4, 5), ("موز", 120, 89, 1.1, 23, 0.3), ("آجیل", 30, 600, 20, 20, 50)]),
    ("شام", time(20, 30), [("ماهی سالمون", 180, 208, 20, 0, 13), ("سیب‌زمینی", 250, 87, 1.9, 20, 0.1), ("سبزیجات بخارپز", 150, 35, 2, 7, 0.3)]),
]


class Command(BaseCommand):
    help = f"Load demo data (every demo account's password is '{DEMO_PASSWORD}'). Development only."

    def add_arguments(self, parser):
        parser.add_argument("--reset", action="store_true", help="Flush the database first.")
        parser.add_argument("--force", action="store_true", help="Allow running with DEBUG off.")

    def handle(self, *args, reset=False, force=False, **opts):
        if not settings.DEBUG and not force:
            raise CommandError("Refusing to seed demo data with DEBUG off (use --force).")
        if reset:
            call_command("flush", interactive=False, verbosity=0)
        if User.objects.filter(email="sina@baseline.app").exists():
            raise CommandError("Demo data already present (use --reset).")
        self.rng = random.Random(42)
        with transaction.atomic():
            self.seed()
        self.stdout.write(self.style.SUCCESS("Demo data loaded. Password for every account: " + DEMO_PASSWORD))
        for label, email in [
            ("Super admin", "sina@baseline.app"),
            ("Support admin", "support@baseline.app"),
            ("Coach (Ali Fitness)", "ali@alifitness.app"),
            ("Athlete", "ali.rostami@gmail.com"),
        ]:
            self.stdout.write(f"  {label:<20} {email}")

    def user(self, email, name, role, **kw):
        return User.objects.create_user(email, DEMO_PASSWORD, name=name, role=role, **kw)

    def seed(self):
        now = timezone.now()
        self.user("sina@baseline.app", "سینا توکلی", "admin", admin_role="super", is_staff=True, is_superuser=True)
        self.user("support@baseline.app", "مریم پشتیبان", "admin", admin_role="support")
        # Demo convenience: don't force admins to set up an authenticator app (turn on in A08 › Security).
        PlatformSettings.objects.update_or_create(pk=1, defaults={"require_admin_2fa": False})

        coaches = {}
        for email, name, app, theme, primary, sport, status, cap, days, left in COACHES:
            u = self.user(email, name, "coach")
            if status == "draft":
                u.set_unusable_password()
                u.save()
            expires = now + timedelta(days=left) if left is not None else None
            activated = expires - timedelta(days=days) if expires and days else (now - timedelta(days=120) if status == "active" else None)
            coaches[email] = Coach.objects.create(
                user=u, app_name=app, theme=theme, primary=primary, sport=sport, status=status, athlete_cap=cap,
                validity_days=days, activated_at=activated, expires_at=expires, reminder_days=2,
            )  # fmt: skip
        coach = coaches["ali@alifitness.app"]
        coach.bio = "مربی بدنسازی و قدرتی با ۱۰ سال سابقه."
        coach.save()

        ex = {}
        for key, name, cat, equip, diff, dur, metrics in EXERCISES:
            ex[key] = Exercise.objects.create(
                coach=coach, name=name, category=cat, equipment=equip, difficulty=diff, duration=dur, metrics=metrics, cues=CUES.get(key, []),
                unit="kg" if equip in ("barbell", "dumbbell", "cable") else "reps",
            )  # fmt: skip

        weeks = []
        for w in range(1, 9):
            bump = 2.5 * ((w - 1) // 2)
            days = []
            for wd in WEEKDAYS:
                if wd not in PLAN:
                    days.append({"weekday": wd, "focus": "", "rest": True, "exercises": []})
                    continue
                focus, items = PLAN[wd]
                slots = [
                    {"exercise_id": ex[k].pk, "note": "ست آخر را ۶۷٫۵ بزن اگر تکرارها تمیز بود." if k == "bench" and w == 4 else "",
                     "sets": [{"reps": reps, "value": kg + (bump if kg >= 20 else 0), "unit": "kg", "rest_sec": rest, "rpe": None} for _ in range(n)]}
                    for k, n, reps, kg, rest in items
                ]  # fmt: skip
                days.append({"weekday": wd, "focus": focus, "rest": False, "exercises": slots})
            weeks.append({"index": w, "days": days})
        template = Program.objects.create(coach=coach, name="عضله‌سازی ۸ هفته", goal="عضله‌سازی", duration_weeks=8, sessions_per_week=5, weeks=weeks)
        template.sync_exercises()
        strength = Program.objects.create(coach=coach, name="قدرت پایه ۶ هفته", goal="قدرت", duration_weeks=6, sessions_per_week=3, weeks=weeks[:6])
        strength.sync_exercises()

        today = timezone.localdate()
        # Week 1 began on the Saturday three weeks back, so today falls in week 4 (as in the designs).
        start = today - timedelta(days=21 + WEEKDAYS.index(PY_WEEKDAY[today.weekday()]))
        ali_user = self.user("ali.rostami@gmail.com", "علی رستمی", "athlete", phone="09121234567")
        ali = Athlete.objects.create(
            coach=coach,
            user=ali_user,
            name="علی رستمی",
            email=ali_user.email,
            phone="09121234567",
            status="active",
            goal="gain",
            gender="m",
            birth_date=date(1999, 3, 14),
            sport="بدنسازی",
        )
        services.assign(template, [ali], start)
        ali.refresh_from_db()
        others = []
        for email, name, goal, gender in ATHLETES:
            u = self.user(email, name, "athlete")
            a = Athlete.objects.create(coach=coach, user=u, name=name, email=email, status="active", goal=goal, gender=gender)
            others.append(a)
        services.assign(strength, others[:3], today - timedelta(days=10))
        Athlete.objects.create(coach=coach, name="کیان تهرانی", email="kian.tehrani@mail.com", status="invited", goal="str")
        Athlete.objects.create(coach=coach, name="پریسا نوری", phone="09351234567", status="draft", goal="loss", gender="f")
        mina = coaches["mina@northline.app"]
        for email, name in [("tina.salehi@mail.com", "تینا صالحی"), ("leila.farahani@mail.com", "لیلا فراهانی")]:
            Athlete.objects.create(coach=mina, user=self.user(email, name, "athlete"), name=name, email=email, status="active", goal="gen", gender="f")

        self.history(ali, start, today)
        for a in others[:3]:
            self.history(a, a.program_start, today, sparse=True)
        self.nutrition(ali, today)
        self.recovery(ali, today)
        self.measurements(ali, today)
        self.tests(coach, ali, today)

        HealthProfile.objects.create(
            athlete=ali, conditions="", injuries="گیرافتادگی شانه چپ (۱۴۰۳) · الان درد ندارد", medications="هیچ", allergies="",
            limitations="پرس پشت گردن ممنوع", history="آرتروسکوپی زانوی راست، ۱۳۹۸", updated_by=ali_user,
        )  # fmt: skip
        self.chat(ali, coach, now)

    def history(self, athlete, start, today, sparse=False):
        """Past sessions: mostly done as prescribed, a few heavier sets (→ PRs), some partial or missed."""
        d = start
        while d < today:
            s = services.session_for(athlete, d)
            if s["day"] and not s["day"].get("rest"):
                roll = self.rng.random()
                if roll < (0.25 if sparse else 0.08):
                    athlete.workouts.create(program=athlete.program, week=s["week"], weekday=s["weekday"], date=d, status="missed")
                else:
                    log = services.start_workout(athlete, d)
                    sets = list(log.sets.all())
                    cut = len(sets) - 3 if roll > 0.85 else len(sets)
                    for st in sets[:cut]:
                        heavier = st.target_value and st.unit == "kg" and st.index == 3 and self.rng.random() < 0.4
                        services.log_set(st, done=True, actual_value=st.target_value + 2.5 if heavier else None)
                    services.finish_workout(log, rpe=self.rng.choice([7, 8, 8, 9]), duration_min=self.rng.randint(52, 68))
            d += timedelta(days=1)

    def nutrition(self, athlete, today):
        plan = NutritionPlan.objects.create(athlete=athlete, kcal=2600, protein=160, carbs=300, fat=75, water_l=2.5)
        meals = []
        for i, (name, t, foods) in enumerate(MEALS):
            meal = Meal.objects.create(plan=plan, order=i, name=name, time=t)
            for j, (fname, grams, kcal, p, c, f) in enumerate(foods):
                FoodItem.objects.create(meal=meal, order=j, name=fname, grams=grams, kcal_per_100g=kcal, protein_per_100g=p, carbs_per_100g=c, fat_per_100g=f)
            meals.append(meal)
        for back in range(1, 8):
            d = today - timedelta(days=back)
            for meal in meals:
                MealLog.objects.create(athlete=athlete, meal=meal, date=d, status=self.rng.choices(["followed", "partial", "skipped"], [7, 2, 1])[0])
            WaterLog.objects.create(athlete=athlete, date=d, liters=self.rng.choice([1.5, 2, 2.5, 2.5, 3]))
        MealLog.objects.create(athlete=athlete, meal=meals[0], date=today, status="followed")
        MealLog.objects.create(athlete=athlete, meal=meals[1], date=today, status="partial")
        WaterLog.objects.create(athlete=athlete, date=today, liters=1.5)

    def recovery(self, athlete, today):
        for back in range(1, 15):
            RecoveryCheckIn.objects.create(
                athlete=athlete, date=today - timedelta(days=back), sleep_hours=self.rng.choice([6, 6.5, 7, 7.5, 8]),
                sleep_quality=self.rng.randint(5, 9), energy=self.rng.randint(5, 9), stress=self.rng.randint(2, 6),
                soreness=self.rng.randint(2, 6), fatigue=self.rng.randint(2, 6),
            )  # fmt: skip

    def measurements(self, athlete, today):
        history = [
            (70, "coach", 79.8, 16.0, 82.5),
            (56, "athlete", 80.4, 15.7, 82.5),
            (21, "athlete", 81.2, 15.5, 82.5),
            (7, "coach", 81.9, 15.3, 82.5),
            (0, "athlete", 82.4, 14.8, 82),
        ]
        for back, by, w, f, wa in history:
            d = today - timedelta(days=back)
            for metric, value in [("weight", w), ("bodyFat", f), ("waist", wa)]:
                Measurement.objects.create(athlete=athlete, metric=metric, value=value, date=d, recorded_by=by)
        for metric, value in [("height", 181), ("muscleMass", 39.6), ("chest", 104), ("arm", 37.5), ("thigh", 60), ("hip", 98), ("calf", 38.5), ("neck", 39)]:
            Measurement.objects.create(athlete=athlete, metric=metric, value=value, date=today - timedelta(days=21), recorded_by="athlete")

    def tests(self, coach, athlete, today):
        jump = TestDefinition.objects.create(coach=coach, name="پرش عمودی", unit="cm", better="higher")
        sprint = TestDefinition.objects.create(coach=coach, name="دوی ۲۰ متر", unit="s", better="lower")
        for back, j, s in [(56, 48, 3.42), (28, 50, 3.36), (3, 52, 3.31)]:
            TestResult.objects.create(athlete=athlete, test=jump, value=j, date=today - timedelta(days=back))
            TestResult.objects.create(athlete=athlete, test=sprint, value=s, date=today - timedelta(days=back))

    def chat(self, athlete, coach, now):
        msgs = [
            (26, "coach", "سلام علی، برنامه هفته ۴ آپدیت شد. پرس سینه ست آخر رو ۶۷٫۵ بزن."),
            (25.9, "athlete", "چشم مربی 💪"),
            (2, "coach", "امروز چک‌این صبح یادت نره. کوفتگی پا رو هم بنویس."),
        ]
        for hours, sender, text in msgs:
            m = Message.objects.create(athlete=athlete, sender=sender, sender_user=coach.user if sender == "coach" else athlete.user, text=text)
            Message.objects.filter(pk=m.pk).update(created_at=now - timedelta(hours=hours), read_at=now if hours > 3 else None)
