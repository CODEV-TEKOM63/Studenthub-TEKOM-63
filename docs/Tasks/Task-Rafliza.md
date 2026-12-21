# Task — Rafliza
**Peran:** PM, UAT, copy, dokumentasi, koordinasi data dan rilis

## Ringkasan
- **Jumlah PR per sprint:** Sprint 1: 2 PR; Sprint 2: 2 PR; Sprint 3: 2 PR.
- **Modul yang dimiliki:** PM, UAT, copy, dokumentasi, koordinasi data dan rilis.
- **Pasangan reviewer:** Yazka.
- PR yang menyentuh auth/RLS/cron/service_role wajib ditambah Affan sebagai reviewer.

## Jadwal Review Meeting Saya
| Review | Tanggal | ID task saya |
|---|---|---|
| PR-1 | Jumat, 25 Desember 2026 | `S1-RFZ-1` |
| PR-2 | Selasa, 29 Desember 2026 | `S1-RFZ-2` |
| PR-3 | Jumat, 1 Januari 2027 | `S2-RFZ-1` |
| PR-4 | Selasa, 5 Januari 2027 | `S2-RFZ-2` |
| PR-5 | Jumat, 8 Januari 2027 | `S3-RFZ-1` |
| PR-6 | Senin, 11 Januari 2027 | `S3-RFZ-2` |

## Sprint 1 (23–29 Des)

### `S1-RFZ-1` — Dokumentasi kolaborasi dan struktur docs (⚪ pendukung)
- **PR / tanggal review:** PR-1, Jumat, 25 Desember 2026
- **Prioritas:** ⚪ pendukung
- **REQ:** 65, 66
- **Reviewer:** Yazka
- **Deskripsi pekerjaan:**

  - [ ] Buat README setup lokal: Node/package manager, Supabase local, `.env.local`, command dev/test/build.
  - [ ] Buat CONTRIBUTING: branch, conventional commit, PR, pasangan review, aturan file sensitif.
  - [ ] Tambahkan dokumen `docs/requirements.md` dan `docs/design-v1.1.md` yang disetujui; jangan menyertakan data personal.
  - [ ] Tambahkan issue/PR templates dan kalender review meeting.
  - [ ] Tambahkan catatan “tidak ada upload file/Storage pada rilis 1”.

  **Tes:** anggota baru mengikuti README dari clone bersih sampai aplikasi lokal menyala.

- **Definition of Done:**
  - [ ] setup tidak memerlukan instruksi lisan yang belum terdokumentasi.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S1-RFZ-2` — UAT plan dan copy awal (⚪ pendukung)
- **PR / tanggal review:** PR-2, Selasa, 29 Desember 2026
- **Prioritas:** ⚪ pendukung
- **REQ:** 21, 50, 66, 69
- **Reviewer:** Yazka
- **Deskripsi pekerjaan:**

  - [ ] Buat `docs/uat-plan.md` untuk 5 grup Wajib: akun/login, tugas/PJ, `/today`, pengingat, metrik/operasional.
  - [ ] Definisikan data akun uji fiktif dan role fixture; jangan gunakan NIM mahasiswa nyata dalam screenshot atau test.
  - [ ] Tulis copy Bahasa Indonesia untuk pesan login generik, aktivasi, rate limit, password expired, password rule, tugas tersimpan, email pengingat.
  - [ ] Tulis skenario manual untuk test import CSV, error email, cron resume, dan reset/disable account.

- **Definition of Done:**
  - [ ] UAT bisa dijalankan oleh tester tanpa menebak expected result.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`
## Sprint 2 (30 Des–5 Jan)

### `S2-RFZ-1` — Copy final auth/email dan daftar operasional (⚪ pendukung)
- **PR / tanggal review:** PR-3, Jumat, 1 Januari 2027
- **Prioritas:** ⚪ pendukung
- **REQ:** 21, 25, 66, 69
- **Reviewer:** Yazka
- **Deskripsi pekerjaan:**

  - [ ] Finalisasi microcopy untuk activation, login, retryAfter, expired password, reset, disable, password rule, `/today`, task saved.
  - [ ] Finalisasi subject/body email password awal dan reminder; pastikan body memuat petunjuk `/login`, tidak ada URL auto-login, tidak ada password di query string.
  - [ ] Kumpulkan PJ semester 2, dua Kurator, petugas rekap WA, dan dua admin awal secara privat.
  - [ ] Sediakan string dalam `src/lib/copy/id.ts` atau lokasi konsisten agar UI tidak menyalin literal pesan di banyak file.

- **Definition of Done:**
  - [ ] Fakhri/Yazka menggunakan satu sumber copy dan PM mengonfirmasi kontennya.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S2-RFZ-2` — UAT Sprint 2 dan E2E scenario outline (⚪ pendukung)
- **PR / tanggal review:** PR-4, Selasa, 5 Januari 2027
- **Prioritas:** ⚪ pendukung
- **REQ:** 12, 20, 21, 23, 69
- **Reviewer:** Yazka
- **Deskripsi pekerjaan:**

  - [ ] Perbarui UAT script berdasarkan alur aktual staging (bukan hanya mock): activation, login, password change, logout, PJ task, `/today`, task completion, digest WA, reminder.
  - [ ] Tulis skenario Gherkin/Markdown untuk `next` valid/invalid, disabled account, expired password awal, role guard, course unauthorized, email fail rollback.
  - [ ] Jalankan tes manual dengan akun fiktif dan satu penguji PJ; catat waktu input tugas dari form buka sampai save (target ≤30 detik).
  - [ ] Catat bug dengan severity blocker/critical/major/minor, expected vs actual, langkah reproduce, browser/perangkat.
  - [ ] Triage bug bersama Affan dan pemilik modul sebelum PR-5.

- **Definition of Done:**
  - [ ] daftar bug terurut tersedia sebelum code freeze Wajib.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`
## Sprint 3 (6–12 Jan)

### `S3-RFZ-1` — UAT lengkap staging dan pelatihan PJ (⚪ pendukung)
- **PR / tanggal review:** PR-5, Jumat, 8 Januari 2027
- **Prioritas:** ⚪ pendukung
- **REQ:** 12, 21, 55–58, 63, 69
- **Reviewer:** Yazka
- **Deskripsi pekerjaan:**

  - [ ] Jalankan UAT dengan 5–8 mahasiswa sukarelawan menggunakan akun uji dan instruksi terkontrol.
  - [ ] Jalankan satu sesi PJ: buat tugas dari HP; ukur dari membuka form sampai tersimpan ≤30 detik.
  - [ ] Uji deep link WA, modal password, completion, no task, satu atau banyak tasks, links, digest copy, browser fallback.
  - [ ] Uji pengingat email dengan memory adapter di test dan pengiriman nyata hanya pada akun uji yang disetujui.
  - [ ] Buat `docs/uat-report.md` berisi peserta role (tanpa data sensitif), skenario, pass/fail, bug ID, severity, rekomendasi.
  - [ ] Buat `docs/pj-guide.md` berisi cara input/edit/hapus task, publish vs draft, tambah link, deadline warning, rekap WA.

- **Definition of Done:**
  - [ ] semua skenario Wajib pass atau memiliki bug minor tertriage; bug blocker/critical punya owner.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S3-RFZ-2` — Runbook, release guide, dan handover (⚪ pendukung)
- **PR / tanggal review:** PR-6, Senin, 11 Januari 2027
- **Prioritas:** ⚪ pendukung
- **REQ:** 63, 64, 66
- **Reviewer:** Yazka
- **Deskripsi pekerjaan:**

  - [ ] Buat `docs/runbook.md` untuk setup project, deploy, update dependency, cek free-tier, rotasi secret, monitoring cron/email, backup, restore, onboarding PJ baru, reset password massal.
  - [ ] Prosedur recovery: download backup privat, buat/reset Supabase project, restore database, verifikasi struktur/relasi/data, set ulang secrets, redeploy.
  - [ ] Uji recovery sekali di staging dan simpan hasilnya.
  - [ ] Buat panduan pengguna mahasiswa, panduan PJ, panduan Kurator/admin.
  - [ ] Cantumkan best-effort availability/no formal SLA dan langkah update pengguna ketika Supabase/Vercel downtime.
  - [ ] Siapkan release notes, bahan demo, jadwal maintenance bulan pertama, jadwal petugas rekap WA.

- **Definition of Done:**
  - [ ] anggota baru dapat melakukan operasi rutin dan prosedur recovery berdasarkan runbook.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** S3-YAZ-2 (prosedur backup/restore dan monitoring)

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

## Sebelum Kickoff (Sprint 0)

### `S0-RFZ-1` — Repo, akses tim, dan data kerja
**Pemilik:** Rafliza · **Pendukung:** Yazka · **REQ:** 50, 65, 66.

- [ ] Buat repository GitHub publik StudentHub dan tetapkan branch utama `main`.
- [ ] Aktifkan branch protection: PR wajib, minimal satu approval, status CI wajib hijau, larang force-push ke `main`.
- [ ] Undang delapan anggota dengan permission minimum yang dibutuhkan.
- [ ] Aktifkan secret scanning dan push protection.
- [ ] Buat project board Backlog / In progress / In review / Done; buat issue dari seluruh ID task dokumen ini.
- [ ] Tambahkan label `required`, `nice-to-have`, `security`, `database`, `frontend`, `backend`, `blocked`.
- [ ] Siapkan daftar roster asli di penyimpanan organisasi terbatas; file tidak boleh masuk repository, fixture, atau percakapan publik.
- [ ] Kumpulkan daftar PJ-Matkul semester 2, daftar mata kuliah, dua kandidat Kurator, serta petugas rekap WA utama/cadangan.

**Bukti selesai:** repo dengan branch protection dan secret scanning aktif; project board berisi task; data kerja disimpan di lokasi privat dengan owner yang jelas.

## Catatan Khusus

- Brevo: `design-v1.1.md` menetapkan Brevo API dan `BREVO_API_KEY`, sedangkan teks REQ-25 pada `requirements.md` masih menyebut SMTP/API dan `BREVO_SMTP_USER`/`BREVO_SMTP_KEY`. Rafliza + Affan perlu menyelaraskan teks requirements atau mencatat persetujuan sebelum PR email di-merge.
- Nama PJ-Matkul dan daftar course semester 2 perlu dikumpulkan sebelum impor production.
- Dua Kurator dan akses admin awal perlu dikonfirmasi sebelum migrasi production.
- Petugas rekap WA utama dan cadangan perlu ditetapkan sebelum rilis.
- Asumsi tampilan Terlambat dan perilaku Telegram auto-enable setelah link harus mengikuti keputusan requirements/design v1.1; hal yang masih menunggu persetujuan PM tetap dicatat sebagai issue terbuka.
