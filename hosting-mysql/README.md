# Panduan Integrasi SI-PKL dengan Hosting & Database MySQL (cPanel)

Folder `hosting-mysql/` berisi seluruh file konfigurasi yang dibutuhkan untuk menjalankan **SI-PKL** langsung di hosting pribadi/sekolah Anda menggunakan database **MySQL / MariaDB** (tanpa bergantung pada kuota Firebase).

## Isi Paket Konfigurasi
1. `si-pkl-hosting-siap-upload.zip` — **Paket siap upload cPanel** yang sudah dikompilasi untuk mode MySQL (`index.html`, `assets/`, `.htaccess`, `api/index.php`, `api/config.example.php`), sehingga Anda tidak perlu menjalankan `npm run build` di laptop.
2. `schema.sql` — Skrip SQL untuk membuat 13 tabel database MySQL beserta indeks dan data awal sekolah & kompetensi RPL.
3. `api/config.example.php` — Templat konfigurasi koneksi database MySQL dan kunci sesi API.
4. `api/index.php` — Backend REST API PHP (menggunakan PDO *prepared statements*, enkripsi password `bcrypt`, token sesi HMAC-SHA256, dan pembatasan hak akses per role).
5. `.htaccess` — Pengaturan Apache agar URL aplikasi React, header `Authorization`, dan proteksi file `config.php` berjalan normal di cPanel.

---

## Langkah Pemasangan di Hosting (cPanel)

### Langkah 1: Buat Database MySQL di cPanel
1. Login ke **cPanel** hosting Anda → buka menu **MySQL Databases**.
2. Buat database baru (misalnya `u123456_sipkl`).
3. Buat user database baru beserta password yang kuat, lalu klik **Add User to Database** dan centang **ALL PRIVILEGES**.
4. Buka **phpMyAdmin** → pilih database yang baru dibuat → klik tab **Import** → unggah file `hosting-mysql/schema.sql` → klik **Go / Import**.

### Langkah 2: Konfigurasi Backend API (`api/config.php`)
1. Masuk ke **File Manager** cPanel → buka folder `public_html` (atau folder subdomain pilihan Anda, misalnya `pkl.sekolahanda.sch.id`).
2. Buat folder bernama `api` di dalamnya, lalu unggah `hosting-mysql/api/index.php` ke dalam folder `api/`.
3. Unggah `hosting-mysql/api/config.example.php` ke `api/`, lalu ubah namanya (*rename*) menjadi **`config.php`**.
4. Edit `api/config.php` dan isi:
   - `db_host`: biasanya `localhost`
   - `db_name`: nama database MySQL dari Langkah 1
   - `db_user`: username database MySQL dari Langkah 1
   - `db_pass`: password user database MySQL
   - `app_auth_secret`: isi dengan string acak panjang (minimal 32 karakter, misalnya gabungan huruf, angka, dan simbol acak)

### Langkah 3: Build Frontend Aplikasi untuk Mode MySQL
Di komputer Anda (pada folder project aplikasi ini):
1. Buat file `.env.production.local` di root project dengan isi:
   ```env
   VITE_DB_DRIVER=mysql
   VITE_MYSQL_API_URL=./api
   ```
   *(Jika API diletakkan di subdomain berbeda, isi `VITE_MYSQL_API_URL=https://api.domainanda.sch.id/api` dan daftarkan domain frontend ke `allowed_origins` pada `api/config.php`.)*
2. Jalankan perintah build:
   ```bash
   npm install
   npx vite build --base=./
   ```
3. Perintah di atas akan menghasilkan folder `dist/`.

### Langkah 4: Unggah Frontend & `.htaccess` ke Hosting
1. Unggah **seluruh isi folder `dist/`** (`index.html`, folder `assets/`, dll.) ke `public_html/` (sejajar dengan folder `api/`).
2. Unggah file `hosting-mysql/.htaccess` ke `public_html/`.
   *(Pastikan fitur **Show Hidden Files (dotfiles)** aktif di File Manager cPanel agar `.htaccess` terlihat.)*

### Langkah 5: Aktivasi Admin Pertama Kali
1. Buka alamat website/subdomain hosting Anda di browser (pastikan menggunakan **HTTPS**).
2. Saat pertama kali dibuka (karena tabel `users` masih kosong), halaman login otomatis menampilkan formulir **Aktivasi Database MySQL Pertama Kali**.
3. Masukkan **Nama Admin**, **Email**, dan **Kata Sandi** yang Anda inginkan, lalu klik **Aktifkan Akun Admin & Masuk**.
4. Setelah akun Admin aktif, Anda dapat langsung mengisi data master (Tempat PKL, Guru, Pembimbing DUDI, Siswa) dan membuatkan akun pengguna dari menu **Manajemen User** atau **Manajemen Data PKL**.

---

## Catatan Pengujian Koneksi Cepat
Anda dapat memastikan API PHP terhubung ke MySQL dengan membuka URL berikut di browser:
`https://domain-anda.sch.id/api/index.php?action=health`

Jika konfigurasi benar, browser akan menampilkan JSON:
```json
{"ok":true,"engine":"MySQL","database_ready":true}
```
