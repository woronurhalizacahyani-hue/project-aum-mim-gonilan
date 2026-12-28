from datetime import datetime, time

from django import forms
from django.conf import settings
from django.contrib import admin
from django.contrib.admin.widgets import AdminDateWidget, AdminTimeWidget
from django.core.exceptions import PermissionDenied
from django.db import models, transaction
from django.http import HttpResponseBadRequest, HttpResponseRedirect
from django.shortcuts import get_object_or_404
from django.templatetags.static import static
from django.urls import reverse
from django.utils import timezone
from django.utils.formats import date_format
from django.utils.html import format_html

from . import models as m

admin.site.site_url = settings.FRONTEND_URL
admin.site.site_header = "Administrasi MIM Gonilan"
admin.site.site_title = "Admin MIM Gonilan"
admin.site.index_title = "Pengelolaan Konten Madrasah"


class KontenFormMixin:
    compact_fields = {
        "nama",
        "nama_singkat",
        "jenis",
        "organisasi_induk",
        "tagline",
        "alamat",
        "telepon",
        "lokasi_peta",
        "angka_1_label",
        "angka_1_nilai",
        "angka_2_label",
        "angka_2_nilai",
        "angka_3_label",
        "angka_3_nilai",
        "judul",
        "jabatan",
        "periode",
        "tempat",
        "subjek",
    }
    textarea_rows = {
        "jam_layanan": 4,
        "ringkasan": 3,
        "keterangan": 4,
        "visi": 4,
        "rincian": 5,
        "tentang": 8,
        "sejarah": 8,
        "misi": 8,
        "tujuan": 8,
        "deskripsi": 8,
        "isi": 8,
        "pesan": 8,
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        for name, field in self.fields.items():
            if name in self.declared_fields:
                continue
            model_field = self._meta.model._meta.get_field(name)
            if not isinstance(model_field, models.TextField):
                continue
            if name in self.compact_fields:
                field.widget = forms.TextInput()
            else:
                field.widget = forms.Textarea(attrs={"rows": self.textarea_rows.get(name, 4)})


class ProfilAdminForm(KontenFormMixin, forms.ModelForm):
    class Meta:
        model = m.Profil
        help_texts = {
            "jam_layanan": "Satu jadwal per baris, misalnya Senin-Kamis: 07.00-14.30. WIB ditambahkan otomatis.",
        }
        fields = "__all__"


class BeritaAdminForm(KontenFormMixin, forms.ModelForm):
    class Meta:
        model = m.Berita
        fields = "__all__"


class LayananAdminForm(KontenFormMixin, forms.ModelForm):
    class Meta:
        model = m.Layanan
        fields = "__all__"


class PengurusAdminForm(KontenFormMixin, forms.ModelForm):
    class Meta:
        model = m.Pengurus
        exclude = ["foto"]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if self.instance.jabatan.startswith("Kelas "):
            self.fields["rincian"].label = "Rombel dan nama wali kelas"
            self.fields["rincian"].help_text = "Atur nama wali kelas untuk setiap rombel."
        elif self.instance.jabatan == "Guru Mapel":
            self.fields["rincian"].label = "Nama guru mata pelajaran"
            self.fields["rincian"].help_text = "Isi satu nama guru pada setiap baris."
        else:
            self.fields["rincian"].help_text = (
                "Isi label rombel dan nama wali kelas pada kolom terpisah. "
                "Untuk guru mata pelajaran, cukup isi nama guru."
            )


class AgendaAdminForm(KontenFormMixin, forms.ModelForm):
    tanggal = forms.DateField(widget=AdminDateWidget)
    jam = forms.TimeField(
        label="Jam mulai (WIB)", required=False, widget=AdminTimeWidget,
        help_text="Opsional. Misalnya 08.30. Kosongkan jika hanya tanggal yang diketahui.",
    )

    class Meta:
        model = m.Agenda
        exclude = ["waktu_mulai"]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if self.instance.waktu_mulai:
            local = timezone.localtime(self.instance.waktu_mulai)
            self.initial["tanggal"] = local.date()
            self.initial["jam"] = local.time() if self.instance.ada_jam else None

    def clean(self):
        data = super().clean()
        if data.get("tanggal"):
            jam = data.get("jam")
            self.instance.ada_jam = jam is not None
            self.instance.waktu_mulai = timezone.make_aware(
                datetime.combine(data["tanggal"], jam or time.min)
            )
        return data


class EditLinkMixin:

    @admin.display(description="Aksi", empty_value="")
    def edit_link(self, obj):
        opts = self.model._meta
        url = reverse(f"admin:{opts.app_label}_{opts.model_name}_change", args=[obj.pk])
        return format_html('<a class="admin-action-pill" href="{}">Ubah</a>', url)


class AdminEditToggleMixin(EditLinkMixin):
    def get_list_display(self, request):
        columns = super().get_list_display(request)
        if not self.has_change_permission(request):
            return [field for field in columns if field != "edit_link"]
        return columns

    class Media:
        js = [f"{static('konten/admin-edit-toggle.js')}?v=4"]


class ContentActionsMixin(AdminEditToggleMixin):
    def get_list_display(self, request):
        columns = self.list_display

        @admin.display(description="Aksi")
        def edit_link(obj):
            edit = self.edit_link(obj) if self.has_change_permission(request, obj) else ""
            if not self.has_delete_permission(request, obj):
                return edit
            url = reverse(f"admin:konten_{self.model._meta.model_name}_delete", args=[obj.pk])
            return format_html(
                '<span class="content-actions">{}'
                '<a class="admin-action-pill content-delete" href="{}" aria-label="Hapus {}">Hapus</a></span>',
                edit, url, obj,
            )

        return [edit_link if field == "edit_link" else field for field in columns]


class YearDropdownMixin:
    def changelist_view(self, request, extra_context=None):
        date_field = self.date_hierarchy
        years = self.get_queryset(request).dates(date_field, "year", order="DESC")
        raw_year = request.GET.get(f"{date_field}__year", "")
        try:
            selected_year = int(raw_year) if raw_year else None
        except ValueError:
            selected_year = None

        context = {
            **(extra_context or {}),
            "available_years": [year.year for year in years],
            "selected_year": selected_year,
            "year_param": f"{date_field}__year",
        }
        return super().changelist_view(request, extra_context=context)


@admin.register(m.Profil)
class ProfilAdmin(AdminEditToggleMixin, admin.ModelAdmin):
    form = ProfilAdminForm
    list_display = ["nama", "alamat", "email", "edit_link"]
    list_display_links = ["nama"]

    def has_add_permission(self, request):
        return super().has_add_permission(request) and not m.Profil.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(m.PengumumanSPMB)
class PengumumanSPMBAdmin(EditLinkMixin, admin.ModelAdmin):
    switches = {"teks_aktif": "Teks berjalan", "popup_aktif": "Pop-up brosur"}
    list_display = ["__str__", "teks_aktif", "popup_aktif", "edit_link"]

    def get_list_display(self, request):
        if not self.has_change_permission(request):
            return ["__str__", *self.switches]

        def switch(field, label):
            @admin.display(description=label)
            def render(obj):
                active = getattr(obj, field)
                return format_html(
                    '<button class="info-switch" type="submit" role="switch" '
                    'aria-label="{}" aria-checked="{}" name="{}" value="{}">'
                    '<span aria-hidden="true"></span>{}</button>',
                    label, str(active).lower(), field, int(not active),
                    "Aktif" if active else "Nonaktif",
                )
            render.__name__ = f"switch_{field}"
            return render

        return ["__str__", *(switch(k, v) for k, v in self.switches.items()), "edit_link"]

    def changelist_view(self, request, extra_context=None):
        if request.method != "POST":
            return super().changelist_view(request, extra_context)
        obj = get_object_or_404(self.get_queryset(request), pk=1)
        if not self.has_change_permission(request, obj):
            raise PermissionDenied
        fields = self.switches.keys() & request.POST.keys()
        if len(fields) != 1:
            return HttpResponseBadRequest()
        field = fields.pop()
        if request.POST.get(field) not in ("0", "1"):
            return HttpResponseBadRequest()
        active = request.POST[field] == "1"
        setattr(obj, field, active)
        obj.save(update_fields=[field])
        message = f"{self.switches[field]} {'diaktifkan' if active else 'dinonaktifkan'}."
        self.log_change(request, obj, message)
        self.message_user(request, message)
        return HttpResponseRedirect(request.get_full_path())

    fieldsets = [
        ("Info penting", {"fields": ("teks_aktif", "teks")}),
        ("Brosur", {
            "fields": ("popup_aktif", "brosur_1", "brosur_2"),
            "description": "Unggah satu atau dua gambar. Hapus gambar kedua jika hanya ingin menampilkan satu.",
        }),
        ("Tautan", {"fields": ("tautan_daftar", "teks_tombol", "tautan_kontak")}),
    ]

    def get_form(self, request, obj=None, **kwargs):
        form = super().get_form(request, obj, **kwargs)
        if obj and obj.brosur_bawaan and "brosur_1" in form.base_fields:
            form.base_fields["brosur_1"].help_text = (
                "Dua brosur bawaan masih digunakan. Unggahan pertama menggantikan keduanya."
            )
        return form

    def has_add_permission(self, request):
        return super().has_add_permission(request) and not m.PengumumanSPMB.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(m.Berita)
class BeritaAdmin(YearDropdownMixin, ContentActionsMixin, admin.ModelAdmin):
    form = BeritaAdminForm
    list_display = ["judul", "tanggal_terbit", "status", "edit_link"]
    list_display_links = ["judul"]
    search_fields = ["judul", "isi"]
    date_hierarchy = "tanggal_terbit"
    list_filter = []
    actions = None
    prepopulated_fields = {"slug": ["judul"]}


@admin.register(m.Ekstrakurikuler)
class EkstrakurikulerAdmin(ContentActionsMixin, admin.ModelAdmin):
    list_display = ["nama", "urutan", "edit_link"]
    search_fields = ["nama"]
    actions = None


@admin.register(m.Layanan)
class LayananAdmin(ContentActionsMixin, admin.ModelAdmin):
    form = LayananAdminForm
    list_display = ["nama", "urutan", "edit_link"]
    list_display_links = ["nama"]
    search_fields = ["nama"]
    actions = None
    prepopulated_fields = {"slug": ["nama"]}


def current_period():
    return (m.Pengurus.objects.exclude(periode="").order_by("tingkat", "urutan", "pk")
            .values_list("periode", flat=True).first())


@admin.register(m.Pengurus)
class PengurusAdmin(AdminEditToggleMixin, admin.ModelAdmin):
    def changelist_view(self, request, extra_context=None):
        if request.method == "POST" and "periode_bersama" in request.POST:
            if not self.has_change_permission(request):
                raise PermissionDenied
            period = request.POST["periode_bersama"].strip()
            if not period or len(period) > 80:
                return HttpResponseBadRequest("Isi periode sepanjang 1 sampai 80 karakter.")
            with transaction.atomic():
                members = m.Pengurus.objects.exclude(periode=period)
                for member in members:
                    self.log_change(request, member, f"Periode diubah menjadi {period}.")
                members.update(periode=period)
            self.message_user(request, "Periode seluruh pengurus sudah diperbarui.")
            return HttpResponseRedirect(request.get_full_path())
        return super().changelist_view(request, {
            **(extra_context or {}),
            "periode_bersama": current_period(),
            "boleh_ubah_periode": self.has_change_permission(request),
        })

    def save_model(self, request, obj, form, change):
        if not change:
            obj.periode = current_period() or ""
        super().save_model(request, obj, form, change)

    form = PengurusAdminForm
    list_display = ["jabatan", "nama_admin", "tingkat", "urutan", "periode", "rincian_admin", "edit_link"]
    list_display_links = ["jabatan"]
    search_fields = ["nama", "jabatan"]
    list_filter = []
    actions = None
    ordering = ["tingkat", "urutan", "pk"]
    fieldsets = [
        ("Data pengurus", {"fields": ["tingkat", "jabatan", "nama", "urutan"]}),
        ("Rincian kelas / guru", {"fields": ["rincian"]}),
    ]

    def get_fieldsets(self, request, obj=None):
        if obj and obj.tingkat == 8 and obj.jabatan.startswith("Kelas "):
            return [("Wali kelas per rombel", {"fields": ["rincian"]})]
        if obj and obj.tingkat == 8 and obj.jabatan == "Guru Mapel":
            return [("Guru mata pelajaran", {"fields": ["rincian"]})]
        return super().get_fieldsets(request, obj)

    @admin.display(description="Nama", empty_value="")
    def nama_admin(self, obj):
        return obj.nama or None

    @admin.display(description="Rincian")
    def rincian_admin(self, obj):
        return format_html('<span class="pengurus-rincian-data">{}</span>', obj.rincian)

    class Media:
        js = [
            f"{static('konten/pengurus-admin.js')}?v=2",
            f"{static('konten/admin-edit-toggle.js')}?v=4",
        ]


@admin.register(m.Agenda)
class AgendaAdmin(YearDropdownMixin, ContentActionsMixin, admin.ModelAdmin):
    form = AgendaAdminForm
    fields = ["nama", "tanggal", "jam", "tempat", "keterangan"]
    list_display = ["nama", "jadwal", "tempat", "edit_link"]

    def get_fields(self, request, obj=None):
        if obj and not self.has_change_permission(request, obj):
            return ["nama", "jadwal", "tempat", "keterangan"]
        return self.fields

    @admin.display(description="Waktu mulai", ordering="waktu_mulai")
    def jadwal(self, obj):
        value = timezone.localtime(obj.waktu_mulai)
        return date_format(value, "j M Y, H:i" if obj.ada_jam else "j M Y")

    list_display_links = ["nama"]
    search_fields = ["nama", "tempat"]
    date_hierarchy = "waktu_mulai"
    actions = None
@admin.register(m.Pesan)
class PesanAdmin(admin.ModelAdmin):
    list_display = ["subjek", "nama", "email", "waktu_kirim", "status_baca"]
    list_display_links = ["subjek"]
    search_fields = ["subjek", "nama", "email"]
    list_filter = []
    actions = None
    readonly_fields = [field.name for field in m.Pesan._meta.fields]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    @admin.display(description="Status baca")
    def status_baca(self, obj):
        return "Sudah dibaca" if obj.sudah_dibaca else "Belum dibaca"


@admin.register(m.Tautan)
class TautanAdmin(admin.ModelAdmin):
    list_display = ["nama", "url", "urutan"]
    search_fields = ["nama", "url"]
    ordering = ["urutan", "pk"]
