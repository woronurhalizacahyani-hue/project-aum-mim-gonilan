from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.management import call_command
from django.utils import timezone
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .models import Berita, Pesan, Profil


class MadrasahTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_data")

    def setUp(self):
        cache.clear()

    def test_public_pages(self):
        for resource in ["profil", "pengurus", "layanan", "agenda", "berita", "tautan"]:
            with self.subTest(resource=resource):
                self.assertEqual(self.client.get(f"/api/{resource}/").status_code, 200)

    def test_profile_includes_graduation_goals(self):
        profile = Profil.objects.get(pk=1)
        profile.tujuan = "Juz \u00e2\u20ac\u02dcAmma"
        profile.save(update_fields=["tujuan"])
        call_command("seed_data")

        response = self.client.get("/api/profil/")
        goals = response.data["tujuan"].splitlines()
        self.assertEqual(len(goals), 6)
        self.assertIn("Juz 30", goals[1])
        self.assertIn("Juz \u2018Amma", goals[1])
        self.assertNotIn("\u00e2\u20ac", goals[1])

    def test_hidden_news(self):
        today = timezone.localdate()
        for status, day in [("draf", today), ("terbit", today + timedelta(days=1))]:
            article = Berita.objects.create(judul="Berita uji", status=status, tanggal_terbit=day)
            self.assertEqual(self.client.get(f"/api/berita/{article.slug}/").status_code, 404)
        self.assertEqual(self.client.get("/api/berita/?search=Berita+uji").data["count"], 0)

    def test_contact(self):
        payload = dict(nama="Pengunjung", subjek="Pertanyaan", pesan="Apa program madrasah?", email="uji@example.org")
        self.assertEqual(self.client.post("/api/pesan/", payload).status_code, 201)
        self.assertTrue(Pesan.objects.filter(**payload).exists())

    def test_contact_validation(self):
        response = self.client.post("/api/pesan/", {"email": "salah"})
        self.assertEqual(response.status_code, 400)
        self.assertIn("email", response.data)
        self.assertIn("pesan", response.data)

    def test_staff_login_required(self):
        self.assertEqual(self.client.get("/api/kelola/berita/").status_code, 401)

    def test_staff_permissions(self):
        for staff, status in [(False, 403), (True, 201)]:
            user = get_user_model().objects.create_user(username=str(staff), is_staff=staff)
            self.client.credentials(HTTP_AUTHORIZATION="Token " + Token.objects.create(user=user).key)
            response = self.client.post("/api/kelola/berita/", {"judul": "Artikel baru", "tanggal_terbit": "2026-12-01"})
            self.assertEqual(response.status_code, status)
