from rest_framework import serializers
from . import models


class ProfilSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Profil
        fields = "__all__"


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
