from datetime import timedelta

from django.db import transaction
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import mixins, serializers, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts import services
from accounts.serializers import LinkRequestSerializer, LinkSerializer
from core.models import audit
from core.permissions import AdminAnyPerm, AdminPerm, IsAthlete, IsCoach, admin_can, is_admin, is_coach

from . import stats
from .models import AccountStatus, Athlete, Coach, HealthProfile, TestDefinition
from .serializers import (
    AthleteCreateSerializer,
    AthleteSerializer,
    CoachCreateSerializer,
    CoachProfileSerializer,
    CoachSerializer,
    HealthProfileSerializer,
    TestDefinitionSerializer,
)

BRANDING_FIELDS = {"app_name", "initials", "primary", "secondary", "theme", "logo"}


class ExtendSerializer(serializers.Serializer):
    days = serializers.IntegerField(min_value=1, max_value=1095, default=30)


class StatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=[AccountStatus.ACTIVE, AccountStatus.INACTIVE, AccountStatus.PAUSED])


def filter_effective_status(qs, value: str | None):
    """`?status=` on the *effective* status (an expired active coach counts as inactive)."""
    if not value:
        return qs
    now = timezone.now()
    expired = Q(status=AccountStatus.ACTIVE, expires_at__lte=now)
    if value == AccountStatus.ACTIVE:
        return qs.filter(status=AccountStatus.ACTIVE).exclude(expires_at__lte=now)
    if value == AccountStatus.INACTIVE:
        return qs.filter(Q(status=AccountStatus.INACTIVE) | expired)
    if value == "expiring":
        return qs.filter(status=AccountStatus.ACTIVE, expires_at__gt=now, expires_at__lte=now + timedelta(days=7))
    return qs.filter(status=value)


@extend_schema(parameters=[OpenApiParameter("status", str, description="active · inactive (incl. expired) · invited · draft · paused · expiring (≤ 7 days)")])
class CoachViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, mixins.CreateModelMixin, mixins.UpdateModelMixin, viewsets.GenericViewSet):
    """Coach workspaces (A03–A05, A07). Any admin with `cm` or `br` reads; `cm` creates, extends and changes
    status; branding fields need `br`."""

    serializer_class = CoachSerializer
    queryset = Coach.objects.select_related("user").prefetch_related("tests")
    search_fields = ["user__name", "user__email", "app_name"]
    ordering_fields = ["created_at", "expires_at", "user__name", "user__last_login"]
    filterset_fields = ["sport"]
    http_method_names = ["get", "post", "patch"]

    def get_permissions(self):
        # Any admin with `cm` or `br` gets in; each action then checks the key it needs.
        return [AdminPerm("cm", read_key="br")()] if self.request.method != "PATCH" else [AdminAnyPerm("cm", "br")()]

    def get_queryset(self):
        return filter_effective_status(super().get_queryset(), self.request.query_params.get("status"))

    def get_serializer_class(self):
        return CoachCreateSerializer if self.action == "create" else CoachSerializer

    @extend_schema(request=CoachCreateSerializer, responses=CoachSerializer)
    def create(self, request):
        s = CoachCreateSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        with transaction.atomic():
            coach = s.save()
            audit(request.user, "coach.create", coach)
            if s.validated_data["send_invite"]:
                services.issue_invite(kind="coach", email=coach.user.email, name=coach.user.name, by=request.user, send=True, user=coach.user, coach=coach)
        return Response(CoachSerializer(coach, context={"request": request}).data, status=status.HTTP_201_CREATED)

    def perform_update(self, serializer):
        fields = set(serializer.validated_data) | {f"user.{k}" for k in serializer.validated_data.get("user", {})}
        if fields & BRANDING_FIELDS and not admin_can(self.request.user, "br"):
            raise PermissionDenied("Branding needs the branding permission.")
        if fields - BRANDING_FIELDS and not admin_can(self.request.user, "cm"):
            raise PermissionDenied("Needs the coach-management permission.")
        serializer.save()
        audit(self.request.user, "coach.update", serializer.instance, fields=",".join(sorted(fields)))

    @extend_schema(request=ExtendSerializer, responses=CoachSerializer)
    @action(detail=True, methods=["post"])
    def extend(self, request, pk=None):
        """Extend validity by N days (default 30) from the later of today and the end date; reactivates."""
        coach = self.get_object()
        s = ExtendSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        if coach.validity_days is None:
            raise ValidationError({"days": "This account is unlimited."})
        coach.extend(s.validated_data["days"])
        coach.save()
        audit(request.user, "coach.extend", coach, days=s.validated_data["days"], expires_at=coach.expires_at.isoformat())
        return Response(CoachSerializer(coach, context={"request": request}).data)

    @extend_schema(request=StatusSerializer, responses=CoachSerializer)
    @action(detail=True, methods=["post"])
    def status(self, request, pk=None):
        """Activate / deactivate / pause. Deactivating ends the coach's sessions; data is retained."""
        coach = self.get_object()
        s = StatusSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        new = s.validated_data["status"]
        if new == AccountStatus.ACTIVE:
            if coach.user.pending:
                raise ValidationError({"status": "The coach hasn't accepted the invite yet."})
            coach.activate()
        else:
            coach.status = new
            coach.user.end_sessions()
        coach.save()
        audit(request.user, "coach.activate" if new == AccountStatus.ACTIVE else "coach.deactivate", coach, status=new)
        return Response(CoachSerializer(coach, context={"request": request}).data)

    @extend_schema(request=LinkRequestSerializer, responses=LinkSerializer)
    @action(detail=True, methods=["post"])
    def invite(self, request, pk=None):
        """New 7-day invite link: emailed (`send: true`) or returned for copying (audit-logged)."""
        coach = self.get_object()
        if not coach.user.pending:
            raise ValidationError({"detail": "The coach already has an account. Use a reset link instead."})
        s = LinkRequestSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        link = services.issue_invite(
            kind="coach", email=coach.user.email, name=coach.user.name, by=request.user, send=s.validated_data["send"], user=coach.user, coach=coach
        )
        if coach.status == AccountStatus.DRAFT:
            coach.status = AccountStatus.INVITED
            coach.save(update_fields=["status"])
        return Response(LinkSerializer(link).data)


class CoachProfileView(APIView):
    """The signed-in coach's settings (C32): name, sport, bio, measurement cadence."""

    permission_classes = [IsCoach]

    @extend_schema(responses=CoachProfileSerializer)
    def get(self, request):
        return Response(CoachProfileSerializer(request.user.coach, context={"request": request}).data)

    @extend_schema(request=CoachProfileSerializer, responses=CoachProfileSerializer)
    def patch(self, request):
        s = CoachProfileSerializer(request.user.coach, data=request.data, partial=True, context={"request": request})
        s.is_valid(raise_exception=True)
        s.save()
        return Response(s.data)


class TestDefinitionViewSet(viewsets.ModelViewSet):
    """Coach-defined performance tests (C32)."""

    serializer_class = TestDefinitionSerializer
    permission_classes = [IsCoach]
    pagination_class = None

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return TestDefinition.objects.none()
        return TestDefinition.objects.filter(coach=self.request.user.coach)

    def perform_create(self, serializer):
        if TestDefinition.objects.filter(coach=self.request.user.coach, name=serializer.validated_data["name"]).exists():
            raise ValidationError({"name": "A test with this name exists."}, code="conflict")
        serializer.save(coach=self.request.user.coach)


class BulkStatusSerializer(serializers.Serializer):
    ids = serializers.ListField(child=serializers.IntegerField(), min_length=1, max_length=500)
    status = serializers.ChoiceField(choices=[AccountStatus.ACTIVE, AccountStatus.INACTIVE, AccountStatus.PAUSED])


class TransferSerializer(serializers.Serializer):
    coach_id = serializers.IntegerField()


class AthletePermission(AdminPerm("ath")):
    """Admins with `ath` (account management only) or coaches (their own athletes)."""

    def has_permission(self, request, view):
        return is_coach(request.user) or super().has_permission(request, view)


@extend_schema(parameters=[OpenApiParameter("coach", int), OpenApiParameter("status", str), OpenApiParameter("goal", str)])
class AthleteViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, mixins.CreateModelMixin, mixins.UpdateModelMixin, viewsets.GenericViewSet):
    """Athletes. Coaches: their own (C11–C13). Admins with `ath`: everyone, accounts only (A06) — never health,
    training or nutrition data."""

    serializer_class = AthleteSerializer
    permission_classes = [AthletePermission]
    search_fields = ["name", "email", "phone"]
    ordering_fields = ["name", "created_at", "last_active_at"]
    filterset_fields = ["status", "goal", "gender", "coach"]
    http_method_names = ["get", "post", "patch", "put"]

    def get_queryset(self):
        qs = Athlete.objects.select_related("coach__user", "user", "program")
        user = self.request.user
        if is_coach(user):
            return qs.filter(coach=user.coach)
        return qs if is_admin(user) else qs.none()

    def get_serializer_class(self):
        return AthleteCreateSerializer if self.action == "create" else AthleteSerializer

    def coach_only(self):
        if not is_coach(self.request.user):
            raise PermissionDenied("Coaches only.")

    @extend_schema(request=AthleteCreateSerializer, responses=AthleteCreateSerializer)
    def create(self, request):
        self.coach_only()
        coach = request.user.coach
        s = AthleteCreateSerializer(data=request.data, context={"request": request})
        s.is_valid(raise_exception=True)
        invite = s.validated_data.pop("invite")
        invite = None if invite == "none" else invite
        if coach.athlete_cap is not None and coach.athlete_count >= coach.athlete_cap:
            raise ValidationError({"detail": "Athlete limit reached."}, code="cap_reached")
        with transaction.atomic():
            athlete = Athlete.objects.create(coach=coach, status=AccountStatus.INVITED if invite else AccountStatus.DRAFT, **s.validated_data)
            link = None
            if invite:
                link = services.issue_invite(
                    kind="athlete", email=athlete.email, name=athlete.name, by=request.user, send=invite == "email", athlete=athlete, coach=coach
                )
        data = AthleteSerializer(athlete, context={"request": request}).data
        data["invite_link"] = link
        return Response(data, status=status.HTTP_201_CREATED)

    def perform_update(self, serializer):
        self.coach_only()
        serializer.save()

    @extend_schema(request=BulkStatusSerializer, responses={200: dict})
    @action(detail=False, methods=["post"], url_path="bulk-status")
    def bulk_status(self, request):
        """Activate / deactivate / pause many athletes. Only athletes with an account can be active."""
        s = BulkStatusSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        qs = self.get_queryset().filter(pk__in=s.validated_data["ids"])
        new = s.validated_data["status"]
        eligible = qs.exclude(user=None) if new == AccountStatus.ACTIVE else qs
        users = [a.user for a in eligible if a.user and new != AccountStatus.ACTIVE]
        updated = eligible.update(status=new)
        for u in users:
            u.end_sessions()
        audit(request.user, "athlete.status", None, ids=",".join(map(str, s.validated_data["ids"])), status=new)
        return Response({"updated": updated, "skipped": qs.count() - updated})

    @extend_schema(request=TransferSerializer, responses=AthleteSerializer)
    @action(detail=True, methods=["post"])
    def transfer(self, request, pk=None):
        """Move an athlete (and all their data) to another coach. Admins only."""
        if not is_admin(request.user):
            raise PermissionDenied()
        athlete = self.get_object()
        s = TransferSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        coach = get_object_or_404(Coach, pk=s.validated_data["coach_id"])
        old = athlete.coach_id
        athlete.coach = coach
        athlete.save(update_fields=["coach"])
        audit(request.user, "athlete.transfer", athlete, from_coach=old, to_coach=coach.pk)
        return Response(AthleteSerializer(athlete, context={"request": request}).data)

    @extend_schema(request=LinkRequestSerializer, responses=LinkSerializer)
    @action(detail=True, methods=["post"])
    def invite(self, request, pk=None):
        """New 7-day invite link: emailed or returned for copying (audit-logged)."""
        athlete = self.get_object()
        if athlete.user_id:
            raise ValidationError({"detail": "The athlete already has an account."})
        s = LinkRequestSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        link = services.issue_invite(
            kind="athlete", email=athlete.email, name=athlete.name, by=request.user, send=s.validated_data["send"], athlete=athlete, coach=athlete.coach
        )
        if athlete.status == AccountStatus.DRAFT:
            athlete.status = AccountStatus.INVITED
            athlete.save(update_fields=["status"])
        return Response(LinkSerializer(link).data)

    @extend_schema(methods=["GET"], responses=HealthProfileSerializer)
    @extend_schema(methods=["PUT"], request=HealthProfileSerializer, responses=HealthProfileSerializer)
    @action(detail=True, methods=["get", "put"])
    def health(self, request, pk=None):
        """Athlete health profile — the coach only; every read and edit is audit-logged."""
        self.coach_only()
        athlete = self.get_object()
        profile, _ = HealthProfile.objects.get_or_create(athlete=athlete)
        if request.method == "GET":
            audit(request.user, "health.view", athlete)
            return Response(HealthProfileSerializer(profile).data)
        s = HealthProfileSerializer(profile, data=request.data)
        s.is_valid(raise_exception=True)
        s.save(updated_by=request.user)
        audit(request.user, "health.edit", athlete)
        return Response(s.data)


class MyAthleteSerializer(AthleteSerializer):
    class Meta(AthleteSerializer.Meta):
        read_only_fields = [*AthleteSerializer.Meta.read_only_fields, "email"]


class MyAthleteView(APIView):
    """The signed-in athlete's profile (M45, invite basics step in M48)."""

    permission_classes = [IsAthlete]

    @extend_schema(responses=MyAthleteSerializer)
    def get(self, request):
        return Response(MyAthleteSerializer(request.user.athlete, context={"request": request}).data)

    @extend_schema(request=MyAthleteSerializer, responses=MyAthleteSerializer)
    def patch(self, request):
        s = MyAthleteSerializer(request.user.athlete, data=request.data, partial=True, context={"request": request})
        s.is_valid(raise_exception=True)
        athlete = s.save()
        user_fields = {k: getattr(athlete, k) for k in ("name", "phone") if k in s.validated_data}
        if user_fields:
            for k, v in user_fields.items():
                setattr(request.user, k, v)
            request.user.save(update_fields=list(user_fields))
        return Response(s.data)


class MyHealthView(APIView):
    """The athlete's own health profile (M46)."""

    permission_classes = [IsAthlete]

    @extend_schema(responses=HealthProfileSerializer)
    def get(self, request):
        profile, _ = HealthProfile.objects.get_or_create(athlete=request.user.athlete)
        return Response(HealthProfileSerializer(profile).data)

    @extend_schema(request=HealthProfileSerializer, responses=HealthProfileSerializer)
    def put(self, request):
        profile, _ = HealthProfile.objects.get_or_create(athlete=request.user.athlete)
        s = HealthProfileSerializer(profile, data=request.data)
        s.is_valid(raise_exception=True)
        s.save(updated_by=request.user)
        return Response(s.data)


class CoachDashboardView(APIView):
    """C10: roster summary, athletes needing attention, today's sessions and the expiry warning."""

    permission_classes = [IsCoach]

    @extend_schema(responses={200: dict})
    def get(self, request):
        coach = request.user.coach
        today = timezone.localdate()
        athletes = list(Athlete.objects.filter(coach=coach, status=AccountStatus.ACTIVE).select_related("program"))
        attention, adherence = [], []
        for a in athletes:
            flag, value = stats.attention(a, today)
            if flag:
                attention.append({"athlete_id": a.pk, "name": a.name, "flag": flag, "flag_value": value})
            pct = stats.adherence_pct(a, today=today)
            if pct is not None:
                adherence.append(pct)
        from training.models import WorkoutLog

        todays = WorkoutLog.objects.filter(athlete__coach=coach, date=today)
        return Response(
            {
                "athletes": {"active": len(athletes), "total": coach.athlete_count, "cap": coach.athlete_cap},
                "adherence_pct": round(sum(adherence) / len(adherence)) if adherence else None,
                "today": {
                    "completed": todays.filter(status="completed").count(),
                    "in_progress": todays.filter(status="in-progress").count(),
                    "scheduled": sum(1 for a in athletes if stats.expected_sessions(a, today, today)),
                },
                "attention": attention,
                "account": {
                    "status": coach.effective_status,
                    "expires_at": coach.expires_at,
                    "days_left": coach.days_left,
                    "warn": coach.days_left is not None and coach.days_left <= coach.reminder_days,
                },
            }
        )


class AdminStatsView(APIView):
    """A02 platform KPIs (admins with `rep`)."""

    permission_classes = [AdminPerm("rep")]

    @extend_schema(responses={200: dict})
    def get(self, request):
        coaches = Coach.objects.all()
        now = timezone.now()
        expiring = filter_effective_status(coaches, "expiring").select_related("user").order_by("expires_at")
        return Response(
            {
                "coaches": {s: filter_effective_status(coaches, s).count() for s in ["active", "inactive", "invited", "draft", "paused"]},
                "athletes": {"total": Athlete.objects.count(), "active": Athlete.objects.filter(status=AccountStatus.ACTIVE).count()},
                "new_coaches_30d": coaches.filter(created_at__gte=now - timedelta(days=30)).count(),
                "expiring": [
                    {"id": c.pk, "name": c.user.name, "app_name": c.app_name, "expires_at": c.expires_at, "days_left": c.days_left} for c in expiring[:20]
                ],
            }
        )
