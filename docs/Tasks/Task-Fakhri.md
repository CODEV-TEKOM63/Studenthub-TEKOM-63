# Task — Fakhri
**Peran:** Route/layout UI, activate/login, modal password, pengaturan

## Ringkasan
- **Jumlah PR per sprint:** Sprint 1: 2 PR; Sprint 2: 2 PR; Sprint 3: 2 PR.
- **Modul yang dimiliki:** Route/layout UI, activate/login, modal password, pengaturan.
- **Pasangan reviewer:** Affan.
- PR yang menyentuh auth/RLS/cron/service_role wajib ditambah Affan sebagai reviewer.

## Jadwal Review Meeting Saya
| Review | Tanggal | ID task saya |
|---|---|---|
| PR-1 | Jumat, 25 Desember 2026 | `S1-FAK-1` |
| PR-2 | Selasa, 29 Desember 2026 | `S1-FAK-2` |
| PR-3 | Jumat, 1 Januari 2027 | `S2-FAK-1` |
| PR-4 | Selasa, 5 Januari 2027 | `S2-FAK-2` |
| PR-5 | Jumat, 8 Januari 2027 | `S3-FAK-1` |
| PR-6 | Senin, 11 Januari 2027 | `S3-FAK-2` |

## Sprint 1 (23–29 Des)

### `S1-FAK-1` — Route groups dan layout aplikasi awal (🔴 Wajib)
- **PR / tanggal review:** PR-1, Jumat, 25 Desember 2026
- **Prioritas:** 🔴 Wajib
- **REQ:** 04, 06, 20, 65
- **Reviewer:** Affan
- **Deskripsi pekerjaan:**

  - [ ] Siapkan route group `(public)`, `(auth)`, `(user)`/`(app)` sesuai struktur aktual design; jangan menduplikasi layout autentikasi.
  - [ ] Siapkan root layout, metadata default, error boundary, `not-found`, loading state, dan halaman `/403`.
  - [ ] Siapkan layout pengguna authenticated dengan nav placeholder dan server-side profile fetch melalui `createServerClient`.
  - [ ] Siapkan file layout skeleton untuk `/admin`, `/pj`, `/curator`; otorisasi final diimplementasikan Irvan pada Sprint 2.
  - [ ] Siapkan `/today` sebagai shell halaman tanpa data asli.
  - [ ] Pastikan navigasi tidak mengandalkan hide/show menu sebagai pengganti guard server.

  **Tes:** route rendering, 404, error boundary, route group tidak saling menimpa.

- **Definition of Done:**
  - [ ] struktur halaman siap digabungkan dengan guard middleware dan fitur berikutnya.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S1-FAK-2` — UI form activate/login dan validasi sisi klien (🔴 Wajib)
- **PR / tanggal review:** PR-2, Selasa, 29 Desember 2026
- **Prioritas:** 🔴 Wajib
- **REQ:** 02, 03, 04, 05, 06, 57
- **Reviewer:** Affan
- **Deskripsi pekerjaan:**

  - [ ] Buat `/activate` dengan email IPB, helper text, submit state, success, domain error, roster error, already-sent, disabled, rate-limit.
  - [ ] Buat `/login` dengan NIM/password, pesan generik login gagal, rate-limit + retryAfter, disabled, expired initial password.
  - [ ] Kaitkan form dengan zod schema yang dinormalisasi NIM dan email; server tetap mengulang validasi.
  - [ ] Jangan menampilkan email roster yang didapat dari NIM atau membocorkan apakah NIM ada pada pesan kegagalan login.
  - [ ] Buat accessible label, `aria-describedby` error, pending state, disable submit selama request berjalan.

  **Tes:** form validation, keyboard, screen reader labels, server action stub.

- **Definition of Done:**
  - [ ] seluruh state UX bisa didemokan dan action integration tinggal disambungkan.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`
## Sprint 2 (30 Des–5 Jan)

### `S2-FAK-1` — `/activate` production flow dan modal ganti password (🔴 Wajib)
- **PR / tanggal review:** PR-3, Jumat, 1 Januari 2027
- **Prioritas:** 🔴 Wajib
- **REQ:** 02, 06, 09, 57
- **Reviewer:** Affan
- **Deskripsi pekerjaan:**

  - [ ] Hubungkan `FormActivate` ke Server Action Affan; implementasikan semua state termasuk error domain, tidak terdaftar, disabled, sudah terkirim, rate limit, email gagal, success.
  - [ ] Jangan tampilkan password awal di halaman; hanya instruksi cek email IPB dan tautan `/login`.
  - [ ] Buat `ModalChangePassword` dengan `aria-modal=true`, tidak bisa ditutup, focus trap, daftar kriteria dinamis, password + konfirmasi.
  - [ ] Modal muncul dari `must_change_password` server profile; jangan jadikan query parameter sebagai sumber otorisasi.
  - [ ] Tampilkan error spesifik per kriteria password tetapi jangan mengungkap detail credential di console/log.
  - [ ] Setelah sukses, tutup modal dan biarkan action redirect ke `next` cookie yang sudah tervalidasi.
  - [ ] Tambahkan state network error/retry tanpa menggandakan submit.

  **Tes:** modal tidak bisa di-dismiss; keyboard/focus kembali; password rule feedback; action error tetap mempertahankan modal.

- **Definition of Done:**
  - [ ] aktivasi dan password modal berjalan di staging dengan email test adapter.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** S2-AFF-1 (activation Server Action)

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S2-FAK-2` — Login UI, `next`, logout UI, dan OG generik (🔴 Wajib)
- **PR / tanggal review:** PR-4, Selasa, 5 Januari 2027
- **Prioritas:** 🔴 Wajib
- **REQ:** 04, 20, 22, 56, 68
- **Reviewer:** Affan
- **Deskripsi pekerjaan:**

  - [ ] Hubungkan `FormLogin` ke `loginWithNIM` action.
  - [ ] Kirim hanya NIM dan password; jangan mengirim email roster atau IP.
  - [ ] Tampilkan error generik, akun disabled, password expired, dan rate limit retryAfter.
  - [ ] Validasi `next` pada client hanya untuk UX; server tetap menjadi otoritas final.
  - [ ] Setelah login, arahkan `next` internal atau `/today`; bila must_change_password, tampilkan modal lalu pulihkan next.
  - [ ] Tambahkan tombol Keluar pada app shell yang menjalankan Server Action logout.
  - [ ] Tangani sesi invalid/expired dengan redirect ke `/login?next=<path internal>`.
  - [ ] Tambahkan metadata OG generik untuk `/login` sama seperti `/today` dan canonical URL tanpa `next`/`src`.
  - [ ] Pastikan metadata tidak membocorkan judul tugas, course, NIM, atau email.

  **Tes:** direct `/today?src=wa` saat logout; login dan redirect; `next` open-redirect; session expired; OG tags login.

- **Definition of Done:**
  - [ ] pengalaman login/logout/deep-link benar di staging.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** S2-AFF-2 (login/logout actions); S2-IRV-1 (middleware dan redirect)

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`
## Sprint 3 (6–12 Jan)

### `S3-FAK-1` — Pengaturan preferensi notifikasi email (🔴 Wajib)
- **PR / tanggal review:** PR-5, Jumat, 8 Januari 2027
- **Prioritas:** 🔴 Wajib
- **REQ:** 23, 27
- **Reviewer:** Affan
- **Deskripsi pekerjaan:**

  - [ ] Buat `/settings/notifications` UI dengan toggle email, toggle Telegram (disabled sampai akun terhubung), pilihan H-1, Hari-H, H-2, H-3.
  - [ ] Default tampil email aktif, Telegram nonaktif, pilihan H-1 dan Hari-H; server tetap memakai trigger database sebagai default sumber data.
  - [ ] Simpan perubahan ke `notification_preferences` melalui Server Action dengan UID dari sesi, tidak menerima user_id arbitrary.
  - [ ] Izinkan pengguna memilih nol hari reminder dan tampilkan warning bahwa tidak ada pengingat tugas.
  - [ ] Tampilkan status koneksi Telegram dan tombol Hubungkan Telegram sebagai slot fitur berikutnya.
  - [ ] Pastikan preferences dibaca dispatcher dan perubahan berlaku pada dispatch berikutnya.

  **Tes:** default, all-channels-off, empty remind_days, enable/disable, cross-user update ditolak RLS.

- **Definition of Done:**
  - [ ] preferensi tersimpan dan dispatcher menggunakan pilihan terbaru.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S3-FAK-2` — TelegramLink UI dan pelaporan bug client flow (🟡 Bagus kalau ada)
- **PR / tanggal review:** PR-6, Senin, 11 Januari 2027
- **Prioritas:** 🟡 Bagus kalau ada
- **REQ:** 35, 43
- **Reviewer:** Affan
- **Deskripsi pekerjaan:**

  - [ ] Tambahkan tombol “Hubungkan Telegram” pada `/settings/notifications`.
  - [ ] Buat Server Action create code yang menghasilkan 8 karakter alfanumerik CSPRNG, menyimpan hanya hash SHA-256, expiry 10 menit, dan invalidasi kode sebelumnya yang belum terpakai.
  - [ ] Tampilkan instruksi `/start [kode]` ke bot dan waktu kedaluwarsa; jangan simpan/menampilkan hash.
  - [ ] Tampilkan status linked/unlinked dari server; jangan izinkan client menulis `telegram_links`.
  - [ ] Hubungkan bug report form ke Server Action; userId berasal dari `auth.getUser()`, tidak dari form.
  - [ ] Validasi deskripsi tidak kosong; screenshot hanya URL; page_url/referrer dibatasi panjang dan disanitasi.
  - [ ] Terapkan rate limit maksimal 5 laporan per user per jam berdasarkan query server-side; client tidak dapat memilih userId atau mengatur counter.
  - [ ] Pastikan RLS hanya mengizinkan `INSERT TO authenticated` dengan `user_id=(select auth.uid())`; tidak ada anonymous bug report.
  - [ ] Tampilkan confirmation dan limit response dari server.

  **Tes:** kode tidak muncul di DB plaintext, expired code state, user tidak bisa memalsukan UID, report URL validation, rate limit feedback.

- **Definition of Done:**
  - [ ] pengguna dapat meminta kode Telegram dan mengirim bug report authenticated.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** S3-YAZ-2 (library Telegram/linking untuk TelegramLink UI).

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`
