# Task — Irvan
**Peran:** Database, RLS, middleware, role guard, activity/metrics RPC

## Ringkasan
- **Jumlah PR per sprint:** Sprint 1: 2 PR reguler + 1 task async tambahan; Sprint 2: 2 PR; Sprint 3: 2 PR.
- **Modul yang dimiliki:** Database, RLS, middleware, role guard, activity/metrics RPC.
- **Pasangan reviewer:** Azzam; Affan ditambahkan untuk PR yang menyentuh auth/RLS/middleware/security/cron/service_role.
- PR yang menyentuh auth/RLS/cron/service_role wajib ditambah Affan sebagai reviewer.

## Jadwal Review Meeting Saya
| Review | Tanggal | ID task saya |
|---|---|---|
| PR-1 | Jumat, 25 Desember 2026 | `S1-IRV-1` |
| PR-2 | Selasa, 29 Desember 2026 | `S1-IRV-2`, `S1-IRV-3` *(async)* |
| PR-3 | Jumat, 1 Januari 2027 | `S2-IRV-1` |
| PR-4 | Selasa, 5 Januari 2027 | `S2-IRV-2` |
| PR-5 | Jumat, 8 Januari 2027 | `S3-IRV-1` |
| PR-6 | Senin, 11 Januari 2027 | `S3-IRV-2` |

## Sprint 1 (23–29 Des)

### `S1-IRV-1` — Skema database inti, migrasi, trigger, dan seed (🔴 Wajib)
- **PR / tanggal review:** PR-1, Jumat, 25 Desember 2026
- **Prioritas:** 🔴 Wajib
- **REQ:** 01–12, 15–16, 23–24, 27, 29, 32–35, 43, 50, 54, 60
- **Reviewer:** Azzam + Affan
- **Deskripsi pekerjaan:**

  **Tujuan:** seluruh tabel yang dibutuhkan aplikasi tersedia konsisten dengan model data v1.1.

  **Rincian implementasi**
  - [ ] Buat empat file migrasi awal dengan timestamp 14 digit `YYYYMMDDHHMMSS`:
    - `20261223090000_roster_profiles.sql`
    - `20261223090100_courses_tasks.sql`
    - `20261223090200_content.sql`
    - `20261223090300_notifications.sql`
  - [ ] Buat enum status akun: `registered`, `password_sent`, `verified`, `disabled`; tambah tipe status pemulihan `registered | password_sent | verified` untuk `status_before_disabled`.
  - [ ] Buat enum tugas `draft | published` dan enum konten `draft | published | archived`; jangan memakai enum `expired`.
  - [ ] Buat enum channel notifikasi `email | telegram`, status notif `sent | failed`, email provider `brevo | gmail | memory`, email purpose `password | reset | reminder`, dan status email log `sending | sent | failed`.
  - [ ] Buat `student_roster`: NIM unique + CHECK `nim ~ '^[A-Z][0-9]{10}$'`, email IPB unique, status, `status_before_disabled`, tanggal password, `verified_at`, `auth_user_id`, `created_by`, timestamp.
  - [ ] Buat `profiles`: FK ke `auth.users`, email, nama, NIM FK, `is_active`, `must_change_password`, `password_changed_at`.
  - [ ] Buat `user_roles` dengan PK `(user_id, role)` dan enum peran `admin | pj_matkul | curator`.
  - [ ] Buat `courses` dengan UNIQUE `(code, semester)`; buat `course_pj` dengan PK `(user_id, course_id)`.
  - [ ] Buat `tasks` dengan kolom `links text[] NOT NULL DEFAULT '{}'`; jangan buat `attachment_url`, `external_link`, bucket Storage, atau tabel upload.
  - [ ] Buat `task_completions` dengan PK `(user_id, task_id)`.
  - [ ] Buat `notification_preferences` dan trigger `AFTER INSERT ON profiles` untuk membuat preferensi default: email aktif, Telegram nonaktif, remind days `{1,0}`; gunakan `ON CONFLICT DO NOTHING`.
  - [ ] Buat `notification_log` dengan unique `(user_id, channel, item_type, item_id, kind)`, `created_at`, `sent_at`; hanya `sent_at` terisi setelah pengiriman sukses.
  - [ ] Buat `email_log` sebagai sumber kuota semua jenis email; kolom mencakup recipient, provider, purpose, status, provider message ID, error code, waktu buat/kirim.
  - [ ] Buat `telegram_updates` dengan `update_id` sebagai PK dan status `processing | processed | failed`.
  - [ ] Buat `telegram_link_attempts` dengan index `(chat_id, attempted_at)`.
  - [ ] Buat `auth_attempts` dengan `identifier`, `ip_hash`, `attempt_type`, `success`, `attempted_at`; tambahkan index partial untuk aktivasi email, aktivasi IP, dan login `(identifier, ip_hash, attempted_at)`.
  - [ ] Buat `daily_activity` dengan PK `(user_id, activity_date)` dan `first_source`.
  - [ ] Buat tabel `announcements` dengan `source` nullable; buat `scholarships` dan `competitions` dengan `source` wajib; keempat jenis konten menggunakan status `archived` menggantikan `expired`.
  - [ ] Buat `academic_pages`, `bookmarks`, `telegram_links`, `telegram_link_codes`, dan `bug_reports`; `bug_reports.user_id` NOT NULL, `screenshot_url` berupa tautan opsional.
  - [ ] Tambahkan index yang tercantum pada design, terutama untuk pencarian roster, tasks due/course/status, notifikasi, email quota, Telegram update recovery, dan rate limit.
  - [ ] Buat seed yang hanya memakai NIM fiktif `J0404269001`–`J0404269010`, email contoh, 5 courses, 10 tasks, 5 announcements, 5 scholarships, 5 competitions; tidak boleh ada NIM, nama, atau email asli.
  - [ ] Pastikan `supabase db reset` membuat schema dan seed dari nol tanpa langkah manual.

  **Tes dan verifikasi**
  - [ ] Tes CHECK NIM menolak `G64200001`, string 10 digit, string 12 karakter, dan huruf kecil yang tidak dinormalisasi di layer aplikasi.
  - [ ] Tes unique `courses(code, semester)` menolak duplikat kode di semester sama tetapi menerima kode sama di semester berbeda.
  - [ ] Tes default preferences otomatis dibuat tepat sekali ketika profile dibuat.
  - [ ] Tes `announcements.source` boleh NULL; source beasiswa/lomba tetap NOT NULL.
  - [ ] Pastikan semua status enum konten memakai `archived`, bukan `expired`.
  - [ ] Jalankan pencarian repository untuk `attachment_url`, `external_link`, `storage.from`, dan bucket Storage; tidak boleh tersisa pada implementasi v1.1 kecuali catatan migrasi/riwayat eksplisit.

- **Definition of Done:**
  - [ ] `supabase db reset` bersih, semua constraint benar, dan seed seluruhnya fiktif.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S1-IRV-2` — RLS functions dan policy seluruh tabel + pgTAP (🔴 Wajib)
- **PR / tanggal review:** PR-2, Selasa, 29 Desember 2026
- **Prioritas:** 🔴 Wajib
- **REQ:** 06, 11, 13, 17, 30, 32, 43, 51, 69
- **Reviewer:** Azzam + Affan
- **Deskripsi pekerjaan:**

  **Rincian fungsi**
  - [ ] Buat migrasi `20261223090400_rls_functions.sql` dengan `has_role(text)`, `is_admin()`, `can_manage_content()`, `password_ok()`, `is_pj_for_course(uuid)`, dan `admin_weekly_active_users()`.
  - [ ] Semua fungsi `SECURITY DEFINER` menggunakan `SET search_path = public, pg_temp`; gunakan schema-qualified table/function; batasi `EXECUTE` sesuai kebutuhan.
  - [ ] `admin_weekly_active_users()` menolak non-admin; menghitung 7 tanggal kalender WIB; numerator user unik dari `daily_activity`; denominator semua roster dengan status bukan `disabled`; jangan membuat view publik.

  **Rincian policy**
  - [ ] Buat migrasi `20261223090500_rls_policies.sql`; aktifkan RLS pada setiap tabel `public`.
  - [ ] Semua policy untuk pengguna memakai `TO authenticated`; ekspresi UID menggunakan `(select auth.uid())`.
  - [ ] `profiles_read_own`: `id = (select auth.uid())` tanpa `password_ok()`; admin read-all terpisah.
  - [ ] `student_roster`, `auth_attempts`, `daily_activity` tidak terbaca mahasiswa/kurator; roster hanya admin.
  - [ ] `user_roles`: user read sendiri, admin all; write hanya admin.
  - [ ] `courses`: authenticated read active + `password_ok`; admin read/write semua.
  - [ ] `course_pj`: pemilik/admin read; hanya admin write.
  - [ ] `tasks`: published read user valid; draft read PJ untuk course assignment dan admin; PJ insert/update/delete hanya course sendiri; `WITH CHECK` memastikan course tujuan juga ditugaskan.
  - [ ] `task_completions`: user CRUD sendiri; admin read-only.
  - [ ] `announcements`, `scholarships`, `competitions`, `academic_pages`: published read pengguna valid; draft/archived manage hanya `can_manage_content()` dan password valid.
  - [ ] `bookmarks`, `notification_preferences`: own all dengan `password_ok()`.
  - [ ] `telegram_links` dan `telegram_link_codes`: read own sesuai rancangan, tanpa write policy pengguna; write hanya server/webhook service role.
  - [ ] `notification_log`, `email_log`, `auth_attempts`: admin read; tidak memberi write policy pengguna.
  - [ ] `telegram_updates` dan `telegram_link_attempts`: tanpa policy pengguna.
  - [ ] `daily_activity`: insert hanya jika user ID sama dengan UID sesi; pengecualian `password_ok()` sesuai design.
  - [ ] `bug_reports`: insert `TO authenticated` dengan `user_id = (select auth.uid())`; admin read/update; tidak ada anonymous insert.
  - [ ] Jangan membuat policy `service_role`; service role bypass RLS.

  **pgTAP**
  - [ ] Buat fixture mahasiswa, PJ, kurator, admin, dan dua course (assigned/unassigned) dengan UUID deterministik.
  - [ ] Gunakan `SET LOCAL ROLE authenticated` dan `set_config('request.jwt.claim.sub', ..., true)` serta claim role; jangan memakai helper `auth.set_current_user()`.
  - [ ] Tes allow dan deny: profile own saat must_change_password true; blocked read feature ketika flag true; course active/nonactive; PJ course milik vs course lain; kurator draft content vs roster; admin course write/task completion read; bug report UID mismatch; telegram_links write ditolak; non-admin admin_weekly_active_users ditolak.
  - [ ] `plan()` pgTAP sesuai jumlah assertion aktual.

- **Definition of Done:**
  - [ ] seluruh tabel protected, policy eksplisit, dan pgTAP berjalan di CI.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S1-IRV-3` — RPC kandidat reminder dan reservasi kuota email (async dependency) (🔴 Wajib)
- **PR / tanggal review:** PR-2, Selasa, 29 Desember 2026
- **Prioritas:** 🔴 Wajib
- **REQ:** 23, 24, 26, 42, 60
- **Reviewer:** Yazka + Affan
- **Deskripsi pekerjaan:**

  - [ ] Buat RPC `get_reminder_candidates(user_ids, today_wib)` untuk mengembalikan kandidat task published yang belum selesai serta scholarship/competition yang di-bookmark pada offset H-3/H-1.
  - [ ] Gunakan `NOT EXISTS` untuk completion; abaikan item `archived`; filter task berdasarkan preferensi reminder; bookmark tetap H-3/H-1 dan tidak mengikuti preferensi task.
  - [ ] Pastikan batas `today_wib` adalah tanggal kalender yang diberikan dispatcher; fungsi tidak boleh memakai timezone sesi server secara implisit.
  - [ ] Buat `reserve_email_quota()` yang memegang advisory lock per provider, menghitung `sent` selama rolling 24 jam ditambah reservation `sending`, lalu insert reservation sebelum network call.
  - [ ] Batas normal: Brevo 300/24 jam dan Gmail 500/24 jam; reminder memakai headroom sesuai design (Brevo 280, Gmail 480) agar password/reset punya prioritas.
  - [ ] Buat `finish_email_log(id, status, provider_message_id, error_code)` untuk menyelesaikan reservation yang sama; `sent_at` hanya terisi pada `sent`.
  - [ ] Tambahkan mekanisme melepas reservation `sending` yang stale menjadi `failed` setelah timeout yang disepakati.
  - [ ] Revoke execute untuk role publik/authenticated yang tidak memerlukan; grant hanya kepada service role/module server sesuai desain.
  - [ ] Tambahkan index dan komentar SQL untuk kontrak RPC.

  **Tes:** parallel quota reservation tidak melampaui batas, sent+reservations dihitung, failed bisa dicoba lagi, sent tidak turun status, expired reservation dibersihkan.

- **Definition of Done:**
  - [ ] Yazka dapat menggunakan RPC tanpa query per-user dan tanpa menghitung kuota sendiri di memori.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`
## Sprint 2 (30 Des–5 Jan)

### `S2-IRV-1` — Middleware, session identity, role layouts, dan header security (🔴 Wajib)
- **PR / tanggal review:** PR-3, Jumat, 1 Januari 2027
- **Prioritas:** 🔴 Wajib
- **REQ:** 06, 20, 52, 56, 65, 68
- **Reviewer:** Azzam + Affan
- **Deskripsi pekerjaan:**

  **Middleware dan redirect**
  - [ ] Implementasikan `src/middleware.ts` dengan `supabase.auth.getUser()`; hapus seluruh `getSession()` dari middleware.
  - [ ] Pastikan helper `createServerClient` memperbarui cookie refresh dan redirect mempertahankan cookie Supabase yang sudah diperbarui.
  - [ ] Definisikan public route (`/`, `/login`, `/activate`) dan pengecualian endpoint rahasia cron/webhook; endpoint tersebut wajib memeriksa secret di handler.
  - [ ] Request halaman terproteksi tanpa user redirect ke `/login` dengan `next` yang merupakan internal path.
  - [ ] Implementasikan `safeInternalPath`: harus diawali satu slash, menolak `//`, URL absolute, scheme, host, backslash/encoding berbahaya, atau path eksternal.
  - [ ] Jika `must_change_password=true`, redirect halaman biasa ke `/today?mustChangePassword=1` dan simpan path awal pada cookie HttpOnly, Secure di production, SameSite=Lax, TTL singkat.
  - [ ] API/Server Action tidak menerima redirect HTML sebagai pengganti otorisasi; action/handler harus mengembalikan 403 untuk must_change_password atau role yang tidak sesuai.

  **Layout guard**
  - [ ] `admin/layout.tsx`: user harus authenticated, `must_change_password=false`, dan punya role admin.
  - [ ] `pj/layout.tsx`: authenticated, password selesai, dan role `pj_matkul` atau admin.
  - [ ] `curator/layout.tsx`: authenticated, password selesai, dan role curator atau admin.
  - [ ] Buat helper `requireRole()`/`requireUser()` di server untuk dipakai oleh Server Action dan Route Handler sensitif; layout tidak dianggap satu-satunya lapis keamanan.

  **Header/CSP/Origin**
  - [ ] Generate nonce kriptografis per request; set pada request headers Next.js dan CSP response.
  - [ ] Production `script-src` tidak memakai `unsafe-inline` atau `unsafe-eval`; style menggunakan nonce/stylesheet sesuai hasil spike S1-AZZ-1.
  - [ ] Tambahkan `default-src`, `object-src 'none'`, `base-uri`, `form-action`, `frame-ancestors 'none'`; `img-src` dibatasi ke origin sendiri.
  - [ ] Set `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, HSTS `max-age=31536000; includeSubDomains` di production, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `Referrer-Policy: strict-origin-when-cross-origin`.
  - [ ] Hapus `X-XSS-Protection`.
  - [ ] API kustom yang mengubah data memvalidasi `Origin === https://studenthub.web.id`; jangan menambahkan pemeriksaan Origin custom pada Server Actions yang telah dilindungi Next.js.
  - [ ] Cookie session auth memakai `httpOnly`, `secure` di production, `sameSite=lax`.

  **Tes**
  - [ ] Unauthenticated redirect memiliki `next` ter-encode dan tidak open redirect.
  - [ ] `must_change_password=true` tidak dapat membuka halaman fitur dan action API harus 403.
  - [ ] User PJ tidak dapat membuka `/admin`, Kurator tidak dapat membuka `/pj`, mahasiswa tidak dapat membuka ketiganya.
  - [ ] Nonce berbeda tiap request; produksi tidak memuat `unsafe-inline`/`unsafe-eval` pada script-src; header wajib ada dan X-XSS-Protection tidak ada.
  - [ ] Simulasikan refresh token dan pastikan redirect tidak membuang cookie baru.

- **Definition of Done:**
  - [ ] middleware mengautentikasi identitas dan tiga layout enforce role secara server-side.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** S1-AZZ-1 (hasil spike CSP untuk implementasi CSP nonce).

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S2-IRV-2` — Pencatatan activity, RPC metrik, dan tuning query (🔴 Wajib)
- **PR / tanggal review:** PR-4, Selasa, 5 Januari 2027
- **Prioritas:** 🔴 Wajib
- **REQ:** 29, 30, 31, 51, 54
- **Reviewer:** Azzam + Affan
- **Deskripsi pekerjaan:**

  - [ ] Implementasikan `recordActivity(source)`; signature hanya menerima source, UID dibaca dari `auth.getUser()` di server.
  - [ ] Normalisasi source: `wa | email | telegram | direct`; invalid menjadi direct.
  - [ ] Tentukan activity date dalam WIB; upsert unik `(user_id, activity_date)` tanpa mengubah `first_source` bila baris sudah ada.
  - [ ] Jangan simpan IP, route/page, isi halaman, atau event lain; aktivitas dipicu render halaman terautentikasi saja.
  - [ ] Gunakan cookie bertanggal atau mekanisme ringan untuk menghindari write ulang pada hari yang sama; jangan memanggil dari prefetch/API/assets.
  - [ ] Finalisasi RPC `admin_weekly_active_users()` sebagai admin-only; denominator roster non-disabled; tanggal 7 hari kalender WIB.
  - [ ] Tuning query/index untuk admin metric; gunakan `EXPLAIN` pada query kandidat notifikasi dan activity.
  - [ ] Uji dengan dataset sekitar 140 roster dan skenario akun disabled.

  **Tes:** repeated render satu hari hanya satu row; source pertama tidak tertimpa; disabled tidak masuk denominator; non-admin RPC ditolak; range WIB 7 hari benar.

- **Definition of Done:**
  - [ ] metric backend sesuai definisi requirements dan tidak mengekspos daily_activity mentah.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`
## Sprint 3 (6–12 Jan)

### `S3-IRV-1` — Dry-run migrasi production, roster import, restore, dan DB hardening (🔴 Wajib)
- **PR / tanggal review:** PR-5, Jumat, 8 Januari 2027
- **Prioritas:** 🔴 Wajib
- **REQ:** 01, 50, 51, 54, 62
- **Reviewer:** Azzam + Affan
- **Deskripsi pekerjaan:**

  - [ ] Jalankan seluruh migrasi di staging yang kosong dari awal; pastikan urutan timestamp 14 digit.
  - [ ] Dry-run impor 140 baris fiktif melalui panel roster; ukur waktu, error row, duplicate detection, normalisasi NIM.
  - [ ] Jalankan pemeriksaan duplicate NIM/email sebelum impor production; siapkan laporan baris gagal tanpa menyertakan data sensitif di issue publik.
  - [ ] Verifikasi dua admin pertama tersedia (bootstrap script) dan keduanya wajib ganti password pada login awal.
  - [ ] Jalankan `EXPLAIN` pada query tasks, course assignment, content list, daily activity, admin metrics, reminder RPC; tambah index hanya berdasarkan rencana query dan uji.
  - [ ] Sweep seluruh fungsi SECURITY DEFINER dan `search_path`; jangan mengedit schema production manual di luar migrasi.
  - [ ] Ikut uji backup/restore dengan Yazka; file backup disimpan hanya pada drive organisasi terbatas, tidak pada repo publik.
  - [ ] Siapkan urutan operasi production dan rencana rollback/recovery.

- **Definition of Done:**
  - [ ] dry-run dari database kosong + impor fiktif 140 row + pemeriksaan RLS lulus; checklist migrasi production disetujui.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S3-IRV-2` — Migrasi production, impor roster, dan verifikasi RLS (🔴 Wajib)
- **PR / tanggal review:** PR-6, Senin, 11 Januari 2027
- **Prioritas:** 🔴 Wajib
- **REQ:** 01, 51, 54, 62, 67
- **Reviewer:** Azzam + Affan
- **Deskripsi pekerjaan:**

  - [ ] Jalankan migrasi production setelah persetujuan Go/No-Go; gunakan pipeline migrasi resmi dan simpan hasilnya.
  - [ ] Buat backup manual sebelum impor roster atau operasi massal.
  - [ ] Import roster asli melalui panel admin; periksa count dan failed rows; jangan mengunduh/commit file roster ke repo.
  - [ ] Pastikan minimal dua akun admin sudah dibuat melalui `bootstrap-admin.ts`, role admin aktif, dan akun dapat login/ganti password.
  - [ ] Jalankan verifikasi RLS dari akun mahasiswa, PJ, Kurator, admin terhadap tabel-tabel kunci.
  - [ ] Pastikan course semester berjalan benar, assignment PJ aktif tersedia, dan course lama tetap tersimpan.
  - [ ] Verifikasi profile/roster counts cocok; tidak ada duplicate email/NIM; simpan ringkasan agregat saja pada dokumen rilis.
  - [ ] Isi checklist pasca-migrasi dan dokumentasikan recovery pointer ke backup privat.

- **Definition of Done:**
  - [ ] production data import sukses, dua admin valid, dan RLS production diuji.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** S3-IRV-1 (dry-run migrasi production dan persiapan impor)

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

## Catatan Khusus

- Policy `daily_activity`: insert dengan UID sesi dirancang tanpa `password_ok()` sebagai pengecualian; pertahankan pengecualian yang tertulis pada design v1.1 dan uji sesuai keputusan Tech Lead.
