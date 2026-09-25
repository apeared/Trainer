from django.db.models import Count, Max, OuterRef, Q, Subquery
from django.shortcuts import get_object_or_404
from django.utils import timezone
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import mixins, serializers, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from coaching.models import Athlete
from core.permissions import IsCoach, IsCoachOrAthlete, is_athlete

from .models import Message


class MessageSerializer(serializers.ModelSerializer):
    athlete_id = serializers.IntegerField(source="athlete.pk", read_only=True)
    # Coaches pass `athlete`; athletes always write to their own thread.
    athlete = serializers.IntegerField(write_only=True, required=False)
    status = serializers.SerializerMethodField()

    class Meta:
        model = Message
        fields = ["id", "athlete", "athlete_id", "sender", "text", "attachment", "ref", "created_at", "read_at", "status"]
        read_only_fields = ["sender", "created_at", "read_at"]

    def get_status(self, m) -> str:
        return "read" if m.read_at else "sent"

    def validate(self, attrs):
        if not attrs.get("text", "").strip() and not attrs.get("attachment"):
            raise ValidationError({"text": "Write a message or attach a file."})
        return attrs


@extend_schema(
    parameters=[
        OpenApiParameter("athlete", int, description="Required for coaches."),
        OpenApiParameter("after", int, description="Only messages newer than this id (polling)."),
        OpenApiParameter("before", int, description="Only messages older than this id (history)."),
    ]
)
class MessageViewSet(mixins.ListModelMixin, mixins.CreateModelMixin, viewsets.GenericViewSet):
    """Coach ↔ athlete chat (C33, M47). One thread per athlete. Poll with `?after=<last id>`."""

    serializer_class = MessageSerializer
    permission_classes = [IsCoachOrAthlete]
    pagination_class = None
    PAGE = 50

    def thread(self, athlete_id=None) -> Athlete:
        user = self.request.user
        if is_athlete(user):
            return user.athlete
        athlete_id = athlete_id or self.request.query_params.get("athlete")
        if not athlete_id or not str(athlete_id).isdigit():
            raise ValidationError({"athlete": "This field is required."})
        return get_object_or_404(Athlete, pk=athlete_id, coach=user.coach)

    def sender(self) -> str:
        return "athlete" if is_athlete(self.request.user) else "coach"

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Message.objects.none()
        qs = Message.objects.filter(athlete=self.thread())
        p = self.request.query_params
        if p.get("after", "").isdigit():
            return qs.filter(pk__gt=p["after"])[: self.PAGE]
        if p.get("before", "").isdigit():
            qs = qs.filter(pk__lt=p["before"])
        # Latest page, oldest first.
        ids = list(qs.order_by("-created_at", "-id").values_list("pk", flat=True)[: self.PAGE])
        return Message.objects.filter(pk__in=ids)

    def perform_create(self, serializer):
        athlete = self.thread(serializer.validated_data.pop("athlete", None))
        serializer.save(athlete=athlete, sender=self.sender(), sender_user=self.request.user)

    @extend_schema(request=None, responses={200: dict})
    @action(detail=False, methods=["post"])
    def read(self, request):
        """Mark the other side's messages in the thread as read."""
        other = "coach" if self.sender() == "athlete" else "athlete"
        n = Message.objects.filter(athlete=self.thread(request.data.get("athlete")), sender=other, read_at=None).update(read_at=timezone.now())
        return Response({"updated": n})


class ThreadListView(APIView):
    """C33 inbox: the coach's athletes with their last message and unread count, most recent first."""

    permission_classes = [IsCoach]

    @extend_schema(responses={200: dict})
    def get(self, request):
        last = Message.objects.filter(athlete=OuterRef("pk")).order_by("-created_at", "-id")
        rows = (
            Athlete.objects.filter(coach=request.user.coach)
            .annotate(
                last_at=Max("messages__created_at"),
                unread=Count("messages", filter=Q(messages__sender="athlete", messages__read_at=None)),
                last_text=Subquery(last.values("text")[:1]),
                last_sender=Subquery(last.values("sender")[:1]),
            )
            .filter(last_at__isnull=False)
            .order_by("-last_at")
        )
        return Response(
            [
                {"athlete_id": a.pk, "name": a.name, "last_at": a.last_at, "last_text": a.last_text, "last_sender": a.last_sender, "unread": a.unread}
                for a in rows
            ]
        )
