# Website MI Muhammadiyah Gonilan

**Tugas 2 · Pemrograman Web berbasis Framework (TIF1336)**

[Website](https://mim-gonilan.chy.web.id/) · [Dashboard pengurus](https://mim-gonilan.chy.web.id/kelola) · [REST API](https://api-mim.chy.web.id/api/) · [Swagger UI](https://api-mim.chy.web.id/api/docs/)

Website ini dibuat untuk tugas kuliah dan tidak mewakili situs resmi madrasah. Pengunjung dapat mengenal madrasah, melihat program dan agenda, membaca berita, serta mengirim pesan. Pengurus dapat memperbarui konten melalui Django Admin dan mengelola berita serta pesan melalui dashboard sesuai izin akun.

## Anggota kelompok

| Nama | NIM |
|---|---|
| Aqtus Denalia Andriani | L200240181 |
| Woro Nurhaliza Cahyani | L200240195 |

## Identitas dan izin madrasah

| Keterangan | Data |
|---|---|
| Nama | Madrasah Ibtidaiyah Muhammadiyah Gonilan (MIM Gonilan) |
| Jenis | Amal Usaha Muhammadiyah (AUM) bidang pendidikan dasar |
| Wilayah | Desa Gonilan, Kecamatan Kartasura, Kabupaten Sukoharjo, Jawa Tengah |
| Organisasi induk | Pimpinan Daerah Muhammadiyah (PDM) Sukoharjo |
| Pemberi izin | Ahmad Shofiuzzuhri, M.E. — Operator Madrasah |


## Sumber data dan aset

Tanggal publikasi berita dan tanggal kegiatan tidak digunakan sebagai pengganti tanggal pengambilan.

| Data | Sumber | Tanggal diambil |
|---|---|---|
| Nama, jenis, alamat, dan akreditasi | [Profil sekolah Kemendikdasmen][sekolah] | 4 Desember 2026 |
| Nama singkat, profil, sejarah, tahun berdiri, telepon, dan email | [Repositori UMS, Bab IV][ums], dikonfirmasi melalui wawancara dengan Bapak Ahmad Shofiuzzuhri, M.E. | 7 Desember 2026 |
| Visi dan misi | Wawancara langsung dengan Bapak Ahmad Shofiuzzuhri, M.E., Operator Madrasah | 11 Desember 2026 |
| Organisasi induk, tujuan, jam operasional, dan jumlah siswa | Wawancara langsung dengan Bapak Ahmad Shofiuzzuhri, M.E., Operator Madrasah | 7 Desember 2026 |
| Slogan madrasah | Wawancara langsung dengan Bapak Ahmad Shofiuzzuhri, M.E. | 7 Desember 2026 |
| Struktur pengurus dan wali kelas | Dokumen `stuktur mim gonilan 2026.docx` dan `wali kelas.docx` yang diberikan oleh Bapak Ahmad Shofiuzzuhri, M.E. | 11 Desember 2026 |
| Program percepatan membaca Al-Qur’an dengan metode Al-Husna | Rekap program kelompok berdasarkan penelitian tentang pendidikan Islam berkemajuan di MIM Gonilan | 11 Desember 2026 |
| Foto program | [Foto program unggulan](backend/konten/seed_assets/program-unggulan.jpeg) yang diberikan oleh Bapak Ahmad Shofiuzzuhri, M.E. | 11 Desember 2026 |
| Daftar ekstrakurikuler dan agenda | Data yang diberikan oleh Bapak Ahmad Shofiuzzuhri, M.E. | 11 Desember 2026 |
| Berita kampanye Rangers Bumi | [Liputan RAPMA FM UMS](https://rapmafm-ukm.ums.ac.id/2024/12/kegiatan-kampanye-rangers-bumi-dalam.html) | 26 Desember 2026 |
| Foto sampul berita Rangers Bumi | [RAPMA FM UMS](https://rapmafm-ukm.ums.ac.id/) · [File gambar sumber](https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjDLOrDUWsMq2ds6Eg1J8XharNZmjJwzNXrGH3m-jLLWKAuFSxnDXtUzsrTL9TQFxdd2_w_Yo4fL4BozfT1bqB8OlCDxIq8bArsoTTcjfsMMbA_7bnrNH5sDTS9ulLG8H70Cz9OB0NB_F3XqouJt3BQIQbuLrSguTkt09w2vAmauY7lO69o-okE-EC4kEA/w400-h225/Gambar%20WhatsApp%202024-12-18%20pukul%2019.07.46_0c46c13e.jpg) | 26 Desember 2026 |
| Berita Class Meeting 2026 dan foto | [Facebook MI Muhammadiyah Gonilan](https://www.facebook.com/p/MI-Muhammadiyah-Gonilan-100004624758142/) · [Foto kegiatan](backend/konten/seed_assets/classmeet.png) | 27 Desember 2026 |
| Berita edukasi kesehatan gigi bersama FKG UMS dan foto | Naskah yang dihimpun kelompok dan [fkg-ums-mim-gonilan.jpg](backend/konten/seed_assets/fkg-ums-mim-gonilan.jpg) | 27 Desember 2026 |
| Foto latar Beranda | Kelompok memotret [papan nama madrasah](frontend/public/papan-nama-mim.jpeg) di lokasi sekolah. | 28 Desember 2026 |
| Foto halaman Profil | [Foto guru](frontend/public/profil/guru-mim.jpeg) yang diberikan oleh Bapak Ahmad Shofiuzzuhri, M.E. | 11 Desember 2026 |
| Informasi penerimaan murid dan brosur | Brosur SPMB MIM Gonilan 2027/2028 yang diberikan oleh Bapak Ahmad Shofiuzzuhri, M.E. · [Halaman pertama](frontend/public/brosur-ppdb.jpg) · [Halaman kedua](frontend/public/brosur-mim.jpg) | 7 Desember 2026 |
| Logo madrasah | [Logo MIM Gonilan](frontend/public/logo-mim-gonilan.webp) yang diberikan oleh Bapak Ahmad Shofiuzzuhri, M.E. | 11 Desember 2026 |
| Logo Muhammadiyah | K. H. Siradj Dahlan, vektor oleh Hibensis, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg), lisensi [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | Belum tercatat |
| Lokasi, Instagram dan situs organisasi pusat | [Google Maps](https://www.google.com/maps/place//data=!4m2!3m1!19sChIJz7L5LmcUei4RB_XICpzS5II), [Instagram](https://www.instagram.com/mim_gonilan), [PP Muhammadiyah](https://muhammadiyah.or.id/) | 4 Desember 2026 |
| Tautan organisasi daerah | [PDM Sukoharjo, Tentang Kami](https://pdmsukoharjo.or.id/tentang-kami/) | Diverifikasi 26 Desember 2026 |
| Media sosial lainnya | Penelusuran mandiri kelompok melalui [Facebook](https://www.facebook.com/p/MI-Muhammadiyah-Gonilan-100004624758142/), [TikTok](https://www.tiktok.com/@mim_gokar65), [YouTube](https://www.youtube.com/@mim_gokar) | 4 Desember 2026 |

[sekolah]: https://sekolah.data.kemendikdasmen.go.id/profil-sekolah/5FBEEC18-A7E7-4983-89A5-C3C4D1B9358A
[ums]: https://eprints.ums.ac.id/109602/6/BAB%20IV.pdf

## Penggunaan ulang kode Tugas 1

Tidak ada kode Tugas 1 yang digunakan kembali dalam proyek ini.

## Kontribusi anggota

| Nama | NIM | Kontribusi |
|---|---|---|
| Aqtus Denalia Andriani | L200240181 | Mengembangkan halaman Profil, bagan Pengurus, dan layar tunggu saat situs menghubungi server. Menata formulir dan navigasi seluler di Django Admin. Membuat tabel dan formulir berita serta kotak masuk di `/kelola`. Menambahkan fitur keluar yang mencabut token serta menulis pengujian untuk panel admin dan pesan masuk. |
| Woro Nurhaliza Cahyani | L200240195 | Menyiapkan proyek Django dan React, Docker Compose, serta pengujian otomatis di GitHub Actions. Membuat model, data awal, dan REST API serta mengatur hak akses pengurus. Mengembangkan Beranda, Program, Berita, Agenda, dan formulir Kontak. Menambahkan pengaturan Info Penting dan foto melalui Django Admin serta mengintegrasikan unggahan dengan Supabase Storage. |

## Arsitektur produksi

```mermaid
flowchart LR
    B["Browser"] -->|HTTPS| F["Vercel · React + Vite<br/>mim-gonilan.chy.web.id"]
    F -->|Fetch dari browser| A["Render · Django REST Framework<br/>api-mim.chy.web.id"]
    B -->|Django Admin| A
    A -->|SQL| D[("Supabase PostgreSQL<br/>Konten, akun, pesan")]
    A -->|API S3| S["Supabase Storage<br/>Bucket mim-media"]
    B -->|URL gambar bertanda tangan| S
```

## Menjalankan proyek

Ambil repositori lalu pilih salah satu cara di bawah. Jalankan satu opsi saja karena keduanya menggunakan port 8000 untuk API. Perintah menggunakan Bash atau Zsh.

```bash
git clone https://github.com/woronurhalizacahyani-hue/project-aum-mim-gonilan.git
cd project-aum-mim-gonilan
```

### Opsi 1 — Laptop tanpa Docker

Siapkan Python 3.13 atau lebih baru, uv, Node.js LTS dan npm. Gunakan folder hasil clone baru agar konfigurasi lokal terpisah dari produksi.

**Terminal 1 — Backend**

```bash
cd backend
uv sync --locked
cp -n .env.example .env
uv run python -c "import secrets; print(secrets.token_urlsafe(64))"
```

Salin hasil perintah terakhir ke `SECRET_KEY` di `backend/.env`. Pastikan `DATABASE_URL` dan `AWS_S3_ENDPOINT_URL` kosong agar aplikasi menggunakan SQLite dan folder `backend/media/`. Periksa juga variabel yang telah diekspor di terminal sebelum menjalankan migrasi atau seed.

```bash
uv run python manage.py migrate
uv run python manage.py seed_data
uv run python manage.py createsuperuser
uv run python manage.py runserver
```

**Terminal 2 — Frontend**

Jalankan perintah berikut dari folder utama repositori.

```bash
cd frontend
npm ci
cp -n .env.example .env
npm run dev
```

Setelah backend dan frontend berjalan, biarkan kedua terminal tetap terbuka. Gunakan akun yang dibuat dengan `createsuperuser` untuk masuk sebagai pengurus atau mengakses Django Admin.

| Halaman | Tautan lokal |
|---|---|
| Beranda | [http://localhost:5173/](http://localhost:5173/) |
| Masuk sebagai pengurus | [http://localhost:5173/masuk](http://localhost:5173/masuk) |
| Dashboard pengurus | [http://localhost:5173/kelola](http://localhost:5173/kelola) |
| Django Admin | [http://localhost:8000/admin/](http://localhost:8000/admin/) |
| Daftar endpoint API | [http://localhost:8000/api/](http://localhost:8000/api/) |
| Dokumentasi API (Swagger UI) | [http://localhost:8000/api/docs/](http://localhost:8000/api/docs/) |

### Opsi 2 — Docker Compose

Siapkan Docker dengan Compose dan pastikan port 3000 serta 8000 tersedia. Jalankan perintah berikut dari folder utama hasil clone.

```bash
docker compose up --build
```

[Compose](compose.yaml) menjalankan PostgreSQL 17, Django dengan Gunicorn, dan hasil build React melalui Nginx. Saat database siap, [skrip startup](backend/start.sh) menjalankan migrasi dan mengisi data awal jika penanda `/state/seed-v2` belum ada. Clone baru tidak memerlukan kredensial Supabase.

Setelah layanan Docker siap, buka halaman berikut di browser.

| Halaman | Tautan lokal |
|---|---|
| Beranda | [http://localhost:3000/](http://localhost:3000/) |
| Masuk sebagai pengurus | [http://localhost:3000/masuk](http://localhost:3000/masuk) |
| Dashboard pengurus | [http://localhost:3000/kelola](http://localhost:3000/kelola) |
| Django Admin | [http://localhost:8000/admin/](http://localhost:8000/admin/) |
| Daftar endpoint API | [http://localhost:8000/api/](http://localhost:8000/api/) |
| Dokumentasi API (Swagger UI) | [http://localhost:8000/api/docs/](http://localhost:8000/api/docs/) |

Untuk membuat akun pengelola lokal, buka terminal kedua di folder utama.

```bash
docker compose exec api python manage.py createsuperuser
```

Untuk memperbarui instalasi lama setelah mengambil perubahan Git, gunakan `docker compose up --build -d`. Perintah `docker compose down` menghentikan layanan tanpa menghapus volume `pgdata`, `media` dan `state`. Opsi `-v` akan menghapus volume tersebut.

Jika perlu memuat ulang data bawaan, jalankan `docker compose exec api python manage.py seed_data`. Perintah ini dapat menimpa perubahan pada berita dan beberapa kolom profil bawaan. Migrasi biasa tidak memerlukan langkah ini.

## URL produksi dan pilihan platform

| Layanan | Alamat | Alasan pemilihan |
|---|---|---|
| Frontend di Vercel | [Website publik](https://mim-gonilan.chy.web.id/) dan [login pengurus](https://mim-gonilan.chy.web.id/masuk) | Menyajikan hasil build Vite dan mendukung pemuatan ulang rute React melalui [aturan rewrite](frontend/vercel.json). |
| Backend di Render | [API](https://api-mim.chy.web.id/api/), [Swagger UI](https://api-mim.chy.web.id/api/docs/), [Django Admin](https://api-mim.chy.web.id/admin/) | Menjalankan Django dan Gunicorn dalam satu layanan yang dapat diperbarui terpisah dari frontend. |
| Database di Supabase | PostgreSQL melalui `DATABASE_URL` di server | Menyimpan relasi antar-data dan mempertahankan data saat aplikasi di-deploy ulang. |
| Media di Supabase | Supabase Storage melalui endpoint S3 di server | Menyimpan unggahan di luar sistem berkas Render. Django memberikan URL bertanda tangan agar browser dapat memuat gambar tanpa kunci storage. |

Aset bawaan seperti logo dan brosur berada di [frontend/public](frontend/public). Saat pengurus mengunggah foto baru, Django menyimpan berkas di penyimpanan media dan nama berkasnya di database.

### Domain dan DNS

Domain pribadi `chy.web.id` terdaftar melalui **[IDCloudHost](https://idcloudhost.com/about/)** (PT Cloud Hosting Indonesia). Kedua subdomain proyek menggunakan HTTPS.

| Nama record | Jenis | Tujuan | TTL |
|---|---|---|---|
| `mim-gonilan` | CNAME | `44c0851840acaa3a.vercel-dns-017.com` | 3600 detik |
| `api-mim` | CNAME | `mim-gonilan-api.onrender.com` | 3600 detik |

## Konfigurasi lingkungan

Lihat [backend/.env.example](backend/.env.example) dan [frontend/.env.example](frontend/.env.example). Simpan nilai rahasia di `.env` lokal atau pengaturan platform. Jangan memasukkannya ke Git.

| Variabel | Fungsi |
|---|---|
| `SECRET_KEY` | Kunci rahasia Django. Compose dapat membuat kunci lokal di volume `state` jika belum tersedia. |
| `DEBUG` | Gunakan `True` untuk pengembangan dan `False` di produksi. |
| `ALLOWED_HOSTS` | Daftar host backend, termasuk `api-mim.chy.web.id` di produksi. |
| `CSRF_TRUSTED_ORIGINS` | Origin tepercaya untuk formulir Django Admin, termasuk `https://api-mim.chy.web.id`. |
| `CORS_ALLOWED_ORIGINS` | Origin frontend yang boleh mengakses API dari browser, termasuk `https://mim-gonilan.chy.web.id`. |
| `FRONTEND_URL` | Alamat frontend untuk tautan Lihat Situs dan brosur bawaan. |
| `DATABASE_URL` | Koneksi PostgreSQL. Jika kosong, Django menggunakan SQLite. |
| `AWS_S3_ENDPOINT_URL`, `AWS_S3_REGION_NAME` | Endpoint dan wilayah penyimpanan kompatibel S3. Endpoint kosong mengaktifkan penyimpanan lokal. |
| `AWS_STORAGE_BUCKET_NAME` | Nama bucket media. |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | Kredensial penyimpanan yang hanya digunakan backend. |
| `LOCAL_COMPOSE`, `PORT` | Compose mengatur `LOCAL_COMPOSE=1` untuk inisialisasi lokal. Gunicorn memakai `PORT` dari platform atau 8000. |
| `VITE_API_URL` | Alamat API yang dibaca frontend saat build. Gunakan `https://api-mim.chy.web.id/api/` di produksi. Nilainya terlihat di browser dan tidak boleh berisi rahasia. |

## Dashboard dan autentikasi

1. Staf masuk melalui `/masuk`. Frontend mengirim kredensial ke `POST /api/auth/token/`.
2. Frontend menyimpan token DRF di `sessionStorage` dengan nama `mim-staff-token`. Token tetap tersedia saat halaman dimuat ulang dalam tab yang sama. Permintaan terautentikasi menggunakan header `Authorization: Token <token>`.
3. Dashboard membaca `GET /api/kelola/akses/` untuk menampilkan menu dan tindakan yang diizinkan. Backend [memeriksa izin](backend/konten/permissions.py) pada setiap permintaan. Staf tanpa izin tetap dapat keluar.
4. Berita dan draf dikelola melalui `/api/kelola/berita/`. Pengurus dapat membaca pesan dan menandainya sudah dibaca melalui `/api/kelola/pesan/` sesuai izin. Isi pesan tidak dapat diubah.
5. Tombol **Keluar** memanggil `POST /api/auth/logout/` untuk mencabut token di server dan menghapus token dari browser. Jika server tidak dapat dihubungi, aplikasi membersihkan sesi lokal dan menampilkan pemberitahuan.

**Masa berlaku dan risiko.** `TokenAuthentication` bawaan DRF dalam proyek ini tidak menetapkan kedaluwarsa otomatis. Jika server menolak token dengan HTTP 401, dashboard menghapus token lokal dan mengarahkan pengguna ke halaman masuk. Menutup tab biasanya mengakhiri penyimpanan sesi di browser, tetapi tidak mencabut token di server. Skrip berbahaya yang berjalan melalui XSS dapat membaca `sessionStorage`. Gunakan tombol Keluar setelah selesai, terutama pada komputer bersama.


## Pengujian

Jalankan dari folder utama dengan konfigurasi pengembangan lokal. Perintah berikut menjalankan tes Django dan memeriksa build TypeScript serta Vite.

```bash
(cd backend && uv run python manage.py test)
(cd frontend && npm run build)
```

[GitHub Actions](.github/workflows/ci.yml) menjalankan kedua pemeriksaan pada setiap push. Tes mencakup visibilitas berita, validasi pesan, izin staf, agenda dengan dan tanpa jam, serta pengelolaan konten. Untuk mencoba API publik tanpa login, buka [contoh pencarian berita](https://api-mim.chy.web.id/api/berita/?search=Gonilan) atau [Swagger UI](https://api-mim.chy.web.id/api/docs/).
