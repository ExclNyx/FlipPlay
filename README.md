# FlipPlay · Demo Modul 6

Frontend HTML dan JavaScript di [src/demo/](src/demo/) memakai API Laravel 13 dari Modul 5 di [backend/](backend/). Jalankan perintah PowerShell dari folder yang berisi README ini. Gunakan PHP 8.3 atau lebih baru dengan PDO MySQL dan Fileinfo, Composer, serta MySQL aktif. Untuk komputer baru, ikuti [instalasi pertama](#instalasi-pertama-di-komputer-lain) terlebih dahulu.

Templat konfigurasi Laravel berada di [backend/.env.example](backend/.env.example). File lokal `backend/.env` berisi kunci aplikasi dan konfigurasi database. Jangan sertakan file lokal itu saat mengumpulkan proyek. Frontend menggunakan konstanta `API_URL` di [src/demo/demo.js](src/demo/demo.js) dan tidak membutuhkan file `.env` kedua.

## Menjalankan proyek yang sudah terpasang

Terminal pertama untuk API. Jika batas unggahan PHP sudah memadai, cukup jalankan perintah berikut.

```powershell
Set-Location backend
php artisan serve
```

Jika PHP membatasi unggahan di bawah 10 MB, gunakan perintah alternatif berikut dari folder utama sebagai pengganti perintah di atas. Batas ini hanya berlaku untuk proses server tersebut.

```powershell
Set-Location backend/public
php -d upload_max_filesize=10M -d post_max_size=12M -S 127.0.0.1:8000 ../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php
```

Terminal kedua untuk frontend. CSS FlipPlay sudah tersedia di `src/output.css`.

```powershell
php -S 127.0.0.1:5500 -t src
```

Buka [katalog FlipPlay](http://127.0.0.1:5500/demo/) atau [Creator Studio](http://127.0.0.1:5500/demo/studio.html) jika memakai perintah PHP di atas. Biarkan kedua terminal terbuka. Gunakan host dan port frontend yang sama selama pengujian agar browser memakai penyimpanan sesi yang sama.

Jika memakai **Live Server** dari folder utama, lewati perintah frontend dan buka [katalog](http://127.0.0.1:5500/src/demo/) atau [Creator Studio](http://127.0.0.1:5500/src/demo/studio.html). Jika unggahan memicu muat ulang otomatis, hentikan Live Server dan gunakan server PHP dengan `-t src` agar perubahan di folder backend tidak memuat ulang halaman.

Alamat API diatur sekali di `src/demo/demo.js` melalui `API_URL`. Jika alamat backend berubah, sesuaikan juga `APP_URL` di `backend/.env` tanpa akhiran `/api` untuk URL sampul.

## Instalasi pertama di komputer lain

1. Buat database MySQL kosong bernama `demo`. Gunakan nama lain jika nama tersebut sudah dipakai.
2. Jalankan perintah berikut dari folder Demo.

```powershell
Set-Location backend
composer install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

3. Sesuaikan `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD` di `backend/.env`. Jalankan perintah berikut hanya untuk instalasi baru dengan kunci kosong dan database baru.

```powershell
php artisan key:generate
php artisan jwt:secret
php artisan migrate --seed
php artisan storage:link
```

4. Kembali ke folder Demo dan jalankan kedua server seperti di atas. Pastikan `backend/public/storage` mengarah ke `backend/storage/app/public` di komputer tersebut.

## Akun demo

| Role | Email | Kata sandi |
| --- | --- | --- |
| user | aldi@flipplay.test | password |
| creator | creator@demo.test | password |

## Alur pengujian

1. Pilih **Masuk** lalu **Daftar**. Login dengan akun baru. Role awal adalah `user`. Menu Creator Studio tersembunyi. Membuka `studio.html` langsung dari folder yang sama akan mengalihkan pengguna ke login.
2. Masuk sebagai creator dan buka Creator Studio. Kirim form kosong untuk memeriksa pesan per kolom. Isi judul unik, jenis dan genre. Pilih sampul JPG, PNG atau WebP maksimal 10 MB. Form mengirim `FormData` dengan field `cover_file`. Selama permintaan berjalan, perhatikan indikator proses dan tombol kirim yang dinonaktifkan.
3. Setelah berhasil, katalog menampilkan konten baru di posisi pertama. Gambar menggunakan `cover_file_url` dari API. Buka gambar di tab baru untuk memeriksa URL. Kembali ke studio untuk menghapus konten uji.
4. Di studio, hapus `token` dari Local Storage melalui DevTools, lalu kirim form. Respons 401 mengarahkan ke login dengan pesan sesi berakhir. Respons 403 menampilkan pesan akses ditolak.
5. Login kembali, lalu pilih **Keluar**. API membatalkan token dan frontend menghapus `token` serta `role`. Coba buka kembali studio. Cek tab Network untuk melihat `POST /api/auth/logout` dan header Bearer pada request terproteksi. Jangan bagikan isi token.

## Letak implementasi Demo

| Ketentuan | Lokasi |
| --- | --- |
| Registrasi dan login | [register.html](src/demo/register.html), [login.html](src/demo/login.html) dan `form.onsubmit` |
| Penyimpanan JWT dan role, header Bearer, logout | [demo.js](src/demo/demo.js) pada `form.onsubmit`, `apiFetch`, `logout.onclick` dan `clearSession` |
| Menu, pembatasan halaman serta 401 dan 403 | `checkRole`, `init`, `apiFetch` dan [middleware Laravel](backend/app/Http/Middleware/CheckRole.php) |
| Katalog, tambah dan hapus | [index.html](src/demo/index.html), [studio.html](src/demo/studio.html), `loadCatalog` dan `mediaCard`. Antarmuka memilih aksi hapus sesuai opsi modul. |
| Upload dan penayangan sampul | `FormData` dan `cover_file_url` dari [MediaResource](backend/app/Http/Resources/MediaResource.php). Data awal tanpa sampul menampilkan inisial. |
| Proses dan pesan kesalahan | `runAction`, `loadCatalog`, `checkRole`, `apiFetch` serta kolom pesan di setiap form |
| Konfigurasi dan dokumentasi | `API_URL`, [templat environment](backend/.env.example), tabel endpoint dan koleksi Postman di bawah |

## Endpoint API

Semua jalur di bawah memakai awalan `http://127.0.0.1:8000/api`. Gunakan `Accept: application/json`. Auth JWT berarti header `Authorization: Bearer <token>` dari login.

| Method | Endpoint | Auth | Role | Deskripsi |
| --- | --- | --- | --- | --- |
| POST | /auth/register | Tidak | Publik | Daftar dengan name, email dan password minimal 8 karakter |
| POST | /auth/login | Tidak | Publik | Kirim email dan password untuk memperoleh token dan user.role |
| GET | /auth/me | JWT | user, creator | Lihat profil sendiri |
| POST | /auth/logout | JWT | user, creator | Batalkan token aktif |
| GET | /media | Tidak | Publik | Ambil katalog dengan parameter page, search dan type |
| GET | /media/{id} | Tidak | Publik | Lihat detail konten |
| GET | /creator/media | JWT | creator | Ambil daftar konten studio |
| POST | /creator/media | JWT | creator | Tambah title, type, genre dan cover_file opsional |
| GET | /creator/media/{id} | JWT | creator | Lihat detail konten studio |
| PUT, PATCH | /creator/media/{id} | JWT | creator | Ubah konten melalui API Modul 5 |
| DELETE | /creator/media/{id} | JWT | creator | Hapus konten beserta file sampul |
| GET | /users | JWT | creator | Lihat daftar pengguna |
| GET | /users/{user} | JWT | creator | Lihat detail pengguna |
| GET | /users/{user}/collection | JWT | user, creator pemilik | Lihat koleksi sendiri |
| POST | /users/{user}/collection | JWT | user, creator pemilik | Tambah media_id ke koleksi sendiri |
| DELETE | /users/{user}/collection/{media} | JWT | user, creator pemilik | Keluarkan media dari koleksi sendiri |

## Postman Collection

Impor [FlipPlay-Modul-6.postman_collection.json](postman/FlipPlay-Modul-6.postman_collection.json) ke Postman. Koleksi v2.1 ini berisi 28 request untuk 16 rute Laravel, termasuk pengujian URL sampul. Jalankan pada database uji yang sudah diisi seeder. Tiap putaran mendaftarkan satu akun baru. Konten, hubungan koleksi dan sampul uji dihapus pada akhir alur yang berhasil. Akun uji tetap ada.

1. Jalankan backend. Pastikan `baseUrl` pada variabel koleksi sama dengan URL API, termasuk `/api`. Nilai awalnya `http://127.0.0.1:8000/api`.
2. Atur working directory Postman ke folder utama proyek yang berisi `postman/`. Pada request 12, pastikan kolom **Body > form-data > cover_file** mengarah ke [cover-test.png](postman/cover-test.png). Jika perlu, pilih file itu kembali. Gambar kecil ini hanya untuk uji otomatis. Untuk demo visual, pilih gambar JPG, PNG, atau WebP milikmu.
3. Jalankan semua folder sesuai urutan. Request login menyimpan JWT dan ID secara otomatis. Request 12 menyimpan ID media baru dan URL gambar untuk request berikutnya. Jangan mengisi ID media lama secara manual.
4. Periksa hasil tes. Respons 401 untuk token hilang atau dibatalkan, 403 untuk role user di Studio, 422 untuk form tidak valid dan 404 setelah penghapusan merupakan hasil yang diharapkan.

Alternatif melalui Postman CLI dari folder utama dengan backend aktif:

```powershell
postman collection run postman/FlipPlay-Modul-6.postman_collection.json --working-dir . --no-report-events
```
