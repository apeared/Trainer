from django.contrib.auth.models import User, Group
from django.test import TestCase
from django.urls import reverse

from accounts.admin import CoachAdmin
from accounts.models import Coach


class CoachAdminTest(TestCase):

    def setUp(self):
        self.admin_user = User.objects.create_superuser(
            username="admin",
            email="admin@test.com",
            password="Admin12345"
        )

        self.client.force_login(self.admin_user)

        self.coach_group = Group.objects.create(
            name="Coach"
        )

    def test_coach_creation(self):
        coach = Coach.objects.create_user(
            username="coach1",
            email="coach@test.com",
            password="Coach12345",
            phone="09121234567",
        )

        coach.groups.add(self.coach_group)

        self.assertEqual(
            coach.username,
            "coach1"
        )

        self.assertEqual(
            coach.email,
            "coach@test.com"
        )

        self.assertEqual(
            coach.phone,
            "09121234567"
        )

    def test_coach_password_is_hashed(self):
        coach = Coach.objects.create_user(
            username="coach2",
            email="coach2@test.com",
            password="Coach12345",
            phone="09120000000",
        )

        coach.groups.add(self.coach_group)

        self.assertNotEqual(
            coach.password,
            "Coach12345"
        )

        self.assertTrue(
            coach.check_password("Coach12345")
        )

    def test_coach_group_is_assigned(self):
        coach = Coach.objects.create_user(
            username="coach3",
            email="coach3@test.com",
            password="Coach12345",
            phone="09123333333",
        )

        coach.groups.add(self.coach_group)

        self.assertTrue(
            coach.groups.filter(
                name="Coach"
            ).exists()
        )

    def test_coach_is_active(self):
        coach = Coach.objects.create_user(
            username="coach4",
            email="coach4@test.com",
            password="Coach12345",
            phone="09124444444",
        )

        coach.is_active = True
        coach.is_staff = False
        coach.is_superuser = False
        coach.save()

        self.assertTrue(coach.is_active)
        self.assertFalse(coach.is_staff)
        self.assertFalse(coach.is_superuser)

    def test_coach_admin_list_page(self):
        response = self.client.get(
            reverse("admin:accounts_coach_changelist")
        )

        self.assertEqual(
            response.status_code,
            200
        )

    def test_coach_admin_add_page(self):
        response = self.client.get(
            reverse("admin:accounts_coach_add")
        )

        self.assertEqual(
            response.status_code,
            200
        )

    def test_coach_admin_contains_phone_field(self):
        response = self.client.get(
            reverse("admin:accounts_coach_add")
        )

        self.assertContains(
            response,
            'name="phone"'
        )

    def test_only_coaches_are_visible(self):
        coach = Coach.objects.create_user(
            username="coach5",
            email="coach5@test.com",
            password="Coach12345",
            phone="09125555555",
        )

        coach.groups.add(self.coach_group)

        normal_user = User.objects.create_user(
            username="normal",
            email="normal@test.com",
            password="Normal12345",
        )

        queryset = CoachAdmin(
            Coach,
            None
        ).get_queryset(
            self.client.request().wsgi_request
            if hasattr(self.client.request(), "wsgi_request")
            else None
        )

        self.assertIn(
            coach,
            queryset
        )

        self.assertNotIn(
            normal_user,
            queryset
        )

    def test_coach_search_by_phone(self):
        coach = Coach.objects.create_user(
            username="coach6",
            email="coach6@test.com",
            password="Coach12345",
            phone="09129999999",
        )

        coach.groups.add(self.coach_group)

        response = self.client.get(
            reverse("admin:accounts_coach_changelist"),
            {
                "q": "09129999999"
            }
        )

        self.assertEqual(
            response.status_code,
            200
        )

        self.assertContains(
            response,
            "coach6"
        )