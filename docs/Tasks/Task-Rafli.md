# Task — Rafli
**Peran:** Panel admin, roster, courses/roles, content actions, Telegram webhook

## Ringkasan
- **Jumlah PR per sprint:** Sprint 1: 2 PR; Sprint 2: 2 PR; Sprint 3: 2 PR.
- **Modul yang dimiliki:** Panel admin, roster, courses/roles, content actions, Telegram webhook.
- **Pasangan reviewer:** Rasya.
- PR yang menyentuh auth/RLS/cron/service_role wajib ditambah Affan sebagai reviewer.

## Jadwal Review Meeting Saya
| Review | Tanggal | ID task saya |
|---|---|---|
| PR-1 | Jumat, 25 Desember 2026 | `S1-RAF-1` |
| PR-2 | Selasa, 29 Desember 2026 | `S1-RAF-2` |
| PR-3 | Jumat, 1 Januari 2027 | `S2-RAF-1` |
| PR-4 | Selasa, 5 Januari 2027 | `S2-RAF-2` |
| PR-5 | Jumat, 8 Januari 2027 | `S3-RAF-1` |
| PR-6 | Senin, 11 Januari 2027 | `S3-RAF-2` |

## Sprint 1 (23–29 Des)

### `S1-RAF-1` — Mock UI `/admin/roster` dan impor CSV (🔴 Wajib)
- **PR / tanggal review:** PR-1, Jumat, 25 Desember 2026
- **Prioritas:** 🔴 Wajib
- **REQ:** 01, 07, 08
- **Reviewer:** Rasya
- **Deskripsi pekerjaan:**

  - [ ] Buat tabel roster dengan kolom NIM, nama, email IPB, status, aksi.
  - [ ] Tambahkan pencarian NIM/nama dan filter status.
  - [ ] Buat form tambah satu mahasiswa dengan field NIM, nama, email.
  - [ ] Buat preview CSV berisi baris valid/tidak valid, alasan gagal, dan total sukses/gagal.
  - [ ] Normalisasi NIM pada preview (`trim().toUpperCase()`) dan validasi pola 1 huruf + 10 digit; validasi server tetap akan diulang pada integrasi.
  - [ ] Buat dialog konfirmasi untuk disable/enable/reset password tanpa menghubungkan aksi backend dahulu.
  - [ ] Pakai fixture fiktif; jangan memakai roster asli.

  **Tes:** CSV dengan NIM lowercase, kolom hilang, email salah domain, duplikat, baris kosong.

- **Definition of Done:**
  - [ ] UI mampu mendemokan alur roster dan hasil impor yang valid/tidak valid.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S1-RAF-2` — Mock admin courses dan role assignment (🔴 Wajib)
- **PR / tanggal review:** PR-2, Selasa, 29 Desember 2026
- **Prioritas:** 🔴 Wajib
- **REQ:** 10, 11, 44
- **Reviewer:** Rasya
- **Deskripsi pekerjaan:**

  - [ ] Buat `/admin/courses` mock dengan tabel kode, nama, semester, aktif/nonaktif.
  - [ ] Form course menunjukkan format semester `YYYY-YYYY-genap/ganjil`.
  - [ ] Buat UI penugasan PJ per course dan daftar PJ aktif.
  - [ ] Buat mock `/admin/roles` untuk melihat, menambah, dan mencabut role kumulatif.
  - [ ] UI memberi warning saat pencabutan role admin terakhir atau role PJ terakhir.

  **Tes:** duplicate course mock, assignment duplikat, role ganda, disable course.

- **Definition of Done:**
  - [ ] alur admin dapat diuji dengan data fixture sebelum backend tersedia.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`
## Sprint 2 (30 Des–5 Jan)

### `S2-RAF-1` — `/admin/roster` terhubung DB (🔴 Wajib)
- **PR / tanggal review:** PR-3, Jumat, 1 Januari 2027
- **Prioritas:** 🔴 Wajib
- **REQ:** 01, 07, 08, 54
- **Reviewer:** Rasya + Affan
- **Deskripsi pekerjaan:**

  - [ ] Buat Server Actions admin-only untuk create roster row, edit row, CSV import, disable, enable; server action wajib `requireRole('admin')`.
  - [ ] Saat create: validasi NIM/email/nama; normalisasi NIM uppercase; validasi duplicate NIM dan email; status awal registered.
  - [ ] Saat CSV import: parse header/kolom, normalisasi setiap NIM, validasi per baris, tampilkan error per baris, proses sukses/gagal dan jumlah akhir.
  - [ ] Saat edit nama/email: izinkan email update hanya ketika status registered; untuk password_sent/verified arahkan admin ke reset password (REQ-07).
  - [ ] Saat disable: simpan status roster sekarang di `status_before_disabled`; set roster disabled, `profiles.is_active=false`, cabut sesi, hentikan reminder.
  - [ ] Saat enable: pulihkan status dari `status_before_disabled`, set `is_active=true`, hapus snapshot atau set null sesuai kontrak schema.
  - [ ] Sajikan pencarian NIM/nama dan filter status dari database, pagination jika dibutuhkan.
  - [ ] Roster asli hanya diinput ke environment production melalui panel admin; jangan simpan pada seed, test, log, atau repository.

  **Tes:** import 140 baris <5 detik pada staging dataset; duplikat, invalid row, registered email edit, verified email edit ditolak, disable/enable status restored.

- **Definition of Done:**
  - [ ] admin mengelola roster tanpa akses langsung ke database dan tanpa data asli di source control.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S2-RAF-2` — Admin tasks, courses, PJ assignment, roles, dan reset action UI (🔴 Wajib)
- **PR / tanggal review:** PR-4, Selasa, 5 Januari 2027
- **Prioritas:** 🔴 Wajib
- **REQ:** 07, 10, 11, 14, 44
- **Reviewer:** Rasya + Affan
- **Deskripsi pekerjaan:**

  - [ ] Hubungkan `/admin/courses` ke tabel courses; create/update active status; validasi semester dan duplicate `(code, semester)`.
  - [ ] Tampilkan course aktif untuk form; course nonaktif tetap terlihat admin dan histori assignment tidak dihapus.
  - [ ] Buat assignment `course_pj` dari admin; validasi user aktif dan course valid; catat `assigned_by`.
  - [ ] Saat assignment pertama dibuat, tambahkan `pj_matkul` ke `user_roles` bila belum ada; saat assignment PJ terakhir dicabut, hapus role `pj_matkul` sesuai REQ-11.
  - [ ] Tolak assignment duplikat dengan pesan jelas.
  - [ ] Hubungkan `/admin/tasks` dengan TaskForm reusable; admin dapat membuat/edit/delete task pada course aktif manapun tanpa cek `course_pj`.
  - [ ] Hubungkan `/admin/roles`: tambah/cabut `admin`, `pj_matkul`, `curator`; role bersifat kumulatif; cegah duplicate; `assigned_by` dari UID admin server-side.
  - [ ] Saat mencabut role PJ-Matkul, hapus semua assignment course_pj milik user; jangan menghapus assignment lama saat course dinonaktifkan.
  - [ ] Cegah penghapusan role admin terakhir dengan transaksi/validasi atomik.
  - [ ] Hubungkan tombol reset password ke `adminResetPassword`; konfirmasi, loading, success/error; jangan mengirim password ke UI.

  **Tes:** admin tulis task lintas course; user non-admin 403; duplicate course/assignment/role; PJ terakhir; role admin terakhir; disable course mempertahankan histori.

- **Definition of Done:**
  - [ ] seluruh operasi admin berjalan lewat Server Action admin-only dan DB RLS.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** S2-AFF-2 (adminResetPassword action)

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`
## Sprint 3 (6–12 Jan)

### `S3-RAF-1` — Server Actions konten dan halaman publik (🟡 Bagus kalau ada)
- **PR / tanggal review:** PR-5, Jumat, 8 Januari 2027
- **Prioritas:** 🟡 Bagus kalau ada
- **REQ:** 32, 33, 34, 51, 53
- **Reviewer:** Rasya + Affan
- **Deskripsi pekerjaan:**

  - [ ] Implementasikan server actions `create/update/publish/archive/restore` untuk announcement, scholarship, competition, academic page.
  - [ ] Setiap action memanggil `requireRole('curator'|'admin')`; RLS tetap menjadi enforcement utama.
  - [ ] Announcement source nullable; scholarship/competition source wajib saat publish; jangan mengharuskan source pada announcement.
  - [ ] Publish menetapkan `published_at`; archive menetapkan `archived`; restore dari archived ke draft.
  - [ ] Deadline beasiswa/lomba lewat menampilkan label “Sudah lewat” dan keluar dari daftar aktif; jangan otomatis mengganti status ke archived/expired.
  - [ ] Buat public `/announcements`, `/scholarships`, `/competitions`, `/info`, `/faq`; hanya status published.
  - [ ] Announcements urut `is_pinned` lalu `published_at DESC`; scholarship/competition deadline ASC dan filter kategori; academic pages sort_order ASC.
  - [ ] Pagination atau infinite scroll pada daftar panjang.
  - [ ] Semua detail markdown dirender via `sanitizeMarkdown`; href http/https saja dan external rel noopener noreferrer.
  - [ ] RLS test membuktikan Kurator tidak dapat membaca roster/auth attempts/daily activity.
  - [ ] Implementasikan query daftar bug report untuk admin (terbaru lebih dulu) dan action perubahan status `pending/reviewed/resolved`; non-admin harus 403.

  **Tes:** curator/admin CRUD, student read published only, archived/draft hidden, required fields, announcement source null, markdown malicious inputs.

- **Definition of Done:**
  - [ ] fitur konten berjalan tanpa memberi Kurator akses ke data mahasiswa.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S3-RAF-2` — Route Handler Telegram webhook dan integrasi command (🟡 Bagus kalau ada)
- **PR / tanggal review:** PR-6, Senin, 11 Januari 2027
- **Prioritas:** 🟡 Bagus kalau ada
- **REQ:** 35–39, 43, 51
- **Reviewer:** Rasya + Affan
- **Deskripsi pekerjaan:**

  **Webhook route**
  - [ ] Buat `POST /api/telegram/webhook` sebagai adapter HTTP tipis yang memanggil `handleTelegramWebhook()` dari `lib/notifications/telegram.ts`; jangan menaruh logika provider di Route Handler.
  - [ ] Verifikasi `X-Telegram-Bot-Api-Secret-Token` menggunakan helper constant-time yang sama dengan cron; secret kosong/salah menghasilkan 401.
  - [ ] Parse dan validasi body Telegram Update sebelum meneruskan ke modul Yazka.
  - [ ] Pastikan update valid selalu mendapat ACK 200 termasuk saat pemrosesan internal gagal; status failed dicatat dan pemulihan dilakukan terkontrol.
  - [ ] Jangan import `createAdminClient` langsung di route; route hanya boleh mengakses service melalui modul server-only yang di-allowlist.

  **Koordinasi RPC dan database**
  - [ ] Koordinasikan dengan Irvan agar RPC `redeem_telegram_link_code` tersedia; RPC mengunci row code, memeriksa `used_at IS NULL`, `expires_at > now()`, user verified+active, keunikan chat_id, lalu dalam operasi atomik mengisi `used_at`, upsert `telegram_links`, dan upsert preference Telegram aktif.
  - [ ] Pastikan rate-limit attempt pada `telegram_link_attempts` mengikuti ambang final yang dicatat pada §0.6; ambang tidak boleh diterapkan berbeda di route, library, dan SQL.
  - [ ] Pastikan RLS tidak memberi INSERT/UPDATE/DELETE `telegram_links` kepada authenticated; linking hanya dari server/webhook.

  **Integrasi dan pengujian route**
  - [ ] Route menangani duplicate `update_id` secara idempoten melalui `handleTelegramWebhook`.
  - [ ] Uji secret valid/invalid, payload malformed, duplicate update, error proses yang tetap ACK 200, dan status HTTP.
  - [ ] Jangan duplikasi implementasi `/start`, `/selesai`, `/stop` di route; implementasi command dimiliki `lib/notifications/telegram.ts` (Yazka).

  **Tambahan REQ-43 pada area admin**
  - [ ] Implementasikan query/action admin untuk daftar bug report dan update status `pending/reviewed/resolved`; pemilik UI adalah Azzam pada S3-AZZ-2. Action wajib `requireRole('admin')` dan diuji RLS.

  **Tes:** webhook secret, malformed JSON/update, duplicate `update_id`, ACK 200 on internal failure, non-admin cannot access bug report list/update.

- **Definition of Done:**
  - [ ] route Telegram berfungsi sebagai boundary HTTP aman dan tidak menggandakan logika notification library; admin dapat meninjau bug report.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** S3-IRV-2 (RPC penukaran kode Telegram); S3-YAZ-2 (library Telegram dan adapter dispatcher).

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

## Catatan Khusus

- Rate limit kode Telegram masih perlu diselaraskan: requirements menetapkan lebih dari 5 kode tidak valid dalam 10 menit, sedangkan design v1.1 menetapkan 5 percobaan per 15 menit. Rafliza + Affan perlu memastikan ambang final sebelum webhook Telegram di-merge.
