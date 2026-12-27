# Requirements: StudentHub

| | |
|---|---|
| **Produk** | StudentHub (platform informasi digital TEK 63) |
| **Product Manager** | Rafliza |
| **Tech Lead** | Affan |
| **Status** | Draft v1.1 (hasil review 18 Desember 2026) |
| **Tanggal** | 18 Desember 2026 (kickoff 23 Desember 2026) |

> **Kebijakan rilis 1 (Phase 1): tidak ada fitur upload file dan tidak ada Supabase Storage.** Lampiran hanya berupa tautan (URL). Lihat Asumsi 12, REQ-12, dan REQ-43. Impor CSV roster (REQ-01) hanya membaca isi file untuk divalidasi; filenya tidak disimpan.

---

## 1. Pendahuluan

Dokumen ini mendefinisikan requirements fungsional dan non-fungsional untuk StudentHub, platform web yang mengumpulkan informasi penting untuk mahasiswa TEK 63 dalam satu tempat: tugas harian, beasiswa, kompetisi, dan pengumuman. Fokus utama adalah memastikan tidak ada tugas dan deadline yang terlewat.

**Pengguna target:** ±140 mahasiswa TEK 63 IPB

**Stack teknologi:** Next.js (App Router) + TypeScript, Supabase (Postgres, Auth, RLS), Vercel Hobby, free tier

**Target rilis:** 12 Januari 2027 (buffer maksimal sampai 26 Januari 2027)

**Prinsip arsitektur:** Monolit sederhana, free tier, mudah diwariskan, tidak over-engineered

---

## 2. Glosarium

| Istilah | Definisi |
|---|---|
| **Roster** | Daftar mahasiswa TEK 63 yang terdaftar di sistem (NIM, nama, email IPB) |
| **Email IPB** | Email resmi mahasiswa berformat `[nama akun]@apps.ipb.ac.id` |
| **Password awal** | Password acak yang dikirim sekali ke email IPB untuk aktivasi akun |
| **Status akun** | `registered` (didaftarkan admin) → `password_sent` (password awal dikirim) → `verified` (login pertama berhasil) atau `disabled` (dinonaktifkan admin) |
| **PJ-Matkul** | Penanggung jawab mata kuliah (komting/PJ) yang menginput tugas harian |
| **Kurator** | Pengurus dari divisi lain yang mengelola pengumuman, beasiswa, lomba, serta info akademik dan FAQ tanpa akses ke data mahasiswa |
| **Tugas Hari Ini** | Halaman `/today` yang menampilkan tugas terlambat, hari ini, besok, dan 7 hari ke depan |
| **Rekap WA** | Teks ringkasan tugas 3 hari ke depan, dikelompokkan per tanggal, yang disalin petugas dan dikirim manual ke grup WhatsApp angkatan |
| **Pengguna aktif mingguan** | Jumlah mahasiswa unik yang membuka StudentHub minimal sekali dalam 7 hari terakhir |
| **RLS** | Row Level Security, kebijakan keamanan level database di Supabase |
| **Server Action** | Fungsi server Next.js yang dipanggil dari komponen klien |
| **Service role key** | Kunci Supabase dengan akses penuh, hanya dipakai di server untuk operasi khusus |
| **Petugas rekap** | PJ-Matkul atau admin yang kebagian jadwal piket menyalin rekap WA (bukan peran terpisah) |
| **Hari-H** | Tanggal kalender WIB yang sama dengan tanggal deadline; **H-1** adalah satu hari kalender sebelumnya |
| **Terlambat** | Tugas `published` yang `due_at`-nya sudah lewat (maksimal 7 hari ke belakang, lihat Asumsi 11) dan belum ditandai selesai oleh pengguna |

### Konvensi Dokumen

- **Zona waktu:** semua batas tanggal dan jam (hari ini, besok, H-1, hari-H, jadwal cron, aktivitas harian) memakai Asia/Jakarta (WIB); data waktu disimpan sebagai `timestamptz`.
- **Pesan kesalahan:** berbahasa Indonesia. Login memakai pesan generik "NIM atau password tidak cocok". Pesan aktivasi sengaja lebih spesifik (keputusan PM: enumerasi roster diterima dan dimitigasi rate limit, lihat REQ-03).
- **Peran bersifat kumulatif:** setiap akun aktif adalah mahasiswa; PJ-Matkul, Kurator, dan admin menambah hak akses.
- **Rujukan fitur** (F-xx) mengacu pada PRD Business v2.4. ID requirement tidak selalu berurutan di dalam dokumen karena REQ-67 sampai REQ-69 ditambahkan saat review.
- **Prioritas:** Wajib adalah syarat go/no-go rilis; Bagus kalau ada tidak menahan rilis; Nanti dulu di luar cakupan rilis 1.

---

## 3. Requirements Fungsional

### 3.1. Wajib (MVP) — Syarat Rilis

#### 3.1.1. Akun dan Login Aman

**REQ-01: Pre-registrasi akun oleh admin** (F-18)

Sebagai admin, saya ingin mendaftarkan mahasiswa dengan NIM, nama, dan email IPB, supaya hanya mahasiswa TEK 63 yang dapat mengaktifkan akun.

**Acceptance Criteria:**

- **WHEN** admin menginput NIM, nama lengkap, dan email IPB yang valid **THEN** sistem **SHALL** membuat baris baru di roster dengan status `registered`
- **IF** email bukan domain `@apps.ipb.ac.id` **THEN** sistem **SHALL** menolak dengan pesan "Email harus menggunakan domain @apps.ipb.ac.id"
- **IF** NIM atau email IPB sudah ada di roster **THEN** sistem **SHALL** menolak dengan pesan "NIM atau email sudah terdaftar"
- **WHEN** admin mengimpor file CSV berisi NIM, nama, dan email IPB **THEN** sistem **SHALL** memvalidasi setiap baris dan menampilkan baris yang gagal beserta alasannya
- **WHEN** impor selesai **THEN** sistem **SHALL** menampilkan jumlah akun yang berhasil didaftarkan dan yang gagal
- **WHEN** admin membuka daftar roster **THEN** sistem **SHALL** menampilkan NIM, nama, email IPB, dan status, serta mendukung pencarian (NIM atau nama) dan filter per status
- **WHEN** admin mengubah nama atau email IPB pada entri berstatus `registered` **THEN** sistem **SHALL** menyimpan perubahan dengan validasi yang sama seperti pendaftaran
- **IF** admin mengubah email IPB pada entri berstatus `password_sent` atau `verified` **THEN** sistem **SHALL** menolak dan mengarahkan admin memakai reset password (REQ-07)

---

**REQ-02: Aktivasi akun lewat email IPB** (F-16)

Sebagai mahasiswa, saya ingin meminta password awal dengan memasukkan email IPB saya, supaya saya dapat mengaktifkan akun tanpa perlu mendaftar manual.

**Acceptance Criteria:**

- **WHEN** pengguna mengakses halaman `/activate` **THEN** sistem **SHALL** menampilkan form input email IPB
- **WHEN** pengguna menginput email **THEN** sistem **SHALL** memvalidasi format dan domain `@apps.ipb.ac.id` di klien untuk umpan balik cepat
- **WHEN** pengguna submit email **THEN** sistem **SHALL** mengulang validasi domain di server
- **IF** email bukan domain `@apps.ipb.ac.id` **THEN** sistem **SHALL** menolak dengan pesan "Gunakan email IPB resmi Anda (@apps.ipb.ac.id)"
- **IF** email domain IPB tetapi tidak ada di roster **THEN** sistem **SHALL** menolak dengan pesan "Akun tidak terdaftar di dalam sistem. Hubungi admin untuk didaftarkan"
- **IF** email ada di roster dengan status `disabled` **THEN** sistem **SHALL** menolak dengan pesan "Akun Anda dinonaktifkan. Hubungi admin"
- **IF** email ada di roster dengan status `verified` **THEN** sistem **SHALL** mengarahkan ke halaman `/login` dengan pesan "Akun Anda sudah aktif, silakan login"
- **IF** email ada di roster dengan status `registered` **THEN** sistem **SHALL** melakukan langkah-langkah berikut:
  1. Membuat user di Supabase Auth dengan email IPB dan password acak (CSPRNG, minimal 16 karakter, unik per akun)
  2. Membuat baris di tabel `profiles` dengan `must_change_password = true`
  3. Mengisi `password_sent_at` dan `password_expires_at` (7 hari dari sekarang)
  4. Mengubah status roster menjadi `password_sent`
  5. Mengirim email berisi password awal ke email IPB
  6. Mengarahkan ke `/login` dengan pesan "Password awal telah dikirim ke email IPB Anda. Cek inbox atau folder spam"
- **IF** pengiriman email gagal **THEN** sistem **SHALL** membatalkan seluruh langkah (menghapus user Supabase Auth dan profil yang baru dibuat), mengembalikan status roster ke `registered`, dan menampilkan pesan "Gagal mengirim email. Coba lagi beberapa saat lagi"
- **WHEN** dua permintaan aktivasi untuk email yang sama diproses bersamaan **THEN** sistem **SHALL** memastikan hanya satu yang membuat akun dan mengirim email (transisi status `registered` → `password_sent` bersifat atomik)
- **WHEN** password awal dikirim **THEN** sistem **SHALL NOT** menuliskan password itu ke log aplikasi atau pesan error
- **IF** email ada di roster dengan status `password_sent` **THEN** sistem **SHALL** menampilkan pesan "Password awal sudah dikirim pada [waktu]. Cek inbox atau folder spam. Bila tidak ada, hubungi admin" tanpa mengirim email lagi
- **WHEN** sistem membuat password awal **THEN** sistem **SHALL** menyimpan hanya hash dari password, bukan plaintext

---

**REQ-03: Rate limiting aktivasi akun** (F-16)

Sebagai sistem, saya ingin membatasi percobaan submit email, supaya tidak terjadi spam atau penyalahgunaan.

**Acceptance Criteria:**

- **WHEN** pengguna submit email **THEN** sistem **SHALL** memeriksa rate limit terlebih dahulu (sebelum mencari email di roster), lalu mencatat percobaan (email, hash IP, timestamp) di tabel `auth_attempts`; IP asli tidak disimpan
- **IF** email yang sama sudah di-submit 3 kali dalam 1 jam terakhir **THEN** sistem **SHALL** menolak dengan pesan "Terlalu banyak percobaan. Coba lagi dalam [waktu tersisa]"
- **IF** IP yang sama sudah submit 10 kali dalam 1 jam terakhir (untuk email berbeda) **THEN** sistem **SHALL** menolak dengan pesan "Terlalu banyak percobaan dari perangkat ini. Coba lagi dalam [waktu tersisa]"
- **WHEN** catatan `auth_attempts` berumur lebih dari 30 hari **THEN** sistem **SHALL** menghapusnya lewat pembersihan oleh cron harian
- **WHEN** periode rate limit terlewati **THEN** sistem **SHALL** mengizinkan percobaan baru

---

**REQ-04: Login dengan NIM dan password** (F-01)

Sebagai mahasiswa, saya ingin login dengan NIM dan password, supaya saya dapat mengakses StudentHub.

**Acceptance Criteria:**

- **WHEN** pengguna mengakses halaman `/login` **THEN** sistem **SHALL** menampilkan form input NIM dan password
- **WHEN** pengguna submit NIM dan password **THEN** sistem **SHALL** memeriksa rate limit (REQ-05) sebelum memproses kredensial
- **WHEN** rate limit belum terlampaui **THEN** sistem **SHALL** mencari akun dari NIM di roster (di server)
- **IF** NIM tidak ditemukan di roster **THEN** sistem **SHALL** menolak dengan pesan "NIM atau password tidak cocok"
- **IF** NIM ditemukan dengan status `disabled` **THEN** sistem **SHALL** menolak dengan pesan "Akun Anda dinonaktifkan. Hubungi admin" tanpa memeriksa password
- **IF** NIM ditemukan **THEN** sistem **SHALL** mengambil email IPB dari roster di server (email tidak dikirim ke klien) dan memanggil Supabase `signInWithPassword` dengan email dan password
- **IF** autentikasi gagal **THEN** sistem **SHALL** menolak dengan pesan "NIM atau password tidak cocok"
- **IF** autentikasi berhasil dan `must_change_password = true` dan status roster `password_sent` **THEN** sistem **SHALL**:
  1. Memeriksa apakah `password_expires_at` sudah terlewati
  2. Jika sudah terlewati, mencabut sesi yang baru dibuat dan menolak dengan pesan "Password awal Anda sudah kedaluwarsa. Hubungi admin untuk reset"
  3. Jika belum terlewati, mengubah status roster menjadi `verified` dan mengisi `verified_at`
- **IF** autentikasi berhasil dan tidak ditolak oleh aturan di atas **THEN** sistem **SHALL** membuat sesi dan mengarahkan ke halaman utama
- **WHEN** parameter `next` ada di URL **THEN** sistem **SHALL** memvalidasi bahwa `next` adalah path relatif internal (diawali `/`, tanpa `//`, tanpa skema atau host)
- **IF** `next` valid **THEN** sistem **SHALL** menyimpan `next` untuk dipulihkan setelah login dan ganti password
- **IF** `next` tidak valid **THEN** sistem **SHALL** mengabaikannya dan mengarahkan ke halaman utama default

---

**REQ-05: Rate limiting login** (F-01)

Sebagai sistem, saya ingin membatasi percobaan login gagal, supaya akun terlindungi dari brute force.

**Acceptance Criteria:**

- **WHEN** login gagal **THEN** sistem **SHALL** mencatat percobaan dengan NIM, hash IP, dan timestamp di tabel `auth_attempts`
- **WHEN** NIM yang dimasukkan tidak ada di roster **THEN** sistem **SHALL** tetap mencatat percobaan dan menerapkan rate limit yang sama, sehingga perilaku rate limit tidak membocorkan ada atau tidaknya NIM
- **IF** kombinasi NIM + IP sudah gagal 5 kali dalam 15 menit terakhir **THEN** sistem **SHALL** menolak dengan pesan "Terlalu banyak percobaan login gagal. Coba lagi dalam [waktu tersisa]"
- **WHEN** periode rate limit terlewati **THEN** sistem **SHALL** mengizinkan percobaan baru
- **WHEN** login berhasil **THEN** sistem **SHALL** menghapus atau mereset counter percobaan gagal untuk kombinasi NIM + IP tersebut
- **WHEN** rate limiting aktif **THEN** sistem **SHALL NOT** mengunci akun secara permanen per NIM untuk mencegah penyalahgunaan (orang lain mengunci akun korban)

---

**REQ-06: Ganti password wajib saat login pertama** (F-17)

Sebagai mahasiswa yang baru login pertama kali, saya ingin digiring mengganti password awal, supaya akun saya lebih aman.

**Acceptance Criteria:**

- **WHEN** pengguna berhasil login dan `must_change_password = true` **THEN** sistem **SHALL** menampilkan modal ganti password yang tidak dapat ditutup
- **WHEN** modal ditampilkan **THEN** sistem **SHALL** menampilkan kriteria password baru (minimal 8 karakter, kombinasi huruf besar, huruf kecil, angka, simbol, dan berbeda dari password awal)
- **WHEN** pengguna menginput password baru **THEN** sistem **SHALL** memvalidasi di klien untuk umpan balik cepat
- **WHEN** pengguna submit password baru **THEN** sistem **SHALL** memvalidasi ulang di server:
  - Minimal 8 karakter
  - Mengandung minimal satu huruf besar
  - Mengandung minimal satu huruf kecil
  - Mengandung minimal satu angka
  - Mengandung minimal satu simbol (karakter non-alfanumerik)
  - Berbeda dari password awal (dicek dengan membandingkan hash)
- **IF** validasi gagal **THEN** sistem **SHALL** menolak dengan pesan spesifik per kriteria yang tidak terpenuhi
- **IF** validasi berhasil **THEN** sistem **SHALL**:
  1. Memperbarui password di Supabase Auth
  2. Mengubah `must_change_password = false`
  3. Mengisi `password_changed_at` dengan timestamp sekarang
  4. Mencabut semua sesi lain (bila ada)
  5. Menutup modal dan mengarahkan ke tujuan awal (dari parameter `next`) atau halaman utama
- **WHEN** pengguna dengan `must_change_password = true` memanggil endpoint API atau Server Action fitur (tugas, pengumuman, beasiswa, lomba, bookmark) secara langsung **THEN** sistem **SHALL** menolak request dengan status 403
- **WHEN** password baru diproses **THEN** sistem **SHALL NOT** menuliskan password lama maupun baru ke log aplikasi
- **WHEN** middleware memproses request terautentikasi **THEN** sistem **SHALL** memeriksa `must_change_password` dan mengarahkan ke halaman utama dengan modal bila masih `true`
- **WHEN** RLS di database mengevaluasi akses baca/tulis ke tabel fitur **THEN** sistem **SHALL** menolak akses bila `must_change_password = true` lewat fungsi bantu `password_ok()`

---

**REQ-07: Reset password oleh admin** (F-18)

Sebagai admin, saya ingin mereset password mahasiswa yang lupa atau tidak menerima email, supaya mereka dapat mengakses akun.

**Acceptance Criteria:**

- **WHEN** admin memilih akun mahasiswa dan menekan tombol "Reset Password" **THEN** sistem **SHALL**:
  1. Membuat password awal baru (acak, unik)
  2. Memperbarui password di Supabase Auth
  3. Mengubah `must_change_password = true`
  4. Mengisi `password_sent_at` dan `password_expires_at` (7 hari dari sekarang)
  5. Mengubah status roster menjadi `password_sent`
  6. Mengirim email berisi password awal baru ke email IPB mahasiswa
  7. Menampilkan notifikasi keberhasilan ke admin
- **IF** pengiriman email gagal **THEN** sistem **SHALL** menampilkan pesan error ke admin yang menyatakan bahwa password lama sudah tidak berlaku dan reset perlu diulang, mempertahankan `must_change_password = true`, dan tidak mengubah status roster
- **IF** akun berstatus `disabled` **THEN** sistem **SHALL** menolak reset password dan meminta admin mengaktifkan kembali akun lebih dulu
- **WHEN** admin reset password **THEN** sistem **SHALL** mencabut semua sesi aktif mahasiswa tersebut

---

**REQ-08: Nonaktifkan akun** (F-18)

Sebagai admin, saya ingin menonaktifkan akun mahasiswa yang keluar atau melanggar aturan, supaya mereka tidak dapat login.

**Acceptance Criteria:**

- **WHEN** admin memilih akun mahasiswa dan menekan "Nonaktifkan" **THEN** sistem **SHALL**:
  1. Menyimpan status roster saat ini di `status_before_disabled`, lalu mengubah status roster menjadi `disabled`
  2. Mengubah `is_active = false` di tabel `profiles`
  3. Mencabut semua sesi aktif mahasiswa tersebut
  4. Menghentikan semua pengingat email dan Telegram untuk akun tersebut
  5. Menampilkan konfirmasi keberhasilan
- **WHEN** akun berstatus `disabled` mencoba login **THEN** sistem **SHALL** menolak dengan pesan "Akun Anda dinonaktifkan. Hubungi admin"
- **WHEN** admin memilih akun yang nonaktif dan menekan "Aktifkan Kembali" **THEN** sistem **SHALL** mengembalikan status roster ke nilai `status_before_disabled` dan mengubah `is_active = true`

---

**REQ-09: Keamanan password awal** (F-16, F-17)

Sebagai sistem, saya ingin memastikan password awal aman, supaya tidak mudah ditebak atau disalahgunakan.

**Acceptance Criteria:**

- **WHEN** sistem membuat password awal **THEN** sistem **SHALL** menggunakan CSPRNG (Cryptographically Secure Pseudo-Random Number Generator)
- **WHEN** sistem membuat password awal **THEN** sistem **SHALL** membuatnya minimal 16 karakter dengan kombinasi huruf besar, huruf kecil, angka, dan simbol
- **WHEN** sistem membuat password awal **THEN** sistem **SHALL** membangkitkannya secara independen per akun sehingga tidak ada dua akun yang berbagi password awal
- **WHEN** sistem menyimpan password **THEN** sistem **SHALL** menyimpan hanya hash yang dikelola Supabase Auth, bukan plaintext
- **WHEN** sistem mengirim email password awal **THEN** sistem **SHALL** mengirim hanya ke alamat `@apps.ipb.ac.id` yang sudah tercatat di roster oleh admin
- **WHEN** password awal dibuat **THEN** sistem **SHALL** menetapkan masa berlaku 7 hari
- **WHEN** password awal dikirim **THEN** sistem **SHALL NOT** menyertakannya di URL, `notification_log`, atau tautan masuk otomatis; email hanya memuat password dan petunjuk menuju `/login`
- Perilaku login dengan password awal kedaluwarsa diatur di REQ-04

---

**REQ-67: Akun admin pertama** (F-18)

Sebagai Tech Lead, saya ingin akun admin pertama dibuat dengan cara yang aman di luar alur aktivasi, supaya sistem dapat dikelola sejak hari pertama tanpa membuka celah.

**Acceptance Criteria:**

- **WHEN** sistem pertama kali disiapkan di production **THEN** akun admin pertama **SHALL** dibuat lewat skrip atau SQL yang dijalankan Tech Lead, bukan lewat halaman `/activate`
- **WHEN** akun admin awal dibuat **THEN** sistem **SHALL NOT** menyimpan credential-nya di repository, seed, atau `.env.example`
- **WHEN** admin awal login pertama kali **THEN** sistem **SHALL** mewajibkan ganti password sesuai REQ-06 (`must_change_password = true`)
- **WHEN** rilis disiapkan **THEN** sedikitnya dua akun admin **SHALL** tersedia (Kadiv dan Tech Lead) agar akses tidak bergantung pada satu orang

---

**REQ-68: Logout dan sesi** (F-01)

Sebagai mahasiswa, saya ingin tetap masuk di HP saya dan bisa keluar kapan saja, supaya akses harian nyaman namun tetap aman di perangkat bersama.

**Acceptance Criteria:**

- **WHEN** pengguna menekan "Keluar" **THEN** sistem **SHALL** mengakhiri sesi di server, menghapus cookie sesi, dan mengarahkan ke `/login`
- **WHEN** sesi dibuat **THEN** sistem **SHALL** dikonfigurasi agar sesi bertahan tanpa login ulang selama target minimal 7 hari (lihat Pertanyaan Terbuka 4)
- **WHEN** pengguna membuka halaman yang memerlukan login dengan sesi tidak valid atau kedaluwarsa **THEN** sistem **SHALL** mengarahkan ke `/login` dengan parameter `next` sesuai aturan REQ-04

---

#### 3.1.2. Tugas Harian dan PJ-Matkul

**REQ-10: Kelola mata kuliah per semester** (F-23)

Sebagai admin, saya ingin menambah dan menonaktifkan mata kuliah per semester, supaya daftar mata kuliah selalu relevan dengan semester berjalan.

**Acceptance Criteria:**

- **WHEN** admin menambah mata kuliah baru **THEN** sistem **SHALL** menyimpan kode, nama, semester (format `YYYY-YYYY-genap/ganjil`), dan `is_active = true`
- **WHEN** semester berganti **THEN** admin **SHALL** dapat menonaktifkan mata kuliah semester lama dengan mengubah `is_active = false`
- **WHEN** mata kuliah dinonaktifkan **THEN** sistem **SHALL** tetap menyimpan tugas-tugas lama yang terkait dengan mata kuliah tersebut
- **WHEN** pengguna melihat daftar mata kuliah untuk input tugas atau filter **THEN** sistem **SHALL** hanya menampilkan mata kuliah dengan `is_active = true`

---

**REQ-11: Penetapan PJ-Matkul per mata kuliah** (F-23)

Sebagai admin, saya ingin menetapkan PJ-Matkul (komting/PJ) per mata kuliah, supaya hanya mereka yang dapat mengelola tugas mata kuliah tersebut.

**Acceptance Criteria:**

- **WHEN** admin memilih mata kuliah dan menugaskan mahasiswa sebagai PJ-Matkul **THEN** sistem **SHALL** membuat baris di tabel `course_pj` dengan `user_id`, `course_id`, dan `assigned_by`
- **WHEN** penugasan dibuat dan mahasiswa belum memiliki peran `pj_matkul` **THEN** sistem **SHALL** menambahkan peran `pj_matkul` di `user_roles` secara otomatis (fitur ini Wajib, sedangkan manajemen peran lengkap di REQ-44 Bagus kalau ada)
- **WHEN** penugasan PJ-Matkul terakhir milik seorang mahasiswa dicabut **THEN** sistem **SHALL** menghapus peran `pj_matkul` miliknya
- **IF** mahasiswa sudah ditugaskan sebagai PJ-Matkul untuk mata kuliah yang sama **THEN** sistem **SHALL** menolak dengan pesan "Mahasiswa ini sudah menjadi PJ-Matkul untuk mata kuliah tersebut"
- **WHEN** admin mencabut tugas PJ-Matkul **THEN** sistem **SHALL** menghapus baris dari `course_pj`
- **WHEN** mata kuliah dinonaktifkan **THEN** sistem **SHALL** tetap menyimpan penetapan PJ-Matkul lama untuk rekam jejak
- **WHEN** admin melihat daftar PJ-Matkul aktif **THEN** sistem **SHALL** hanya menampilkan penetapan untuk mata kuliah dengan `is_active = true`

---

**REQ-12: Input tugas oleh PJ-Matkul** (F-19, F-23)

Sebagai PJ-Matkul, saya ingin menginput tugas mata kuliah saya dengan cepat dari HP, supaya tugas segera tersedia untuk mahasiswa.

**Acceptance Criteria:**

- **WHEN** PJ-Matkul mengakses form input tugas **THEN** sistem **SHALL** menampilkan form mobile-first dengan field wajib: mata kuliah (dropdown hanya mata kuliah yang ditugaskan), judul, dan deadline (tanggal + waktu)
- **WHEN** PJ-Matkul mengakses form input tugas **THEN** sistem **SHALL** menampilkan field opsional: deskripsi (markdown sederhana) dan tautan (satu atau lebih URL ke LMS, Drive, atau sumber lain); unggah file langsung tidak termasuk rilis 1 (lihat Asumsi 12)
- **WHEN** PJ-Matkul submit tugas **THEN** sistem **SHALL** memvalidasi bahwa PJ-Matkul terdaftar di `course_pj` untuk `course_id` yang dipilih
- **IF** PJ-Matkul tidak terdaftar untuk mata kuliah tersebut **THEN** sistem **SHALL** menolak dengan pesan "Anda tidak memiliki akses untuk mata kuliah ini"
- **IF** validasi berhasil **THEN** sistem **SHALL** membuat tugas dengan status `draft` atau `published` sesuai pilihan PJ-Matkul
- **WHEN** PJ-Matkul membuat atau mengubah tugas **THEN** sistem **SHALL** menyimpan `created_by` atau `updated_by` dengan `user_id` PJ-Matkul
- **IF** deadline yang diinput sudah terlewati **THEN** sistem **SHALL** menampilkan peringatan dan meminta konfirmasi sebelum menyimpan
- **WHEN** penguji PJ-Matkul menginput tugas dengan field wajib dari HP **THEN** proses dari membuka form sampai tugas tersimpan **SHALL** dapat diselesaikan dalam 30 detik atau kurang (diukur saat UAT)

---

**REQ-13: Ubah dan hapus tugas oleh PJ-Matkul** (F-19, F-23)

Sebagai PJ-Matkul, saya ingin mengubah atau menghapus tugas mata kuliah saya, supaya informasi selalu akurat.

**Acceptance Criteria:**

- **WHEN** PJ-Matkul memilih tugas untuk diubah **THEN** sistem **SHALL** memvalidasi bahwa PJ-Matkul terdaftar di `course_pj` untuk `course_id` tugas tersebut
- **IF** PJ-Matkul tidak terdaftar untuk mata kuliah tersebut **THEN** sistem **SHALL** menolak dengan status 403
- **IF** PJ-Matkul mencoba mengubah `course_id` tugas ke mata kuliah lain **THEN** sistem **SHALL** memvalidasi bahwa PJ-Matkul juga terdaftar di `course_pj` untuk mata kuliah tujuan
- **IF** PJ-Matkul tidak terdaftar untuk mata kuliah tujuan **THEN** sistem **SHALL** menolak dengan pesan "Anda tidak memiliki akses untuk memindahkan tugas ke mata kuliah ini"
- **WHEN** PJ-Matkul menghapus tugas **THEN** sistem **SHALL** menghapus baris dari tabel `tasks` dan semua data terkait (`task_completions`)
- **WHEN** tugas dihapus dan pengingat sudah dijadwalkan **THEN** sistem **SHALL** tidak mengirim pengingat untuk tugas tersebut
- **WHEN** `due_at` tugas diubah **THEN** sistem **SHALL** membatalkan catatan pengingat tugas itu yang sudah tidak sesuai (di `notification_log`) sehingga pengingat dijadwalkan ulang berdasarkan deadline baru dan tidak diblokir oleh constraint idempotensi

---

**REQ-14: Kelola semua tugas oleh admin** (F-19)

Sebagai admin, saya ingin mengelola semua tugas termasuk mata kuliah yang tidak saya PJ, supaya saya dapat membantu saat PJ-Matkul belum ditetapkan atau berhalangan.

**Acceptance Criteria:**

- **WHEN** admin mengakses form input atau edit tugas **THEN** sistem **SHALL** menampilkan semua mata kuliah aktif di dropdown, bukan hanya mata kuliah yang di-PJ
- **WHEN** admin submit atau edit tugas **THEN** sistem **SHALL** mengabaikan validasi `course_pj` dan langsung menyimpan tugas
- **WHEN** admin menghapus tugas **THEN** sistem **SHALL** menghapus tugas tanpa memeriksa `course_pj`

---

**REQ-15: Lihat daftar tugas dan filter** (F-19)

Sebagai mahasiswa, saya ingin melihat daftar tugas dan memfilter per mata kuliah, supaya saya dapat fokus pada tugas yang relevan.

**Acceptance Criteria:**

- **WHEN** mahasiswa mengakses halaman daftar tugas **THEN** sistem **SHALL** menampilkan semua tugas dengan status `published` yang `due_at` belum terlewati atau baru saja terlewati (dalam 7 hari terakhir, konsisten dengan seksi Terlambat di `/today`)
- **WHEN** daftar tugas ditampilkan **THEN** sistem **SHALL** mengurutkan berdasarkan `due_at` (paling dekat di atas)
- **WHEN** mahasiswa memilih filter mata kuliah **THEN** sistem **SHALL** hanya menampilkan tugas untuk mata kuliah yang dipilih
- **WHEN** mahasiswa mengklik tugas **THEN** sistem **SHALL** menampilkan halaman detail dengan semua informasi tugas (mata kuliah, judul, deskripsi, deadline, lampiran, tautan)

---

**REQ-16: Tandai tugas selesai** (F-19)

Sebagai mahasiswa, saya ingin menandai tugas yang sudah saya selesaikan, supaya saya tidak diingatkan lagi dan dapat fokus pada tugas yang belum selesai.

**Acceptance Criteria:**

- **WHEN** mahasiswa menekan tombol "Tandai Selesai" pada tugas **THEN** sistem **SHALL** membuat baris di tabel `task_completions` dengan `user_id`, `task_id`, dan `completed_at`
- **IF** mahasiswa sudah menandai tugas tersebut sebelumnya **THEN** sistem **SHALL** mengabaikan request (idempoten)
- **WHEN** tugas ditandai selesai **THEN** sistem **SHALL** memperbarui UI dengan indikator visual (misalnya ikon centang atau opacity turun) tanpa reload penuh (optimistic update)
- **WHEN** mahasiswa menekan tombol "Batalkan Selesai" pada tugas yang sudah ditandai **THEN** sistem **SHALL** menghapus baris dari `task_completions`
- **WHEN** tugas ditandai selesai **THEN** sistem **SHALL NOT** mengirim pengingat untuk tugas tersebut ke mahasiswa yang bersangkutan

---

**REQ-17: Penegakan otorisasi tugas di database** (F-19, F-23)

Sebagai sistem, saya ingin menegakkan otorisasi tugas di level database, supaya keamanan tidak bergantung hanya pada UI.

**Acceptance Criteria:**

- **WHEN** RLS mengevaluasi akses baca tugas **THEN** sistem **SHALL** mengizinkan bila:
  - Tugas berstatus `published` DAN pengguna adalah mahasiswa yang sudah login DAN `must_change_password = false`, ATAU
  - Tugas berstatus `draft` DAN pengguna adalah admin, ATAU
  - Tugas berstatus `draft` DAN pengguna adalah PJ-Matkul yang terdaftar di `course_pj` untuk `course_id` tugas tersebut DAN `must_change_password = false`
- **WHEN** RLS mengevaluasi akses tulis (insert/update/delete) tugas **THEN** sistem **SHALL** mengizinkan bila:
  - Pengguna adalah admin DAN `must_change_password = false`, ATAU
  - Pengguna adalah PJ-Matkul yang terdaftar di `course_pj` untuk `course_id` tugas tersebut DAN `must_change_password = false`
- **WHEN** PJ-Matkul mencoba mengubah `course_id` tugas **THEN** RLS **SHALL** memvalidasi bahwa PJ-Matkul juga terdaftar di `course_pj` untuk `course_id` baru
- **WHEN** mahasiswa mencoba menulis tugas lewat API langsung **THEN** RLS **SHALL** menolak request

---

#### 3.1.3. Halaman Tugas Hari Ini dan Rekap WhatsApp

**REQ-18: Halaman Tugas Hari Ini** (F-22, F-06)

Sebagai mahasiswa, saya ingin melihat tugas yang jatuh tempo hari ini dan minggu ini dalam satu halaman, supaya saya tahu apa yang harus segera dikerjakan.

**Acceptance Criteria:**

- **WHEN** mahasiswa mengakses `/today` **THEN** sistem **SHALL** menampilkan tugas `published` dengan `due_at` dalam rentang: terlambat (sudah lewat dan belum selesai), hari ini, besok, dan 7 hari ke depan
- **WHEN** tugas ditampilkan **THEN** sistem **SHALL** mengelompokkan dalam seksi:
  - **Terlambat**: tugas dengan `due_at` sudah terlewati (maksimal 7 hari ke belakang) dan belum ada di `task_completions` untuk mahasiswa tersebut
  - **Hari ini**: tugas dengan `due_at` pada tanggal hari ini
  - **Besok**: tugas dengan `due_at` pada tanggal besok
  - **Minggu ini**: tugas dengan `due_at` antara 2-7 hari dari sekarang
- **WHEN** tugas dalam satu seksi ditampilkan **THEN** sistem **SHALL** mengurutkan berdasarkan `due_at` (paling dekat di atas)
- **WHEN** tugas belum selesai **THEN** sistem **SHALL** menampilkannya di atas tugas yang sudah selesai dalam seksi yang sama
- **WHEN** mahasiswa menekan tugas **THEN** sistem **SHALL** menampilkan detail tugas di halaman `/tasks/[id]`
- **WHEN** halaman `/today` dimuat **THEN** sistem **SHALL** menampilkan data per pengguna (tidak di-cache antar pengguna)
- **IF** tidak ada tugas pada seluruh seksi **THEN** sistem **SHALL** menampilkan pesan "Tidak ada tugas dalam 7 hari ke depan" dan menyembunyikan seksi kosong

---

**REQ-19: Responsivitas halaman Tugas Hari Ini** (F-06, F-22)

Sebagai mahasiswa yang membuka StudentHub dari HP, saya ingin halaman Tugas Hari Ini nyaman dilihat di layar kecil, supaya saya dapat mengakses informasi dengan mudah.

**Acceptance Criteria:**

- **WHEN** halaman `/today` dimuat di perangkat dengan lebar layar 360px atau lebih **THEN** sistem **SHALL** menampilkan konten tanpa scroll horizontal
- **WHEN** halaman dimuat **THEN** sistem **SHALL** menggunakan desain mobile-first dengan target tap minimal 44x44px
- **WHEN** halaman dimuat di layar besar (≥768px) **THEN** sistem **SHALL** menyesuaikan layout untuk pengalaman desktop yang baik

---

**REQ-20: Tautan Tugas Hari Ini dengan parameter sumber** (F-22, F-24)

Sebagai mahasiswa, saya ingin mengklik tautan di grup WhatsApp dan langsung melihat tugas hari ini setelah login, supaya saya tidak perlu navigasi berbelit.

**Acceptance Criteria:**

- **WHEN** tautan `/today?src=wa` dibuka **THEN** sistem **SHALL** memeriksa apakah pengguna sudah login
- **IF** pengguna belum login **THEN** sistem **SHALL** mengarahkan ke `/login?next=%2Ftoday%3Fsrc%3Dwa` (nilai `next` di-encode sehingga `src` ikut terbawa)
- **WHEN** pengguna berhasil login **THEN** sistem **SHALL** memeriksa apakah `must_change_password = true`
- **IF** `must_change_password = true` **THEN** sistem **SHALL** menampilkan modal ganti password di halaman utama dan menyimpan tujuan `/today?src=wa` untuk dipulihkan setelah password diganti
- **IF** `must_change_password = false` **THEN** sistem **SHALL** mengarahkan langsung ke `/today?src=wa`
- **WHEN** parameter `src` ada di URL **THEN** sistem **SHALL** memvalidasi bahwa nilainya adalah salah satu dari: `wa`, `email`, `telegram`, atau `direct`
- **IF** `src` tidak valid atau kosong **THEN** sistem **SHALL** menggunakan nilai default `direct`
- **WHEN** parameter `next` diproses **THEN** sistem **SHALL** memvalidasi bahwa `next` adalah path relatif internal (diawali `/`, tanpa `//`, tanpa skema atau host)
- **IF** `next` tidak valid **THEN** sistem **SHALL** mengabaikannya dan mengarahkan ke halaman utama default

---

**REQ-21: Generator rekap WhatsApp** (F-22)

Sebagai petugas rekap (PJ-Matkul atau admin), saya ingin menyalin teks rekap tugas 3 hari ke depan, supaya saya dapat menempelkannya ke grup WhatsApp dengan cepat.

**Acceptance Criteria:**

- **WHEN** petugas rekap mengakses halaman rekap WA **THEN** sistem **SHALL** memvalidasi bahwa pengguna memiliki peran PJ-Matkul atau admin
- **IF** pengguna bukan PJ-Matkul atau admin **THEN** sistem **SHALL** menolak akses dengan status 403
- **WHEN** halaman rekap dimuat **THEN** sistem **SHALL** mengambil semua tugas `published` dengan `due_at` antara hari ini dan 3 hari ke depan
- **WHEN** tugas diambil **THEN** sistem **SHALL** menyusun teks yang dikelompokkan per tanggal (urut naik), dengan judul kelompok "Hari ini", "Besok", atau nama hari dan tanggal (mis. "Rabu, 13 Jan"), dengan format:
  ```
  *Tugas 3 hari ke depan - [Hari, Tanggal Bulan]*

  *Hari ini*
  • [Mata kuliah] [Judul], [Jam.Menit]

  *Besok*
  • [Mata kuliah] [Judul], [Jam.Menit]

  Cek dan tandai selesai:
  https://studenthub.web.id/today?src=wa
  ```
- **WHEN** halaman rekap dimuat **THEN** sistem **SHALL** menyusun teks dari data terbaru (tidak di-cache) dan menyertakan tugas semua mata kuliah, bukan hanya mata kuliah milik petugas
- **IF** tidak ada tugas dalam 3 hari ke depan **THEN** sistem **SHALL** menghasilkan teks "Tidak ada tugas dalam 3 hari ke depan" beserta tautan
- **IF** panjang teks melebihi 1500 karakter **THEN** sistem **SHALL** memotong dengan menampilkan "dan N tugas lain" di akhir
- **IF** panjang URL `wa.me` setelah di-encode melebihi 2000 karakter **THEN** sistem **SHALL** menyembunyikan tombol "Buka di WhatsApp" dan hanya menyediakan tombol "Salin"
- **WHEN** petugas menekan tombol "Salin" **THEN** sistem **SHALL** menyalin teks ke clipboard menggunakan Clipboard API (bila HTTPS tersedia)
- **IF** Clipboard API tidak tersedia **THEN** sistem **SHALL** menampilkan teks di area teks yang dapat dipilih dan disalin manual
- **WHEN** petugas menekan tombol "Buka di WhatsApp" (opsional) **THEN** sistem **SHALL** membuka tautan `https://wa.me/?text=<teks>` di tab baru

---

**REQ-22: Metadata Open Graph untuk tautan WA** (F-22)

Sebagai pengelola StudentHub, saya ingin pratinjau tautan di WhatsApp menampilkan metadata generik tanpa isi tugas, supaya privasi terjaga dan tautan tidak bocor.

**Acceptance Criteria:**

- **WHEN** crawler WhatsApp atau platform lain mengakses `/today` atau `/login` (tujuan redirect dari `/today`) tanpa autentikasi **THEN** sistem **SHALL** menampilkan metadata Open Graph generik yang sama dengan:
  - `og:title`: "Tugas Hari Ini · StudentHub"
  - `og:description`: "Cek tugas dan deadline Anda hari ini"
  - `og:image`: gambar branding generik StudentHub (tidak menampilkan isi tugas)
  - `og:url`: URL kanonik halaman yang diakses tanpa parameter `src` atau `next`
- **WHEN** metadata ditampilkan **THEN** sistem **SHALL NOT** menyertakan judul, mata kuliah, atau detail tugas apa pun

---

#### 3.1.4. Pengingat Tugas Lewat Email

**REQ-23: Jadwal pengingat tugas** (F-20)

Sebagai mahasiswa, saya ingin diingatkan tentang tugas yang akan jatuh tempo, supaya saya tidak lupa mengerjakannya.

**Acceptance Criteria:**

- **WHEN** sistem menjalankan cron harian di pagi hari WIB **THEN** sistem **SHALL** mengambil semua tugas `published` yang akan jatuh tempo dalam waktu sesuai preferensi pengguna
- **WHEN** cron berjalan **THEN** sistem **SHALL** mengambil preferensi notifikasi dari tabel `notification_preferences` per pengguna
- **IF** pengguna tidak memiliki preferensi khusus **THEN** sistem **SHALL** menggunakan default: `email_enabled = true`, `remind_days_before = [1, 0]` (H-1 dan hari-H)
- **WHEN** tugas ditemukan sesuai preferensi (mis. H-1 atau hari-H) **THEN** sistem **SHALL** memeriksa apakah tugas sudah diselesaikan oleh pengguna (ada di `task_completions`)
- **IF** tugas sudah selesai **THEN** sistem **SHALL NOT** mengirim pengingat
- **IF** tugas belum selesai **THEN** sistem **SHALL** menambahkan tugas ke daftar pengingat pengguna
- **WHEN** semua tugas pengguna dikumpulkan **THEN** sistem **SHALL** menggabungkannya menjadi satu email per pengguna per hari
- **WHEN** cron memilih penerima **THEN** sistem **SHALL** hanya menyertakan pengguna dengan status roster `verified` dan `is_active = true`
- **WHEN** menentukan H-1 dan hari-H **THEN** sistem **SHALL** memakai tanggal kalender WIB
- **IF** tugas dibuat atau deadline diubah setelah cron hari itu berjalan **THEN** sistem **SHALL NOT** mengirim pengingat tambahan di luar jadwal cron; pengingat dikirim pada cron berikutnya sesuai preferensi
- **WHEN** eksekusi cron mendekati batas waktu fungsi **THEN** sistem **SHALL** berhenti dengan aman dan mencatat pengguna yang belum diproses
- **WHEN** endpoint cron dipanggil ulang **THEN** sistem **SHALL** melanjutkan hanya untuk pengingat yang belum tercatat di `notification_log`

---

**REQ-24: Pengiriman email pengingat** (F-20)

Sebagai mahasiswa, saya ingin menerima satu email ringkasan pengingat tugas per hari, supaya inbox saya tidak penuh.

**Acceptance Criteria:**

- **WHEN** sistem menyusun email pengingat **THEN** sistem **SHALL** menggunakan format:
  ```
  Subject: [StudentHub] Pengingat Tugas - [Tanggal]
  
  Hai [Nama],
  
  Anda memiliki [N] tugas yang akan jatuh tempo:
  
  Besok:
  • [Mata kuliah] - [Judul tugas], deadline [Tanggal Jam]
  
  Hari ini:
  • [Mata kuliah] - [Judul tugas], deadline [Tanggal Jam]
  
  Lihat dan tandai selesai: https://studenthub.web.id/today?src=email
  
  Anda menerima email ini karena pengingat email Anda aktif.
  Ubah preferensi: https://studenthub.web.id/settings/notifications
  ```
- **WHEN** email disusun **THEN** sistem **SHALL** mengelompokkan tugas per kategori waktu (Hari ini, Besok, dst.)
- **WHEN** sistem mengirim email **THEN** sistem **SHALL** memanggil fungsi `sendEmail()` dengan adapter Brevo (utama) atau Gmail (cadangan)
- **WHEN** fungsi `sendEmail()` dipanggil **THEN** sistem **SHALL** menggunakan pengirim utama Brevo dengan alamat `noreply@studenthub.web.id`
- **IF** pengiriman lewat Brevo gagal (quota terlampaui, error API, dll.) **THEN** sistem **SHALL** beralih ke adapter Gmail organisasi dengan delay antara pengiriman
- **WHEN** email berhasil dikirim **THEN** sistem **SHALL** mencatat ke tabel `notification_log` dengan `user_id`, `channel = email`, `item_type`, `item_id`, `kind` (mis. `D-1`), `status = sent`, dan `sent_at`
- **IF** pengiriman gagal setelah mencoba kedua provider **THEN** sistem **SHALL** mencatat ke `notification_log` dengan `status = failed`
- **WHEN** sistem mencatat ke `notification_log` **THEN** sistem **SHALL** menggunakan constraint unik pada (`user_id`, `channel`, `item_type`, `item_id`, `kind`) untuk memastikan pengingat tidak dikirim dobel (idempoten)

---

**REQ-25: Konfigurasi pengirim email** (F-20)

Sebagai pengelola StudentHub, saya ingin email dikirim dari domain `studenthub.web.id` dengan fallback ke Gmail, supaya email tidak masuk spam dan kuota tidak habis.

**Acceptance Criteria:**

- **WHEN** sistem disiapkan sebelum rilis **THEN** sistem **SHALL** memverifikasi domain `studenthub.web.id` di Brevo dengan SPF dan DKIM
- **WHEN** sistem disiapkan **THEN** sistem **SHALL** mengonfigurasi akun Gmail organisasi dengan app password dan verifikasi 2 langkah
- **WHEN** fungsi `sendEmail()` dipanggil **THEN** sistem **SHALL** membaca variabel lingkungan `EMAIL_PROVIDER` (default `brevo`)
- **IF** `EMAIL_PROVIDER = brevo` **THEN** sistem **SHALL** menggunakan Brevo SMTP atau API dengan kredensial dari `BREVO_SMTP_USER` dan `BREVO_SMTP_KEY`
- **IF** `EMAIL_PROVIDER = gmail` **THEN** sistem **SHALL** menggunakan Gmail SMTP dengan kredensial dari `GMAIL_SMTP_USER` dan `GMAIL_APP_PASSWORD`
- **WHEN** adapter Brevo gagal mengirim **THEN** fungsi `sendEmail()` **SHALL** otomatis beralih ke adapter Gmail untuk pengiriman tersebut
- **WHEN** adapter Gmail digunakan **THEN** sistem **SHALL** menambahkan delay (minimal 2 detik) antara pengiriman untuk menghindari rate limit Gmail dan **SHALL** membatasi jumlah email lewat Gmail per eksekusi sesuai batas waktu fungsi; sisanya diproses pada pemanggilan berikutnya (REQ-23)

---

**REQ-26: Batas kuota email harian** (F-20)

Sebagai pengelola StudentHub, saya ingin memantau kuota pengiriman email harian, supaya tidak terblokir saat kuota terlampaui.

**Acceptance Criteria:**

- **WHEN** sistem mengirim email apa pun (pengingat, password awal, atau reset) **THEN** sistem **SHALL** mencatatnya sehingga jumlah email terkirim hari ini per provider (Brevo atau Gmail) dapat dihitung; pencatatan tidak boleh hanya dari pengingat
- **IF** jumlah email terkirim hari ini lewat Brevo mencapai 300 **THEN** sistem **SHALL** beralih ke adapter Gmail untuk sisa hari itu
- **IF** jumlah email terkirim hari ini lewat Gmail mencapai 500 **THEN** sistem **SHALL** menghentikan pengiriman dan mencatat error di log
- **WHEN** admin mengakses dashboard metrik **THEN** sistem **SHALL** menampilkan jumlah email terkirim hari ini dan sisa kuota per provider
- **IF** sisa kuota harian tidak cukup untuk semua email **THEN** sistem **SHALL** memprioritaskan email password awal dan reset di atas pengingat

---

**REQ-27: Preferensi notifikasi pengguna** (F-20)

Sebagai mahasiswa, saya ingin mengatur kapan dan lewat saluran apa saya diingatkan, supaya sesuai dengan kebiasaan saya.

**Acceptance Criteria:**

- **WHEN** mahasiswa mengakses halaman `/settings/notifications` **THEN** sistem **SHALL** menampilkan form preferensi dengan:
  - Toggle "Email" (default aktif)
  - Toggle "Telegram" (default nonaktif, hanya bisa diaktifkan setelah akun Telegram terhubung)
  - Pilihan hari pengingat: H-1, Hari-H, H-2, H-3 (default H-1 dan Hari-H; mahasiswa boleh memilih lebih dari satu atau tidak sama sekali)
- **WHEN** mahasiswa menyimpan preferensi **THEN** sistem **SHALL** memperbarui atau membuat baris di tabel `notification_preferences`
- **IF** mahasiswa menonaktifkan semua saluran **THEN** sistem **SHALL** menampilkan peringatan "Anda tidak akan menerima pengingat apa pun" dan menyimpan preferensi sesuai pilihan
- **WHEN** mahasiswa menandai tugas selesai **THEN** sistem **SHALL NOT** mengirim pengingat untuk tugas tersebut, terlepas dari preferensi

---

**REQ-28: Perlindungan endpoint cron** (F-20)

Sebagai sistem, saya ingin endpoint cron hanya dapat dipanggil oleh Vercel, supaya tidak disalahgunakan pihak luar.

**Acceptance Criteria:**

- **WHEN** endpoint `/api/cron/reminders` dipanggil **THEN** sistem **SHALL** memeriksa header `Authorization` dengan nilai `Bearer [CRON_SECRET]` memakai perbandingan waktu-konstan
- **IF** header tidak ada atau secret tidak cocok **THEN** sistem **SHALL** menolak request dengan status 401
- **WHEN** cron berjalan **THEN** sistem **SHALL** melakukan query ke database meskipun tidak ada pengingat yang dikirim (menjaga project Supabase tidak di-pause, lihat REQ-64)
- **WHEN** cron berhasil dijalankan **THEN** sistem **SHALL** mengembalikan status 200 dengan ringkasan jumlah pengingat terkirim
- **IF** cron gagal **THEN** sistem **SHALL** mengembalikan status 500 dan mencatat error di log

---

#### 3.1.5. Pengukuran Pengguna Aktif Mingguan

**REQ-29: Pencatatan aktivitas harian** (F-24)

Sebagai sistem, saya ingin mencatat aktivitas harian setiap mahasiswa beserta sumber kunjungan, supaya dapat dihitung pengguna aktif mingguan.

**Acceptance Criteria:**

- **WHEN** pengguna terautentikasi membuat request pertama dalam satu hari kalender WIB **THEN** sistem **SHALL** melakukan upsert ke tabel `daily_activity` dengan:
  - `user_id` dari sesi
  - `activity_date` (tanggal WIB)
  - `first_source` dari parameter `src` di URL (nilai: `wa`, `email`, `telegram`, atau `direct`)
  - `created_at` (timestamp)
- **IF** baris untuk kombinasi `user_id` + `activity_date` sudah ada **THEN** sistem **SHALL** mengabaikan upsert (tidak mengubah `first_source`)
- **WHEN** aktivitas dicatat **THEN** sistem **SHALL NOT** menyimpan halaman yang dikunjungi, isi halaman, atau alamat IP
- **WHEN** sistem mencatat aktivitas **THEN** pencatatan **SHALL** hanya dipicu oleh render halaman (bukan prefetch, aset statis, atau panggilan API)
- **WHEN** pengguna sudah tercatat pada hari itu **THEN** sistem **SHALL** menghindari penulisan ulang ke database (mis. penanda cookie bertanggal) sehingga penulisan paling banyak satu per pengguna per hari

---

**REQ-30: Perhitungan pengguna aktif mingguan** (F-24)

Sebagai admin, saya ingin melihat berapa persen mahasiswa aktif tiap minggu, supaya saya tahu apakah aplikasi digunakan.

**Acceptance Criteria:**

- **WHEN** admin mengakses halaman `/admin/metrics` **THEN** sistem **SHALL** menghitung pengguna aktif mingguan dengan query:
  - Jumlah `user_id` unik di tabel `daily_activity` dalam 7 hari terakhir
  - Dibagi jumlah akun di roster yang tidak berstatus `disabled` (±140), sesuai target PRD (≥40% dari roster)
  - Dikalikan 100 untuk persentase
- **WHEN** metrik ditampilkan **THEN** sistem **SHALL** menampilkan:
  - Persentase pengguna aktif mingguan (target ≥40%)
  - Jumlah akun terverifikasi (target ≥70% dalam 2 minggu setelah launch, sekitar 100 dari 140)
  - Pembagian sumber kunjungan (jumlah baris per `first_source`: wa, email, telegram, direct)
  - Grafik tren pengguna aktif harian dan mingguan (opsional, Bagus kalau ada)
- **WHEN** admin melihat sumber kunjungan **THEN** sistem **SHALL** menghitung jumlah hari-pengguna (baris di `daily_activity`) per `first_source` dalam 7 hari terakhir

---

**REQ-31: Metrik tambahan untuk admin** (F-24)

Sebagai admin, saya ingin melihat metrik lain yang mendukung evaluasi aplikasi, supaya saya dapat mengidentifikasi masalah.

**Acceptance Criteria:**

- **WHEN** admin mengakses halaman `/admin/metrics` **THEN** sistem **SHALL** menampilkan:
  - Jumlah akun di roster per status (`registered`, `password_sent`, `verified`, `disabled`)
  - Persentase tugas yang diunggah tepat waktu (tugas dengan `created_at` sedikitnya 24 jam sebelum `due_at`)
  - Jumlah pengingat terkirim (dari `notification_log` dengan `status = sent`) dan gagal (`status = failed`) dalam 7 hari terakhir
  - Jumlah email terkirim hari ini per provider (Brevo dan Gmail)
- **WHEN** metrik ditampilkan **THEN** sistem **SHALL** memperbarui data secara real-time atau cache maksimal 5 menit

---

### 3.2. Bagus Kalau Ada — Tidak Menahan Rilis

#### 3.2.1. Konten Informasi dan Peran Kurator

**REQ-32: Kelola pengumuman, beasiswa, dan lomba** (F-02, F-03, F-04, F-05, F-25)

Sebagai Kurator, saya ingin menambah, mengubah, dan menerbitkan pengumuman, beasiswa, dan lomba, supaya mahasiswa mendapat informasi terbaru tanpa perlu saya memiliki akses ke data mahasiswa.

**Acceptance Criteria:**

- **WHEN** Kurator atau admin mengakses panel konten **THEN** sistem **SHALL** menampilkan daftar pengumuman, beasiswa, dan lomba dengan status `draft` dan `published`
- **WHEN** Kurator atau admin membuat item baru **THEN** sistem **SHALL** menyimpan dengan status `draft` secara default
- **WHEN** Kurator atau admin menerbitkan item **THEN** sistem **SHALL** mengubah status menjadi `published` dan mengisi `published_at`
- **WHEN** item diterbitkan **THEN** sistem **SHALL** memvalidasi field wajib sesuai jenis: pengumuman (judul, isi); beasiswa dan lomba (judul, penyelenggara, deadline, tautan sumber)
- **IF** field wajib kosong **THEN** sistem **SHALL** menolak publikasi dengan pesan spesifik per field yang kosong
- **WHEN** Kurator atau admin mengarsipkan item **THEN** sistem **SHALL** mengubah status menjadi `archived`; item arsip tidak tampil bagi mahasiswa dan dapat dipulihkan menjadi `draft`
- **WHEN** beasiswa atau lomba melewati deadline **THEN** sistem **SHALL** menampilkan label "Sudah lewat" dan memindahkannya dari daftar aktif tanpa mengubah status di database
- **WHEN** Kurator mengakses panel konten **THEN** sistem **SHALL NOT** menampilkan menu atau link ke roster, akun mahasiswa, atau metrik aktivitas
- **WHEN** RLS mengevaluasi akses Kurator ke tabel konten informasi **THEN** sistem **SHALL** mengizinkan baca dan tulis bila `can_manage_content()` true (admin atau Kurator)
- **WHEN** RLS mengevaluasi akses Kurator ke tabel `student_roster`, `auth_attempts`, atau `daily_activity` **THEN** sistem **SHALL** menolak akses

---

**REQ-33: Halaman konten informasi untuk pengguna login** (F-02, F-03, F-04)

Sebagai mahasiswa, saya ingin melihat pengumuman, beasiswa, dan lomba yang sedang buka, supaya saya tidak melewatkan peluang.

**Acceptance Criteria:**

- **WHEN** mahasiswa mengakses halaman `/announcements` **THEN** sistem **SHALL** menampilkan semua pengumuman `published` diurutkan `published_at` desc, dengan item `is_pinned = true` di atas
- **WHEN** mahasiswa mengakses halaman `/scholarships` **THEN** sistem **SHALL** menampilkan beasiswa `published` dengan deadline belum lewat diurutkan `deadline` asc
- **WHEN** mahasiswa mengakses halaman `/competitions` **THEN** sistem **SHALL** menampilkan lomba `published` dengan deadline belum lewat diurutkan `deadline` asc
- **WHEN** daftar ditampilkan **THEN** sistem **SHALL** mendukung pagination atau infinite scroll untuk performa
- **WHEN** mahasiswa mengklik item **THEN** sistem **SHALL** menampilkan halaman detail dengan semua informasi (judul, penyelenggara, deadline, deskripsi, syarat, tautan daftar, sumber)
- **WHEN** mahasiswa memfilter beasiswa atau lomba berdasarkan kategori **THEN** sistem **SHALL** hanya menampilkan item dengan kategori yang dipilih

---

**REQ-34: Info akademik dan FAQ** (F-10)

Sebagai mahasiswa, saya ingin melihat kalender akademik dan FAQ, supaya saya dapat menjawab pertanyaan umum tanpa perlu bertanya ke pengurus.

**Acceptance Criteria:**

- **WHEN** Kurator atau admin mengakses panel konten **THEN** sistem **SHALL** menampilkan daftar halaman info akademik dan FAQ dari tabel `academic_pages`
- **WHEN** Kurator atau admin membuat halaman baru **THEN** sistem **SHALL** menyimpan dengan field: `kind` (akademik atau FAQ), `title`, `body` (markdown sederhana), `sort_order`, `status` (draft/published)
- **WHEN** mahasiswa mengakses halaman `/info` atau `/faq` **THEN** sistem **SHALL** menampilkan halaman `published` diurutkan `sort_order` asc
- **WHEN** mahasiswa melihat halaman **THEN** sistem **SHALL** merender markdown sebagai HTML dengan sanitasi untuk mencegah XSS

---

#### 3.2.2. Pengingat dan Interaksi Telegram

**REQ-35: Hubungkan akun Telegram** (F-21)

Sebagai mahasiswa, saya ingin menghubungkan akun Telegram saya, supaya saya dapat menerima pengingat lewat Telegram.

**Acceptance Criteria:**

- **WHEN** mahasiswa mengakses halaman `/settings/notifications` dan menekan "Hubungkan Telegram" **THEN** sistem **SHALL** membuat kode sekali pakai (8 karakter alfanumerik, case-insensitive)
- **WHEN** kode dibuat **THEN** sistem **SHALL** menyimpan hash kode ke tabel `telegram_link_codes` dengan `user_id`, `expires_at` (10 menit dari sekarang), dan `used_at = null`
- **WHEN** kode ditampilkan **THEN** sistem **SHALL** menampilkan instruksi: "Kirim perintah `/start [kode]` ke @StudentHubBot di Telegram"
- **WHEN** mahasiswa mengirim `/start [kode]` ke bot **THEN** webhook **SHALL** menerima pesan dengan `chat_id` dan teks
- **WHEN** webhook memproses `/start [kode]` **THEN** sistem **SHALL**:
  1. Mencari baris di `telegram_link_codes` dengan hash kode cocok dan `used_at = null`
  2. Memeriksa apakah kode belum kedaluwarsa
  3. Membuat atau memperbarui baris di `telegram_links` dengan `user_id` dan `chat_id`
  4. Mengisi `used_at` di `telegram_link_codes`
  5. Mengirim pesan konfirmasi ke `chat_id`: "Akun Telegram Anda berhasil terhubung dengan StudentHub!"
- **IF** kode tidak ditemukan, sudah dipakai, atau kedaluwarsa **THEN** sistem **SHALL** mengirim pesan: "Kode tidak valid atau sudah kedaluwarsa. Buat kode baru di StudentHub"
- **WHEN** akun terhubung **THEN** sistem **SHALL** mengatur `telegram_enabled = true` (default setelah terhubung, dapat dimatikan pengguna) dan menampilkan statusnya di halaman pengaturan notifikasi
- **WHEN** kode baru dibuat **THEN** kode sebelumnya yang belum dipakai **SHALL** tidak berlaku lagi
- **IF** `chat_id` sudah terhubung ke akun lain **THEN** sistem **SHALL** menolak dan mengirim pesan "Telegram ini sudah terhubung ke akun lain. Hubungi admin"
- **IF** satu `chat_id` mengirim lebih dari 5 kode tidak valid dalam 10 menit **THEN** sistem **SHALL** mengabaikan percobaan berikutnya sampai jendela waktu berlalu

---

**REQ-36: Pengingat Telegram** (F-21)

Sebagai mahasiswa, saya ingin menerima pengingat tugas lewat Telegram, supaya saya tidak perlu membuka email.

**Acceptance Criteria:**

- **WHEN** cron harian berjalan dan mahasiswa memiliki `telegram_enabled = true` di `notification_preferences` **THEN** sistem **SHALL** mengambil tugas yang akan jatuh tempo sesuai `remind_days_before`
- **WHEN** tugas ditemukan **THEN** sistem **SHALL** menyusun pesan Telegram dengan format:
  ```
  Pengingat Tugas - [Tanggal]
  
  Anda memiliki [N] tugas yang akan jatuh tempo:
  
  Besok:
  • [Mata kuliah] - [Judul], [Tanggal Jam]
  
  Hari ini:
  • [Mata kuliah] - [Judul], [Tanggal Jam]
  
  Lihat: https://studenthub.web.id/today?src=telegram
  ```
- **WHEN** pesan disusun **THEN** sistem **SHALL** mengirim lewat Telegram Bot API ke `chat_id` yang tersimpan di `telegram_links`
- **IF** pengiriman gagal (bot diblokir pengguna, `chat_id` tidak valid, dll.) **THEN** sistem **SHALL** mencatat ke `notification_log` dengan `status = failed`
- **IF** pengiriman berhasil **THEN** sistem **SHALL** mencatat ke `notification_log` dengan `status = sent`
- **WHEN** sistem mencatat ke `notification_log` **THEN** sistem **SHALL** menggunakan constraint unik untuk mencegah pengiriman dobel
- **WHEN** pesan melebihi 4096 karakter (batas Telegram) **THEN** sistem **SHALL** memotongnya dengan "dan N tugas lain"
- **WHEN** memilih penerima **THEN** sistem **SHALL** hanya mengirim ke pengguna dengan status `verified` dan `is_active = true`

---

**REQ-37: Perintah /selesai di Telegram** (F-21)

Sebagai mahasiswa, saya ingin menandai tugas selesai langsung dari Telegram, supaya saya tidak perlu membuka browser.

**Acceptance Criteria:**

- **WHEN** mahasiswa mengirim `/selesai` ke bot **THEN** webhook **SHALL** menerima pesan dengan `chat_id`
- **WHEN** webhook memproses `/selesai` **THEN** sistem **SHALL**:
  1. Mencari `user_id` dari `telegram_links` berdasarkan `chat_id`
  2. Mengambil tugas `published` yang belum diselesaikan oleh pengguna (tidak ada di `task_completions`)
  3. Mengirim pesan dengan daftar tugas sebagai tombol inline (InlineKeyboardButton) dengan `callback_data` berisi `task_id`
- **IF** tidak ada tugas yang belum selesai **THEN** sistem **SHALL** mengirim pesan: "Semua tugas Anda sudah selesai! 🎉"
- **WHEN** mahasiswa menekan tombol tugas **THEN** webhook **SHALL** menerima callback query dengan `callback_data` berisi `task_id`
- **WHEN** callback query diproses **THEN** sistem **SHALL**:
  1. Membuat baris di `task_completions` dengan `user_id` dan `task_id`
  2. Mengirim pesan balasan: "Tugas '[Judul]' ditandai selesai ✅"
  3. Menghapus atau memperbarui pesan dengan tombol untuk menghilangkan tugas yang sudah ditandai
- **WHEN** tugas ditandai selesai lewat Telegram **THEN** sistem **SHALL NOT** mengirim pengingat untuk tugas tersebut ke pengguna
- **IF** `chat_id` tidak terhubung ke akun mana pun **THEN** sistem **SHALL** membalas "Akun belum terhubung. Buka pengaturan notifikasi di StudentHub"
- **IF** daftar tugas belum selesai lebih dari 10 **THEN** sistem **SHALL** menampilkan 10 tugas dengan deadline terdekat dan tombol "Berikutnya"
- **WHEN** callback query diproses **THEN** sistem **SHALL** memverifikasi bahwa `chat_id` terhubung ke akun aktif dan `task_id` berstatus `published`; bila tidak, sistem membalas pesan penolakan dan tidak mengubah data
- **WHEN** tombol yang sama ditekan lebih dari sekali **THEN** sistem **SHALL** memperlakukannya idempoten (tidak membuat baris ganda di `task_completions`)

---

**REQ-38: Perintah /stop di Telegram** (F-21)

Sebagai mahasiswa, saya ingin menghentikan pengingat Telegram, supaya saya tidak terganggu saat tidak ingin menerima notifikasi.

**Acceptance Criteria:**

- **WHEN** mahasiswa mengirim `/stop` ke bot **THEN** webhook **SHALL** menerima pesan dengan `chat_id`
- **WHEN** webhook memproses `/stop` **THEN** sistem **SHALL**:
  1. Mencari `user_id` dari `telegram_links` berdasarkan `chat_id`
  2. Memperbarui `notification_preferences` dengan `telegram_enabled = false`
  3. Mengirim pesan konfirmasi: "Pengingat Telegram dinonaktifkan. Aktifkan kembali di StudentHub atau kirim /start [kode baru]"
- **WHEN** pengingat dinonaktifkan **THEN** sistem **SHALL NOT** mengirim pengingat Telegram hingga mahasiswa menghubungkan ulang dan mengaktifkan di pengaturan

---

**REQ-39: Perlindungan webhook Telegram** (F-21)

Sebagai sistem, saya ingin endpoint webhook Telegram hanya dapat dipanggil oleh Telegram, supaya tidak disalahgunakan.

**Acceptance Criteria:**

- **WHEN** endpoint `/api/telegram/webhook` dipanggil **THEN** sistem **SHALL** memeriksa header `X-Telegram-Bot-Api-Secret-Token` dengan nilai dari `TELEGRAM_WEBHOOK_SECRET`
- **IF** header tidak ada atau secret tidak cocok **THEN** sistem **SHALL** menolak request dengan status 401
- **WHEN** webhook menerima update valid **THEN** sistem **SHALL** memproses perintah dan mengembalikan status 200
- **IF** pemrosesan gagal **THEN** sistem **SHALL** mengembalikan status 200 tetap (agar Telegram tidak retry terus-menerus) dan mencatat error di log
- **WHEN** webhook menerima `update_id` yang sudah pernah diproses **THEN** sistem **SHALL** mengabaikannya (idempoten terhadap kiriman ulang dari Telegram)

---

#### 3.2.3. Kalender dan Bookmark

**REQ-40: Kalender deadline** (F-07)

Sebagai mahasiswa, saya ingin melihat semua deadline tugas, beasiswa, dan lomba dalam satu kalender, supaya saya dapat merencanakan waktu saya.

**Acceptance Criteria:**

- **WHEN** mahasiswa mengakses halaman `/calendar` **THEN** sistem **SHALL** menampilkan kalender bulan dengan tanggal hari ini disorot
- **WHEN** kalender dimuat **THEN** sistem **SHALL** mengambil semua deadline dari:
  - Tugas `published` dengan `due_at` dalam rentang bulan yang ditampilkan
  - Beasiswa `published` dengan `deadline` dalam rentang bulan yang ditampilkan
  - Lomba `published` dengan `deadline` dalam rentang bulan yang ditampilkan
- **WHEN** tanggal memiliki deadline **THEN** sistem **SHALL** menampilkan indikator visual (titik, badge, atau jumlah item)
- **WHEN** mahasiswa mengklik tanggal **THEN** sistem **SHALL** menampilkan daftar deadline pada tanggal tersebut dengan kategori (Tugas, Beasiswa, Lomba)
- **WHEN** mahasiswa mengklik item di daftar **THEN** sistem **SHALL** mengarahkan ke halaman detail item

---

**REQ-41: Bookmark beasiswa dan lomba** (F-08)

Sebagai mahasiswa, saya ingin menyimpan beasiswa dan lomba yang menarik, supaya saya dapat melihatnya lagi nanti.

**Acceptance Criteria:**

- **WHEN** mahasiswa melihat detail beasiswa atau lomba **THEN** sistem **SHALL** menampilkan tombol "Simpan" atau ikon bookmark
- **WHEN** mahasiswa menekan tombol "Simpan" **THEN** sistem **SHALL** membuat baris di tabel `bookmarks` dengan `user_id`, `item_type` (scholarship atau competition), dan `item_id`
- **IF** bookmark sudah ada **THEN** sistem **SHALL** mengabaikan request (idempoten)
- **WHEN** mahasiswa menekan tombol "Hapus Simpanan" **THEN** sistem **SHALL** menghapus baris dari `bookmarks`
- **WHEN** mahasiswa mengakses halaman `/bookmarks` **THEN** sistem **SHALL** menampilkan semua item yang di-bookmark dengan kategori (Beasiswa, Lomba) dan deadline
- **WHEN** RLS mengevaluasi akses bookmark **THEN** sistem **SHALL** mengizinkan baca dan tulis hanya untuk baris dengan `user_id = auth.uid()`

---

**REQ-42: Pengingat beasiswa dan lomba yang di-bookmark** (F-09)

Sebagai mahasiswa, saya ingin diingatkan sebelum deadline beasiswa atau lomba yang saya simpan, supaya saya tidak melewatkan kesempatan.

**Acceptance Criteria:**

- **WHEN** cron harian berjalan **THEN** sistem **SHALL** mengambil beasiswa dan lomba yang di-bookmark oleh pengguna dan akan jatuh tempo dalam H-3 atau H-1 (jadwal tetap pada rilis ini, tidak mengikuti `remind_days_before`)
- **WHEN** item ditemukan **THEN** sistem **SHALL** menambahkannya ke email atau Telegram pengingat pengguna dengan format mirip pengingat tugas
- **IF** deadline sudah terlewati **THEN** sistem **SHALL NOT** mengirim pengingat
- **WHEN** pengingat dikirim **THEN** sistem **SHALL** mencatat ke `notification_log` dengan `item_type` (scholarship atau competition) dan `kind` (H-3 atau H-1)

---

#### 3.2.4. Laporan Bug dan Manajemen Peran

**REQ-43: Form bug report** (F-11)

Sebagai mahasiswa, saya ingin melaporkan bug atau masalah dalam aplikasi, supaya masalah dapat diperbaiki.

**Acceptance Criteria:**

- **WHEN** mahasiswa mengakses halaman `/bug-report` atau menekan tombol "Laporkan Bug" **THEN** sistem **SHALL** menampilkan form dengan field:
  - Deskripsi masalah (teks panjang, wajib)
  - URL halaman (otomatis diisi dari referrer, bisa diubah)
  - Tautan screenshot (opsional; unggah file tidak termasuk rilis 1)
- **WHEN** mahasiswa submit form **THEN** sistem **SHALL** memvalidasi bahwa deskripsi tidak kosong
- **IF** validasi berhasil **THEN** sistem **SHALL** menyimpan ke tabel `bug_reports` dengan `user_id`, `message`, `page_url`, dan `status = pending`
- **WHEN** bug report disimpan **THEN** sistem **SHALL** menampilkan konfirmasi: "Laporan Anda telah dikirim. Terima kasih!"
- **WHEN** sistem menerima lebih dari 5 laporan dari pengguna yang sama dalam 1 jam **THEN** sistem **SHALL** menolak dengan pesan "Terlalu banyak laporan. Coba lagi nanti"
- **WHEN** admin membuka daftar laporan **THEN** sistem **SHALL** menampilkan laporan terbaru lebih dulu dan memungkinkan admin mengubah status (`pending` atau `resolved`)

---

**REQ-44: Manajemen peran lengkap** (F-12)

Sebagai admin, saya ingin menetapkan peran (admin, PJ-Matkul, Kurator) per pengguna dan mengizinkan satu pengguna memegang beberapa peran, supaya pengelolaan akses lebih fleksibel.

**Acceptance Criteria:**

- **WHEN** admin mengakses halaman manajemen peran **THEN** sistem **SHALL** menampilkan daftar semua mahasiswa dengan peran saat ini
- **WHEN** admin memilih mahasiswa dan menambah peran baru **THEN** sistem **SHALL** membuat baris di `user_roles` dengan `user_id`, `role`, dan `assigned_by`
- **IF** mahasiswa sudah memiliki peran tersebut **THEN** sistem **SHALL** menolak dengan pesan "Mahasiswa ini sudah memiliki peran tersebut"
- **WHEN** admin mencabut peran **THEN** sistem **SHALL** menghapus baris dari `user_roles`
- **WHEN** RLS mengevaluasi akses peran **THEN** sistem **SHALL** menggunakan fungsi `has_role(role)` untuk memeriksa apakah pengguna memiliki peran tertentu
- **WHEN** admin mencabut peran PJ-Matkul dari mahasiswa **THEN** sistem **SHALL** juga menghapus semua penetapan mata kuliah dari `course_pj` untuk mahasiswa tersebut
- **WHEN** pengguna memegang beberapa peran **THEN** sistem **SHALL** menggabungkan hak akses dari semua peran yang dimiliki
- **IF** admin mencoba mencabut peran admin terakhir yang tersisa **THEN** sistem **SHALL** menolak dengan pesan "Minimal harus ada satu admin"

---

### 3.3. Nanti Dulu — Di Luar Cakupan Rilis 1

**REQ-45: PWA (Progressive Web App)** (F-13)

Sebagai mahasiswa, saya ingin menginstal StudentHub di HP seperti aplikasi native, supaya lebih mudah diakses.

*Kriteria acceptance akan didefinisikan saat fitur diangkat ke roadmap.*

---

**REQ-46: Alur usulan konten dari pengguna** (F-14)

Sebagai mahasiswa, saya ingin mengusulkan beasiswa atau lomba baru, supaya informasi dapat ditambahkan dengan partisipasi komunitas.

*Kriteria acceptance akan didefinisikan saat fitur diangkat ke roadmap.*

---

**REQ-47: Pencarian global** (F-15)

Sebagai mahasiswa, saya ingin mencari tugas, beasiswa, lomba, atau pengumuman dengan kata kunci, supaya saya dapat menemukan informasi cepat.

*Kriteria acceptance akan didefinisikan saat fitur diangkat ke roadmap.*

---

**REQ-48: Reset password mandiri**

Sebagai mahasiswa, saya ingin mereset password sendiri tanpa menghubungi admin, supaya saya dapat segera mengakses akun bila lupa password.

*Kriteria acceptance akan didefinisikan saat fitur diangkat ke roadmap.*

---

**REQ-49: Bot WhatsApp otomatis**

Sebagai petugas rekap, saya ingin rekap tugas dikirim otomatis ke grup WhatsApp tiap pagi, supaya saya tidak perlu mengirim manual.

*Kriteria ini sengaja tidak direncanakan untuk rilis 1 karena ketentuan WhatsApp dan biaya. Rekap harian dikirim manual oleh petugas.*

---

## 4. Requirements Non-Fungsional

### 4.1. Keamanan

**REQ-50: Repository publik tanpa secret**

Sebagai pengelola StudentHub, saya ingin memastikan tidak ada secret atau data sensitif di repository publik, supaya tidak terjadi kebocoran kredensial.

**Acceptance Criteria:**

- **WHEN** repository di-push ke GitHub **THEN** sistem **SHALL** mengaktifkan secret scanning dan push protection
- **WHEN** developer commit file **THEN** sistem **SHALL NOT** menyimpan file `.env`, `.env.local`, atau file credential apa pun ke repository
- **WHEN** developer membutuhkan kredensial **THEN** sistem **SHALL** menyediakan `.env.example` dengan placeholder tanpa nilai nyata
- **WHEN** production deployment dilakukan **THEN** sistem **SHALL** menggunakan variabel lingkungan Vercel untuk semua secret (Supabase service role key, Gmail app password, Brevo API key, Telegram bot token, cron secret)
- **IF** secret terlanjur ter-commit **THEN** sistem **SHALL** merotasi credential segera dan mencatat insiden

---

**REQ-51: Row Level Security (RLS) di semua tabel**

Sebagai sistem, saya ingin menegakkan keamanan di level database, supaya keamanan tidak bergantung pada kode aplikasi saja.

**Acceptance Criteria:**

- **WHEN** database disiapkan **THEN** RLS **SHALL** diaktifkan di semua tabel di schema `public`
- **WHEN** RLS mengevaluasi akses baca tabel konten informasi (pengumuman, beasiswa, lomba, info akademik, FAQ) **THEN** sistem **SHALL** mengizinkan bila:
  - Item berstatus `published` DAN pengguna adalah mahasiswa yang sudah login DAN `must_change_password = false`, ATAU
  - Item berstatus `draft` DAN `can_manage_content()` true (admin atau Kurator) DAN `must_change_password = false`
- **WHEN** RLS mengevaluasi akses tulis tabel konten informasi **THEN** sistem **SHALL** mengizinkan bila `can_manage_content()` true DAN `must_change_password = false`
- **WHEN** RLS mengevaluasi akses baca tabel `student_roster`, `auth_attempts`, atau `daily_activity` **THEN** sistem **SHALL** mengizinkan hanya untuk admin atau service role key
- **WHEN** RLS mengevaluasi akses baca tabel `user_roles` atau `course_pj` **THEN** sistem **SHALL** mengizinkan mahasiswa membaca baris miliknya sendiri, dan admin membaca semua
- **WHEN** RLS mengevaluasi akses tulis tabel `user_roles` atau `course_pj` **THEN** sistem **SHALL** mengizinkan hanya admin
- **WHEN** RLS mengevaluasi akses tabel `bookmarks`, `task_completions`, `notification_preferences`, atau `telegram_links` **THEN** sistem **SHALL** mengizinkan baca dan tulis hanya untuk baris dengan `user_id = auth.uid()` DAN `must_change_password = false`
- **WHEN** RLS mengevaluasi akses tabel `tasks` **THEN** sistem **SHALL** mengikuti aturan REQ-17
- **WHEN** RLS mengevaluasi akses tabel `courses` **THEN** sistem **SHALL** mengizinkan baca bagi pengguna login dengan `must_change_password = false` dan tulis hanya bagi admin
- **WHEN** RLS mengevaluasi akses tabel `profiles` **THEN** sistem **SHALL** mengizinkan mahasiswa membaca profilnya sendiri dan admin membaca semua
- **WHEN** build dijalankan di CI **THEN** sistem **SHALL** memastikan `SUPABASE_SERVICE_ROLE_KEY` tidak memakai awalan `NEXT_PUBLIC_` dan tidak diimpor oleh modul klien

---

**REQ-52: Header keamanan HTTP**

Sebagai sistem, saya ingin menerapkan header keamanan dasar, supaya aplikasi terlindungi dari serangan umum.

**Acceptance Criteria:**

- **WHEN** aplikasi merespons request **THEN** sistem **SHALL** menyertakan header:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
  - `Permissions-Policy` yang menonaktifkan kamera, mikrofon, dan geolokasi
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Content-Security-Policy` berbasis nonce tanpa `unsafe-eval` dan tanpa `unsafe-inline` untuk script, dengan `frame-ancestors 'none'` dan `img-src` dibatasi ke asal sendiri
- **WHEN** cookie sesi dibuat **THEN** sistem **SHALL** menggunakan flag `httpOnly`, `secure`, dan `sameSite=lax`
- **WHEN** request mengubah data lewat endpoint API kustom **THEN** sistem **SHALL** memvalidasi header `Origin` sama dengan `https://studenthub.web.id` (Server Actions memakai proteksi bawaan Next.js)

---

**REQ-53: Sanitasi input markdown**

Sebagai sistem, saya ingin memastikan input markdown dari Kurator atau admin tidak mengandung XSS, supaya pengguna tidak terancam serangan skrip.

**Acceptance Criteria:**

- **WHEN** sistem merender markdown dari deskripsi tugas, pengumuman, beasiswa, lomba, atau info akademik **THEN** sistem **SHALL** menggunakan library sanitasi (misalnya DOMPurify atau remark-sanitize)
- **WHEN** markdown disanitasi **THEN** sistem **SHALL** menghapus semua tag `<script>`, `<iframe>`, event handler (`onclick`, dll.), dan atribut berbahaya
- **WHEN** markdown dirender **THEN** sistem **SHALL** mengizinkan hanya tag aman (heading, paragraph, list, link, bold, italic, code block)
- **WHEN** link ditampilkan **THEN** sistem **SHALL** hanya mengizinkan skema `http` dan `https` (menolak `javascript:` dan `data:`) dan menambahkan `rel="noopener noreferrer"` pada link eksternal

---

**REQ-54: Privasi data mahasiswa**

Sebagai sistem, saya ingin menjaga privasi data mahasiswa, supaya data tidak bocor atau disalahgunakan.

**Acceptance Criteria:**

- **WHEN** data roster disimpan **THEN** sistem **SHALL** menyimpan hanya data minimum: NIM, nama lengkap, email IPB
- **WHEN** data roster diimpor **THEN** sistem **SHALL** memvalidasi format dan tidak menyimpan data di repository atau log
- **WHEN** pengguna non-admin mengakses API **THEN** sistem **SHALL NOT** mengembalikan data roster (NIM, nama, email) mahasiswa lain
- **WHEN** admin melihat roster **THEN** sistem **SHALL** hanya menampilkan NIM, nama, email, dan status akun tanpa password atau hash password
- **WHEN** aktivitas harian dicatat **THEN** sistem **SHALL NOT** menyimpan alamat IP, User-Agent, atau halaman yang dikunjungi selain `first_source`

---

### 4.2. Performa

**REQ-55: Performa halaman di perangkat mobile**

Sebagai mahasiswa yang membuka StudentHub dari HP dengan koneksi 4G, saya ingin halaman dimuat cepat, supaya saya tidak menunggu lama.

**Acceptance Criteria:**

- **WHEN** halaman `/today` atau halaman utama diukur dengan Lighthouse mobile **THEN** skor Performance **SHALL** ≥ 85
- **WHEN** halaman dimuat pada jaringan 4G throttled (simulasi) **THEN** Largest Contentful Paint (LCP) **SHALL** < 2,5 detik
- **WHEN** halaman tugas atau konten informasi digunakan **THEN** Interaction to Next Paint (INP) **SHALL** < 200 ms
- **WHEN** halaman berpindah (client-side navigation) **THEN** transisi **SHALL** terasa responsif tanpa lag yang terlihat (target < 500ms)

---

**REQ-56: Performa tautan WhatsApp ke halaman tugas**

Sebagai mahasiswa yang mengklik tautan di grup WhatsApp, saya ingin sampai ke daftar tugas dalam waktu singkat, supaya pengalaman tidak terputus.

**Acceptance Criteria:**

- **WHEN** mahasiswa mengklik tautan `https://studenthub.web.id/today?src=wa` dan sesi masih aktif **THEN** sistem **SHALL** menampilkan `/today` tanpa langkah login atau ganti password tambahan dan dengan LCP sesuai REQ-55
- **WHEN** mahasiswa sudah login dan password sudah diganti **THEN** request pertama **SHALL** langsung menampilkan `/today` tanpa redirect tambahan
- **IF** sesi belum ada atau kedaluwarsa **THEN** sistem **SHALL** mengarahkan ke `/login?next=%2Ftoday%3Fsrc%3Dwa` dan setelah login berhasil pengguna **SHALL** tiba di `/today`

---

### 4.3. Aksesibilitas

**REQ-57: Aksesibilitas dasar WCAG 2.1 AA**

Sebagai mahasiswa dengan kebutuhan aksesibilitas, saya ingin dapat menggunakan StudentHub dengan assistive technology, supaya saya tidak tertinggal informasi.

**Acceptance Criteria:**

- **WHEN** halaman dimuat **THEN** sistem **SHALL** menggunakan kontras warna minimal 4.5:1 untuk teks normal dan 3:1 untuk teks besar sesuai WCAG 2.1 AA
- **WHEN** pengguna navigasi dengan keyboard **THEN** sistem **SHALL** menampilkan focus indicator yang jelas pada semua elemen interaktif (tombol, link, input)
- **WHEN** form ditampilkan **THEN** sistem **SHALL** menyediakan label eksplisit (elemen `<label>` dengan `for`) untuk setiap input
- **WHEN** gambar atau ikon informatif ditampilkan **THEN** sistem **SHALL** menyediakan atribut `alt` yang deskriptif
- **WHEN** tombol atau link hanya berisi ikon **THEN** sistem **SHALL** menyediakan `aria-label` atau teks tersembunyi untuk screen reader
- **WHEN** modal ganti password ditampilkan **THEN** sistem **SHALL** menggunakan `aria-modal="true"` dan mengembalikan fokus ke elemen pemicu setelah modal ditutup

---

### 4.4. Kompatibilitas

**REQ-58: Kompatibilitas browser dan perangkat**

Sebagai mahasiswa, saya ingin StudentHub berfungsi baik di browser dan perangkat yang saya gunakan, supaya saya tidak terkendala akses.

**Acceptance Criteria:**

- **WHEN** aplikasi dibuka di browser **THEN** sistem **SHALL** berfungsi penuh di dua versi terbaru dari: Chrome, Safari, Firefox, dan Edge
- **WHEN** aplikasi dibuka di perangkat mobile **THEN** sistem **SHALL** berfungsi penuh di Android (Chrome) dan iOS (Safari) versi modern (2 tahun terakhir)
- **WHEN** fitur browser tidak didukung (mis. Clipboard API) **THEN** sistem **SHALL** menyediakan fallback yang dapat digunakan (mis. area teks yang bisa dipilih)

---

### 4.5. Batasan Free Tier

**REQ-59: Vercel Cron hanya sekali per hari**

Sebagai pengelola StudentHub, saya ingin memastikan pengingat berjalan dalam batas free tier Vercel Hobby, supaya tidak terkena biaya atau pemblokiran.

**Acceptance Criteria:**

- **WHEN** cron dijadwalkan di Vercel **THEN** sistem **SHALL** menggunakan frekuensi maksimal 1 kali per hari (mis. `0 0 * * *` untuk jam 00:00 UTC / 07:00 WIB) dan tidak mengasumsikan waktu eksekusi yang tepat (periksa dokumentasi: pada paket Hobby eksekusi dapat terjadi kapan saja dalam jam yang dijadwalkan)
- **WHEN** cron berjalan **THEN** durasi eksekusi **SHALL** tidak melebihi batas waktu fungsi Vercel Hobby (periksa dokumentasi terbaru sebelum PR-5 dan rancang untuk batas yang konservatif; pemrosesan dapat dipecah dan dilanjutkan sesuai REQ-23)
- **IF** cron memproses batch besar **THEN** sistem **SHALL** menggunakan query efisien dan indeks database untuk menjaga durasi di bawah batas

---

**REQ-60: Kuota email harian tidak terlampaui**

Sebagai pengelola StudentHub, saya ingin memastikan pengiriman email tidak melebihi batas free tier, supaya layanan tidak terblokir.

**Acceptance Criteria:**

- **WHEN** sistem mengirim email harian (password awal, pengingat, dll.) **THEN** total pengiriman lewat Brevo dalam 24 jam **SHALL** ≤ 300 email
- **WHEN** kuota dihitung **THEN** sistem **SHALL** mengikuti aturan pencatatan di REQ-26 (satu sumber kebenaran) dan memperhitungkan lonjakan di hari-hari awal rilis, ketika aktivasi dan pengingat dapat berjalan bersamaan
- **WHEN** kuota Brevo terlampaui atau mendekati batas **THEN** sistem **SHALL** beralih ke Gmail organisasi sebagai fallback
- **WHEN** sistem mengirim email lewat Gmail **THEN** total pengiriman dalam 24 jam **SHALL** ≤ 500 email
- **WHEN** kedua kuota terlampaui **THEN** sistem **SHALL** menghentikan pengiriman dan mencatat error di log untuk ditinjau admin

---

**REQ-61: Pemantauan kuota Supabase dan Vercel**

Sebagai pengelola StudentHub, saya ingin memantau penggunaan free tier secara rutin, supaya dapat mengantisipasi bila mendekati batas.

**Acceptance Criteria:**

- **WHEN** bulan berganti **THEN** admin **SHALL** memeriksa dashboard Supabase untuk:
  - Ukuran database (batas free tier saat ini: 500 MB)
  - Row writes dan row reads per bulan (periksa dokumentasi terbaru)
  - Storage usage (bila digunakan)
- **WHEN** bulan berganti **THEN** admin **SHALL** memeriksa dashboard Vercel untuk:
  - Jumlah build per bulan
  - Bandwidth per bulan (batas free tier saat ini: 100 GB)
  - Frekuensi dan durasi cron
- **IF** penggunaan mendekati 80% dari batas **THEN** admin **SHALL** mengevaluasi opsi migrasi atau optimisasi

---

### 4.6. Ketersediaan dan Backup

**REQ-62: Backup berkala database**

Sebagai pengelola StudentHub, saya ingin database di-backup secara berkala, supaya data dapat dipulihkan bila terjadi kehilangan atau korupsi.

**Acceptance Criteria:**

- **WHEN** sprint perawatan bulanan dimulai **THEN** admin **SHALL** menjalankan skrip backup untuk mengekspor database Supabase
- **WHEN** backup dibuat **THEN** sistem **SHALL** menyimpan file backup di penyimpanan organisasi dengan akses terbatas pada pemilik aset (mis. Google Drive organisasi), tidak pernah di repository publik, karena backup memuat data pribadi mahasiswa
- **WHEN** backup selesai **THEN** admin **SHALL** memverifikasi bahwa file dapat dibuka dan struktur data utuh
- **WHEN** data roster diperbarui (impor mahasiswa baru, penghapusan massal, dll.) **THEN** admin **SHALL** membuat backup manual sebelum operasi

---

**REQ-63: Prosedur pemulihan backup**

Sebagai pengelola StudentHub, saya ingin memiliki prosedur pemulihan yang terdokumentasi, supaya dapat mengembalikan data dengan cepat bila terjadi masalah.

**Acceptance Criteria:**

- **WHEN** runbook CodeForge ditulis **THEN** sistem **SHALL** mendokumentasikan langkah-langkah pemulihan:
  1. Cara mengunduh backup terbaru
  2. Cara membuat project Supabase baru atau mereset project lama
  3. Cara mengimpor backup ke database
  4. Cara memverifikasi data setelah impor
- **WHEN** pemulihan diuji (saat UAT atau sprint perawatan) **THEN** prosedur **SHALL** berhasil mengembalikan data tanpa kehilangan informasi penting

---

**REQ-64: Ketersediaan aplikasi**

Sebagai mahasiswa, saya ingin StudentHub tersedia kapan pun saya butuhkan, supaya saya dapat mengakses tugas dan informasi.

**Acceptance Criteria:**

- **WHEN** aplikasi berjalan di production **THEN** ketersediaan **SHALL** diperlakukan sebagai best effort tanpa jaminan SLA formal (free tier), dan hal ini **SHALL** dicantumkan di panduan pengguna
- **WHEN** project Supabase tidak aktif (tidak ada request) selama waktu tertentu (cek dokumentasi terbaru; biasanya 1 minggu untuk free tier) **THEN** Supabase **MAY** mem-pause project
- **IF** project di-pause **THEN** request pertama **SHALL** memicu resume otomatis dengan latensi tambahan (cold start)
- **WHEN** cron harian berjalan **THEN** aktivitas rutin **SHALL** mencegah project di-pause
- **WHEN** downtime terjadi di Vercel atau Supabase **THEN** admin **SHALL** memantau status lewat status page resmi dan memberikan update ke pengguna bila downtime berkepanjangan

---

### 4.7. Maintainability

**REQ-65: Standar kode dan review**

Sebagai developer StudentHub, saya ingin kode mudah dibaca dan dipelihara, supaya dapat diwariskan ke angkatan berikutnya.

**Acceptance Criteria:**

- **WHEN** developer menulis kode **THEN** sistem **SHALL** menggunakan TypeScript strict mode
- **WHEN** developer commit kode **THEN** CI **SHALL** menjalankan ESLint dan Prettier untuk memastikan konsistensi
- **WHEN** developer membuat PR **THEN** PR **SHALL** tidak melebihi ±400 baris perubahan (kecuali migrasi database atau file generated)
- **WHEN** PR dibuat **THEN** minimal 1 reviewer **SHALL** menyetujui sebelum merge
- **WHEN** PR menyentuh kode krusial (auth, RLS, cron, notifikasi) **THEN** Tech Lead **SHALL** mereview sebelum merge

---

**REQ-66: Dokumentasi arsitektur dan runbook**

Sebagai developer baru atau pengurus berikutnya, saya ingin memahami arsitektur dan operasional StudentHub dengan cepat, supaya dapat melanjutkan perawatan.

**Acceptance Criteria:**

- **WHEN** aplikasi selesai dibangun **THEN** sistem **SHALL** menyediakan dokumentasi:
  - README.md: cara setup lokal, struktur folder, stack teknologi
  - CONTRIBUTING.md: alur kerja PR, standar commit, review silang
  - Arsitektur (diagram tingkat tinggi, keputusan penting, alasan pemilihan teknologi)
  - Runbook CodeForge: update dependensi, cek free tier bulanan, rotasi secret, pemulihan backup, onboarding komting baru, reset password massal
- **WHEN** arsitektur diubah secara signifikan **THEN** dokumentasi **SHALL** diperbarui dalam PR yang sama

---

**REQ-69: Pengujian otomatis** (non-fungsional)

Sebagai Tech Lead, saya ingin alur kritis dan aturan keamanan diuji otomatis, supaya perubahan tidak merusak login, otorisasi, dan pengingat.

**Acceptance Criteria:**

- **WHEN** PR mengubah validasi atau aturan password **THEN** PR **SHALL** menyertakan tes unit untuk skema validasi (zod) dan aturan password
- **WHEN** kebijakan RLS ditambah atau diubah **THEN** PR **SHALL** menyertakan tes yang memverifikasi akses diizinkan dan ditolak untuk tiap peran (mahasiswa, PJ-Matkul untuk mata kuliah sendiri dan mata kuliah lain, Kurator, admin) serta pengguna dengan `must_change_password = true`
- **WHEN** PR dibuat **THEN** CI **SHALL** menjalankan lint, typecheck, tes, dan build, dan merge **SHALL** diblokir bila ada yang gagal
- **WHEN** go/no-go dilakukan **THEN** tes end-to-end (mis. Playwright) **SHALL** lulus untuk alur Wajib: aktivasi sampai ganti password, PJ-Matkul menginput tugas, `/today`, tandai selesai, dan cron pengingat dengan penyedia email tiruan

---

## 5. Di Luar Cakupan

Fitur-fitur berikut **tidak** termasuk dalam rilis 1 dan akan dipertimbangkan setelah launch:

- **Fitur "Nanti dulu"** (REQ-45 sampai REQ-49): PWA, alur usulan konten, pencarian global, reset password mandiri, bot WhatsApp otomatis
- **Sistem pembayaran atau transaksi:** StudentHub murni informasi, tidak ada fitur e-commerce atau donasi
- **Forum atau komentar:** Tidak ada interaksi publik antar pengguna (tidak ada kolom komentar, chat, atau diskusi)
- **Aplikasi native Android/iOS:** Cukup web responsif; PWA sebagai tambahan di masa depan
- **Integrasi dengan sistem akademik resmi kampus:** Tidak mencakup KRS, nilai, jadwal kuliah dari sistem IPB (data diinput manual)
- **OAuth atau SSO dengan akun kampus:** Login hanya dengan NIM + password
- **Notifikasi push browser:** Hanya email dan Telegram
- **Gamification atau poin:** Tidak ada leaderboard, badge, atau reward

---

## 6. Tabel Keterlacakan: Requirement ↔ Fitur PRD

| Requirement ID | Fitur PRD | Deskripsi Singkat |
|---|---|---|
| REQ-01 | F-18 | Pre-registrasi akun oleh admin |
| REQ-02 | F-16 | Aktivasi akun lewat email IPB |
| REQ-03 | F-16 | Rate limiting aktivasi akun |
| REQ-04 | F-01 | Login dengan NIM dan password |
| REQ-05 | F-01 | Rate limiting login |
| REQ-06 | F-17 | Ganti password wajib saat login pertama |
| REQ-07 | F-18 | Reset password oleh admin |
| REQ-08 | F-18 | Nonaktifkan akun |
| REQ-09 | F-16, F-17 | Keamanan password awal |
| REQ-10 | F-23 | Kelola mata kuliah per semester |
| REQ-11 | F-23 | Penetapan PJ-Matkul per mata kuliah |
| REQ-12 | F-19, F-23 | Input tugas oleh PJ-Matkul |
| REQ-13 | F-19, F-23 | Ubah dan hapus tugas oleh PJ-Matkul |
| REQ-14 | F-19 | Kelola semua tugas oleh admin |
| REQ-15 | F-19 | Lihat daftar tugas dan filter |
| REQ-16 | F-19 | Tandai tugas selesai |
| REQ-17 | F-19, F-23 | Penegakan otorisasi tugas di database (RLS) |
| REQ-18 | F-22, F-06 | Halaman Tugas Hari Ini |
| REQ-19 | F-06, F-22 | Responsivitas halaman Tugas Hari Ini |
| REQ-20 | F-22, F-24 | Tautan Tugas Hari Ini dengan parameter sumber |
| REQ-21 | F-22 | Generator rekap WhatsApp |
| REQ-22 | F-22 | Metadata Open Graph untuk tautan WA |
| REQ-23 | F-20 | Jadwal pengingat tugas |
| REQ-24 | F-20 | Pengiriman email pengingat |
| REQ-25 | F-20 | Konfigurasi pengirim email (Brevo + Gmail) |
| REQ-26 | F-20 | Batas kuota email harian |
| REQ-27 | F-20 | Preferensi notifikasi pengguna |
| REQ-28 | F-20 | Perlindungan endpoint cron |
| REQ-29 | F-24 | Pencatatan aktivitas harian |
| REQ-30 | F-24 | Perhitungan pengguna aktif mingguan |
| REQ-31 | F-24 | Metrik tambahan untuk admin |
| REQ-32 | F-02, F-03, F-04, F-05, F-25 | Kelola pengumuman, beasiswa, dan lomba (Kurator) |
| REQ-33 | F-02, F-03, F-04 | Halaman konten informasi untuk pengguna login |
| REQ-34 | F-10 | Info akademik dan FAQ |
| REQ-35 | F-21 | Hubungkan akun Telegram |
| REQ-36 | F-21 | Pengingat Telegram |
| REQ-37 | F-21 | Perintah /selesai di Telegram |
| REQ-38 | F-21 | Perintah /stop di Telegram |
| REQ-39 | F-21 | Perlindungan webhook Telegram |
| REQ-40 | F-07 | Kalender deadline |
| REQ-41 | F-08 | Bookmark beasiswa dan lomba |
| REQ-42 | F-09 | Pengingat beasiswa dan lomba yang di-bookmark |
| REQ-43 | F-11 | Form bug report |
| REQ-44 | F-12 | Manajemen peran lengkap |
| REQ-45 | F-13 | PWA (Nanti dulu) |
| REQ-46 | F-14 | Alur usulan konten (Nanti dulu) |
| REQ-47 | F-15 | Pencarian global (Nanti dulu) |
| REQ-48 | — | Reset password mandiri (Nanti dulu) |
| REQ-49 | — | Bot WhatsApp otomatis (tidak direncanakan) |
| REQ-50 | — | Repository publik tanpa secret (non-fungsional) |
| REQ-51 | — | RLS di semua tabel (non-fungsional) |
| REQ-52 | — | Header keamanan HTTP (non-fungsional) |
| REQ-53 | — | Sanitasi input markdown (non-fungsional) |
| REQ-54 | — | Privasi data mahasiswa (non-fungsional) |
| REQ-55 | — | Performa halaman di perangkat mobile (non-fungsional) |
| REQ-56 | — | Performa tautan WhatsApp ke halaman tugas (non-fungsional) |
| REQ-57 | — | Aksesibilitas dasar WCAG 2.1 AA (non-fungsional) |
| REQ-58 | — | Kompatibilitas browser dan perangkat (non-fungsional) |
| REQ-59 | — | Vercel Cron hanya sekali per hari (non-fungsional) |
| REQ-60 | — | Kuota email harian tidak terlampaui (non-fungsional) |
| REQ-61 | — | Pemantauan kuota Supabase dan Vercel (non-fungsional) |
| REQ-62 | — | Backup berkala database (non-fungsional) |
| REQ-63 | — | Prosedur pemulihan backup (non-fungsional) |
| REQ-64 | — | Ketersediaan aplikasi (non-fungsional) |
| REQ-65 | — | Standar kode dan review (non-fungsional) |
| REQ-66 | — | Dokumentasi arsitektur dan runbook (non-fungsional) |
| REQ-67 | F-18 | Akun admin pertama |
| REQ-68 | F-01 | Logout dan sesi |
| REQ-69 | — | Pengujian otomatis (non-fungsional) |

---

## 7. Asumsi dan Pertanyaan Terbuka

### Asumsi yang Diterima

1. **Data mahasiswa sudah tersedia:** NIM, nama, dan email IPB untuk ±140 mahasiswa TEK 63 sudah dikumpulkan dan angkatan telah menyetujui penggunaannya.
2. **Setiap mahasiswa punya tepat satu email IPB:** Format `[nama akun]@apps.ipb.ac.id` dan tidak ada duplikasi.
3. **Domain `studenthub.web.id` tersedia:** Domain sudah diperoleh dan dapat diverifikasi untuk SPF/DKIM Brevo sebelum 23 Desember 2026.
4. **Akun Gmail organisasi sebagai cadangan:** Akun sudah dibuat, verifikasi 2 langkah aktif, app password diperoleh, dan dipegang minimal dua pemilik (Kadiv dan Tech Lead).
5. **Persetujuan prodi/himpunan sudah diperoleh:** Tidak ada hambatan legal atau organisasi untuk peluncuran.
6. **Komting/PJ-Matkul bersedia menginput tugas:** Minimal ada relawan atau PJ semester 1 yang bersedia dilatih untuk input tugas di UAT dan minggu pertama rilis.
7. **Kurator tersedia:** Minimal dua mahasiswa dari divisi lain bersedia menjadi kurator (utama dan cadangan).
8. **Petugas rekap WA bersedia:** Ada pengurus yang bersedia piket rekap WA dengan jadwal bergilir.
9. **WhatsApp adalah saluran paling aktif:** Mahasiswa lebih sering membuka grup WA dibanding email IPB atau Telegram, sehingga rekap WA harian menjadi pendorong adopsi utama.
10. **Free tier tidak berubah drastis:** Batas Supabase, Vercel, Brevo, dan Gmail diasumsikan stabil hingga rilis, dengan kewajiban cek ulang sebelum PR-5 (8 Januari 2027).
11. **Seksi "Terlambat" dibatasi 7 hari ke belakang** pada `/today` dan daftar tugas (asumsi baru dari review; perlu konfirmasi PM).
12. **Lampiran tugas dan laporan bug berupa tautan saja** pada rilis 1; unggah file (Supabase Storage) ditunda. Dikonfirmasi PM pada task `S1-RFZ-1` (27 Desember 2026).
13. **Setelah akun Telegram terhubung, pengingat Telegram langsung aktif** dan dapat dimatikan pengguna (asumsi baru dari review; perlu konfirmasi PM).

### Pertanyaan Terbuka

1. **Siapa PJ-Matkul semester 2 dan apa daftar mata kuliah semester 2?**
   - Belum diketahui saat kickoff; akan dikumpulkan menjelang atau di awal semester.
   - **Dampak:** Admin menginput tugas sementara di minggu pertama; PJ-Matkul dilatih di minggu pertama rilis.

2. **Siapa dua kurator dari divisi lain (nama dan kontak)?**
   - Belum dikonfirmasi; Rafliza mengumpulkan sebelum PR-4.
   - **Dampak:** Kurator perlu dilatih singkat sebelum rilis; bila belum ada, admin mengelola konten informasi sementara.

3. **Siapa petugas rekap WA (utama dan cadangan) untuk minggu pertama?**
   - Jadwal piket bergilir belum ditetapkan; Rafliza menyusun jadwal sebelum PR-6.
   - **Dampak:** Tanpa jadwal, rekap WA mungkin tidak konsisten di minggu pertama, mengurangi efektivitas adopsi.

4. **Opsi pengaturan sesi Supabase pada paket gratis: berapa lama sesi dapat bertahan tanpa login ulang?**
   - Belum dikonfirmasi; Affan akan cek dokumentasi Supabase Auth saat implementasi REQ-04.
   - **Dampak:** Bila sesi pendek (misalnya 1 jam), mahasiswa harus login ulang tiap hari, mengurangi kenyamanan. Target: sesi bertahan minimal 7 hari.

5. **Pilihan layanan logging dan monitoring yang akan dipakai Yazka?**
   - Belum diputuskan; Yazka menentukan di Sprint 2.
   - **Dampak:** Error production mungkin tidak terlihat cepat bila logging tidak siap.

6. **Bila pengiriman pengingat melebihi batas waktu satu eksekusi cron (terutama saat fallback Gmail dengan jeda 2 detik per email), apakah memakai pemicu kedua?**
   - Usulan: GitHub Actions terjadwal memanggil endpoint cron yang sama (aman karena pengiriman idempoten, REQ-23 dan REQ-24); keputusan Tech Lead.
   - **Dampak:** Tanpa ini, sebagian pengguna bisa tidak menerima pengingat pada hari lonjakan.

7. **Apakah mahasiswa boleh mengganti password sendiri setelah login pertama (dari pengaturan akun)?**
   - Saat ini hanya ada ganti password wajib di login pertama dan reset oleh admin; reset mandiri masuk "Nanti dulu".
   - **Dampak:** Tanpa ganti password sukarela, mahasiswa yang ingin mengganti password harus ke admin.

8. **Konfirmasi asumsi 11 dan 13** (batas Terlambat 7 hari, Telegram langsung aktif setelah terhubung).
   - **Dampak:** Mempengaruhi REQ-15, REQ-18, dan REQ-35.

9. **Kredensial Brevo pada REQ-25: `BREVO_SMTP_USER`/`BREVO_SMTP_KEY` atau `BREVO_API_KEY`?**
   - Teks REQ-25 masih menyebut SMTP atau API, sedangkan [design v1.1](design-v1.1.md) dan `.env.example` memakai Brevo API dengan `BREVO_API_KEY`. PM dan Tech Lead perlu menyelaraskan sebelum PR email di-merge.
   - **Dampak:** Konfigurasi environment dan adapter email.

### Potensi Konflik atau Ambiguitas

1. **REQ-02 vs REQ-03:** Bila email di-submit 3 kali per jam (rate limit), apakah penghitung direset setelah 1 jam penuh atau 1 jam sejak percobaan pertama?
   - **Klarifikasi:** Rate limit adalah sliding window: yang dihitung adalah percobaan dalam 1 jam terakhir dari saat ini, sehingga percobaan paling lama keluar dari hitungan satu per satu setelah 1 jam. Implementasi menggunakan timestamp di `auth_attempts`.

2. **REQ-06 vs REQ-20:** Bila pengguna mencoba mengakses `/today?src=wa` dengan `must_change_password = true`, apakah parameter `src` hilang setelah modal ganti password?
   - **Klarifikasi:** Parameter `src` disimpan dalam `next` dan dipulihkan setelah password diganti, sehingga aktivitas tetap tercatat dengan sumber yang benar.

3. **REQ-32 (Kurator) vs REQ-14 (admin):** Apakah admin bisa mengelola semua konten informasi (pengumuman, beasiswa, lomba, info akademik, FAQ) seperti tugas?
   - **Klarifikasi:** Ya, admin memiliki hak akses penuh termasuk konten informasi. Kurator hanya bisa mengelola konten informasi, tidak bisa mengelola roster, akun, peran, atau metrik.

---

**Catatan Perubahan v1.1 (review 18 Desember 2026):**

- Memperbaiki urutan login: password awal kedaluwarsa kini mencabut sesi yang baru dibuat; akun `disabled` ditolak sebelum password diperiksa (REQ-04).
- Menutup celah atomisitas dan rollback pada aktivasi dan reset password (REQ-02, REQ-07), serta pemulihan status akun nonaktif (REQ-08).
- Menambah REQ-67 (admin pertama), REQ-68 (logout dan sesi), REQ-69 (pengujian), dan penetapan peran `pj_matkul` otomatis pada REQ-11 agar fitur Wajib tidak bergantung pada fitur Bagus kalau ada.
- Menyelaraskan definisi: denominator pengguna aktif mingguan (REQ-30), batas Terlambat (REQ-15 dan REQ-18), format rekap WA per tanggal (REQ-21), dan Open Graph pada `/login` (REQ-22).
- Memperbaiki risiko operasional: cron harus resumable dan berbatas waktu (REQ-23, REQ-25, REQ-59), kuota email mencakup email password (REQ-26), endpoint cron dan webhook Telegram lebih ketat (REQ-28, REQ-39).
- Memperbarui standar teknis yang usang: FID diganti INP (REQ-55), `X-XSS-Protection` diganti HSTS dan CSP berbasis nonce (REQ-52), backup data pribadi tidak boleh di repo publik (REQ-62).
- Menjadikan kriteria yang ambigu menjadi terukur (REQ-12, REQ-31, REQ-56, REQ-64) dan menambah Konvensi Dokumen.

**Catatan Akhir:**

Requirements ini disusun berdasarkan PRD Business dan PRD Technical StudentHub (Draft v2.4, 11 Desember 2026). Semua acceptance criteria menggunakan sintaks EARS dan dapat diuji secara eksplisit. Prioritas Wajib (REQ-01 sampai REQ-31, REQ-67, dan REQ-68) menjadi syarat go/no-go untuk rilis 12 Januari 2027. Fitur "Bagus kalau ada" (REQ-32 sampai REQ-44) dikerjakan paralel tetapi tidak menahan rilis. Fitur "Nanti dulu" (REQ-45 sampai REQ-49) di luar cakupan rilis 1.

**Proses review:** Requirements ini akan ditinjau bersama PM (Rafliza) dan Tech Lead (Affan) sebelum kickoff 23 Desember 2026. Setelah disetujui, design.md akan dibuat berdasarkan requirements ini.

---

**END OF REQUIREMENTS**