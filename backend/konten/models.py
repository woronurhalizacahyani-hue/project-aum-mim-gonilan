from django.utils import timezone
from django.db import models
from django.core.validators import URLValidator
from django.utils.text import slugify

from .news_images import prepare_news_images


class Profil(models.Model):
    class Meta:
        verbose_name_plural = "Profil"

    nama = models.TextField()
    nama_singkat = models.TextField(blank=True)
    jenis = models.CharField(max_length=64, choices=[
        (value, value) for value in (
            "PRM", "AUM pendidikan", "AUM kesehatan", "AUM sosial", "AUM ekonomi", "AUM lainnya",
        )
    ])
    organisasi_induk = models.TextField(blank=True)
    tagline = models.TextField(blank=True)
    tentang = models.TextField(blank=True)
    sejarah = models.TextField(blank=True)
    visi = models.TextField(blank=True)
    misi = models.TextField(blank=True)
    tujuan = models.TextField(blank=True)
    alamat = models.TextField(blank=True)
    telepon = models.TextField(blank=True)
    email = models.EmailField()
    tanggal_berdiri = models.DateField(blank=True, null=True)
    tautan_peta = models.URLField(
        "Tautan Google Maps", blank=True, max_length=2000,
        validators=[URLValidator(schemes=["https", "http"])],
        help_text="Tautan alamat di Kontak dan footer. Jika kosong, gunakan pencarian lokasi.",
    )
    lokasi_peta = models.CharField(
        "Lokasi peta", blank=True, max_length=300,
        help_text="Nama tempat atau koordinat untuk peta di Kontak. Jika kosong, gunakan alamat.",
    )
    jam_layanan = models.TextField(blank=True)
    gambar_utama = models.ImageField(
        "Foto halaman Profil", upload_to="konten/", blank=True,
        help_text="Kosongkan untuk memakai foto bawaan halaman Profil.",
    )
    foto_beranda = models.ImageField(
        "Foto latar Beranda", upload_to="konten/beranda/", blank=True,
        help_text="Gunakan foto mendatar. Kosongkan untuk memakai latar bawaan.",
    )
    angka_1_label = models.TextField(blank=True)
    angka_1_nilai = models.TextField(blank=True)
    angka_2_label = models.TextField(blank=True)
    angka_2_nilai = models.TextField(blank=True)
    angka_3_label = models.TextField(blank=True)
    angka_3_nilai = models.TextField(blank=True)

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    def __str__(self):
        return self.nama


class PengumumanSPMB(models.Model):
    class Meta:
        verbose_name = verbose_name_plural = "Info Penting"

    teks_aktif = models.BooleanField("Aktifkan teks berjalan", default=False)
    teks = models.TextField("Isi teks berjalan", blank=True, max_length=500)
    popup_aktif = models.BooleanField(
        "Aktifkan pop-up brosur", default=False,
        help_text="Jika dinonaktifkan, tautan Lihat Brosur juga disembunyikan.",
    )
    brosur_1 = models.ImageField("Brosur pertama", upload_to="konten/spmb/", blank=True)
    brosur_2 = models.ImageField("Brosur kedua (opsional)", upload_to="konten/spmb/", blank=True)
    brosur_bawaan = models.BooleanField(default=False, editable=False)
    tautan_daftar = models.URLField(
        "Tautan utama", blank=True, max_length=1000,
        validators=[URLValidator(schemes=["https", "http"])],
        help_text="Masukkan alamat halaman tujuan. Kosongkan untuk menyembunyikan tombol di teks berjalan dan pop-up.",
    )
    teks_tombol = models.CharField(
        "Teks tombol", max_length=40, blank=True,
        help_text="Misalnya Lihat Jadwal atau Baca Pengumuman. Jika kosong, tombol bertuliskan Selengkapnya.",
    )
    tautan_kontak = models.URLField(
        "Tautan WhatsApp", blank=True, max_length=500,
        validators=[URLValidator(schemes=["https", "http"])],
        help_text="Kosongkan untuk menyembunyikan Hubungi Kami.",
    )

    def save(self, *args, **kwargs):
        self.pk = 1
        if self.brosur_1 or self.brosur_2:
            self.brosur_bawaan = False
        super().save(*args, **kwargs)

    def __str__(self):
        return "Info Penting"


class Pengurus(models.Model):
    class Meta:
        verbose_name_plural = "Pengurus"

    tingkat = models.PositiveSmallIntegerField(
        choices=[
            (1, "1 - Komite dan kepala madrasah"),
            (2, "2 - Bendahara dan operator"),
            (3, "3 - Wakil dan pengembang mutu"),
            (4, "4 - Wakil kepala"),
            (5, "5 - Koordinator"),
            (6, "6 - Koordinator bidang"),
            (7, "7 - Wali kelas"),
            (8, "8 - Kelas dan guru mata pelajaran"),
            (9, "9 - Penjaga"),
            (10, "10 - Siswa"),
        ],
        default=1,
    )
    nama = models.TextField(blank=True)
    jabatan = models.TextField(blank=True)
    periode = models.TextField(blank=True)
    foto = models.ImageField(upload_to='konten/', blank=True)
    rincian = models.TextField(
        blank=True,
        help_text="Opsional. Untuk daftar kelas/guru, satu baris per item dengan format Label | Nama.",
    )
    urutan = models.PositiveIntegerField(default=0)

    def __str__(self):
        return self.nama or self.jabatan


class Layanan(models.Model):
    class Meta:
        verbose_name_plural = "Layanan"

    nama = models.TextField()
    slug = models.SlugField(max_length=255, unique=True, blank=True)
    ringkasan = models.TextField(blank=True)
    deskripsi = models.TextField(blank=True)
    gambar = models.ImageField(upload_to='konten/', blank=True)
    urutan = models.PositiveIntegerField(default=0)

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.nama)[:235] or "konten"
            self.slug = base
            suffix = 2
            while type(self).objects.filter(slug=self.slug).exclude(pk=self.pk).exists():
                self.slug = f"{base}-{suffix}"
                suffix += 1
        super().save(*args, **kwargs)

    def __str__(self):
        return self.nama


class BeritaQuerySet(models.QuerySet):
    def terbit(self):
        return self.filter(status="terbit", tanggal_terbit__lte=timezone.localdate())


class Berita(models.Model):
    class Meta:
        verbose_name_plural = "Berita"

    objects = BeritaQuerySet.as_manager()
    judul = models.TextField()
    slug = models.SlugField(max_length=255, unique=True, blank=True)
    ringkasan = models.TextField(blank=True)
    isi = models.TextField(blank=True)
    gambar_sampul = models.ImageField(upload_to='konten/', blank=True)
    gambar_kartu = models.ImageField(upload_to="konten/pratinjau/", blank=True, editable=False)
    gambar_artikel = models.ImageField(upload_to="konten/pratinjau/", blank=True, editable=False)
    tanggal_terbit = models.DateField()
    status = models.CharField(max_length=8, choices=[('draf', 'Draf'), ('terbit', 'Terbit')], default='draf')

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.judul)[:235] or "konten"
            self.slug = base
            suffix = 2
            while type(self).objects.filter(slug=self.slug).exclude(pk=self.pk).exists():
                self.slug = f"{base}-{suffix}"
                suffix += 1
        fields = kwargs.get("update_fields")
        if fields is None or "gambar_sampul" in fields:
            if self.gambar_sampul and not self.gambar_sampul._committed:
                # Store the original before opening it to generate both sizes.
                cover = self.gambar_sampul
                cover.save(cover.name, cover.file, save=False)
                prepare_news_images(self)
            elif not self.gambar_sampul:
                prepare_news_images(self)
            if fields is not None:
                kwargs["update_fields"] = {*fields, "gambar_kartu", "gambar_artikel"}
        super().save(*args, **kwargs)

    def __str__(self):
        return self.judul


class Agenda(models.Model):
    class Meta:
        verbose_name_plural = "Agenda"

    nama = models.TextField()
    waktu_mulai = models.DateTimeField()
    ada_jam = models.BooleanField(default=True, editable=False)
    tempat = models.TextField(blank=True)
    keterangan = models.TextField(blank=True)

    def __str__(self):
        return self.nama


class Pesan(models.Model):
    class Meta:
        verbose_name_plural = "Pesan"

    nama = models.TextField()
    email = models.EmailField()
    subjek = models.TextField()
    pesan = models.TextField()
    waktu_kirim = models.DateTimeField(auto_now_add=True)
    sudah_dibaca = models.BooleanField(default=False)

    def __str__(self):
        return self.nama


class Tautan(models.Model):
    class Meta:
        verbose_name_plural = "Tautan"

    nama = models.TextField()
    url = models.URLField(max_length=500)
    urutan = models.PositiveIntegerField(default=0)

    def __str__(self):
        return self.nama


class Ekstrakurikuler(models.Model):
    nama = models.CharField(max_length=150, unique=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name_plural = "Ekstrakurikuler"
        ordering = ["urutan", "pk"]

    def __str__(self):
        return self.nama
