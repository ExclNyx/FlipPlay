# FlipPlay

FlipPlay adalah aplikasi web untuk menjelajahi katalog anime, drama, manga, dan novel ringan. Pengunjung bisa melihat katalog tanpa masuk. Pengguna terdaftar dapat mengelola koleksi pribadi lewat API. Kreator dapat menambahkan judul, mengunggah sampul, dan menghapus konten melalui Creator Studio.

Antarmuka [HTML, CSS, dan JavaScript](src/demo/) mengambil data dari [REST API Laravel 13](backend/routes/api.php). Instalasi lokal menggunakan MySQL. API memeriksa identitas pengguna dengan JWT dan membatasi akses berdasarkan peran.

[Instalasi](#instalasi-dan-konfigurasi) · [Jalankan aplikasi](#menjalankan-aplikasi) · [Akun demo](#akun-demo-lokal) · [Panduan fitur](#fitur-dan-cara-penggunaan) · [Endpoint API](#endpoint-api) · [Postman](#postman-collection)

## Instalasi dan konfigurasi

Siapkan Git, PHP 8.3 atau lebih baru dengan ekstensi PDO MySQL dan Fileinfo, Composer, serta server MySQL yang aktif. Contoh perintah menggunakan PowerShell. CSS sudah tersedia di `src/output.css`.

### 1. Unduh proyek

```powershell
git clone https://github.com/ExclNyx/FlipPlay.git
Set-Location FlipPlay
```

Jika sudah memiliki proyek, buka PowerShell di folder utama yang berisi `backend`, `src`, dan `postman`.

### 2. Siapkan database dan Laravel

Buat database kosong bernama `demo` melalui phpMyAdmin atau klien MySQL. Jika nama tersebut sudah digunakan, pilih nama baru agar data lama tetap aman.

```powershell
Set-Location backend
composer install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Buka `backend/.env` yang dibuat dari [templat konfigurasi](backend/.env.example). Sesuaikan nama database, pengguna, dan kata sandi dengan MySQL lokal.

```dotenv
APP_URL=http://127.0.0.1:8000
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=demo
DB_USERNAME=root
DB_PASSWORD=
```

Biarkan `DB_PASSWORD` kosong hanya jika akun MySQL lokal tidak memakai kata sandi. Simpan `.env` di komputer sendiri.

### 3. Inisialisasi instalasi baru

Jalankan di folder `backend` untuk membuat kunci aplikasi dan JWT, membuat tabel, mengisi data contoh, serta membuka akses ke sampul.

```powershell
php artisan key:generate
php artisan jwt:secret
php artisan migrate --seed
php artisan storage:link
Set-Location ..
```

Untuk menjalankan ulang aplikasi yang sudah terpasang, langsung ikuti bagian berikut. Pertahankan kunci dan database yang sudah ada.

## Menjalankan aplikasi

Buka dua terminal PowerShell di folder utama proyek. Biarkan keduanya aktif selama memakai FlipPlay.

**Terminal 1 — API Laravel**

```powershell
Set-Location backend
php artisan serve
```

Buka [daftar media dalam format JSON](http://127.0.0.1:8000/api/media) untuk memeriksa koneksi API dan database.

**Terminal 2 — Frontend**

```powershell
php -S 127.0.0.1:5500 -t src
```

Buka [katalog FlipPlay](http://127.0.0.1:5500/demo/). Jika instalasi berhasil, halaman menampilkan judul dari database. Gunakan alamat yang sama selama pengujian agar sesi login tetap terbaca.

Alamat API diatur melalui `API_URL` di [demo.js](src/demo/demo.js). Jika port API berubah, sesuaikan juga `APP_URL` di `backend/.env` tanpa akhiran `/api` untuk URL sampul.

<details>
<summary>Alternatif Live Server dan pengaturan unggahan</summary>

Jika memakai Live Server dari folder utama, lewati terminal kedua dan buka [katalog Live Server](http://127.0.0.1:5500/src/demo/). Jika unggahan memicu muat ulang halaman, gunakan server PHP di atas.

Jika PHP membatasi unggahan di bawah 10 MB, hentikan server API. Jalankan perintah berikut dari folder utama sebagai pengganti perintah terminal pertama.

```powershell
Set-Location backend/public
php -d upload_max_filesize=10M -d post_max_size=12M -S 127.0.0.1:8000 ../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php
```

</details>

## Akun demo lokal

Akun berikut tersedia setelah menjalankan seeder pada database baru.

| Role | Email | Kata sandi |
| --- | --- | --- |
| user | aldi@flipplay.test | password |
| creator | creator@demo.test | password |

## Fitur dan cara penggunaan

### Melalui website

| Fitur | Siapa yang bisa memakai | Cara menggunakan |
| --- | --- | --- |
| Katalog | Semua pengunjung | Buka halaman utama. Judul terbaru muncul paling atas. Kartu menampilkan jenis, judul, genre, dan sampul atau inisial. |
| Registrasi | Pengunjung | Pilih **Masuk**, lalu **Daftar**. Isi nama, email unik, dan kata sandi minimal 8 karakter. Akun baru mendapat peran `user`. |
| Login | User dan creator | Pilih **Masuk**, masukkan email dan kata sandi, lalu kirim formulir. Aplikasi menyimpan token dan peran di browser. |
| Akses Creator Studio | Creator | Masuk dengan akun creator, lalu pilih **Creator Studio**. Jika pengunjung atau user membuka [Studio](http://127.0.0.1:5500/demo/studio.html) langsung, aplikasi mengalihkan mereka ke login. |
| Tambah konten | Creator | Di Studio, isi judul unik, pilih jenis, dan isi genre. Klik **Tambahkan ke katalog**. Judul baru muncul di halaman utama. |
| Unggah sampul | Creator | Sebelum mengirim formulir, pilih berkas JPG, PNG, atau WebP hingga 10 MB di kolom **Sampul**. Periksa gambarnya di katalog. |
| Validasi formulir | Creator | Kirim formulir kosong atau gunakan judul yang sudah ada. Perbaiki kolom yang ditandai, lalu kirim kembali. |
| Hapus konten | Creator | Buka Studio, pilih **Hapus** pada judul uji, lalu konfirmasi. Judul dan berkas sampul yang diunggah ikut terhapus. |
| Logout | User dan creator | Pilih **Keluar**. API membatalkan token dan aplikasi menghapus sesi di browser. |

### Melalui API di Postman

Gunakan alamat dasar `http://127.0.0.1:8000/api`. Untuk rute yang memerlukan login, kirim `POST /auth/login` dengan email dan kata sandi. Salin nilai `token` dari respons ke **Authorization** dengan tipe **Bearer Token**. Ganti `{user}` dengan ID akun sendiri dan `{id}` atau `{media}` dengan ID media dari katalog.

| Fitur | Akses | Cara menggunakan |
| --- | --- | --- |
| Pencarian, filter, dan halaman | Publik | Coba [pencarian judul Solo](http://127.0.0.1:8000/api/media?search=solo) atau `GET /media?type=manga&page=1`. |
| Detail media | Publik | Kirim `GET /media/{id}` untuk melihat deskripsi, tahun rilis, dan URL sampul jika tersedia. |
| Profil | User dan creator | Kirim `GET /auth/me` untuk melihat ID dan peran akun aktif. |
| Koleksi pribadi | Pemilik akun | Kirim `POST /users/{user}/collection` dengan JSON `{"media_id": 1}` untuk menambahkan media ID 1. Periksa melalui `GET /users/{user}/collection`. Gunakan `DELETE /users/{user}/collection/{media}` untuk mengeluarkannya dari koleksi. |
| Edit konten | Creator | Kirim `PATCH /creator/media/{id}` dengan JSON `{"genre": "Fantasi"}` pada judul uji. Periksa perubahan melalui `GET /creator/media/{id}`. |
| Data pengguna | Creator | Kirim `GET /users` untuk melihat daftar pengguna atau `GET /users/{user}` untuk detail satu akun. |

## Pengujian melalui browser

1. Pilih **Masuk** lalu **Daftar**. Login dengan akun baru. Role awal adalah `user`. Menu Creator Studio tersembunyi. Membuka `studio.html` langsung dari folder yang sama akan mengalihkan pengguna ke login.
2. Masuk sebagai creator dan buka Creator Studio. Kirim form kosong untuk memeriksa pesan per kolom. Isi judul unik, jenis dan genre. Pilih sampul JPG, PNG atau WebP maksimal 10 MB. Form mengirim `FormData` dengan field `cover_file`. Selama permintaan berjalan, perhatikan indikator proses dan tombol kirim yang dinonaktifkan.
3. Setelah berhasil, katalog menampilkan konten baru di posisi pertama. Gambar menggunakan `cover_file_url` dari API. Buka gambar di tab baru untuk memeriksa URL. Kembali ke studio untuk menghapus konten uji.
4. Di studio, hapus `token` dari Local Storage melalui DevTools, lalu kirim form. Respons 401 mengarahkan ke login dengan pesan sesi berakhir. Respons 403 menampilkan pesan akses ditolak.
5. Login kembali, lalu pilih **Keluar**. API membatalkan token dan frontend menghapus `token` serta `role`. Coba buka kembali studio. Cek tab Network untuk melihat `POST /api/auth/logout` dan header Bearer pada request terproteksi. Jangan bagikan isi token.

## Lokasi kode fitur

| Ketentuan | Lokasi |
| --- | --- |
| Registrasi dan login | [register.html](src/demo/register.html), [login.html](src/demo/login.html) dan `form.onsubmit` |
| Penyimpanan JWT dan role, header Bearer, logout | [demo.js](src/demo/demo.js) pada `form.onsubmit`, `apiFetch`, `logout.onclick` dan `clearSession` |
| Menu, pembatasan halaman serta 401 dan 403 | `checkRole`, `init`, `apiFetch` dan [middleware Laravel](backend/app/Http/Middleware/CheckRole.php) |
| Katalog, tambah dan hapus | [index.html](src/demo/index.html), [studio.html](src/demo/studio.html), `loadCatalog` dan `mediaCard`. Perubahan data dilakukan lewat API. |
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

Untuk menjalankan koleksi melalui Postman CLI, buka terminal di folder utama saat backend aktif.

```powershell
postman collection run postman/FlipPlay-Modul-6.postman_collection.json --working-dir . --no-report-events
```
