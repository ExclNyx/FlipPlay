# FlipPlay · API Laravel

Backend Demo Modul 6, lanjutan Demo Modul 5 (sebelumnya DemoM4). Frontend, dokumentasi lengkap, dan Postman Collection ada di folder utama proyek. Lihat [README utama](../README.md) untuk petunjuk instalasi dan [tabel endpoint](../README.md#endpoint-api).

## Menjalankan API

Gunakan PHP 8.3+, Composer dan MySQL. Pada instalasi baru, buat database kosong, jalankan `composer install` dari folder ini dan salin [.env.example](.env.example) ke `.env` bila belum ada. Sesuaikan konfigurasi MySQL. Buat kunci hanya pada instalasi baru dengan `php artisan key:generate` dan `php artisan jwt:secret`. Jalankan `php artisan migrate --seed` dan `php artisan storage:link`.

Untuk instalasi yang sudah siap, jalankan `php artisan serve`. Katalog publik tersedia di [GET /api/media](http://127.0.0.1:8000/api/media). Lihat [routes/api.php](routes/api.php) untuk daftar route dan middleware.

- Akun user menggunakan `aldi@flipplay.test` dan kata sandi `password`.
- Akun creator menggunakan `creator@demo.test` dan kata sandi `password`.

## Frontend dan pengujian

Dari folder utama, jalankan `php -S 127.0.0.1:5500 -t src` di terminal terpisah. Buka [FlipPlay](http://127.0.0.1:5500/demo/). Untuk menguji API, impor [koleksi Postman Modul 6](../postman/FlipPlay-Modul-6.postman_collection.json) sesuai [panduan pengujian](../README.md#postman-collection).

Laravel menggunakan [lisensi MIT](https://opensource.org/licenses/MIT).
