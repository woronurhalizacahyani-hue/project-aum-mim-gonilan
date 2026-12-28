from django.utils import timezone
from rest_framework import filters, generics, mixins, serializers, viewsets
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView
from .permissions import PengurusAktif
from . import models as m
from . import serializers as s


class Profil(generics.RetrieveAPIView):
    serializer_class = s.ProfilSerializer
    queryset = m.Profil.objects.all()

    def get_object(self):
        return generics.get_object_or_404(self.queryset, pk=1)


class PengumumanSPMB(generics.RetrieveAPIView):
    serializer_class = s.PengumumanSPMBSerializer
    queryset = m.PengumumanSPMB.objects.all()

    def get_object(self):
        return generics.get_object_or_404(self.queryset, pk=1)


class Pengurus(viewsets.ReadOnlyModelViewSet):
    queryset = m.Pengurus.objects.order_by("tingkat", "urutan", "pk")
    serializer_class = s.PengurusSerializer


class Layanan(viewsets.ReadOnlyModelViewSet):
    queryset = m.Layanan.objects.order_by("urutan", "pk")
    serializer_class = s.LayananSerializer
    lookup_field = "slug"


class Pagination(PageNumberPagination):
    page_size = 6


class Berita(viewsets.ReadOnlyModelViewSet):
    serializer_class = s.BeritaSerializer
    lookup_field = "slug"
    pagination_class = Pagination
    filter_backends = [filters.SearchFilter]
    search_fields = ["judul", "isi"]

    def get_queryset(self):
        return m.Berita.objects.terbit().order_by("-tanggal_terbit", "-pk")


class Agenda(viewsets.ReadOnlyModelViewSet):
    serializer_class = s.AgendaSerializer

    def get_queryset(self):
        if self.request.query_params.get("waktu") == "selesai":
            return m.Agenda.objects.filter(waktu_mulai__lt=timezone.now()).order_by("-waktu_mulai")
        return m.Agenda.objects.filter(waktu_mulai__gte=timezone.now()).order_by("waktu_mulai")


class Tautan(viewsets.ReadOnlyModelViewSet):
    serializer_class = s.TautanSerializer
    queryset = m.Tautan.objects.order_by("urutan", "pk")


class BatasPesan(AnonRateThrottle):
    rate = "5/hour"


class Pesan(generics.CreateAPIView):
    serializer_class = s.PesanSerializer
    throttle_classes = [BatasPesan]


class Masuk(ObtainAuthToken):
    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        if not serializer.validated_data["user"].is_staff:
            return Response({"detail": "Akun memerlukan akses pengurus."}, status=403)
        return super().post(request, *args, **kwargs)


class Keluar(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        request.user.auth_token.delete()
        return Response(status=204)


class KelolaBerita(viewsets.ModelViewSet):
    permission_classes = [PengurusAktif]
    queryset = m.Berita.objects.order_by("-tanggal_terbit", "-pk")
    serializer_class = s.BeritaSerializer


class BacaPesan(s.PesanSerializer):
    sudah_dibaca = serializers.BooleanField()

    class Meta(s.PesanSerializer.Meta):
        read_only_fields = ["nama", "email", "pesan", "subjek", "waktu_kirim"]


class KelolaPesan(mixins.ListModelMixin, mixins.UpdateModelMixin, viewsets.GenericViewSet):
    http_method_names = ["get", "patch", "options", "head"]
    permission_classes = [PengurusAktif]
    queryset = m.Pesan.objects.order_by("-waktu_kirim")
    serializer_class = BacaPesan
