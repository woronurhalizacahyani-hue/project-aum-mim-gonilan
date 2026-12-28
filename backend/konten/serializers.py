from django.conf import settings
from rest_framework import serializers
from . import models


class ProfilSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Profil
        fields = "__all__"


class PengumumanSPMBSerializer(serializers.ModelSerializer):
    brosur = serializers.SerializerMethodField()

    class Meta:
        model = models.PengumumanSPMB
        fields = ["teks", "brosur", "tautan_daftar", "teks_tombol", "tautan_kontak"]

    def get_brosur(self, obj) -> list[str]:
        if not obj.popup_aktif:
            return []
        if obj.brosur_bawaan:
            base = settings.FRONTEND_URL.rstrip("/")
            return [f"{base}/brosur-ppdb.jpg", f"{base}/brosur-mim.jpg"]
        request = self.context["request"]
        return [request.build_absolute_uri(image.url) for image in (obj.brosur_1, obj.brosur_2) if image]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if not instance.teks_aktif:
            data["teks"] = ""
        if not data["teks"]:
            data["tautan_kontak"] = ""
            if not data["brosur"]:
                data["tautan_daftar"] = ""
        data["teks_tombol"] = (instance.teks_tombol.strip() or "Selengkapnya") if data["tautan_daftar"] else ""
        return data


class PengurusSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Pengurus
        fields = "__all__"


class LayananSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Layanan
        fields = "__all__"


class BeritaSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Berita
        fields = "__all__"


class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Agenda
        fields = "__all__"


class PesanSerializer(serializers.ModelSerializer):
    def validate_pesan(self, value):
        if len(value.strip()) < 20:
            raise serializers.ValidationError("Pesan harus berisi minimal 20 karakter.")
        return value


    class Meta:
        model = models.Pesan
        fields = "__all__"
        read_only_fields = ["sudah_dibaca", "waktu_kirim"]


class TautanSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Tautan
        fields = "__all__"


class EkstrakurikulerSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Ekstrakurikuler
        fields = ["id", "nama", "urutan"]
