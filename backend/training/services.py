"""Program assignment, today's session and set logging (with automatic PR detection)."""

import copy
from datetime import date

from django.db import transaction
from django.utils import timezone

from coaching.models import Athlete, program_week_of

from .models import PY_WEEKDAY, LoggedSet, PersonalRecord, Program, WorkoutLog


@transaction.atomic
def assign(template: Program, athletes: list[Athlete], start: date) -> list[Program]:
    """Give each athlete their own copy of the program; later template edits never reach the copies."""
    copies = []
    for athlete in athletes:
        p = Program.objects.create(
            coach=template.coach,
            name=template.name,
            goal=template.goal,
            sport=template.sport,
            description=template.description,
            kind=Program.Kind.COPY,
            template=template if template.kind == Program.Kind.TEMPLATE else template.template,
            athlete=athlete,
            version=template.version,
            duration_weeks=template.duration_weeks,
            sessions_per_week=template.sessions_per_week,
            weeks=copy.deepcopy(template.weeks),
        )
        p.sync_exercises()
        athlete.program, athlete.program_start = p, start
        athlete.save(update_fields=["program", "program_start"])
        copies.append(p)
    return copies


def session_for(athlete: Athlete, day: date) -> dict:
    """What the athlete's program prescribes on `day`: `{program, week, weekday, day}` (day may be None)."""
    weekday = PY_WEEKDAY[day.weekday()]
    program, start = athlete.program, athlete.program_start
    if program is None or start is None or day < start:
        return {"program": program, "week": None, "weekday": weekday, "day": None}
    week = program_week_of(start, day)
    return {"program": program, "week": week, "weekday": weekday, "day": program.day(week, weekday) if week <= program.duration_weeks else None}


@transaction.atomic
def start_workout(athlete: Athlete, day: date) -> WorkoutLog:
    """Open (or resume) the day's log with every prescribed set prefilled as a target."""
    s = session_for(athlete, day)
    log, created = WorkoutLog.objects.select_for_update().get_or_create(
        athlete=athlete,
        date=day,
        defaults={"program": s["program"], "week": s["week"], "weekday": s["weekday"], "focus": (s["day"] or {}).get("focus", "")},
    )
    if log.status in (WorkoutLog.Status.PLANNED, WorkoutLog.Status.MISSED):
        log.status = WorkoutLog.Status.IN_PROGRESS
        log.started_at = log.started_at or timezone.now()
        log.save(update_fields=["status", "started_at"])
    if created and s["day"]:
        LoggedSet.objects.bulk_create(
            LoggedSet(
                log=log,
                exercise_id=slot["exercise_id"],
                slot=i,
                index=j,
                target_reps=st.get("reps", ""),
                target_value=st.get("value"),
                unit=st.get("unit", "kg"),
            )
            for i, slot in enumerate(s["day"].get("exercises", []))
            for j, st in enumerate(slot.get("sets", []))
        )
    athlete.last_active_at = timezone.now()
    athlete.save(update_fields=["last_active_at"])
    return log


def update_pr(s: LoggedSet) -> PersonalRecord | None:
    """A done kg set is a PR when its load beats the athlete's best earlier load for at least as many reps
    (e.g. 72.5 kg × 8 beats a previous best of 70 kg × 8+). The first time an exercise is logged sets
    the baseline and isn't a PR. Undoing the set removes the record."""
    PersonalRecord.objects.filter(logged_set=s).delete()
    s.is_pr = False
    weight, reps = s.weight, s.reps
    if not s.done or s.unit != "kg" or not weight or not reps:
        return None
    earlier = (
        LoggedSet.objects.filter(log__athlete=s.log.athlete, exercise=s.exercise, done=True, unit="kg", log__date__lte=s.log.date)
        .exclude(pk=s.pk)
        .exclude(log=s.log, slot__gt=s.slot)
        .exclude(log=s.log, slot=s.slot, index__gt=s.index)
    )
    best = max((x.weight for x in earlier if x.weight and (x.reps or 0) >= reps), default=None)
    if best is None or weight <= best:
        return None
    s.is_pr = True
    return PersonalRecord.objects.create(
        athlete=s.log.athlete, exercise=s.exercise, type=f"{reps}RM", value=weight, unit="kg", date=s.log.date, previous=best, logged_set=s
    )


@transaction.atomic
def log_set(s: LoggedSet, *, done: bool, actual_reps: str | None = None, actual_value: float | None = None) -> LoggedSet:
    """Tick = done as prescribed; `actual_*` only when different from the target."""
    s.done = done
    s.actual_reps = "" if actual_reps in (None, s.target_reps) else actual_reps
    s.actual_value = None if actual_value is None or actual_value == s.target_value else actual_value
    update_pr(s)
    s.save()
    log = s.log
    if log.status == WorkoutLog.Status.PLANNED:
        log.status = WorkoutLog.Status.IN_PROGRESS
        log.started_at = log.started_at or timezone.now()
        log.save(update_fields=["status", "started_at"])
    return s


def finish_workout(log: WorkoutLog, *, rpe=None, note="", duration_min=None, avg_hr=None, **cardio) -> dict:
    sets = list(log.sets.all())
    done = sum(1 for s in sets if s.done)
    log.status = WorkoutLog.Status.COMPLETED if sets and done == len(sets) else WorkoutLog.Status.PARTIAL if done else WorkoutLog.Status.MISSED
    if log.finished_at:
        # Saved again after «ویرایش تمرین» (#64): recount the status, keep the original finish time,
        # duration, RPE and heart rate unless new values are sent.
        log.duration_min = duration_min if duration_min is not None else log.duration_min
        log.rpe = rpe if rpe is not None else log.rpe
        log.avg_hr = avg_hr if avg_hr is not None else log.avg_hr
    else:
        log.finished_at = timezone.now()
        if duration_min is None and log.started_at:
            duration_min = max(1, round((log.finished_at - log.started_at).total_seconds() / 60))
        log.duration_min, log.rpe, log.avg_hr = duration_min, rpe, avg_hr
    for k in ("distance_km", "max_hr", "cadence_spm", "elevation_m", "aerobic_te", "anaerobic_te", "lt_hr", "lt_pace"):
        if cardio.get(k) is not None:
            setattr(log, k, cardio[k])
    log.athlete_note = note or log.athlete_note
    log.save()
    prs = PersonalRecord.objects.filter(logged_set__log=log).select_related("exercise")
    return {
        "done": done,
        "total": len(sets),
        "volume_kg": log.volume_kg,
        "duration_min": log.duration_min,
        "prs": [{"exercise_id": p.exercise_id, "exercise_name": p.exercise.name, "type": p.type, "value": p.value, "previous": p.previous} for p in prs],
    }
