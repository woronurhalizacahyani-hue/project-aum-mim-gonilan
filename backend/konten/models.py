from django.utils import timezone
from django.db import models
from django.utils.text import slugify


class Profil(models.Model):
    nama = models.TextField()
    nama_singkat = models.TextField(blank=True)
    jenis = models.TextField(blank=True)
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
    jam_layanan = models.TextField(blank=True)
    gambar_utama = models.ImageField(upload_to='konten/', blank=True)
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


class Pengurus(models.Model):
    nama = models.TextField()
    jabatan = models.TextField(blank=True)
    periode = models.TextField(blank=True)
    foto = models.ImageField(upload_to='konten/', blank=True)
    urutan = models.PositiveIntegerField(default=0)

    def __str__(self):
        return self.nama


class Layanan(models.Model):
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
    objects = BeritaQuerySet.as_manager()
    judul = models.TextField()
    slug = models.SlugField(max_length=255, unique=True, blank=True)
    ringkasan = models.TextField(blank=True)
    isi = models.TextField(blank=True)
    gambar_sampul = models.ImageField(upload_to='konten/', blank=True)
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
        super().save(*args, **kwargs)

    def __str__(self):
        return self.judul


class Agenda(models.Model):
    nama = models.TextField()
    waktu_mulai = models.DateTimeField()
    tempat = models.TextField(blank=True)
    keterangan = models.TextField(blank=True)

    def __str__(self):
        return self.nama


class Pesan(models.Model):
    nama = models.TextField()
    email = models.EmailField()
    subjek = models.TextField()
    pesan = models.TextField()
    waktu_kirim = models.DateTimeField(auto_now_add=True)
    sudah_dibaca = models.BooleanField(default=False)

    def __str__(self):
        return self.nama


class Tautan(models.Model):
    nama = models.TextField()
    url = models.URLField(max_length=500)
    urutan = models.PositiveIntegerField(default=0)

    def __str__(self):
        return self.nama
