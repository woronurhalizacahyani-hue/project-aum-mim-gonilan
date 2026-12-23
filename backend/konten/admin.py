from django.contrib import admin
from . import models as m

admin.site.site_header = "Administrasi MIM Gonilan"
admin.site.site_title = "Admin MIM Gonilan"
admin.site.index_title = "Pengelolaan Konten Madrasah"


@admin.register(m.Profil)
class ProfilAdmin(admin.ModelAdmin):
    list_display = ["nama", "alamat", "email"]

    def has_add_permission(self, request):
        return super().has_add_permission(request) and not m.Profil.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(m.Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = ["judul", "tanggal_terbit", "status"]
    search_fields = ["judul", "isi"]
    list_filter = ["status"]
    prepopulated_fields = {"slug": ["judul"]}


for model, fields in [(m.Layanan, ["nama", "urutan"]), (m.Pengurus, ["nama", "jabatan", "periode"]), (m.Agenda, ["nama", "waktu_mulai", "tempat"]), (m.Pesan, ["subjek", "email", "sudah_dibaca"]), (m.Tautan, ["nama", "url"])]:
    admin.site.register(model, list_display=fields, search_fields=fields[:1])
