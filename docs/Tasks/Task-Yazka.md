# Task — Yazka
**Peran:** CI/CD, deployment, email, dispatcher, cron, E2E, backup/monitoring

## Ringkasan
- **Jumlah PR per sprint:** Sprint 1: 2 PR; Sprint 2: 2 PR; Sprint 3: 2 PR.
- **Modul yang dimiliki:** CI/CD, deployment, email, dispatcher, cron, E2E, backup/monitoring.
- **Pasangan reviewer:** Rafliza.
- PR yang menyentuh auth/RLS/cron/service_role wajib ditambah Affan sebagai reviewer.

## Jadwal Review Meeting Saya
| Review | Tanggal | ID task saya |
|---|---|---|
| PR-1 | Jumat, 25 Desember 2026 | `S1-YAZ-1` |
| PR-2 | Selasa, 29 Desember 2026 | `S1-YAZ-2` |
| PR-3 | Jumat, 1 Januari 2027 | `S2-YAZ-1` |
| PR-4 | Selasa, 5 Januari 2027 | `S2-YAZ-2` |
| PR-5 | Jumat, 8 Januari 2027 | `S3-YAZ-1` |
| PR-6 | Senin, 11 Januari 2027 | `S3-YAZ-2` |

## Sprint 1 (23–29 Des)

### `S1-YAZ-1` — CI, CODEOWNERS, PR template, dan secret scanning (⚪ pendukung)
- **PR / tanggal review:** PR-1, Jumat, 25 Desember 2026
- **Prioritas:** ⚪ pendukung
- **REQ:** 50, 65, 69
- **Reviewer:** Rafliza + Affan
- **Deskripsi pekerjaan:**

  - [ ] Buat GitHub Actions untuk install deterministik dengan lockfile, lint, typecheck, Vitest, Supabase CLI/pgTAP job, dan build.
  - [ ] Jalankan job yang relevan untuk setiap PR dan branch utama; kegagalan harus memblokir merge.
  - [ ] Tambahkan pemeriksaan `SUPABASE_SERVICE_ROLE_KEY` tidak memakai prefix `NEXT_PUBLIC_`.
  - [ ] Tambahkan pemeriksaan graph import agar file client tidak dapat mengimpor `lib/supabase/admin` atau modul `server-only`.
  - [ ] Tambahkan `CODEOWNERS`: auth/RLS/middleware/cron/notification/service_role memerlukan Affan.
  - [ ] Tambahkan PR template: REQ terkait, test plan, bukti UI, migrasi, security checklist, risiko rollback.
  - [ ] Aktifkan secret scanning dan push protection di GitHub (konfigurasi repo dilakukan lewat UI bila API tidak tersedia).
  - [ ] Tambahkan format/lint script dan cache dependency yang aman.

  **Tes:** PR percobaan yang sengaja melanggar lint/typecheck/client import harus gagal; PR normal harus hijau.

- **Definition of Done:**
  - [ ] merge tidak dapat dilakukan saat CI gagal.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S1-YAZ-2` — Preview deploy, domain, email domain, dan cron skeleton (⚪ pendukung)
- **PR / tanggal review:** PR-2, Selasa, 29 Desember 2026
- **Prioritas:** ⚪ pendukung
- **REQ:** 25, 28, 39, 50, 59
- **Reviewer:** Rafliza
- **Deskripsi pekerjaan:**

  - [ ] Hubungkan project Vercel ke repo; buat Preview Deployment untuk PR dan Production untuk `main`.
  - [ ] Masukkan environment variable lewat Vercel env UI; `.env.example` hanya nama + placeholder.
  - [ ] Verifikasi domain Brevo SPF/DKIM dan alamat pengirim `noreply@studenthub.web.id`.
  - [ ] Buat `vercel.json` awal; jadwal final `0 0 * * *` dan fungsi reminders akan ditetapkan/ditinjau saat implementasi Sprint 2.
  - [ ] Siapkan secret names `CRON_SECRET`, `TELEGRAM_WEBHOOK_SECRET`, `IP_HASH_SECRET`; jangan membuat nilai contoh yang dapat disalahartikan sebagai credential.
  - [ ] Buat `docs/deploy.md` berisi proses preview/production, rollback, env names, dan cara memverifikasi domain.

  **Tes:** preview bisa diakses, env tidak terekspos ke client, DNS email tervalidasi.

- **Definition of Done:**
  - [ ] deployment preview berhasil dan domain/email siap dipakai pada integration test.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`
## Sprint 2 (30 Des–5 Jan)

### `S2-YAZ-1` — Email adapter Brevo/Gmail/memory dan email_log (🔴 Wajib)
- **PR / tanggal review:** PR-3, Jumat, 1 Januari 2027
- **Prioritas:** 🔴 Wajib
- **REQ:** 24, 25, 26, 60, 69
- **Reviewer:** Rafliza + Affan
- **Deskripsi pekerjaan:**

  - [ ] Implementasikan `src/lib/notifications/email.ts` sebagai server-only; definisikan `EmailPayload`, `EmailPurpose`, `EmailResult`, `EmailExecutionContext`.
  - [ ] Pastikan semua jalur email memakai adapter tunggal: password awal, reset password, reminder.
  - [ ] Implementasikan Brevo API `POST https://api.brevo.com/v3/smtp/email` dengan `BREVO_API_KEY`; parse response dan simpan provider message ID/error code yang sudah direduksi.
  - [ ] Implementasikan Gmail via `nodemailer.createTransport({ host: 'smtp.gmail.com', port: 587, secure: false, auth })`; tutup transporter setelah dipakai.
  - [ ] Perbaiki penggunaan `createTransport`, jangan memakai `createTransporter`.
  - [ ] Implementasikan `escapeHtml` untuk semua field dinamis; payload harus menyediakan `html` dan `text` plain text; jangan memasukkan Markdown mentah ke HTML email.
  - [ ] Gunakan `reserve_email_quota` dan `finish_email_log`; semua mail direkam pada `email_log`, bukan hanya reminder.
  - [ ] Batas rolling 24 jam: Brevo maksimum 300, Gmail maksimum 500; reminder memakai cap 280/480 untuk menyisakan headroom password/reset.
  - [ ] Password/reset mempunyai prioritas tertinggi; reminder ditunda jika ada email prioritas menunggu atau kuota tersisa tidak cukup.
  - [ ] Gmail maksimum 20 pengiriman per satu invocation `EmailExecutionContext`, dengan delay minimal 2 detik antar pengiriman; sisa recipient di-defer untuk invocation berikutnya.
  - [ ] Implementasikan adapter `memory` melalui dependency injection; hanya aktif pada `NODE_ENV=test`/CI dan tidak boleh membuat network request.
  - [ ] Catat `sending` sebelum request provider; update row yang sama menjadi `sent`/`failed`; `sent_at` hanya diisi jika provider sukses.
  - [ ] Error log hanya kode/status dan tidak mengandung password/token/body sensitif.

  **Tes:** Brevo success/failure, fallback Gmail, Gmail limit 20, delay, quota 300/500, reminder headroom, pending priority password, HTML injection, text/plain, adapter memory no network.

- **Definition of Done:**
  - [ ] aktivasi dan reminder memakai jalur email sama, seluruh send masuk email_log, dan CI tidak mengirim email sungguhan.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** S1-IRV-3 (async dependency; RPC kandidat reminder dan reservasi kuota email)

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S2-YAZ-2` — Dispatcher set-based, cron GET, cleanup, dan E2E smoke (🔴 Wajib)
- **PR / tanggal review:** PR-4, Selasa, 5 Januari 2027
- **Prioritas:** 🔴 Wajib
- **REQ:** 23, 24, 28, 42, 59, 69
- **Reviewer:** Rafliza + Affan
- **Deskripsi pekerjaan:**

  **Dispatcher**
  - [ ] Implementasikan `lib/notifications/dispatcher.ts` dengan `import 'server-only'`.
  - [ ] Ambil `getWibWindow()` dari helper date; hitung batas timestamptz memakai `fromZonedTime`, bukan timezone host/server.
  - [ ] Query #1 satu kali: penerima/preferences/profile/roster dan Telegram link opsional; filter `status=verified`, `is_active=true`, `must_change_password=false`.
  - [ ] Query #2 satu kali: RPC kandidat tasks + bookmarks; task ikut preferensi H-3 sampai H; bookmark scholarship/competition memakai H-3 dan H-1 tetap.
  - [ ] Query #3 satu kali: notification_log `status='sent'` untuk kandidat yang ditemukan.
  - [ ] Dilarang query berulang di dalam loop per pengguna/tugas; kelompokkan kandidat dalam memori dengan key `(user_id, channel)`.
  - [ ] Buat satu ringkasan email per pengguna per hari dan satu pesan Telegram per pengguna; item log ditulis satu per user/channel/item/kind.
  - [ ] Hanya `sent` suppress; `failed` boleh retry; `sent` tidak boleh tertimpa `failed`.
  - [ ] Idempotensi per channel, bukan hanya per user atau per hari; unique key notification_log harus dipakai.
  - [ ] Gunakan urutan `user_id` stabil, advisory lock per dispatchDate, budget internal 45 detik; berhenti aman di batas user.
  - [ ] Return `sent`, `failed`, `hasMore`, `dispatchDate`, dan `lastUserId`; invocation selanjutnya memakai tanggal sama dan cursor.
  - [ ] Pastikan email password/reset punya prioritas lebih tinggi daripada reminder; jika ada prioritas pending, reminder ditunda.

  **Cron**
  - [ ] Buat `GET /api/cron/reminders`; tidak memakai POST.
  - [ ] Bandingkan `Authorization: Bearer <CRON_SECRET>` dengan helper constant-time; secret kosong/missing ditolak 401.
  - [ ] Jalankan cleanup `auth_attempts` lebih dari 30 hari walaupun tidak ada reminder kandidat.
  - [ ] Jalankan dispatcher dan respons 200 ringkasan; unexpected failure 500 + sanitized log.
  - [ ] Tambahkan `vercel.json` jadwal sekali per hari `0 0 * * *`; tetapkan maxDuration 60 detik (route + vercel config) sesuai design; catat bahwa slot jadwal tidak menjamin eksekusi tepat menit 00.
  - [ ] Dukungan query resume opsional `date=YYYY-MM-DD` dan `afterUserId=<uuid>`; validasi format dan jangan izinkan tanggal arbitrary melewati kebijakan.

  **E2E mulai Sprint 2**
  - [ ] Pasang Playwright test harness, environment test, data fixtures dan cleanup.
  - [ ] Tambahkan minimal satu smoke E2E activate/login atau today/task sesuai integrasi yang sudah merge; jangan menunggu Sprint 3 untuk memulai harness.
  - [ ] Pastikan email adapter `memory` digunakan; CI tidak melakukan network send.

  **Tes**
  - [ ] 2x run untuk dispatchDate sama tidak mengirim duplikat sent.
  - [ ] failed dapat retry lalu menjadi sent; sent tidak pernah downgrade.
  - [ ] H-1/Hari-H lintas batas hari WIB dan H-3/H-1 bookmark benar.
  - [ ] Penerima disabled/unverified/must_change_password tidak menerima notif.
  - [ ] Eksekusi berhenti sebelum 60 detik dan resume mengirim sisa user.
  - [ ] Cron secret valid/invalid, timing-safe helper, cleanup auth_attempts.

- **Definition of Done:**
  - [ ] cron dapat dijalankan berulang tanpa email ganda dan test harness sudah digunakan oleh satu smoke test.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** S1-IRV-3 (RPC kandidat reminder dan kuota); S2-YAZ-1 (email adapter)

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`
## Sprint 3 (6–12 Jan)

### `S3-YAZ-1` — E2E penuh REQ-69 dan gate CI (🔴 Wajib)
- **PR / tanggal review:** PR-5, Jumat, 8 Januari 2027
- **Prioritas:** 🔴 Wajib
- **REQ:** 02–08, 12–20, 23–29, 51, 67–69
- **Reviewer:** Rafliza
- **Deskripsi pekerjaan:**

  - [ ] Lengkapi test `activate-login.spec.ts`: activation, repeat submit counters, login, unknown NIM generic response, disabled pre-auth rejection, initial password expiry revoke, change-password modal, next restoration.
  - [ ] Buat `session-logout.spec.ts`: session target ≥7 hari sesuai konfigurasi, logout server-side clears cookies, invalid/expired session redirects login with next.
  - [ ] Buat `today-wa.spec.ts`: deep link `src=wa`, `next` through mandatory password, data task and OG generic.
  - [ ] Buat `pj-tasks.spec.ts`: PJ own course task create/edit/delete/publish; wrong course 403; update course requires assignment in destination; links persist; complete/uncomplete idempotent.
  - [ ] Buat `cron-reminders.spec.ts`: GET secret valid/invalid, WIB edges, recipient filters, resume cursor, advisory lock behavior, only-sent suppress, failed retry, email memory adapter.
  - [ ] Buat `admin-bootstrap.spec.ts`: admin created through trusted script fixture (not `/activate`), admin role and must_change_password true.
  - [ ] Tambahkan curated content E2E bila Nice-to-have routes tersedia; source announcement optional; expired scholarship/competition shown as label only, not DB status expiry; archived hidden.
  - [ ] Pastikan CI memakai `EMAIL_PROVIDER=memory`; inspect payload HTML/text/recipient/subject without network.
  - [ ] Jalankan pgTAP dan Playwright sebagai required CI checks; block merge if failed.
  - [ ] Simpan test artifacts/logs tanpa password/token/NIM nyata.

- **Definition of Done:**
  - [ ] skenario inti REQ-69 hijau di CI dan dapat dijalankan ulang deterministik.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** S1-YAZ-1 (CI); S2-YAZ-2 (Playwright harness dan smoke E2E)

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S3-YAZ-2` — Backup, monitoring, quota ops, cron smoke, dan adapter Telegram dispatcher (🔴/🟡 Wajib / Bagus kalau ada)
- **PR / tanggal review:** PR-6, Senin, 11 Januari 2027
- **Prioritas:** 🔴/🟡 Wajib / Bagus kalau ada
- **REQ:** 23–28, 35–39, 42, 59–64
- **Reviewer:** Rafliza + Affan
- **Deskripsi pekerjaan:**

  - [ ] Buat `scripts/backup`/prosedur export database; backup disimpan pada storage organisasi terbatas, bukan repository publik.
  - [ ] Tambahkan checksum/metadata waktu backup dan verifikasi file dapat dibuka.
  - [ ] Uji restore di staging mengikuti `docs/runbook.md`; verifikasi jumlah tabel/row dan relasi penting.
  - [ ] Tentukan strategi logging/monitoring: log Vercel dulu atau Sentry bila disetujui; tetapkan owner alert dan retensi.
  - [ ] Tambahkan metrik cron last run, durasi, hasMore, sent/failed dan resume cursor; jangan log recipient/password/token.
  - [ ] Jalankan smoke test cron di production menggunakan akun uji dan validasi `email_log`, `notification_log`, quota usage.
  - [ ] Implementasikan seluruh `src/lib/notifications/telegram.ts` sebagai modul `server-only` (pemilik modul notifikasi adalah Yazka); Rafli hanya mengerjakan Route Handler `/api/telegram/webhook` dan integrasi UI admin/content.
  - [ ] Implementasikan `sendTelegram` untuk pesan ringkasan tugas dan bookmark; filter penerima hanya `verified`, `is_active=true`, `must_change_password=false`, serta `telegram_enabled=true`.
  - [ ] Terapkan idempotensi notification_log per channel/item; hanya `sent` yang suppress, `failed` boleh retry.
  - [ ] Implementasikan `escapeHtml` untuk dynamic content dan kirim Telegram dengan `parse_mode: 'HTML'`; jangan menggunakan Markdown parse mode untuk input bebas.
  - [ ] Tangani HTTP 403 dengan menonaktifkan preference Telegram untuk chat yang tidak dapat menerima pesan; tangani HTTP 429 menggunakan `parameters.retry_after` dan defer, jangan retry rapat.
  - [ ] Implementasikan parsing command `/start`, `/selesai`, `/stop` dan callback sesuai kontrak design; seluruh pemrosesan memverifikasi chat/user/account aktif.
  - [ ] `/start`: HMAC tidak digunakan untuk kode; hash SHA-256 kode sebelum RPC atomic redeem. Rate limit menggunakan tabel `telegram_link_attempts`; ambang final harus mengikuti keputusan PM/Tech Lead pada catatan §0.6.
  - [ ] `/selesai`: query incomplete task dengan `NOT EXISTS`, urut `(due_at,id)`, limit 10 dan keyset cursor; callback validasi kembali chat_id, status akun, task published, lalu upsert completion idempoten.
  - [ ] `/stop`: upsert `notification_preferences.telegram_enabled=false`; kirim pesan konfirmasi.
  - [ ] Pastikan email password/reset tetap prioritas di atas reminder; Gmail cap per invocation dan quota 24 jam tetap berlaku.
  - [ ] Tulis prosedur cek free tier Supabase/Vercel bulanan dan threshold perhatian 80%.

- **Definition of Done:**
  - [ ] backup dapat dipulihkan di staging, cron terpantau, dan adapter Telegram bisa digunakan oleh webhook/dispatcher.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** S3-IRV-2 (RPC penukaran kode Telegram); S2-YAZ-2 (fondasi dispatcher/cron).

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

## Sebelum Kickoff (Sprint 0)

### `S0-YAZ-1` — Akun layanan dan environment awal
**Pemilik:** Yazka · **Pendukung:** Rafliza · **REQ:** 25, 28, 39, 50, 59.

- [x] Buat project Supabase; matikan **Allow new users to sign up** sebelum aplikasi digunakan.
- [ ] Buat project Vercel dan hubungkan repo.
- [x] Pastikan akses DNS/domain `studenthub.web.id` berada pada minimal dua pengurus.
- [x] Siapkan akun Gmail organisasi dengan 2FA dan app password; simpan hanya pada secret manager/Vercel env.
- [x] Siapkan akun Brevo dan verifikasi domain dengan SPF/DKIM (serta DMARC bila tersedia/ditetapkan).
- [ ] Buat bot Telegram melalui BotFather dan simpan token secara privat; nonaktifkan kemampuan bot bergabung ke grup bila sesuai konfigurasi yang diputuskan.
- [x] Jangan memasukkan nilai secret ke `.env.example`, dokumentasi, issue, screenshot, atau chat.

**Bukti selesai:** checklist akses dan nama environment tersedia; tidak ada secret tertulis di repo.

---

## Catatan Khusus

- Brevo: implementasi email mengikuti design v1.1 (Brevo API dengan `BREVO_API_KEY`), tetapi requirements masih memuat nama variabel SMTP/API yang berbeda. Rafliza + Affan perlu menyelaraskan kontrak sebelum PR S2-YAZ-1 di-merge.
- Jadwal cron Hobby `0 0 * * *` adalah slot 00:00 UTC / 07:00 WIB, bukan jaminan eksekusi tepat pukul 07:00. Gunakan tanggal kalender WIB, idempotensi, dan resume.
- Pemilihan logging/monitoring menjadi keputusan Yazka di S3-YAZ-2; pilihan belum diputuskan dalam source.
- Sumber pemicu tambahan bila cron perlu dilanjutkan setelah satu execution harus diputuskan bersama Affan + Yazka sebelum go-live; jangan menambah jadwal melebihi batas Hobby tanpa persetujuan.
