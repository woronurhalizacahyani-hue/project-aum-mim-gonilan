from django import forms
from django.contrib import admin
from django.db import models
from django.templatetags.static import static
from django.urls import reverse
from django.utils.html import format_html
from . import models as m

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
        "jam_layanan",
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
    class Meta:
        model = m.Agenda
        fields = "__all__"


class AdminEditToggleMixin:
    class Media:
        js = [f"{static('konten/admin-edit-toggle.js')}?v=3"]

    @admin.display(description="Aksi", empty_value="")
    def edit_link(self, obj):
        opts = self.model._meta
        url = reverse(f"admin:{opts.app_label}_{opts.model_name}_change", args=[obj.pk])
        return format_html('<a class="admin-action-pill" href="{}">Ubah</a>', url)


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


@admin.register(m.Berita)
class BeritaAdmin(YearDropdownMixin, AdminEditToggleMixin, admin.ModelAdmin):
    form = BeritaAdminForm
    list_display = ["judul", "tanggal_terbit", "status", "edit_link"]
    list_display_links = ["judul"]
    search_fields = ["judul", "isi"]
    date_hierarchy = "tanggal_terbit"
    list_filter = []
    actions = None
    prepopulated_fields = {"slug": ["judul"]}


@admin.register(m.Layanan)
class LayananAdmin(AdminEditToggleMixin, admin.ModelAdmin):
    form = LayananAdminForm
    list_display = ["nama", "urutan", "edit_link"]
    list_display_links = ["nama"]
    search_fields = ["nama"]
    actions = None
    prepopulated_fields = {"slug": ["nama"]}


@admin.register(m.Pengurus)
class PengurusAdmin(AdminEditToggleMixin, admin.ModelAdmin):
    form = PengurusAdminForm
    list_display = ["jabatan", "nama_admin", "tingkat", "urutan", "periode", "rincian_admin", "edit_link"]
    list_display_links = ["jabatan"]
    search_fields = ["nama", "jabatan"]
    list_filter = []
    actions = None
    ordering = ["tingkat", "urutan", "pk"]
    fieldsets = [
        ("Data pengurus", {"fields": ["tingkat", "jabatan", "nama", "periode", "urutan"]}),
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
            f"{static('konten/admin-edit-toggle.js')}?v=3",
        ]


@admin.register(m.Agenda)
class AgendaAdmin(YearDropdownMixin, AdminEditToggleMixin, admin.ModelAdmin):
    form = AgendaAdminForm
    list_display = ["nama", "waktu_mulai", "tempat", "edit_link"]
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
