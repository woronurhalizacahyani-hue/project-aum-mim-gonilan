from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework.routers import DefaultRouter

from konten import views

router = DefaultRouter()

router.register("pengurus", views.Pengurus, basename="pengurus")
router.register("layanan", views.Layanan, basename="layanan")
router.register("berita", views.Berita, basename="berita")
router.register("agenda", views.Agenda, basename="agenda")
router.register("tautan", views.Tautan, basename="tautan")
router.register("kelola/berita", views.KelolaBerita, basename="kelola-berita")
router.register("kelola/pesan", views.KelolaPesan, basename="kelola-pesan")

urlpatterns = [
    path("api/ekstrakurikuler/", views.Ekstrakurikuler.as_view()),
    path("api/kelola/akses/", views.AksesPengurus.as_view()),
    path("api/spmb/", views.PengumumanSPMB.as_view()),
    path("api/profil/", views.Profil.as_view()),
    path("api/pesan/", views.Pesan.as_view()),
    path("api/auth/token/", views.Masuk.as_view()),
    path("api/auth/logout/", views.Keluar.as_view()),
    path("admin/", admin.site.urls),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="docs"),
    path("api/", include(router.urls)),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
