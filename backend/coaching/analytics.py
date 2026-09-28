"""Coach analytics for one athlete (C26–C30), computed from logged data only.

`GET /api/athletes/{id}/analytics/?section=overview|strength|endurance|body|recovery&days=N`.
Values that can't be computed are `None` («ثبت نشده») — never estimated or filled in.
"""

from collections import defaultdict
from datetime import date, timedelta

from django.db.models import Count
from django.utils import timezone

from .models import Athlete

EPLEY_MAX_REPS = 12


def epley(weight: float, reps: int) -> float:
    """Estimated 1RM (Epley). A single is its own 1RM."""
    return round(weight if reps <= 1 else weight * (1 + reps / 30), 1)


def _pct(a: float | None, b: float | None) -> float | None:
    return round((b - a) / a * 100, 1) if a and b is not None else None


def _done_sets(a: Athlete, since: date, until: date):
    from training.models import LoggedSet

    return LoggedSet.objects.filter(log__athlete=a, done=True, log__date__gte=since, log__date__lte=until).select_related("exercise", "log")


def _session_score(logs) -> int | None:
    """Training adherence: completed 100 %, partial 50 %, missed 0 over the logged sessions."""
    counted = [x for x in logs if x in ("completed", "partial", "missed")]
    if not counted:
        return None
    return round(100 * sum(1 if x == "completed" else 0.5 if x == "partial" else 0 for x in counted) / len(counted))


def _training(a: Athlete, since: date, until: date) -> int | None:
    return _session_score(list(a.workouts.filter(date__gte=since, date__lte=until).values_list("status", flat=True)))


def _nutrition(a: Athlete, since: date, until: date) -> int | None:
    from tracking.models import MealLog

    logs = list(MealLog.objects.filter(athlete=a, date__gte=since, date__lte=until).values_list("status", flat=True))
    if not logs:
        return None
    return round(100 * sum(MealLog.FACTOR[s] for s in logs) / len(logs))


def _recovery(a: Athlete, since: date, until: date) -> int | None:
    days = (until - since).days + 1
    n = a.recovery.filter(date__gte=since, date__lte=until).count()
    return round(100 * n / days) if days > 0 and n else None


def _buckets(since: date, until: date, n: int = 6) -> list[tuple[date, date]]:
    span = max(1, (until - since).days + 1)
    step = span / n
    out = []
    for i in range(n):
        a = since + timedelta(days=round(i * step))
        b = since + timedelta(days=round((i + 1) * step) - 1)
        out.append((a, max(a, b)))
    return out


def _adherence(fn, a: Athlete, since: date, until: date, days: int) -> dict:
    prev = fn(a, since - timedelta(days=days), since - timedelta(days=1))
    cur = fn(a, since, until)
    return {"value": cur, "previous": prev, "spark": [fn(a, x, y) for x, y in _buckets(since, until)]}


def _best_by_exercise(sets) -> dict:
    """exercise_id → {name, category, best: (e1rm, date)}; kg sets with 1–12 reps."""
    best: dict = {}
    for s in sets:
        w, reps = s.weight, s.reps
        if s.unit != "kg" or not w or not reps or reps > EPLEY_MAX_REPS:
            continue
        e = epley(w, reps)
        cur = best.get(s.exercise_id)
        if cur is None or e > cur["e1rm"]:
            best[s.exercise_id] = {"exercise_id": s.exercise_id, "name": s.exercise.name, "category": s.exercise.category, "e1rm": e, "date": s.log.date}
    return best


def main_lifts(a: Athlete, since: date, until: date, n: int = 3) -> list[int]:
    """The athlete's most-trained kg exercises in the window (by done sets)."""
    rows = _done_sets(a, since, until).filter(unit="kg").values("exercise_id").annotate(c=Count("id")).order_by("-c", "exercise_id")[:n]
    return [r["exercise_id"] for r in rows]


def weekly_volume(a: Athlete, until: date, weeks: int = 12) -> list[dict]:
    """Tonnes lifted per Saturday-first week, oldest first."""
    start = until - timedelta(days=(until.weekday() - 5) % 7) - timedelta(weeks=weeks - 1)
    totals = defaultdict(float)
    for s in _done_sets(a, start, until).filter(unit="kg"):
        if s.weight and s.reps:
            totals[(s.log.date - start).days // 7] += s.weight * s.reps
    return [{"week_start": start + timedelta(weeks=i), "tonnes": round(totals[i] / 1000, 2)} for i in range(weeks)]


def overview(a: Athlete, days: int) -> dict:
    from tracking.models import TestResult

    today = timezone.localdate()
    since = today - timedelta(days=days - 1)
    lifts = []
    ids = main_lifts(a, since, today)
    sets = list(_done_sets(a, since, today).filter(exercise_id__in=ids))
    for ex_id in ids:
        mine = [s for s in sets if s.exercise_id == ex_id]
        by_day = defaultdict(list)
        for s in mine:
            by_day[s.log.date].append(s)
        dates = sorted(by_day)
        first = _best_by_exercise(by_day[dates[0]]).get(ex_id)
        last = _best_by_exercise(by_day[dates[-1]]).get(ex_id)
        if first and last:
            lifts.append(
                {
                    "exercise_id": ex_id,
                    "name": first["name"],
                    "first": first["e1rm"],
                    "first_date": first["date"],
                    "current": last["e1rm"],
                    "current_date": last["date"],
                }
            )
    statuses = list(a.workouts.filter(date__gte=since, date__lte=today).values_list("status", flat=True))
    latest_tests = []
    for cat in ("pow", "spd", "mob", "agi"):
        r = TestResult.objects.filter(athlete=a, test__category=cat).select_related("test").first()
        latest_tests.append(
            {"category": cat, **({"test_id": r.test_id, "name": r.test.name, "value": r.value, "unit": r.test.unit, "date": r.date} if r else {})}
        )
    return {
        "days": days,
        "since": since,
        "adherence": {
            "training": _adherence(_training, a, since, today, days),
            "nutrition": _adherence(_nutrition, a, since, today, days),
            "recovery": _adherence(_recovery, a, since, today, days),
        },
        "lifts": lifts,
        "sessions": {s: statuses.count(s) for s in ("completed", "partial", "missed")},
        "volume": weekly_volume(a, today, 12 if days > 31 else 4),
        "tests": latest_tests,
    }


def _months(until: date, n: int) -> list[date]:
    out = []
    y, m = until.year, until.month
    for _ in range(n):
        out.append(date(y, m, 1))
        y, m = (y, m - 1) if m > 1 else (y - 1, 12)
    return out[::-1]


def strength(a: Athlete) -> dict:
    from training.models import PersonalRecord

    today = today_ = timezone.localdate()
    months = _months(today, 12)
    start = months[0]
    ids = main_lifts(a, start, today, n=4)
    sets = list(_done_sets(a, start, today).filter(exercise_id__in=ids))
    lifts = []
    for ex_id in ids:
        mine = [s for s in sets if s.exercise_id == ex_id]
        monthly = []
        for m in months:
            nxt = date(m.year + (m.month == 12), m.month % 12 + 1, 1)
            best = _best_by_exercise([s for s in mine if m <= s.log.date < nxt]).get(ex_id)
            monthly.append(best["e1rm"] if best else None)
        # Tested maxes: 1RM records, placed on their month.
        tested = []
        for r in PersonalRecord.objects.filter(athlete=a, exercise_id=ex_id, type="1RM", date__gte=start):
            tested.append({"month": sum(1 for m in months if m <= r.date) - 1, "value": r.value, "date": r.date})
        rm = {}
        for k in (1, 3, 5):
            ws = [s.weight for s in mine if s.weight and s.reps and s.reps >= k and s.unit == "kg"]
            rm[f"rm{k}"] = max(ws) if ws else None
        vals = [v for v in monthly if v is not None]
        lifts.append(
            {
                "exercise_id": ex_id,
                "name": mine[0].exercise.name if mine else "",
                "monthly": monthly,
                "tested": tested,
                "first": vals[0] if vals else None,
                "current": vals[-1] if vals else None,
                **rm,
            }
        )
    # Volume per muscle group: previous 30 days vs the last 30.
    muscles = defaultdict(lambda: [0.0, 0.0])
    for s in _done_sets(a, today_ - timedelta(days=59), today_).filter(unit="kg"):
        if s.weight and s.reps:
            muscles[s.exercise.category][0 if s.log.date <= today_ - timedelta(days=30) else 1] += s.weight * s.reps / 1000
    weight = a.measurements.filter(metric="weight").order_by("-date", "-id").first()
    prs = PersonalRecord.objects.filter(athlete=a).select_related("exercise").order_by("-date", "-id")[:3]
    return {
        "months": months,
        "body_weight": weight.value if weight else None,
        "lifts": lifts,
        "muscles": [{"category": k, "previous": round(v[0], 2), "current": round(v[1], 2)} for k, v in sorted(muscles.items())],
        "records": [
            {"id": r.pk, "exercise": r.exercise.name, "type": r.type, "value": r.value, "unit": r.unit, "previous": r.previous, "date": r.date} for r in prs
        ],
    }


def endurance(a: Athlete) -> dict:
    from tracking.models import TestResult
    from training.models import LoggedSet

    today = timezone.localdate()
    tests = defaultdict(list)
    for r in TestResult.objects.filter(athlete=a, test__category__in=["spd", "end"]).select_related("test").order_by("date", "id"):
        tests[r.test_id].append(r)
    series = [
        {
            "test_id": tid,
            "name": rs[0].test.name,
            "unit": rs[0].test.unit,
            "better": rs[0].test.better,
            "category": rs[0].test.category,
            "results": [{"id": r.pk, "value": r.value, "date": r.date, "note": r.note} for r in rs],
        }
        for tid, rs in tests.items()
    ]
    # Cardio sessions: workouts with a conditioning exercise.
    cardio_ids = set(
        LoggedSet.objects.filter(log__athlete=a, exercise__category="conditioning", log__date__gte=today - timedelta(days=90)).values_list("log_id", flat=True)
    )
    logs = list(a.workouts.filter(pk__in=cardio_ids).order_by("-date"))
    rhr = list(a.recovery.filter(resting_hr__isnull=False, date__gte=today - timedelta(days=100)).order_by("date").values_list("date", "resting_hr"))
    recent = [v for d, v in rhr if d > today - timedelta(days=14)]
    old = [v for d, v in rhr if d <= today - timedelta(days=76)]
    longest = max(logs, key=lambda x: x.duration_min or 0, default=None)
    return {
        "tests": series,
        "sessions": [
            {"id": x.pk, "date": x.date, "focus": x.focus, "duration_min": x.duration_min, "avg_hr": x.avg_hr, "rpe": x.rpe, "note": x.athlete_note}
            for x in logs
            if x.date > today - timedelta(days=30)
        ],
        "longest": {"duration_min": longest.duration_min, "focus": longest.focus, "date": longest.date} if longest and longest.duration_min else None,
        "resting_hr": {"current": round(sum(recent) / len(recent)) if recent else None, "previous": round(sum(old) / len(old)) if old else None},
    }


def body(a: Athlete) -> dict:
    rows = defaultdict(dict)
    by = {}
    for m in a.measurements.order_by("date", "id"):
        rows[m.date][m.metric] = m.value
        by[m.date] = m.recorded_by
    return {
        "goal_weight_kg": a.goal_weight_kg,
        "schedule": a.measure_schedule or (a.coach.preferences or {}).get("m"),
        "custom_schedule": a.measure_schedule is not None,
        "entries": [{"date": d, "recorded_by": by[d], "values": v} for d, v in sorted(rows.items())],
    }


def recovery(a: Athlete, days: int = 14) -> dict:
    from tracking.models import RecoveryPlan

    today = timezone.localdate()
    since = today - timedelta(days=days - 1)
    checkins = {c.date: c for c in a.recovery.filter(date__gte=since - timedelta(days=days), date__lte=today)}
    plan = RecoveryPlan.objects.filter(athlete=a).first()
    rows = []
    for i in range(days):
        d = since + timedelta(days=i)
        c = checkins.get(d)
        rows.append(
            {"date": d, **({k: getattr(c, k) for k in ("sleep_hours", "sleep_quality", "energy", "stress", "soreness", "fatigue", "resting_hr")} if c else {})}
        )
    prev = [c.sleep_hours for d, c in checkins.items() if d < since and c.sleep_hours is not None]
    return {
        "days": rows,
        "logged_30d": a.recovery.filter(date__gt=today - timedelta(days=30), date__lte=today).count(),
        "sleep_target": plan.sleep_hours if plan else 8,
        "soreness_alert": plan.soreness_alert if plan else 8,
        "previous_sleep": round(sum(prev) / len(prev), 1) if prev else None,
    }


SECTIONS = {"overview": overview, "strength": strength, "endurance": endurance, "body": body, "recovery": recovery}
