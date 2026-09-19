from django.test import TestCase
from django.test import TestCase
from django.contrib.auth.models import User, Group
from django.urls import reverse

# Create your tests here.
class CoachTests(TestCase):

    def setUp(self):
        self.coach_group = Group.objects.create(name="Coach")

        self.coach = User.objects.create_user(
            username="coach1",
            email="coach@test.com",
            password="12345678"
        )

        self.coach.is_staff = False
        self.coach.is_superuser = False
        self.coach.save()

        self.coach.groups.add(self.coach_group)

    def test_coach_created(self):
        self.assertEqual(self.coach.username, "coach1")
        self.assertEqual(self.coach.email, "coach@test.com")

    def test_coach_is_not_staff(self):
        self.assertFalse(self.coach.is_staff)

    def test_coach_is_not_superuser(self):
        self.assertFalse(self.coach.is_superuser)

    def test_coach_has_coach_group(self):
        self.assertTrue(
            self.coach.groups.filter(name="Coach").exists()
        )

    def test_coach_can_login(self):
        success = self.client.login(
            username="coach1",
            password="12345678"
        )

        self.assertTrue(success)

    def test_coach_cannot_access_admin(self):
        self.client.login(
            username="coach1",
            password="12345678"
        )

        response = self.client.get("/admin/")

        self.assertEqual(response.status_code, 302)