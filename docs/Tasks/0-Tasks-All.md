# StudentHub — Rencana Task (tasks.md) v1.0

Kickoff Rab 23 Des 2026 · Rilis Sel 12 Jan 2027 (buffer s.d. 26 Jan) · Sumber: `requirements.md` v1.1, `design.md` (revisi Kiro), PRD Technical v2.4.

> **Tanggal review dan sprint di folder ini sudah direvisi.** Jadwal yang berlaku, serta usulan target rilis baru, ada di [Kalender Review Meeting](../review-meetings.md). Nomor PR tiap task tidak berubah.

## 0. Aturan Main

- **ID task:** `S{sprint berapa}-{INISIAL}-{nomor}`, mis. `S2-AFF-3`. Satu task = satu PR. Nama branch = `s2-aff-3-activation-lib`.
- **Inisial:** AFF Affan · IRV Irvan · AZZ Azzam · RAS Rasya · FAK Fakhri · YAZ Yazka · RAF Rafli · RFZ Rafliza.
- **Tiap orang 2 PR per sprint** (satu per review meeting). PR ≤ ~400 baris (migrasi SQL dan file generated tidak dihitung). PR lebih besar harus dipecah.
- **Reviewer** mengikuti pasangan: Azzam↔Irvan, Rasya↔Rafli, Fakhri↔Affan, Yazka↔Rafliza. PR yang menyentuh **auth / RLS / cron / service_role** wajib ditambah Affan sebagai reviewer (CODEOWNERS). PR Affan sendiri direview Fakhri + Irvan.
- **Prioritas:** 🔴 Wajib (kriteria rilis) · 🟡 Bagus kalau ada (tidak menahan rilis) · ⚪ pendukung.
- **Definition of Done** setiap PR: CI hijau (lint, typecheck, vitest, pgTAP bila menyentuh DB, build) · tes untuk logika baru · tidak ada secret / data asli di repo · direview pasangan · REQ yang tercantum terpenuhi · bisa didemokan di review meeting.
- **Jadwal review meeting:** PR-1 Jum 25 Des · PR-2 Sel 29 Des · PR-3 Jum 1 Jan · PR-4 Sel 5 Jan · **PR-5 Jum 8 Jan (go/no-go #1, code freeze Wajib)** · PR-6 Sen 11 Jan · Demo/Rilis Sel 12 Jan.
- **Lintas-sprint:** PR yang belum lolos review tidak dihitung "selesai"; kalau PR-n molor, PR-(n+1) tetap jalan dari branch terpisah, jangan menumpuk.

Catatan kecil

| # | Catatan | Ditangani di |
|---|---|---|
| C1 | `style-src 'self' 'nonce-…'` berpotensi merusak komponen shadcn/Radix yang memakai atribut `style=""` (nonce tidak mencakup atribut style). Perlu spike: uji, bila perlu tambah `style-src-attr 'unsafe-inline'` (script-src tetap ketat). | `S1-AZZ-1` + `S2-IRV-3` |
| C2 | REQ-25 menyebut `BREVO_SMTP_*`, design memakai **Brevo API** (`BREVO_API_KEY`). Sudah saya samakan di `requirements.md` (REQ-25 → API + `BREVO_API_KEY`). | selesai |
| C3 | Telegram butuh **dua bagian**: adapter kirim/dispatcher channel dan webhook/`/selesai`. Saya pecah: webhook + perintah + RPC redeem ke Rafli, hook channel di dispatcher ke Yazka. | `S3-RAF-2`, `S3-YAZ-2` |
| C4 | Design menulis "E2E awal di Sprint 2", tetapi fitur baru terintegrasi ±5 Jan. Realistisnya: **harness + smoke E2E di S2, skenario penuh REQ-69 di S3.** | `S2-YAZ-2`, `S3-YAZ-1` |
| C5 | `daily_activity` insert tidak memanggil `password_ok()` (disengaja agar ringan). Terima, atau tambahkan bila Tech Lead ingin konsisten. | keputusan Affan di `S3-AFF-1` |
| C6 | Asumsi 11–13 (jendela "Terlambat" 7 hari, lampiran hanya tautan, Telegram otomatis aktif setelah link) **belum dikonfirmasi PM**. Tolong konfirmasi sebelum 23 Des. | Rafliza |
| C7 | Keputusan terbuka: layanan logging (Yazka, usul: log Vercel dulu, Sentry bila sempat), durasi sesi Supabase free tier (Affan cek di S2), daftar PJ semester 2 dan 2 kurator (Rafliza). | S2/S3 |

## 2. Sebelum Kickoff (Rafliza + Yazka, 20–22 Des) — "Sprint 0"

Bukan PR, tetapi menahan S1 kalau terlewat:

- [ ] Rafliza: buat repo publik + branch protection (PR wajib, 1 approval + CODEOWNERS, CI wajib hijau); aktifkan secret scanning + push protection; undang 8 anggota.
- [ ] Rafliza: buat project board (kolom Backlog / In progress / In review / Done) dan impor semua task di dokumen ini sebagai issue.
- [ ] Rafliza: buat akun Gmail organisasi (2FA + app password, **disimpan hanya di Vercel env**), akun Brevo, bot Telegram via BotFather (`/setjoingroups` → Disable). Kredensial tidak ditulis di chat/repo.
- [ ] Yazka: buat project Supabase (matikan *Allow new users to sign up*), project Vercel, dan sambungkan ke repo. Pastikan pemilik akses DNS `studenthub.web.id` diketahui (informasi ini tidak dicatat di repo).
- [ ] Rafliza: kumpulkan data roster asli (disimpan di luar repo), daftar PJ semester 2, 2 nama kurator.

## 3. Ringkasan Beban

| Anggota | S1 | S2 | S3 | Total PR |
|---|---|---|---|---|
| Affan (Tech Lead) | 2 | 2 | 2 | 6 + review auth/RLS/cron |
| Irvan (DB/RLS/middleware) | 2 (+1 async) | 2 | 2 | 7 |
| Azzam (frontend) | 2 | 2 | 2 | 6 |
| Rasya (frontend) | 2 | 2 | 2 | 6 |
| Fakhri (frontend) | 2 | 2 | 2 | 6 |
| Yazka (devops/notifikasi) | 2 | 2 | 2 | 6 |
| Rafli (admin/Kurator/Telegram) | 2 | 2 | 2 | 6 |
| Rafliza (PM/docs/UAT) | 2 | 2 | 2 | 6 |

Titik kritis: **Affan** (auth + review) dan **Irvan** (schema → RLS → middleware). Bila salah satu tertinggal, pangkas dari 🟡 dulu.

---

## 4. SPRINT 1 — Fondasi (23–29 Des)

Tujuan: repo + CI, schema + RLS terpasang, UI kit dan layout, mock UI siap. **Exit S1:** `main` bisa di-deploy ke Vercel, migrasi jalan dari nol, pgTAP berjalan di CI.

### PR-1 — Jum 25 Des (PR kecil: 2 hari kerja)

| ID | Pemilik | Task | REQ | DoD | Reviewer |
|---|---|---|---|---|---|
| `S1-AFF-1` 🔴 | Affan | Scaffold Next.js App Router + TS strict; struktur folder sesuai design §2; `lib/supabase/{client,server,admin}.ts` (admin: `server-only`); `lib/env.ts` validasi env (zod); aturan ESLint boundary: `service_role`/admin client hanya dari allowlist | 50, 65 | `pnpm build` hijau; ESLint gagal bila `admin.ts` diimpor dari komponen klien | Fakhri |
| `S1-IRV-1` 🔴 | Irvan | Migrasi `roster_profiles`, `courses_tasks`, `content`, `notifications` (tabel, enum, constraint NIM `^[A-Z][0-9]{10}$`, index, trigger profil + preferensi); seed fiktif `J0404269001–10` | 01, 10–12, 15, 23, 24, 29, 32–35, 43, 60 | `supabase db reset` mulus; nama file 14 digit; seed tanpa data asli | Azzam + Affan |
| `S1-AZZ-1` 🔴 | Azzam | Tailwind + shadcn/ui (Button, Input, Label, Dialog, Toast, Card, Table, Badge, Skeleton), token tema, tipografi; **spike CSP**: pastikan komponen Radix tetap jalan dengan nonce (catatan C1) | 19, 52, 57 | Halaman `/_ui` (dev-only) menampilkan semua komponen; catatan hasil spike di PR | Irvan |
| `S1-RAS-1` 🔴 | Rasya | `TaskCard`, `TaskGroup` (Hari Ini / Besok / Terlambat), tombol Tandai Selesai (state loading/selesai) dengan data fixture; mobile-first (≥360 px) | 15, 16, 18, 19 | Tampil benar di 360/768/1280 px; tes komponen dasar | Rafli |
| `S1-FAK-1` 🔴 | Fakhri | Route groups `(public)`, `(auth)`, `(app)`; layout terproteksi yang membaca profil + peran (stub); halaman error/not-found/loading; redirect `/` | 04, 06, 20 | Navigasi antar route group jalan; layout membaca `must_change_password` dari stub | Affan |
| `S1-YAZ-1` ⚪ | Yazka | GitHub Actions: lint, typecheck, vitest, build; `.env.example` (placeholder saja); `CODEOWNERS` (auth/RLS/cron → Affan); PR template; cek CI: gagal bila `SUPABASE_SERVICE_ROLE_KEY` berprefiks `NEXT_PUBLIC_` | 50, 65, 69 | PR dummy memicu CI; push protection aktif | Rafliza + Affan |
| `S1-RAF-1` 🔴 | Rafli | UI mock `/admin/roster`: tabel roster, badge status, form tambah, **pratinjau impor CSV** dengan validasi NIM/email IPB di sisi klien (data fixture) | 01, 07, 08 | Impor CSV contoh menampilkan baris valid/tidak valid | Rasya |
| `S1-RFZ-1` ⚪ | Rafliza | `README`, `CONTRIBUTING` (branch, PR, pasangan reviewer), folder `docs/` (PRD, requirements, design — tanpa data sensitif), issue template, tabel jadwal review | 66 | Anggota baru bisa clone dan menjalankan lokal hanya dari README | Yazka |

### PR-2 — Sel 29 Des

| ID | Pemilik | Task | REQ | DoD | Reviewer |
|---|---|---|---|---|---|
| `S1-AFF-2` 🔴 | Affan | `lib/validators` (zod: NIM, email IPB, password sesuai aturan), `lib/utils/date.ts` (`getWibWindow`, `fromZonedTime`), util HMAC hash IP; unit test | 02, 04, 06, 09, 23 | Vitest hijau termasuk kasus lintas tengah malam WIB | Fakhri + Irvan |
| `S1-IRV-2` 🔴 | Irvan | Migrasi `rls_functions` (`has_role`, `is_admin`, `can_manage_content`, `password_ok`, `is_pj_for_course`, `admin_weekly_active_users`) dan `rls_policies` seluruh tabel; **pgTAP**: mahasiswa/PJ/kurator/admin vs tabel kunci; job pgTAP di CI | 06, 11, 13, 17, 30, 51 | `search_path` tertata di semua fungsi `SECURITY DEFINER`; negatif-tes: mahasiswa tidak bisa baca draft, PJ tidak bisa tulis matkul lain, kurator tidak bisa baca roster | Azzam + **Affan** |
| `S1-IRV-3` 🔴 (async, merge sebelum 31 Des) | Irvan | Migrasi RPC `get_reminder_candidates`, `reserve_email_quota`, `finish_email_log` (advisory lock, rolling 24 jam) + pgTAP | 23, 24, 26, 42, 60 | Dibutuhkan Yazka di S2; tes kuota 280/300 | Yazka + **Affan** |
| `S1-AZZ-2` 🔴 | Azzam | App shell: sidebar/top bar dan bottom nav mobile, menu per peran (mahasiswa/PJ/kurator/admin), komponen `PageHeader`, `EmptyState` | 19, 57 | Menu berubah sesuai peran fixture; keyboard navigable | Irvan |
| `S1-RAS-2` 🔴 | Rasya | Halaman `/tasks` (mock): filter mata kuliah/status, daftar dengan `TaskCard`, loading + empty state | 15, 18, 19 | Terhubung ke fixture; siap diganti query DB | Rafli |
| `S1-FAK-2` 🔴 | Fakhri | UI `/activate` dan `/login` dengan validasi klien (zod), pesan error + `retryAfter`, aksesibilitas formulir; action masih stub | 02, 03, 04, 05 | Semua state (error, loading, rate-limited) bisa ditampilkan | Affan |
| `S1-YAZ-2` ⚪ | Yazka | Deploy Vercel + domain `studenthub.web.id`; env di Vercel; verifikasi Brevo SPF/DKIM (+DMARC); `vercel.json` kerangka; `docs/deploy.md` (tanpa secret) | 25, 28, 59 | Preview + production terdeploy; email uji dari `noreply@studenthub.web.id` lolos SPF/DKIM | Rafliza |
| `S1-RAF-2` 🔴 | Rafli | UI mock `/admin/courses` dan penugasan PJ (`/admin/roles`) | 10, 11, 44 | Form tambah matkul + pilih PJ dengan fixture | Rasya |
| `S1-RFZ-2` ⚪ | Rafliza | `docs/uat-plan.md` (skenario per grup Wajib), teks microcopy bahasa Indonesia (pesan error auth, judul email aktivasi/pengingat), template data CSV fiktif | 69 | Skenario UAT mencakup 5 grup Wajib | Yazka |

---

## 5. SPRINT 2 — Fitur Wajib (30 Des–5 Jan)

Tujuan: seluruh 5 grup Wajib berjalan end-to-end di staging. **Exit S2:** alur aktivasi → login → ganti password → lihat tugas hari ini → tandai selesai → email pengingat berjalan; PJ bisa input tugas.

### PR-3 — Jum 1 Jan

| ID | Pemilik | Task | REQ | DoD | Reviewer |
|---|---|---|---|---|---|
| `S2-AFF-1` 🔴 | Affan | `lib/auth` aktivasi: cek roster, `auth.admin.createUser`, password acak sekali kirim (hanya hash), berlaku 7 hari, rate limit 3/jam per email + 10/jam per IP (tiap submit dihitung), `auth_attempts`; Server Action `activate` | 02, 03, 09 | Tes: roster tidak ada, email tidak cocok, limit, kirim ulang tidak mengungkap password lama | Fakhri + Irvan |
| `S2-IRV-1` 🔴 | Irvan | Middleware: refresh cookie, `getUser()`, redirect `must_change_password`, guard peran `/admin /pj /curator`, simpan `next`; header keamanan + CSP nonce (hasil spike C1) | 06, 20, 52, 56, 68 | Tes: user tanpa ganti password tidak bisa buka `/today`; `next` pulih setelah login; tidak ada `unsafe-inline` di script-src | Azzam + **Affan** |
| `S2-AZZ-1` 🔴 | Azzam | `/today` terhubung DB: query tugas belum selesai 3 hari, Tandai Selesai (Server Action), `?src=wa`, metadata OG, `recordActivity` dipanggil sekali per hari | 16, 18, 19, 20, 22, 29 | Tampil benar di ponsel; Terlambat 7 hari (asumsi 11); RLS menolak tugas draft | Irvan |
| `S2-RAS-1` 🔴 | Rasya | `/tasks` terhubung DB + `lib/tasks` (query publikasi, filter, completion); ganti fixture | 15, 16, 17, 18 | Mahasiswa A tidak bisa melihat/menandai completion mahasiswa B (tes) | Rafli |
| `S2-FAK-1` 🔴 | Fakhri | `/activate` terhubung action Affan + `ModalChangePassword` (tidak bisa ditutup, indikator aturan password, pesan server-side) | 02, 06, 09 | Modal muncul otomatis saat `must_change_password`; tidak bisa dilewati via URL | Affan |
| `S2-YAZ-1` 🔴 | Yazka | `lib/notifications/email.ts`: `sendEmail` (Brevo API → Gmail fallback), `memory` adapter untuk test, kuota via RPC, cap Gmail 20/eksekusi, jeda 2 dtk, escape HTML + text/plain, prioritas email password/reset | 24, 25, 26, 60 | Tes: kuota habis, fallback, prioritas; **tidak ada network call di CI** | Rafliza + **Affan** |
| `S2-RAF-1` 🔴 | Rafli | `/admin/roster` terhubung DB: impor CSV (normalisasi huruf besar, validasi, dedupe), daftar + filter status, nonaktifkan akun (simpan `status_before_disabled`) | 01, 08, 54 | Impor 140 baris < 5 detik; data asli tidak masuk repo | Rasya + **Affan** |
| `S2-RFZ-1` ⚪ | Rafliza | `lib/copy/id.ts` (string pesan/email dari `docs/copy`), isi daftar PJ semester 2 + kurator ke data kerja (di luar repo), jadwal piket rekap WA | 21, 69 | Yazka/Fakhri memakai copy tanpa mengubah logika | Yazka |

### PR-4 — Sel 5 Jan

| ID | Pemilik | Task | REQ | DoD | Reviewer |
|---|---|---|---|---|---|
| `S2-AFF-2` 🔴 | Affan | `login` (NIM+password, limit 5 gagal/15 menit per NIM+IP, tanpa lock per NIM), `changePassword` (aturan + beda dari default, cabut flag), `logout`, reset password admin (`adminResetPassword`), `scripts/bootstrap-admin.ts` (min 2 admin); cek durasi sesi Supabase | 04, 05, 06, 07, 67, 68 | Tes batas limit; reset memaksa ganti password; bootstrap idempoten | Fakhri + Irvan |
| `S2-IRV-2` 🔴 | Irvan | `lib/metrics/activity` (`recordActivity` upsert tanpa duplikat), uji RPC `admin_weekly_active_users` pada data 140 baris, `EXPLAIN` index kandidat reminder, perbaikan RLS dari hasil integrasi | 29, 30, 51 | Query kandidat < 1 dtk untuk 140 user × tugas uji | Azzam + **Affan** |
| `S2-AZZ-2` 🔴 | Azzam | `TaskForm` PJ-Matkul (buat/ubah/hapus, tautan lampiran, Markdown + pratinjau tersanitasi) dan `/pj/digest` (`generateWADigest` per tanggal, tombol salin, 3 hari ke depan, tautan `?src=wa`) | 12, 13, 21 | Digest ≤ 1500 karakter dipotong rapi; PJ hanya melihat mata kuliah miliknya | Irvan |
| `S2-RAS-2` 🔴 | Rasya | `/admin/metrics`: kartu WAU (RPC), tren 4 minggu, kuota email Brevo/Gmail dari `email_log`, status cron terakhir | 26, 30, 31, 61 | Angka cocok dengan data uji manual | Rafli |
| `S2-FAK-2` 🔴 | Fakhri | `/login` terhubung action Affan + `next` + tombol logout + penanganan sesi kedaluwarsa | 04, 20, 68 | `next` dipulihkan; logout menghapus sesi di semua tab | Affan |
| `S2-YAZ-2` 🔴 | Yazka | `lib/notifications/dispatcher.ts` (3 query set-based, grup per user+channel, hanya `sent` menekan kirim, retry `failed`, deadline 45 dtk + resume, advisory lock) + `GET /api/cron/reminders` (CRON_SECRET constant-time) + cron di `vercel.json` + hapus `auth_attempts` > 30 hari; **harness Playwright + 1 smoke E2E** | 23, 24, 28, 59, 69 | Jalankan 2× di hari yang sama → email tidak dobel; uji 140 penerima dalam batas waktu | Rafliza + **Affan** |
| `S2-RAF-2` 🔴 | Rafli | Server action tugas untuk admin (`/admin/tasks`), `/admin/courses` + penugasan PJ (`course_pj`) terhubung DB, aksi Reset Password (memakai `adminResetPassword`) | 07, 10, 11, 14 | Admin bisa input tugas atas nama matkul tanpa PJ (kasus semester 2) | Rasya + **Affan** |
| `S2-RFZ-2` ⚪ | Rafliza | UAT skrip v1 + **skenario E2E** (Gherkin/doc) untuk activate-login, PJ task, today; uji manual staging oleh PM, catat bug di issue | 69 | Daftar bug terprioritas sebelum PR-5 | Yazka |

**Exit S2 (Sel 5 Jan):** semua 🔴 sprint 2 ter-merge ke `main`, staging berfungsi.

---

## 6. SPRINT 3 — Hardening + Bagus Kalau Ada (6–12 Jan)

Tujuan: Wajib stabil dan teruji; 🟡 dikerjakan hanya bila Wajib aman. **PR-5 (Jum 8 Jan) = go/no-go #1 + code freeze Wajib.** Setelah itu hanya bugfix.

### PR-5 — Jum 8 Jan

| ID | Pemilik | Task | REQ | DoD | Reviewer |
|---|---|---|---|---|---|
| `S3-AFF-1` 🔴 | Affan | **Audit RLS + keamanan**: daftar semua pemanggil `service_role`, uji akses lintas peran, cek CSP di production build, keputusan C5, perbaikan temuan | 17, 50, 51, 52, 65 | Laporan audit (`docs/security-audit.md`) tanpa temuan kritis terbuka | Fakhri + Irvan |
| `S3-IRV-1` 🔴 | Irvan | Skrip migrasi production + impor roster asli (via panel admin, **bukan** repo), uji restore, `search_path` sweep, index tambahan hasil beban | 01, 54, 62 | Dry-run di staging dengan data fiktif 140 baris | Azzam + **Affan** |
| `S3-AZZ-1` 🟡 | Azzam | UI `/curator/*` (editor pengumuman, beasiswa, lomba, info akademik/FAQ + status draft/published/archived, pratinjau Markdown) | 32, 34 | Kurator tidak melihat menu admin; semua teks tersanitasi | Irvan |
| `S3-RAS-1` 🔴 | Rasya | Audit mobile + aksesibilitas halaman Wajib (kontras, fokus, label, 360 px, Chrome/Safari/Firefox), perbaikan | 19, 57, 58 | Checklist QA terlampir; tidak ada scroll horizontal | Rafli |
| `S3-FAK-1` 🔴 | Fakhri | `/settings/notifications`: toggle email + offset pengingat (H-3 s.d. Hari-H) terhubung DB | 27 | Pengaturan tersimpan dan terbaca dispatcher | Affan |
| `S3-YAZ-1` 🔴 | Yazka | **E2E penuh REQ-69**: activate-login, ganti password paksa, PJ tugas, today, bootstrap admin, logout/`next`, email adapter `memory`; jadikan gate CI | 67, 68, 69 | Seluruh E2E hijau di CI | Rafliza |
| `S3-RAF-1` 🟡 | Rafli | Server action `/curator/*` (CRUD konten + validasi + `can_manage_content`), halaman daftar publik `/announcements /scholarships /competitions /info /faq` bersama Azzam | 32, 33, 34 | Kurator CRUD berhasil, mahasiswa hanya lihat published | Rasya + **Affan** |
| `S3-RFZ-1` ⚪ | Rafliza | **UAT penuh** di staging dengan 5–8 mahasiswa sukarelawan + laporan; materi pelatihan PJ-Matkul (`docs/pj-guide.md`) | 69 | `docs/uat-report.md` memuat hasil per grup Wajib | Yazka |

**Go/No-Go #1 (Jum 8 Jan)** — GO bila **semua** terpenuhi: 5 grup Wajib lolos UAT · E2E + pgTAP hijau · tidak ada bug kritis/keamanan terbuka · email aktivasi + pengingat terkirim dari domain sendiri · kuota email aman. Bila tidak: rilis geser ke **19 Jan** (cek ulang 15 Jan), batas keras **26 Jan**.

### PR-6 — Sen 11 Jan (bugfix + 🟡 tersisa; tidak ada fitur Wajib baru)

| ID | Pemilik | Task | REQ | DoD | Reviewer |
|---|---|---|---|---|---|
| `S3-AFF-2` 🔴 | Affan | Perbaikan bug hasil UAT/E2E, release candidate `v1.0.0`, `docs/release-checklist.md` | 56, 59, 64 | Tag RC; semua bug 🔴 tertutup | Fakhri + Irvan |
| `S3-IRV-2` 🔴 | Irvan | Migrasi production dijalankan (setelah GO), verifikasi RLS di production, pastikan 2 admin ada | 51, 62, 67 | Checklist pasca-migrasi terisi | Azzam + **Affan** |
| `S3-AZZ-2` 🟡 | Azzam | Perapian UI Kurator + halaman publik konten, loading/empty state, a11y | 33, 57 | Tidak ada regresi pada halaman Wajib | Irvan |
| `S3-RAS-2` 🟡 | Rasya | `/calendar` (tugas + deadline lomba/beasiswa) | 40 | Tampil benar di ponsel | Rafli |
| `S3-FAK-2` 🟡 | Fakhri | `TelegramLink` (buat kode tautan, status koneksi) + `/bookmarks` + tombol bookmark | 35, 41 | Kode kedaluwarsa dan terpakai ditangani | Affan |
| `S3-YAZ-2` 🔴/🟡 | Yazka | Backup terjadwal (`scripts/backup`) + dokumentasi restore; keputusan logging/monitoring; smoke test cron di production; hook channel Telegram di dispatcher (🟡) | 42, 59, 62 | Backup dapat dipulihkan di staging; cron production terpantau | Rafliza + **Affan** |
| `S3-RAF-2` 🟡 | Rafli | `lib/notifications/telegram.ts` + `POST /api/telegram/webhook` (secret_token, dedupe `update_id`), `/start <kode>`, `/selesai` (inline button, keyset), `/stop`; RPC atomik `redeem_telegram_link_code` | 35–39 | Update ganda tidak menimbulkan efek ganda; webhook tahan input tak valid | Rasya + **Affan** |
| `S3-RFZ-2` ⚪ | Rafliza | `docs/runbook.md` (CodeForge) bersama Yazka, panduan pengguna, catatan rilis, bahan demo 12 Jan; jadwal bulan maintenance | 63, 66 | Anggota CodeForge baru bisa menjalankan rutinitas dari runbook | Yazka |

> Bila waktu tidak cukup: urutan pemangkasan 🟡 → `S3-RAF-2` (Telegram) → `S3-FAK-2` → `S3-RAS-2` → sisanya. Wajib tidak boleh dipangkas.

---

## 7. Rilis — Sel 12 Jan

- Pagi: smoke test production (aktivasi 1 akun uji, login, ganti password, `/today`, kirim 1 email pengingat), cek `/admin/metrics`.
- Demo kepada angkatan/prodi; Rafliza membagikan tautan `https://studenthub.web.id/today?src=wa` ke grup WA.
- Pekan pertama: PJ-Matkul dilatih, pantau WAU (target ≥ 40% dari roster non-disabled ≈ 140), kuota email, dan bug masuk.

## 8. Peta Kepemilikan Modul (referensi cepat)

| Modul | Pemilik | Reviewer wajib |
|---|---|---|
| `lib/supabase`, `lib/auth`, `lib/validators` | Affan | Fakhri + Irvan |
| `supabase/migrations`, RLS, pgTAP, `middleware.ts`, `lib/metrics` | Irvan | Azzam + Affan |
| `lib/notifications` (email, dispatcher), cron, CI, deploy | Yazka | Rafliza + Affan |
| `lib/notifications/telegram`, `/admin/*`, `/curator/*` | Rafli | Rasya + Affan |
| `/today`, `/tasks`, `/pj/*`, UI kit | Azzam, Rasya | Irvan, Rafli |
| `/activate`, `/login`, modal, `/settings` | Fakhri | Affan |
| `docs/`, UAT, copy, runbook | Rafliza | Yazka |
