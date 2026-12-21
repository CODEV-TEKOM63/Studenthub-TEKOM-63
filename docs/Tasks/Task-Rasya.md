# Task — Rasya
**Peran:** Task UI, task list, metrics UI, kalender, aksesibilitas/performa

## Ringkasan
- **Jumlah PR per sprint:** Sprint 1: 2 PR; Sprint 2: 2 PR; Sprint 3: 2 PR.
- **Modul yang dimiliki:** Task UI, task list, metrics UI, kalender, aksesibilitas/performa.
- **Pasangan reviewer:** Rafli.
- PR yang menyentuh auth/RLS/cron/service_role wajib ditambah Affan sebagai reviewer.

## Jadwal Review Meeting Saya
| Review | Tanggal | ID task saya |
|---|---|---|
| PR-1 | Jumat, 25 Desember 2026 | `S1-RAS-1` |
| PR-2 | Selasa, 29 Desember 2026 | `S1-RAS-2` |
| PR-3 | Jumat, 1 Januari 2027 | `S2-RAS-1` |
| PR-4 | Selasa, 5 Januari 2027 | `S2-RAS-2` |
| PR-5 | Jumat, 8 Januari 2027 | `S3-RAS-1` |
| PR-6 | Senin, 11 Januari 2027 | `S3-RAS-2` |

## Sprint 1 (23–29 Des)

### `S1-RAS-1` — Komponen TaskCard dan kelompok tugas mobile-first (🔴 Wajib)
- **PR / tanggal review:** PR-1, Jumat, 25 Desember 2026
- **Prioritas:** 🔴 Wajib
- **REQ:** 15, 16, 18, 19
- **Reviewer:** Rafli
- **Deskripsi pekerjaan:**

  - [ ] Implementasikan `TaskCard` untuk judul, kode/nama mata kuliah, deadline, tautan, indikator selesai, dan tombol Tandai Selesai/Batalkan Selesai.
  - [ ] Implementasikan `TaskGroup` untuk kelompok Terlambat, Hari ini, Besok, Minggu ini.
  - [ ] Sediakan urutan belum selesai di atas selesai dalam kelompok, lalu deadline terdekat di atas.
  - [ ] Sediakan tampilan loading, error, empty, action pending, dan action sukses.
  - [ ] Pakai fixture lokal saja; jangan memasang query Supabase dari komponen presentational.
  - [ ] Pastikan tombol mempunyai label yang dapat dibaca screen reader dan target sentuh 44×44 px.

  **Tes:** render task biasa/selesai/terlambat, kelompok kosong, layar 360/768/1280 px.

- **Definition of Done:**
  - [ ] komponen dapat digunakan `/today` dan `/tasks` tanpa ketergantungan data real.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S1-RAS-2` — Mock halaman `/tasks` (🔴 Wajib)
- **PR / tanggal review:** PR-2, Selasa, 29 Desember 2026
- **Prioritas:** 🔴 Wajib
- **REQ:** 15, 16, 19
- **Reviewer:** Rafli
- **Deskripsi pekerjaan:**

  - [ ] Buat list task berdasarkan fixture dan sorting deadline.
  - [ ] Buat filter mata kuliah dan tampilan filter kosong.
  - [ ] Tampilkan tugas published yang deadline belum lewat atau maksimal 7 hari lewat; archived tidak relevan untuk task.
  - [ ] Reuse `TaskCard`, completion indicator, loading, error, empty state.
  - [ ] Siapkan slot detail `/tasks/[id]` agar semua field dapat ditampilkan.

  **Tes:** urutan deadline, filter course, daftar kosong, mobile 360 px.

- **Definition of Done:**
  - [ ] UI mock siap diganti query Supabase tanpa mengganti kontrak komponen.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`
## Sprint 2 (30 Des–5 Jan)

### `S2-RAS-1` — `/tasks` dan detail task terhubung DB (🔴 Wajib)
- **PR / tanggal review:** PR-3, Jumat, 1 Januari 2027
- **Prioritas:** 🔴 Wajib
- **REQ:** 15, 16, 17, 18
- **Reviewer:** Rafli
- **Deskripsi pekerjaan:**

  - [ ] Ganti fixture halaman `/tasks` dengan query tasks published yang `due_at` belum lewat atau maksimal 7 hari lewat.
  - [ ] Join/ambil nama dan kode course; urutkan due_at ascending.
  - [ ] Implementasikan filter course dan pagination/infinite scroll bila volume memerlukan.
  - [ ] Buat halaman `/tasks/[id]`; query tetap terkena RLS dan tidak dapat membaca draft milik PJ lain.
  - [ ] Hubungkan completion toggle ke Server Action `completeTask`/`uncompleteTask` yang mengambil UID dari sesi di server.
  - [ ] Gunakan insert idempoten/ignore duplicate; batalkan selesai dengan delete baris milik sendiri.
  - [ ] Pertahankan optimistic update dengan rollback UI bila action gagal.

  **Tes:** mahasiswa A tidak dapat membaca completion mahasiswa B; mahasiswa tidak dapat membaca draft; completion toggle double-click tidak menghasilkan duplikat.

- **Definition of Done:**
  - [ ] `/tasks` dan detail bekerja dengan RLS tanpa fixture.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S2-RAS-2` — UI `/admin/metrics` (🔴 Wajib)
- **PR / tanggal review:** PR-4, Selasa, 5 Januari 2027
- **Prioritas:** 🔴 Wajib
- **REQ:** 26, 30, 31, 61
- **Reviewer:** Rafli
- **Deskripsi pekerjaan:**

  - [ ] Buat route admin-only `/admin/metrics` (layout guard sudah disediakan).
  - [ ] Tampilkan WAU count, persentase WAU terhadap roster non-disabled, target ≥40%, jumlah akun verified, target aktivasi ≥70% dalam dua minggu.
  - [ ] Tampilkan breakdown first_source (wa/email/telegram/direct) sebagai hari-pengguna dalam 7 hari.
  - [ ] Tampilkan roster per status `registered/password_sent/verified/disabled`.
  - [ ] Tampilkan persentase task yang dibuat ≥24 jam sebelum due_at.
  - [ ] Tampilkan notification sent/failed 7 hari dari `notification_log`.
  - [ ] Tampilkan email sent hari ini per provider dan sisa kuota (data dari `email_log`, bukan asumsi dari notification_log).
  - [ ] Tampilkan data cron terakhir/status terakhir bila tersedia; visual bedakan data kosong dan error.
  - [ ] Refresh real-time atau cache maksimal 5 menit; jangan query sebagai user non-admin.

  **Tes:** angka kartu dibandingkan hitungan SQL manual; tidak ada endpoint metrics yang dapat diakses non-admin; email log hitung rolling 24h sesuai implementasi.

- **Definition of Done:**
  - [ ] dashboard metrik bisa dipakai saat UAT dan angka cocok dengan fixture.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** S2-IRV-2 (RPC metrik/activity); S1-IRV-3 (RPC kuota email untuk metrik email).

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`
## Sprint 3 (6–12 Jan)

### `S3-RAS-1` — QA mobile, accessibility, browser compatibility, performance (🔴 Wajib)
- **PR / tanggal review:** PR-5, Jumat, 8 Januari 2027
- **Prioritas:** 🔴 Wajib
- **REQ:** 19, 55, 56, 57, 58
- **Reviewer:** Rafli
- **Deskripsi pekerjaan:**

  - [ ] Audit `/today`, `/tasks`, activate/login, modal password, task form, digest, roster dan app navigation pada lebar 360 px/768 px/1280 px.
  - [ ] Tidak boleh ada horizontal scroll pada 360 px; semua target tap minimal 44×44 px.
  - [ ] Periksa contrast: teks normal ≥4.5:1; teks besar ≥3:1.
  - [ ] Periksa focus indicator, keyboard navigation, explicit form labels, alt text, aria-label tombol icon, dialog aria-modal dan focus restoration.
  - [ ] Uji dua versi terbaru Chrome, Safari, Firefox, Edge serta Android Chrome dan iOS Safari modern.
  - [ ] Lighthouse mobile `/today`/home ≥85; 4G throttled LCP <2.5s; INP <200ms; navigation transisi target <500ms.
  - [ ] Uji deep link `/today?src=wa`: sesi aktif langsung ke today; session expired ke login dengan next; setelah login/password change kembali ke today.
  - [ ] Sediakan fallback Clipboard API pada digest.
  - [ ] Catat hasil sebagai checklist QA terlampir pada PR.

- **Definition of Done:**
  - [ ] tidak ada blocker aksesibilitas/responsivitas dan target performa diukur dengan bukti.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S3-RAS-2` — Kalender dan halaman bookmark (🟡 Bagus kalau ada)
- **PR / tanggal review:** PR-6, Senin, 11 Januari 2027
- **Prioritas:** 🟡 Bagus kalau ada
- **REQ:** 40, 41
- **Reviewer:** Rafli
- **Deskripsi pekerjaan:**

  - [ ] Buat `/calendar` month view dengan hari ini disorot dan indikator deadline.
  - [ ] Query hanya task published, scholarships published, competitions published pada bulan yang ditampilkan; gunakan tanggal WIB untuk batas tampilan.
  - [ ] Saat tanggal dipilih, tampilkan list task/beasiswa/lomba dengan kategori; item mengarah ke detail.
  - [ ] Buat aksi bookmark idempoten dengan unique `(user_id, item_type, item_id)`; user hanya dapat mengelola bookmark sendiri.
  - [ ] Buat `/bookmarks` yang menggabungkan beasiswa/lomba tersimpan dan menampilkan kategori/deadline.
  - [ ] Archived content tidak boleh menjadi pilihan/hasil aktif; RLS melindungi bookmark user lain.

  **Tes:** empty month, deadline multi-category same date, add duplicate bookmark, delete bookmark, cross-user RLS.

- **Definition of Done:**
  - [ ] kalender dan bookmark berjalan; bila waktu tidak cukup, task ditunda tanpa menahan rilis.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`
