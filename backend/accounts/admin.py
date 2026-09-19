import jdatetime

from django import forms
from django.contrib import admin
from django.contrib.auth.models import User, Group
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.forms import UserCreationForm

from .models import Coach


admin.site.unregister(User)


@admin.register(User)
class CustomUserAdmin(UserAdmin):

    class Media:
        css = {
            "all": ("admin/custom_admin.css",)
        }

    list_display = (
        "username",
        "email",
        "show_groups",
        "show_active",
        "jalali_date_joined",
    )

    list_filter = (
        "is_active",
        "is_staff",
        "is_superuser",
        "groups",
        "date_joined",
    )

    search_fields = (
        "username",
        "email",
    )

    ordering = ("-date_joined",)

    list_per_page = 20

    date_hierarchy = "date_joined"

    filter_horizontal = (
        "groups",
        "user_permissions",
    )

    @admin.display(description="Group")
    def show_groups(self, obj):
        groups = obj.groups.all()

        if not groups.exists():
            return "Admin"

        return ", ".join(
            group.name for group in groups
        )

    @admin.display(
        description="The situation",
        boolean=True,
        ordering="is_active",
    )
    def show_active(self, obj):
        return obj.is_active

    @admin.display(
        description="Date of membership",
        ordering="date_joined",
    )
    def jalali_date_joined(self, obj):

        date = jdatetime.datetime.fromgregorian(
            datetime=obj.date_joined
        )

        return date.strftime("%Y/%m/%d - %H:%M")


class CoachCreationForm(UserCreationForm):

    class Meta:
        model = Coach
        fields = (
            "username",
            "email",
        )


@admin.register(Coach)
class CoachAdmin(UserAdmin):

    add_form = CoachCreationForm

    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": (
                    "username",
                    "email",
                    "password1",
                    "password2",
                ),
            },
        ),
    )

    class Media:
        css = {
            "all": ("admin/custom_admin.css",)
        }

    list_display = (
        "username",
        "email",
        "show_active",
        "jalali_date_joined",
    )

    list_filter = (
        "is_active",
        "date_joined",
    )

    search_fields = (
        "username",
        "email",
    )

    ordering = ("-date_joined",)

    list_per_page = 20

    date_hierarchy = "date_joined"

    @admin.display(
        description="The situation",
        boolean=True,
        ordering="is_active",
    )
    def show_active(self, obj):
        return obj.is_active

    @admin.display(
        description="Date of membership",
        ordering="date_joined",
    )
    def jalali_date_joined(self, obj):

        date = jdatetime.datetime.fromgregorian(
            datetime=obj.date_joined
        )

        return date.strftime("%Y/%m/%d - %H:%M")

    def get_queryset(self, request):
        queryset = super().get_queryset(request)

        return queryset.filter(
            groups__name="Coach"
        ).distinct()

    def save_model(self, request, obj, form, change):

        obj.is_staff = False
        obj.is_superuser = False
        obj.is_active = True

        super().save_model(
            request,
            obj,
            form,
            change
        )

        coach_group, created = Group.objects.get_or_create(
            name="Coach"
        )

        obj.groups.add(coach_group)