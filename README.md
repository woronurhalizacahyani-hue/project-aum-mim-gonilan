# Website MIM Gonilan

Proyek kuliah Pemrograman Web berbasis Framework. Folder `backend/` berisi Django REST Framework dan aplikasi `konten`. Folder `frontend/` berisi Vite, React, TypeScript dan React Router. Halaman awal memeriksa koneksi browser ke API.

## Menjalankan di laptop

Gunakan Python 3.13+ dengan uv, serta Node.js LTS dengan npm. Di terminal pertama, jalankan dari root repo:

```bash
cd backend
uv sync --locked
```

Khusus clone baru, salin `.env.example` menjadi `.env` dan isi SECRET_KEY dengan hasil `uv run python -c "import secrets; print(secrets.token_urlsafe(64))"`. File .env diabaikan Git.

```bash
uv run python manage.py migrate
uv run python manage.py runserver
```

Di terminal kedua, dari root repo:

```bash
cd frontend
npm ci
cp -n .env.example .env
npm run dev
```

Buka [frontend lokal](http://localhost:5173), [API](http://localhost:8000/api/), [Swagger](http://localhost:8000/api/docs/) atau [admin](http://localhost:8000/admin/). Untuk membuat akun admin lokal, jalankan `uv run python manage.py createsuperuser` dari backend.

## Menjalankan dengan Docker

Dengan Docker Desktop aktif dan port 8000 serta 3000 tersedia, jalankan dari root repo:

```bash
docker compose up --build
```

Buka [frontend Docker](http://localhost:3000). Compose memakai PostgreSQL 17 di jaringan internal dengan autentikasi trust khusus pengembangan lokal. Database dan unggahan memakai volume. Untuk menghentikan layanan dengan mempertahankan data, gunakan `docker compose down`.

## Konfigurasi

Lihat [contoh konfigurasi backend](backend/.env.example) untuk secret Django, mode debug, host, origin CSRF/CORS, dan koneksi database. DATABASE_URL kosong memakai SQLite. Untuk frontend, [VITE_API_URL](frontend/.env.example) menunjuk ke API yang dapat diakses browser dan dibaca saat build. Autentikasi backend disiapkan dengan DRF TokenAuthentication.

## Sumber data

| Data | Sumber | Tanggal diambil |
| --- | --- | --- |
| Foto sampul berita Rangers Bumi | [RAPMA FM UMS](https://rapmafm-ukm.ums.ac.id/) · [File gambar sumber](https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjDLOrDUWsMq2ds6Eg1J8XharNZmjJwzNXrGH3m-jLLWKAuFSxnDXtUzsrTL9TQFxdd2_w_Yo4fL4BozfT1bqB8OlCDxIq8bArsoTTcjfsMMbA_7bnrNH5sDTS9ulLG8H70Cz9OB0NB_F3XqouJt3BQIQbuLrSguTkt09w2vAmauY7lO69o-okE-EC4kEA/w400-h225/Gambar%20WhatsApp%202024-12-18%20pukul%2019.07.46_0c46c13e.jpg) | Tanggal unduh belum tercatat |
| Tautan organisasi daerah | [PDM Sukoharjo, Tentang Kami](https://pdmsukoharjo.or.id/tentang-kami/) | Diverifikasi 26 Desember 2026 |
