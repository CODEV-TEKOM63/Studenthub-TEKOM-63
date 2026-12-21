# Task — Affan
**Peran:** Tech Lead; Supabase clients, auth, password, bootstrap admin, security review

## Ringkasan
- **Jumlah PR per sprint:** Sprint 1: 2 PR; Sprint 2: 2 PR; Sprint 3: 2 PR.
- **Modul yang dimiliki:** Tech Lead; Supabase clients, auth, password, bootstrap admin, security review.
- **Pasangan reviewer:** Fakhri + Irvan (PR Affan direview keduanya).
- PR yang menyentuh auth/RLS/cron/service_role wajib ditambah Affan sebagai reviewer.

## Jadwal Review Meeting Saya
| Review | Tanggal | ID task saya |
|---|---|---|
| PR-1 | Jumat, 25 Desember 2026 | `S1-AFF-1` |
| PR-2 | Selasa, 29 Desember 2026 | `S1-AFF-2` |
| PR-3 | Jumat, 1 Januari 2027 | `S2-AFF-1` |
| PR-4 | Selasa, 5 Januari 2027 | `S2-AFF-2` |
| PR-5 | Jumat, 8 Januari 2027 | `S3-AFF-1` |
| PR-6 | Senin, 11 Januari 2027 | `S3-AFF-2` |

## Sprint 1 (23–29 Des)

### `S1-AFF-1` — Scaffold aplikasi dan batas server/client (🔴 Wajib)
- **PR / tanggal review:** PR-1, Jumat, 25 Desember 2026
- **Prioritas:** 🔴 Wajib
- **REQ:** 50, 51, 65
- **Reviewer:** Fakhri
- **Deskripsi pekerjaan:**

  **Tujuan:** menyediakan fondasi Next.js App Router yang tidak memungkinkan service-role bocor ke browser.

  **Rincian implementasi**
  - [ ] Inisialisasi Next.js App Router + TypeScript dengan `strict: true`; set alias `@/*` ke `src/*`.
  - [ ] Buat struktur minimal `src/app`, `src/components/ui`, `src/components/features`, `src/lib`, `src/types`, `supabase`, `tests`, `scripts`, dan `docs` sesuai design §2.
  - [ ] Buat `src/lib/supabase/client.ts` menggunakan `createBrowserClient`; file ini hanya boleh memakai public URL dan anon key.
  - [ ] Buat `src/lib/supabase/server.ts` menggunakan `createServerClient` dan cookie adapter server; pertahankan mekanisme refresh cookie yang diperlukan middleware.
  - [ ] Buat `src/lib/supabase/admin.ts` dengan `import 'server-only'`; expose factory `createAdminClient()` dan jangan export key atau client ke modul client.
  - [ ] Buat `src/lib/env.ts` untuk validasi env menggunakan zod; fail-fast pada server bila required secret kosong.
  - [ ] Bedakan env public dan private. Tolak env private yang diberi prefix `NEXT_PUBLIC_`, terutama `SUPABASE_SERVICE_ROLE_KEY`.
  - [ ] Tambahkan ESLint boundary/no-restricted-imports agar `components/**` tidak dapat mengimpor `lib/supabase/admin`, `lib/auth/**`, atau `lib/notifications/**`.
  - [ ] Dokumentasikan allowlist caller `service_role` pada design/README; semua modul `src/lib/**` yang menggunakan admin client diawali `import 'server-only'`.
  - [ ] Hasilkan tipe database awal melalui Supabase CLI setelah migrasi tersedia; jangan menulis tipe DB manual sebagai pengganti generated types.

  **File utama:** `src/lib/supabase/{client,server,admin}.ts`, `src/lib/env.ts`, `tsconfig.json`, `eslint.config.*`, `package.json`.

  **Tes dan verifikasi**
  - [ ] Build berhasil dengan env test yang valid.
  - [ ] Build/lint gagal bila `admin.ts` diimpor dari komponen client.
  - [ ] Validasi env menolak service-role key dengan prefix `NEXT_PUBLIC_`.
  - [ ] `admin.ts` dan modul yang menggunakannya tidak terjangkau dari client bundle.

- **Definition of Done:**
  - [ ] pola import aman ditegakkan otomatis dan tidak ada workaround berupa import dinamis dari client.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S1-AFF-2` — Zod validators, helper WIB, dan HMAC IP (🔴 Wajib)
- **PR / tanggal review:** PR-2, Selasa, 29 Desember 2026
- **Prioritas:** 🔴 Wajib
- **REQ:** 02, 03, 04, 05, 06, 09, 23, 42
- **Reviewer:** Fakhri + Irvan
- **Deskripsi pekerjaan:**

  - [ ] Buat `nimSchema` dengan `z.preprocess` yang melakukan `trim().toUpperCase()` lalu regex `^[A-Z][0-9]{10}$`.
  - [ ] Buat schema email IPB: lowercase/trim, domain wajib `@apps.ipb.ac.id`, validasi di client untuk UX dan ulangi server-side.
  - [ ] Buat password schema: minimal 8 karakter, uppercase, lowercase, digit, simbol; pisahkan validasi kandidat dari verifikasi perbedaan terhadap password awal.
  - [ ] Buat schema task: course, title, due date/time, markdown description opsional, `links` sebagai array URL; tolak key lama `attachment_url`/`external_link`.
  - [ ] Buat content validators: status konten `draft/published/archived`; `announcements.source` opsional; `scholarships.source` dan `competitions.source` wajib pada publish.
  - [ ] Buat helper `getWibWindow`/date functions dengan zona `Asia/Jakarta`; buat timestamp batas hari melalui `fromZonedTime` dan tanggal label melalui `formatInTimeZone`.
  - [ ] Buat helper HMAC-SHA256 untuk IP menggunakan `IP_HASH_SECRET`; jangan menyimpan IP mentah atau memakai plain SHA256 tanpa secret.
  - [ ] Pastikan helper untuk mendapatkan IP berasal dari request server yang dipercaya, tidak menerima `ipAddress` dari client.

  **Tes:** NIM valid/invalid, normalisasi lowercase, alamat IPB invalid, password tiap kriteria, link URL, status enum, WIB lintas tengah malam, H-3/H-1/Hari-H.

- **Definition of Done:**
  - [ ] semua schema dan helper dipakai lintas fitur serta unit test mencakup boundary.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`
## Sprint 2 (30 Des–5 Jan)

### `S2-AFF-1` — Activation server action dan rate limit (🔴 Wajib)
- **PR / tanggal review:** PR-3, Jumat, 1 Januari 2027
- **Prioritas:** 🔴 Wajib
- **REQ:** 02, 03, 09, 50, 65
- **Reviewer:** Fakhri + Irvan
- **Deskripsi pekerjaan:**

  **Rincian implementasi**
  - [ ] Implementasikan `lib/auth/activation.ts` dan `lib/auth/rate-limit.ts`; kedua modul server-only (`import 'server-only'`).
  - [ ] Pastikan Supabase public signup mati dan aplikasi tidak memanggil `auth.signUp()`.
  - [ ] `activateAccount(email)` hanya menerima email dari form; IP diambil oleh helper server dari request headers yang dipercaya dan divalidasi sebagai IP.
  - [ ] HMAC IP menggunakan `IP_HASH_SECRET`; jangan simpan IP mentah, jangan menerima `ipAddress` sebagai argumen action, dan jangan memakai plain SHA-256.
  - [ ] Sebelum lookup roster, periksa rate-limit aktivasi: 3 submit per email/1 jam dan 10 submit per IP/1 jam; **setiap submit dihitung**, termasuk email tidak terdaftar, gagal validasi eligibility di server, dan sukses sesuai definisi requirement.
  - [ ] Gunakan query count `select('id', { count: 'exact', head: true })`; hitung `retryAfter` dari timestamp percobaan tertua dalam sliding window, bukan nilai tetap 60 menit.
  - [ ] Catat `auth_attempts` dengan identifier email ternormalisasi, HMAC IP, attempt_type activate, success, timestamp.
  - [ ] Setelah rate check, lookup roster: email invalid domain, tidak terdaftar, disabled, verified, atau password_sent menghasilkan pesan sesuai requirements; password_sent tidak membuat password baru.
  - [ ] Pada status registered, buat password awal CSPRNG minimal 16 karakter, buat Auth user dengan `auth.admin.createUser({ email, password, email_confirm: true })`, buat profile `must_change_password=true`, ubah roster menjadi password_sent dan set expiry 7 hari.
  - [ ] Kirim password awal melalui `sendEmail` dengan purpose `password`; jangan log payload/password.
  - [ ] Bila email gagal, kompensasikan seluruh langkah: hapus Auth user/profile bila terbuat, pulihkan roster registered, dan jangan meninggalkan status setengah aktif.
  - [ ] Lindungi permintaan concurrent untuk email yang sama dengan operasi atomik/lock/status transition sehingga hanya satu akun/email yang dibuat.

  **File utama:** `src/lib/auth/activation.ts`, `src/lib/auth/rate-limit.ts`, activation Server Action, test auth.

  **Tes**
  - [ ] email bukan IPB, tidak terdaftar, disabled, verified, password_sent.
  - [ ] 3 submit/email dan 10 submit/IP terblokir dengan retryAfter yang sesuai; percobaan lama keluar dari sliding window.
  - [ ] NIM tidak relevan pada aktivasi; IP berasal dari request server, bukan client input.
  - [ ] Simulasikan kegagalan email: Auth user dan profile dihapus, roster kembali registered.
  - [ ] Dua aktivasi bersamaan menghasilkan satu user dan satu email saja.
  - [ ] Tidak ada password awal di log, metadata error, URL, atau `notification_log`.

- **Definition of Done:**
  - [ ] alur aktivasi dapat didemokan dan rollback teruji otomatis.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** S2-YAZ-1 (fungsi sendEmail untuk email aktivasi)

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S2-AFF-2` — Login, password change, logout, admin reset, bootstrap admin (🔴 Wajib)
- **PR / tanggal review:** PR-4, Selasa, 5 Januari 2027
- **Prioritas:** 🔴 Wajib
- **REQ:** 04, 05, 06, 07, 08, 09, 67, 68
- **Reviewer:** Fakhri + Irvan
- **Deskripsi pekerjaan:**

  **Login**
  - [ ] Implementasikan `loginWithNIM(nim, password)`; NIM dinormalisasi uppercase dan divalidasi server-side.
  - [ ] Periksa rate limit sebelum lookup roster; login failure dihitung 5/15 menit hanya untuk key gabungan `(NIM, HMAC(IP))`.
  - [ ] Query roster pada server; bila NIM tidak ada, catat failure dengan identifier NIM + HMAC IP dan tampilkan pesan generik.
  - [ ] Bila roster status `disabled`, tolak **sebelum** `signInWithPassword`; jangan menguji password akun disabled.
  - [ ] Ambil email IPB dari roster server-side dan panggil `signInWithPassword`; email tidak pernah dikirim ke browser.
  - [ ] Bila auth gagal, catat failure; bila sukses, reset counter hanya untuk pasangan NIM+IP tersebut.
  - [ ] Bila `must_change_password=true` dan roster `password_sent`, cek expiry; jika lewat, revoke sesi baru (`signOut(scope='global')` sesuai kontrak SDK), hapus cookie sesi, dan tolak login; bila belum lewat, set roster verified + verified_at.
  - [ ] Validasi `next`; simpan path internal di cookie HttpOnly; bila tidak valid/absent, gunakan `/today`.

  **Password wajib**
  - [ ] `changePassword(newPassword)` menerima hanya password baru; userId/email/session dibaca dari `auth.getUser()` dan profile di server.
  - [ ] Validasi panjang 8, uppercase, lowercase, digit, simbol.
  - [ ] Untuk membuktikan password baru berbeda dari password awal, gunakan Supabase client terisolasi `persistSession:false` + `autoRefreshToken:false` dan `signInWithPassword` dengan password kandidat; jika berhasil, password sama → tolak; hanya `Invalid login credentials` berarti kandidat berbeda; error lain harus menggagalkan verifikasi.
  - [ ] Setelah lolos, `auth.updateUser({ password })`, `signOut({ scope:'others' })`, update `must_change_password=false`, `password_changed_at=now()`.
  - [ ] Ambil dan validasi ulang `next` cookie setelah password berubah; redirect ke tujuan semula atau `/today`, lalu hapus cookie next.
  - [ ] Pastikan action/handler fitur menolak 403 selama flag true.

  **Logout dan reset**
  - [ ] `logout()` menjalankan `signOut({ scope:'local' })` di server, menghapus cookie auth, redirect `/login`.
  - [ ] `adminResetPassword` hanya admin; akun disabled harus ditolak; buat password acak baru, set must_change_password true, update sent/expires time, roster status password_sent, revoke seluruh sesi.
  - [ ] Jika email reset gagal, tampilkan pesan admin bahwa password lama sudah tidak berlaku dan reset harus diulang; jangan mencatat plaintext, jangan membuat status roster seolah email berhasil.

  **Admin pertama**
  - [ ] Buat `scripts/bootstrap-admin.ts` memakai prompt interaktif (bukan argumen CLI dan bukan env berisi credential); validasi NIM/email.
  - [ ] Buat Auth user `auth.admin.createUser({ email_confirm:true })`, profile `must_change_password=true`, roster password_sent, user_roles admin.
  - [ ] Kompensasi/rollback jika langkah DB gagal; jangan commit script berisi credential.
  - [ ] Jalankan provisioning untuk minimal dua akun terpisah; dokumentasikan checklist serah terima credential melalui kanal aman.

  **Tes**
  - [ ] Login unknown NIM dan password salah sama-sama menghasilkan pesan generik.
  - [ ] `disabled` tidak memanggil `signInWithPassword`.
  - [ ] kombinasi NIM+IP melewati 5 failure/15 min menolak; tidak ada counter global NIM.
  - [ ] initial password expired mencabut sesi yang baru dibuat dan menghapus cookie.
  - [ ] password kandidat sama dengan password awal ditolak; password berbeda diterima; error Auth tak terduga tidak dianggap valid.
  - [ ] `next` valid dipulihkan setelah password berubah; `//evil` dan URL absolute ditolak.
  - [ ] logout hapus sesi dan halaman berikutnya redirect login; reset mencabut semua sesi.
  - [ ] bootstrap dapat dijalankan dua kali untuk dua admin; tidak menyimpan credential di repo/seed/env example.

- **Definition of Done:**
  - [ ] semua alur auth REQ-04/05/06/07/08/67/68 berjalan dengan unit test dan E2E smoke.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`
## Sprint 3 (6–12 Jan)

### `S3-AFF-1` — Audit security, service_role allowlist, dan keputusan RLS (🔴 Wajib)
- **PR / tanggal review:** PR-5, Jumat, 8 Januari 2027
- **Prioritas:** 🔴 Wajib
- **REQ:** 17, 50, 51, 52, 65
- **Reviewer:** Fakhri + Irvan
- **Deskripsi pekerjaan:**

  - [ ] Audit semua import `createAdminClient` dan semua file yang menyentuh service_role.
  - [ ] Pastikan daftar pemanggil hanya sesuai design: `scripts/bootstrap-admin.ts`; `lib/auth/activation.ts`; `lib/auth/login.ts`; `lib/auth/rate-limit.ts`; `lib/auth/password.ts`; `lib/auth/admin.ts`; `lib/notifications/dispatcher.ts`; `lib/notifications/email.ts`; `lib/notifications/telegram.ts`; Route Handler cron/webhook hanya melalui modul yang diizinkan.
  - [ ] Pastikan setiap modul `src/lib/**` yang menggunakan admin client diawali `import 'server-only'`; tidak boleh dipakai dari middleware, Server Component umum, `lib/metrics/activity`, atau client bundle.
  - [ ] Jalankan pgTAP full matrix untuk mahasiswa, PJ course sendiri/lain, Kurator, admin, must_change_password true/false.
  - [ ] Periksa tidak ada policy `service_role` yang salah; policy pengguna `TO authenticated`; `(select auth.uid())` konsisten.
  - [ ] Review fungsi `SECURITY DEFINER` untuk `search_path=public, pg_temp`, privilege execute, schema qualification, dan tidak ada SQL injection dari argumen.
  - [ ] Review `profiles_read_own` exception, bug_reports own UID, telegram_links no write, admin task_completions read-only, dan courses/course_pj/content policies.
  - [ ] Audit CSP pada production build dan semua response; tidak ada unsafe script directives, X-XSS-Protection, atau `img-src https:` yang terlalu luas.
  - [ ] Putuskan catatan `daily_activity` insert policy tanpa password_ok sesuai design; tes tetap memastikan user ID own.
  - [ ] Buat `docs/security-audit.md` dengan temuan, severity, bukti test, remediation, dan residual risk.

- **Definition of Done:**
  - [ ] tidak ada temuan security critical/high terbuka dan reviewer Affan menyetujui seluruh guard.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S3-AFF-2` — Bugfix security, release candidate, dan checklist auth (🔴 Wajib)
- **PR / tanggal review:** PR-6, Senin, 11 Januari 2027
- **Prioritas:** 🔴 Wajib
- **REQ:** 04–09, 51, 52, 56, 64, 67, 68
- **Reviewer:** Fakhri + Irvan
- **Deskripsi pekerjaan:**

  - [ ] Perbaiki seluruh bug auth/security P0/P1 dari UAT/E2E.
  - [ ] Verifikasi login disabled-before-password, expiry revoke, next internal path, password difference check, logout, reset sessions, bootstrap admin.
  - [ ] Verifikasi service_role allowlist dan `server-only` boundaries masih lulus setelah integrasi.
  - [ ] Verifikasi CSP/header production dan origin checks; tidak ada secret di logs.
  - [ ] Verifikasi opsi/session lifetime Supabase dan catat pengamatan aktual; jangan klaim target ≥7 hari sebelum test/session configuration dipastikan.
  - [ ] Tag release candidate `v1.0.0-rc.1` atau format tag yang disepakati.
  - [ ] Siapkan `docs/release-checklist.md` untuk langkah go-live dan rollback.

- **Definition of Done:**
  - [ ] tidak ada bug auth/security Wajib terbuka; RC dapat deploy ke staging/production candidate.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

## Catatan Khusus

- Brevo: `design-v1.1.md` menetapkan Brevo API dan `BREVO_API_KEY`, sedangkan teks REQ-25 pada `requirements.md` masih menyebut SMTP/API dan `BREVO_SMTP_USER`/`BREVO_SMTP_KEY`. Rafliza + Affan perlu menyelaraskan teks requirements atau mencatat persetujuan sebelum PR email di-merge.
- Sesi Supabase: target REQ-68 minimal tujuh hari; Affan memverifikasi nilai aktual terhadap konfigurasi Auth project pada S2-AFF-2. Jangan menjanjikan durasi yang belum teruji.
- Rate limit kode Telegram: requirements menetapkan lebih dari 5 kode tidak valid dalam 10 menit, sedangkan design v1.1 menetapkan 5 percobaan per 15 menit. Rafliza + Affan menyelaraskan ambang final sebelum Telegram merge.
