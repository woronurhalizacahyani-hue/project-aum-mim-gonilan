from datetime import timedelta
from tempfile import TemporaryDirectory

from django import forms
from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib import admin as django_admin
from django.contrib.auth.models import Permission
from django.core.cache import cache
from django.core.management import call_command
from django.test import override_settings
from django.utils import timezone
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .models import Agenda, Berita, Ekstrakurikuler, Layanan, Pengurus, Pesan, Profil, Tautan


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

    def test_public_pengurus_uses_seeded_level_order(self):
        response = self.client.get("/api/pengurus/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 24)
        self.assertEqual(
            [(item["tingkat"], item["urutan"]) for item in response.data],
            sorted((item["tingkat"], item["urutan"]) for item in response.data),
        )
        self.assertTrue(response.data[0]["rincian"] == "")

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

    def test_seed_restores_missing_images_and_news_previews(self):
        storages = {
            "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
            "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"},
        }
        with TemporaryDirectory() as media_root, override_settings(MEDIA_ROOT=media_root, STORAGES=storages):
            call_command("seed_data", verbosity=0)

            article = Berita.objects.get(slug="kegiatan-kampanye-rangers-bumi-dalam-meningkatkan-kesadaran-siswa-mi-muhammadiyah-gonilan-tentang-pentingnya-memilah-sampah")
            program = Layanan.objects.get(slug="percepatan-mahir-membaca-al-quran-dengan-metode-al-husna")
            for image in [
                article.gambar_sampul,
                article.gambar_kartu,
                article.gambar_artikel,
                program.gambar,
            ]:
                self.assertTrue(image.storage.exists(image.name))

            article.gambar_kartu.storage.delete(article.gambar_kartu.name)
            call_command("seed_data", verbosity=0)
            article.refresh_from_db()
            self.assertTrue(article.gambar_kartu.storage.exists(article.gambar_kartu.name))

    def test_seeded_news_includes_cover_and_previews(self):
        cases = [
            ("semarak-class-meeting-mim-gonilan-2026", "2026-12-27", 5),
            ("mim-gonilan-bersama-fkg-ums-gelar-edukasi-kesehatan-gigi-dan-mulut", "2026-11-16", 4),
        ]
        for slug, date, paragraphs in cases:
            with self.subTest(slug=slug):
                article = Berita.objects.get(slug=slug)
                self.assertEqual(article.status, "terbit")
                self.assertEqual(article.tanggal_terbit.isoformat(), date)
                self.assertEqual(len(article.isi.split("\n\n")), paragraphs)
                images = [article.gambar_sampul, article.gambar_kartu, article.gambar_artikel]
                for image in images:
                    self.assertTrue(image.storage.exists(image.name))
                call_command("seed_data", verbosity=0)
                again = Berita.objects.get(slug=slug)
                self.assertEqual([again.gambar_sampul, again.gambar_kartu, again.gambar_artikel], images)

    def test_agenda_optional_time_and_today(self):
        self.client.force_login(get_user_model().objects.create_superuser(username="calendar"))
        today = timezone.localdate()
        values = {"nama": "Tanpa jam", "tanggal": today.isoformat(), "jam": "",
                  "keterangan": "Bawa alat tulis", "_save": "Simpan"}
        response = self.client.post("/admin/konten/agenda/add/", values)
        self.assertEqual(response.status_code, 302)
        event = Agenda.objects.get(nama="Tanpa jam")
        url = f"/admin/konten/agenda/{event.pk}/change/"
        self.assertFalse(event.ada_jam)
        self.assertContains(self.client.get(url), 'name="jam"')
        data = self.client.get("/api/agenda/").data
        item = next(row for row in data if row["id"] == event.pk)
        self.assertFalse(item["ada_jam"])
        self.assertEqual(item["keterangan"], values["keterangan"])
        self.assertEqual(self.client.post(url, {**values, "jam": "00:00"}).status_code, 302)
        event.refresh_from_db()
        self.assertTrue(event.ada_jam)
        self.assertEqual(timezone.localtime(event.waktu_mulai).hour, 0)
        values["tanggal"] = (today - timedelta(days=1)).isoformat()
        self.assertEqual(self.client.post(url, values).status_code, 302)
        past = self.client.get("/api/agenda/?waktu=selesai").data
        self.assertIn(event.pk, [row["id"] for row in past if not row["ada_jam"]])
        self.assertEqual(self.client.post(url, {**values, "tanggal": ""}).status_code, 200)
        event.refresh_from_db()
        self.assertEqual(timezone.localtime(event.waktu_mulai).date(), today - timedelta(days=1))

    def test_agenda_readonly_detail(self):
        user = get_user_model().objects.create_user(username="reader", is_staff=True)
        user.user_permissions.add(Permission.objects.get(codename="view_agenda"))
        self.client.force_login(user)
        response = self.client.get(f"/admin/konten/agenda/{Agenda.objects.first().pk}/change/")
        self.assertContains(response, "Waktu mulai")
        self.assertNotContains(response, 'name="_save"')

    def test_school_profile_and_extracurriculars(self):
        self.client.force_login(get_user_model().objects.create_superuser(username="school"))
        profile = self.client.get("/api/profil/").data
        self.assertEqual(profile["tanggal_berdiri"], "1965-08-01")
        self.assertIn("maps", profile["tautan_peta"])
        self.assertContains(self.client.get("/admin/konten/profil/1/change/"), '<textarea name="jam_layanan"')
        self.assertEqual(Ekstrakurikuler.objects.count(), 16)
        url = "/admin/konten/ekstrakurikuler/"
        obj = {"nama": "Kegiatan uji", "urutan": 0, "_save": "Simpan"}
        self.assertEqual(self.client.post(url + "add/", obj).status_code, 302)
        first = self.client.get("/api/ekstrakurikuler/").data[0]
        self.assertEqual(first["nama"], obj["nama"])
        detail = f"{url}{first['id']}/"
        self.assertEqual(self.client.post(detail + "change/", {**obj, "nama": "Uji baru"}).status_code, 302)
        self.assertEqual(self.client.get("/api/ekstrakurikuler/").data[0]["nama"], "Uji baru")
        self.assertEqual(self.client.post(detail + "delete/", {"post": "yes"}).status_code, 302)
        self.assertEqual(Ekstrakurikuler.objects.count(), 16)

    def test_period_all_members_and_new_entries(self):
        path = "/admin/konten/pengurus/"
        staff = get_user_model().objects.create_user(username="organizer", is_staff=True)
        self.client.force_login(staff)
        self.assertEqual(self.client.post(path, {"periode_bersama": "2027"}).status_code, 403)
        staff.user_permissions.set(Permission.objects.filter(codename__in=["change_pengurus", "add_pengurus"]))
        self.assertEqual(self.client.post(path, {"periode_bersama": "2027"}).status_code, 302)
        call_command("seed_data")
        self.assertEqual(Pengurus.objects.count(), 24)
        self.assertEqual(self.client.post(path + "add/", {
            "tingkat": 6, "urutan": 9, "jabatan": "Baru", "_save": "Simpan",
        }).status_code, 302)
        self.assertEqual(Pengurus.objects.filter(periode="2027").count(), 25)

    def test_management_permissions_per_action(self):
        user = get_user_model().objects.create_user(username="restricted", is_staff=True)
        self.client.credentials(HTTP_AUTHORIZATION="Token " + Token.objects.create(user=user).key)
        path = "/api/kelola/"
        self.assertFalse(any(self.client.get(path + "akses/").data.values()))
        self.assertEqual(self.client.get(path + "berita/").status_code, 403)
        self.assertEqual(self.client.get(path + "pesan/").status_code, 403)
        self.assertEqual(self.client.post(path + "berita/", {}).status_code, 403)
        user.user_permissions.set(Permission.objects.filter(codename__in=["view_berita", "view_pesan"]))
        self.assertEqual(self.client.get(path + "berita/").status_code, 200)
        self.assertEqual(self.client.get(path + "pesan/").status_code, 200)
        self.assertEqual(self.client.patch(path + "pesan/1/", {}).status_code, 403)
        detail = path + f"berita/{Berita.objects.first().pk}/"
        self.assertEqual(self.client.patch(detail, {}).status_code, 403)
        self.assertEqual(self.client.delete(detail).status_code, 403)
        user.user_permissions.add(Permission.objects.get(codename="change_berita"))
        self.assertEqual(self.client.patch(detail, {"judul": "Uji"}).status_code, 200)
        self.assertEqual(self.client.delete(detail).status_code, 403)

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

    def test_short_contact_message(self):
        payload = dict(nama="Pengunjung", subjek="Info", pesan="Tanya", email="uji@example.org")
        response = self.client.post("/api/pesan/", payload)
        self.assertEqual(response.status_code, 400)
        self.assertEqual(set(response.data), {"pesan"})

    def test_staff_login_required(self):
        self.assertEqual(self.client.get("/api/kelola/berita/").status_code, 401)

    def test_admin_index_shows_navigation_sidebar(self):
        user = get_user_model().objects.create_user(
            username="admin-nav",
            password="test-password",
            is_staff=True,
            is_superuser=True,
        )
        self.client.force_login(user)

        response = self.client.get("/admin/")

        self.assertContains(response, 'id="nav-sidebar"')
        self.assertContains(response, 'src="/static/konten/logo-kecil.png"')
        self.assertContains(response, 'alt="Logo MIM Gonilan"')
        self.assertContains(response, "/static/konten/admin.css")
        self.assertTrue(settings.FRONTEND_URL.startswith(("http://", "https://")))
        self.assertContains(response, f'href="{settings.FRONTEND_URL}">Lihat situs</a>')
        self.assertContains(response, 'class="admin-header-logout"')
        self.assertNotContains(response, 'class="admin-sidebar-logout"')
        self.assertContains(response, "Administrasi MIM Gonilan")
        self.assertContains(response, 'id="dashboard-summary-title">Ringkasan Konten</h2>')
        self.assertContains(response, f'data-summary-value="{Berita.objects.count()}"')
        self.assertContains(response, f'data-summary-value="{Pesan.objects.filter(sudah_dibaca=False).count()}"')
        self.assertContains(response, 'href="/admin/konten/berita/"')
        self.assertLess(
            response.content.index(b">Konten<"),
            response.content.index(b">Akun Pengelola<"),
        )
        self.assertNotContains(response, 'id="content-main" class="app-list"')

    def test_staff_without_permissions_can_logout(self):
        user = get_user_model().objects.create_user(username="staff-only", is_staff=True)
        self.client.force_login(user)
        response = self.client.get("/admin/")
        self.assertContains(response, "belum memiliki izin")
        self.assertContains(response, 'action="/admin/logout/"', count=1)
        self.assertContains(response, '>Keluar</button>')
        self.assertNotContains(response, 'data-summary-value')
        self.assertNotContains(response, '/admin/auth/user/')
        self.client.post("/admin/logout/")
        self.assertRedirects(self.client.get("/admin/"), "/admin/login/?next=/admin/")

    def test_staff_summary_only_shows_permitted_content(self):
        user = get_user_model().objects.create_user(username="news-only", is_staff=True)
        user.user_permissions.add(Permission.objects.get(codename="view_berita"))
        self.client.force_login(user)
        response = self.client.get("/admin/")
        self.assertContains(response, "1 bagian")
        self.assertContains(response, "Berita tersimpan")
        self.assertNotContains(response, "Pesan belum dibaca")
        self.assertContains(response, 'action="/admin/logout/"', count=1)

    def test_admin_content_labels_are_not_pluralized_with_s(self):
        user = get_user_model().objects.create_user(
            username="admin-labels",
            password="test-password",
            is_staff=True,
            is_superuser=True,
        )
        self.client.force_login(user)

        response = self.client.get("/admin/")

        for label in ["Agenda", "Berita", "Layanan", "Pengurus", "Pesan", "Profil"]:
            with self.subTest(label=label):
                self.assertContains(response, f">{label}<")
                self.assertNotContains(response, f">{label}s<")
        self.assertIn(Tautan, django_admin.site._registry)
        self.assertContains(response, 'href="/admin/konten/tautan/"')

    def test_admin_configuration_matches_content_requirements(self):
        berita_admin = django_admin.site._registry[Berita]
        layanan_admin = django_admin.site._registry[Layanan]
        profil_admin = django_admin.site._registry[Profil]
        pengurus_admin = django_admin.site._registry[Pengurus]
        agenda_admin = django_admin.site._registry[Agenda]
        pesan_admin = django_admin.site._registry[Pesan]

        self.assertEqual(berita_admin.date_hierarchy, "tanggal_terbit")
        self.assertEqual(berita_admin.list_filter, [])
        self.assertIn("edit_link", berita_admin.list_display)
        self.assertEqual(berita_admin.prepopulated_fields, {"slug": ["judul"]})
        self.assertIn("edit_link", layanan_admin.list_display)
        self.assertEqual(layanan_admin.prepopulated_fields, {"slug": ["nama"]})
        self.assertEqual(pengurus_admin.ordering, ["tingkat", "urutan", "pk"])
        self.assertIn("rincian_admin", pengurus_admin.list_display)
        self.assertEqual(pengurus_admin.list_display_links, ["jabatan"])
        self.assertIn("edit_link", pengurus_admin.list_display)
        wali_kelas = Pengurus.objects.get(jabatan="Wali Kelas")
        kelas_satu = Pengurus.objects.get(jabatan="Kelas I")
        self.assertIsNone(pengurus_admin.nama_admin(wali_kelas))
        self.assertIn("admin-action-pill", pengurus_admin.edit_link(wali_kelas))
        self.assertIsNone(pengurus_admin.nama_admin(kelas_satu))
        self.assertIn("admin-action-pill", pengurus_admin.edit_link(kelas_satu))
        self.assertEqual(pengurus_admin.list_filter, [])
        self.assertIsNone(pengurus_admin.actions)
        self.assertIn("edit_link", agenda_admin.list_display)
        self.assertEqual(agenda_admin.list_display_links, ["nama"])
        self.assertIsNone(agenda_admin.actions)
        self.assertEqual(agenda_admin.date_hierarchy, "waktu_mulai")
        self.assertEqual(profil_admin.list_display, ["nama", "alamat", "email", "edit_link"])
        for model in [Profil, Berita, Layanan, Pengurus, Agenda]:
            content_admin = django_admin.site._registry[model]
            with self.subTest(model=model.__name__):
                self.assertIn("edit_link", content_admin.list_display)
                if model is not Profil:
                    self.assertIsNone(content_admin.actions)
        self.assertIsNone(pesan_admin.actions)
        for model in [Profil, Berita, Layanan, Pengurus, Agenda]:
            admin_form = django_admin.site._registry[model].form()
            short_field = "judul" if model is Berita else "jabatan" if model is Pengurus else "nama"
            self.assertIsInstance(admin_form.fields[short_field].widget, forms.TextInput)
        self.assertNotIn("foto", pengurus_admin.form().fields)
        self.assertEqual(django_admin.site._registry[Berita].form().fields["ringkasan"].widget.attrs["rows"], 3)
        self.assertEqual(django_admin.site._registry[Berita].form().fields["isi"].widget.attrs["rows"], 8)
        self.assertEqual(django_admin.site._registry[Layanan].form().fields["deskripsi"].widget.attrs["rows"], 8)
        self.assertEqual(django_admin.site._registry[Agenda].form().fields["keterangan"].widget.attrs["rows"], 4)
        self.assertEqual(pengurus_admin.form().fields["rincian"].widget.attrs["rows"], 5)
        self.assertIn("kolom terpisah", pengurus_admin.form().fields["rincian"].help_text)
        guru_mapel_form = pengurus_admin.form(instance=Pengurus.objects.get(jabatan="Guru Mapel"))
        self.assertEqual(guru_mapel_form.fields["rincian"].label, "Nama guru mata pelajaran")
        self.assertIn("satu nama guru", guru_mapel_form.fields["rincian"].help_text)
        self.assertFalse(pesan_admin.has_add_permission(None))
        self.assertFalse(pesan_admin.has_change_permission(None))
        self.assertFalse(pesan_admin.has_delete_permission(None))
        self.assertIn("status_baca", pesan_admin.list_display)
        self.assertEqual(
            pesan_admin.readonly_fields,
            [field.name for field in Pesan._meta.fields],
        )
        self.assertEqual(pesan_admin.list_display_links, ["subjek"])

        for model in [Profil, Berita, Layanan, Pengurus, Agenda]:
            with self.subTest(model=model.__name__):
                self.assertTrue(any(
                    "konten/admin-edit-toggle.js" in str(script)
                    for script in django_admin.site._registry[model].media._js
                ))

    def test_agenda_changelist_uses_pengurus_style_edit_actions(self):
        user = get_user_model().objects.create_user(
            username="agenda-editor",
            password="test-password",
            is_staff=True,
            is_superuser=True,
        )
        self.client.force_login(user)
        agenda = Agenda.objects.create(
            nama="Agenda uji",
            waktu_mulai=timezone.now(),
            tempat="Aula",
        )

        response = self.client.get("/admin/konten/agenda/")

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Waktu mulai")
        self.assertContains(response, "Tempat")
        self.assertContains(response, "<span>Aksi</span>")
        self.assertContains(response, f'href="/admin/konten/agenda/{agenda.pk}/change/"')
        self.assertContains(response, 'class="admin-action-pill"')
        self.assertContains(response, ">Ubah</a>")
        self.assertContains(response, 'class="admin-year-filter"')
        self.assertNotContains(response, 'class="action-checkbox"')

        delete_url = f"/admin/konten/agenda/{agenda.pk}/delete/"
        self.assertContains(response, f'href="{delete_url}"')
        self.assertContains(response, ">Hapus</a>")
        confirmation = self.client.get(delete_url)
        self.assertContains(confirmation, agenda.nama)
        self.assertTrue(Agenda.objects.filter(pk=agenda.pk).exists())
        self.client.post(delete_url, {"post": "yes"})
        self.assertFalse(Agenda.objects.filter(pk=agenda.pk).exists())

    def test_agenda_editor_without_delete_permission(self):
        editor = get_user_model().objects.create_user(username="editor", is_staff=True)
        editor.user_permissions.add(Permission.objects.get(codename="change_agenda"))
        self.client.force_login(editor)
        agenda = Agenda.objects.create(nama="Agenda uji", waktu_mulai=timezone.now())
        response = self.client.get("/admin/konten/agenda/")
        self.assertContains(response, ">Ubah</a>")
        self.assertNotContains(response, ">Hapus</a>")
        self.assertEqual(self.client.get(f"/admin/konten/agenda/{agenda.pk}/delete/").status_code, 403)

    def test_news_and_service_delete_links_open_confirmation(self):
        self.client.force_login(get_user_model().objects.create_superuser(username="manager"))
        for model in (Berita, Layanan):
            obj = model.objects.first()
            path = f"/admin/konten/{model._meta.model_name}/"
            listing = self.client.get(path)
            self.assertContains(listing, ">Ubah</a>")
            self.assertContains(listing, ">Hapus</a>")
            url = f"{path}{obj.pk}/delete/"
            self.assertContains(listing, f'href="{url}"')
            self.assertEqual(self.client.get(url).status_code, 200)
            self.assertTrue(model.objects.filter(pk=obj.pk).exists())

    def test_content_changelists_share_the_simple_list_layout(self):
        user = get_user_model().objects.create_user(
            username="content-list-editor",
            password="test-password",
            is_staff=True,
            is_superuser=True,
        )
        self.client.force_login(user)

        for model in [Profil, Berita, Layanan, Pengurus, Agenda, Pesan]:
            with self.subTest(model=model.__name__):
                response = self.client.get(f"/admin/konten/{model._meta.model_name}/")
                self.assertEqual(response.status_code, 200)
                expected_hierarchy = {
                    Berita: "tanggal_terbit",
                    Agenda: "waktu_mulai",
                }.get(model)
                self.assertEqual(
                    django_admin.site._registry[model].date_hierarchy,
                    expected_hierarchy,
                )
                if model in {Berita, Agenda}:
                    self.assertContains(response, 'class="admin-year-filter"')
                self.assertNotContains(response, 'id="changelist-filter"')
                if model is not Profil:
                    self.assertNotContains(response, 'class="action-checkbox"')

    def test_profile_can_be_edited_without_an_add_button(self):
        user = get_user_model().objects.create_user(
            username="profile-editor",
            password="test-password",
            is_staff=True,
            is_superuser=True,
        )
        self.client.force_login(user)

        response = self.client.get("/admin/konten/profil/")

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "<span>Aksi</span>")
        self.assertContains(response, 'class="admin-action-pill"')
        self.assertContains(response, ">Ubah</a>")
        self.assertNotContains(response, 'href="/admin/konten/profil/add/"')

    def test_pesan_is_viewable_but_not_editable_in_admin(self):
        user = get_user_model().objects.create_user(
            username="message-viewer",
            password="test-password",
            is_staff=True,
        )
        user.user_permissions.set(Permission.objects.filter(
            content_type__app_label="konten",
            codename="view_pesan",
        ))
        self.client.force_login(user)
        message = Pesan.objects.create(
            nama="Pengirim uji",
            email="pengirim@example.org",
            subjek="Subjek uji",
            pesan="Isi pesan uji yang hanya boleh dilihat.",
        )
        Pesan.objects.create(
            nama="Pengirim terbaca",
            email="terbaca@example.org",
            subjek="Subjek terbaca",
            pesan="Pesan yang sudah dibaca.",
            sudah_dibaca=True,
        )
        change_url = f"/admin/konten/pesan/{message.pk}/change/"

        changelist = self.client.get("/admin/konten/pesan/")
        detail = self.client.get(change_url)

        self.assertEqual(changelist.status_code, 200)
        self.assertContains(changelist, f'href="{change_url}"')
        self.assertContains(changelist, "Belum dibaca")
        self.assertContains(changelist, "Sudah dibaca")
        self.assertEqual(detail.status_code, 200)
        self.assertContains(detail, "Isi pesan uji yang hanya boleh dilihat.")
        self.assertNotContains(detail, 'name="_save"')

    def test_staff_with_pengurus_permissions_can_add_and_change(self):
        user = get_user_model().objects.create_user(
            username="pengurus-editor",
            password="test-password",
            is_staff=True,
        )
        user.user_permissions.set(Permission.objects.filter(
            content_type__app_label="konten",
            codename__in=["view_pengurus", "add_pengurus", "change_pengurus"],
        ))
        self.client.force_login(user)

        changelist = self.client.get("/admin/konten/pengurus/")
        self.assertEqual(changelist.status_code, 200)
        self.assertContains(changelist, "/static/konten/pengurus-admin.js")
        self.assertContains(changelist, 'class="admin-action-pill"')
        self.assertContains(changelist, ">Ubah</a>")
        self.assertContains(changelist, "Komite Madrasah")
        add_form = self.client.get("/admin/konten/pengurus/add/")
        self.assertEqual(add_form.status_code, 200)
        self.assertContains(add_form, "/static/konten/pengurus-admin.js")
        self.assertContains(add_form, "/static/konten/admin-edit-toggle.js?v=4")
        add_response = self.client.post("/admin/konten/pengurus/add/", {
            "tingkat": "6",
            "nama": "Nama Uji",
            "jabatan": "Koordinator Uji",
            "periode": "2026",
            "rincian": "",
            "urutan": "9",
            "_save": "Simpan",
        })
        self.assertEqual(add_response.status_code, 302)
        member = Pengurus.objects.get(jabatan="Koordinator Uji")
        self.assertEqual(member.nama, "Nama Uji")

        change_response = self.client.post(
            f"/admin/konten/pengurus/{member.pk}/change/",
            {
                "tingkat": "6",
                "nama": "Nama Diperbarui",
                "jabatan": "Koordinator Uji",
                "periode": "2026",
                "rincian": "",
                "urutan": "9",
                "_save": "Simpan",
            },
        )
        self.assertEqual(change_response.status_code, 302)
        member.refresh_from_db()
        self.assertEqual(member.nama, "Nama Diperbarui")

    def test_class_wali_form_only_edits_roster(self):
        user = get_user_model().objects.create_user(
            username="wali-kelas-editor",
            password="test-password",
            is_staff=True,
        )
        user.user_permissions.set(Permission.objects.filter(
            content_type__app_label="konten",
            codename__in=["view_pengurus", "change_pengurus"],
        ))
        self.client.force_login(user)
        class_entry = Pengurus.objects.get(jabatan="Kelas I")
        change_url = f"/admin/konten/pengurus/{class_entry.pk}/change/"

        response = self.client.get(change_url)

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "/static/konten/admin-edit-toggle.js")
        self.assertContains(response, "Wali kelas per rombel")
        self.assertContains(response, "Rombel dan nama wali kelas")
        self.assertNotContains(response, 'for="id_jabatan"')
        self.assertNotContains(response, 'for="id_nama"')
        self.assertNotContains(response, "opsional")

        response = self.client.post(change_url, {
            "rincian": "I A | Guru Baru\nI B | Guru Lama\nI C | Guru Lain",
            "_save": "Simpan",
        })

        self.assertEqual(response.status_code, 302)
        class_entry.refresh_from_db()
        self.assertEqual(class_entry.jabatan, "Kelas I")
        self.assertEqual(class_entry.nama, "")
        self.assertEqual(class_entry.rincian, "I A | Guru Baru\nI B | Guru Lama\nI C | Guru Lain")

    def test_subject_teacher_form_only_edits_teacher_list(self):
        user = get_user_model().objects.create_user(
            username="mapel-editor",
            password="test-password",
            is_staff=True,
        )
        user.user_permissions.set(Permission.objects.filter(
            content_type__app_label="konten",
            codename__in=["view_pengurus", "change_pengurus"],
        ))
        self.client.force_login(user)
        subject_teachers = Pengurus.objects.get(jabatan="Guru Mapel")
        change_url = f"/admin/konten/pengurus/{subject_teachers.pk}/change/"

        response = self.client.get(change_url)

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Guru mata pelajaran")
        self.assertContains(response, "Nama guru mata pelajaran")
        self.assertNotContains(response, 'for="id_jabatan"')
        self.assertNotContains(response, 'for="id_nama"')
        self.assertContains(response, "Nama guru mata pelajaran")

        response = self.client.post(change_url, {
            "rincian": "Guru Baru\nGuru Kedua",
            "_save": "Simpan",
        })

        self.assertEqual(response.status_code, 302)
        subject_teachers.refresh_from_db()
        self.assertEqual(subject_teachers.jabatan, "Guru Mapel")
        self.assertEqual(subject_teachers.nama, "")
        self.assertEqual(subject_teachers.rincian, "Guru Baru\nGuru Kedua")

    def test_staff_can_list_and_mark_messages_read(self):
        user = get_user_model().objects.create_user(
            username="message-manager",
            password="test-password",
            is_staff=True,
        )
        user.user_permissions.add(Permission.objects.get(codename="change_pesan"))
        token = Token.objects.create(user=user)
        message = Pesan.objects.create(
            nama="Pengirim",
            email="pengirim@example.org",
            subjek="Pertanyaan",
            pesan="Mohon informasi lebih lanjut.",
        )

        self.assertEqual(self.client.get("/api/kelola/pesan/").status_code, 401)

        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token.key}")
        response = self.client.get("/api/kelola/pesan/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertFalse(response.data[0]["sudah_dibaca"])

        response = self.client.patch(
            f"/api/kelola/pesan/{message.pk}/",
            {"sudah_dibaca": True},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        message.refresh_from_db()
        self.assertTrue(message.sudah_dibaca)

    def test_logout_schema(self):
        schema = self.client.get("/api/schema/?format=json").json()
        logout = schema["paths"]["/api/auth/logout/"]["post"]
        self.assertNotIn("requestBody", logout)
        self.assertIn("204", logout["responses"])
        self.assertNotIn("200", logout["responses"])

    def test_staff_can_logout_and_revoke_token(self):
        user = get_user_model().objects.create_user(
            username="message-logout",
            password="test-password",
            is_staff=True,
        )
        token = Token.objects.create(user=user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token.key}")

        response = self.client.post("/api/auth/logout/")

        self.assertEqual(response.status_code, 204)
        self.assertFalse(Token.objects.filter(user=user).exists())
        self.assertEqual(self.client.get("/api/kelola/pesan/").status_code, 401)

    def test_staff_permissions(self):
        for staff, status in [(False, 403), (True, 201)]:
            user = get_user_model().objects.create_user(username=str(staff), is_staff=staff)
            user.user_permissions.add(Permission.objects.get(codename="add_berita"))
            self.client.credentials(HTTP_AUTHORIZATION="Token " + Token.objects.create(user=user).key)
            response = self.client.post("/api/kelola/berita/", {"judul": "Artikel baru", "tanggal_terbit": "2026-12-01"})
            self.assertEqual(response.status_code, status)


class PengumumanTests(APITestCase):
    def setUp(self):
        from .models import PengumumanSPMB

        self.info = PengumumanSPMB.objects.get(pk=1)
        cache.clear()

    def test_main_link_and_label(self):
        self.client.force_login(get_user_model().objects.create_superuser(username="editor"))
        url = "/admin/konten/pengumumanspmb/1/change/"
        self.assertContains(self.client.get(url), "Tautan utama")
        self.assertEqual(self.client.get("/api/spmb/").data["teks_tombol"], "Daftar Sekarang")
        target = "https://example.org/jadwal"
        for label, expected in [("Lihat Jadwal", "Lihat Jadwal"), ("", "Selengkapnya")]:
            response = self.client.post(url, {
                "teks_aktif": "on", "teks": "Jadwal kegiatan", "popup_aktif": "on",
                "tautan_daftar": target, "teks_tombol": label,
            })
            self.assertEqual(response.status_code, 302)
            data = self.client.get("/api/spmb/").data
            self.assertEqual(data["teks_tombol"], expected)
            self.assertEqual(data["tautan_daftar"], target)

    @override_settings(FRONTEND_URL="https://example.org/")
    def test_visibility_is_independent(self):
        url = "/api/spmb/"
        self.assertEqual(self.client.get(url).data["brosur"], ["https://example.org/brosur-ppdb.jpg", "https://example.org/brosur-mim.jpg"])
        self.info.teks_aktif = False
        self.info.save()
        result = self.client.get(url).data
        self.assertEqual(result["teks"], "")
        self.assertEqual(len(result["brosur"]), 2)
        self.info.teks_aktif = True
        self.info.teks = "Pendaftaran ditutup"
        self.info.popup_aktif = False
        self.info.tautan_daftar = ""
        self.info.save()
        result = self.client.get(url).data
        self.assertEqual(result["teks"], self.info.teks)
        self.assertEqual(result["brosur"], [])
        self.assertEqual(result["tautan_daftar"], "")
        self.assertEqual(self.client.post(url, {}).status_code, 405)

    def test_admin_upload_and_clear(self):
        from pathlib import Path
        from django.core.files.uploadedfile import SimpleUploadedFile

        self.client.force_login(get_user_model().objects.create_superuser(username="editor"))
        url = "/admin/konten/pengumumanspmb/1/change/"
        self.assertContains(self.client.get(url), "Dua brosur bawaan")
        listing = self.client.get("/admin/konten/pengumumanspmb/")
        self.assertContains(listing, "Info Penting")
        self.assertNotContains(listing, "Pengumuman SPMB")
        image = Path(__file__).with_name("seed_assets").joinpath("berita-rapma.jpg").read_bytes()
        with TemporaryDirectory() as directory, override_settings(
            MEDIA_ROOT=directory,
            STORAGES={
                "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
                "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"},
            },
        ):
            for number in [1, 2]:
                file = SimpleUploadedFile(f"poster{number}.jpg", image, content_type="image/jpeg")
                response = self.client.post(url, {"popup_aktif": "on", f"brosur_{number}": file})
                self.assertEqual(response.status_code, 302)
                posters = self.client.get("/api/spmb/").data["brosur"]
                self.assertEqual(len(posters), number)
                self.assertTrue(posters[-1].endswith(f"/konten/spmb/poster{number}.jpg"))
            self.client.post(url, {"popup_aktif": "on", "brosur_1-clear": "on", "brosur_2-clear": "on"})
            self.assertEqual(self.client.get("/api/spmb/").data["brosur"], [])

    def test_independent_profile_photos(self):
        profile = Profil.objects.create(nama="Madrasah", foto_beranda="konten/hero.jpg", gambar_utama="konten/profil.jpg")
        result = self.client.get("/api/profil/").data
        self.assertTrue(result["foto_beranda"].endswith(profile.foto_beranda.name))
        self.assertTrue(result["gambar_utama"].endswith(profile.gambar_utama.name))


    def test_switches_save_independently(self):
        self.client.force_login(get_user_model().objects.create_superuser(username="manager"))
        url = "/admin/konten/pengumumanspmb/"
        listing = self.client.get(url)
        self.assertContains(listing, 'role="switch"', count=2)
        self.assertContains(listing, ">Ubah</a>")
        for field in ["teks_aktif", "popup_aktif"]:
            response = self.client.post(url, {field: "0"}, follow=True)
            self.assertContains(response, f'aria-checked="false" name="{field}" value="1"')
            self.info.refresh_from_db()
            self.assertFalse(getattr(self.info, field))
            self.assertNotEqual(self.info.teks_aktif, self.info.popup_aktif)
            self.assertRedirects(self.client.post(url, {field: "1"}), url)
        self.assertEqual(self.client.post(url, {"teks": "oops"}).status_code, 400)

    def test_read_only_cannot_switch(self):
        viewer = get_user_model().objects.create_user(username="viewer", is_staff=True)
        viewer.user_permissions.add(Permission.objects.get(codename="view_pengumumanspmb"))
        self.client.force_login(viewer)
        url = "/admin/konten/pengumumanspmb/"
        self.assertNotContains(self.client.get(url), 'role="switch"')
        self.assertEqual(self.client.post(url, {"popup_aktif": "0"}).status_code, 403)
