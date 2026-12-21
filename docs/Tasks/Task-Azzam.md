# Task — Azzam
**Peran:** UI kit, app shell, halaman pengguna, task form, UI Kurator

## Ringkasan
- **Jumlah PR per sprint:** Sprint 1: 2 PR; Sprint 2: 2 PR; Sprint 3: 2 PR.
- **Modul yang dimiliki:** UI kit, app shell, halaman pengguna, task form, UI Kurator.
- **Pasangan reviewer:** Irvan.
- PR yang menyentuh auth/RLS/cron/service_role wajib ditambah Affan sebagai reviewer.

## Jadwal Review Meeting Saya
| Review | Tanggal | ID task saya |
|---|---|---|
| PR-1 | Jumat, 25 Desember 2026 | `S1-AZZ-1` |
| PR-2 | Selasa, 29 Desember 2026 | `S1-AZZ-2` |
| PR-3 | Jumat, 1 Januari 2027 | `S2-AZZ-1` |
| PR-4 | Selasa, 5 Januari 2027 | `S2-AZZ-2` |
| PR-5 | Jumat, 8 Januari 2027 | `S3-AZZ-1` |
| PR-6 | Senin, 11 Januari 2027 | `S3-AZZ-2` |

## Sprint 1 (23–29 Des)

### `S1-AZZ-1` — Design system dan spike CSP untuk shadcn/Radix (🔴 Wajib)
- **PR / tanggal review:** PR-1, Jumat, 25 Desember 2026
- **Prioritas:** 🔴 Wajib
- **REQ:** 19, 52, 57
- **Reviewer:** Irvan
- **Deskripsi pekerjaan:**

  - [ ] Pasang Tailwind dan shadcn/ui dengan token warna, radius, spacing, typography, dan focus ring yang konsisten.
  - [ ] Implementasikan komponen dasar Button, Input, Label, Dialog, Toast, Card, Table, Badge, Skeleton.
  - [ ] Pastikan komponen punya state disabled, loading, error, focus-visible, dan ukuran target sentuh minimal 44×44 px untuk kontrol utama.
  - [ ] Buat route `/_ui` hanya di development untuk showcase komponen dan state.
  - [ ] Uji CSP nonce pada production build terhadap Next.js, Radix, dan komponen shadcn yang dipakai.
  - [ ] Uji secara khusus atribut inline `style` dari komponen Radix; jangan langsung menambah `unsafe-inline` pada `script-src` atau `unsafe-eval` sebagai jalan pintas.
  - [ ] Dokumentasikan directive style yang benar-benar dibutuhkan untuk diserahkan ke Irvan pada implementasi CSP. Script tetap tanpa `unsafe-inline` dan `unsafe-eval` di production.

  **Tes:** keyboard tab, focus state, render dialog/toast, build production dengan nonce.

- **Definition of Done:**
  - [ ] UI kit siap dipakai dan hasil spike CSP berupa keputusan teknis tertulis.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S1-AZZ-2` — App shell, navigation, dan komponen layout (🔴 Wajib)
- **PR / tanggal review:** PR-2, Selasa, 29 Desember 2026
- **Prioritas:** 🔴 Wajib
- **REQ:** 19, 20, 57, 65
- **Reviewer:** Irvan
- **Deskripsi pekerjaan:**

  - [ ] Buat sidebar/topbar desktop dan bottom navigation mobile.
  - [ ] Menu per role: mahasiswa, PJ-Matkul, Kurator, admin; menu tidak menjadi batas keamanan.
  - [ ] Buat `PageHeader`, `EmptyState`, `LoadingState`, `ErrorState`, `ConfirmDialog`.
  - [ ] Buat nav item aktif, logout placeholder, dan slot modal password wajib.
  - [ ] Pastikan layout tidak menyebabkan horizontal scroll di 360 px dan keyboard navigation berjalan.

  **Tes:** role fixtures, active route, keyboard/focus, 360/768/1280 px.

- **Definition of Done:**
  - [ ] halaman fitur dapat menggunakan shell tanpa membuat nav lokal sendiri.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`
## Sprint 2 (30 Des–5 Jan)

### `S2-AZZ-1` — `/today` terhubung database (🔴 Wajib)
- **PR / tanggal review:** PR-3, Jumat, 1 Januari 2027
- **Prioritas:** 🔴 Wajib
- **REQ:** 16, 18, 19, 20, 22, 29
- **Reviewer:** Irvan
- **Deskripsi pekerjaan:**

  - [ ] Ambil user dari `auth.getUser()` pada Server Component; jangan menerima `userId` dari browser.
  - [ ] Query hanya task `published` dan completion milik user saat ini; jangan cache response lintas user.
  - [ ] Kelompokkan Terlambat (maksimal 7 hari lewat dan belum selesai), Hari ini, Besok, Minggu ini (2–7 hari ke depan) memakai tanggal WIB.
  - [ ] Urutkan due_at paling dekat; task belum selesai di atas task selesai pada grup yang sama.
  - [ ] Tampilkan empty state persis sesuai requirement bila seluruh grup kosong; sembunyikan grup yang kosong.
  - [ ] Detail item mengarah ke `/tasks/[id]` dan menampilkan course, judul, description, deadline, links.
  - [ ] Terima `src` hanya `wa | email | telegram | direct`; nilai kosong/tidak valid menjadi `direct`.
  - [ ] Panggil `recordActivity(src)` hanya pada render halaman authenticated, tidak pada prefetch/API/assets; cookie bertanggal mencegah penulisan berulang.
  - [ ] Metadata OG `/today` dan `/login` generik, tanpa judul/mata kuliah/detail tugas; canonical URL tanpa `src` atau `next`.
  - [ ] Jaga layout 360 px tanpa horizontal scroll dan target tap 44×44 px.

  **Tes:** tanggal melewati tengah malam WIB, task completion sorting, no-cache antarpengguna, `src` invalid, OG tidak mengandung konten private, activity hanya sekali/hari.

- **Definition of Done:**
  - [ ] data `/today` benar berdasarkan akun aktif dan dapat dibuka melalui deep link WA.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** S2-IRV-2 (recordActivity/activity RPC)

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S2-AZZ-2` — TaskForm PJ dan generator rekap WA (🔴 Wajib)
- **PR / tanggal review:** PR-4, Selasa, 5 Januari 2027
- **Prioritas:** 🔴 Wajib
- **REQ:** 12, 13, 14, 21, 53
- **Reviewer:** Irvan
- **Deskripsi pekerjaan:**

  **TaskForm**
  - [ ] Buat form mobile-first dengan field wajib course, title, due date + time; opsional markdown description dan satu/lebih link.
  - [ ] Dropdown PJ hanya memuat course yang ditugaskan; admin mendapat semua course aktif.
  - [ ] Simpan `links` ke `text[]`; tidak ada upload input, Storage, attachment_url, external_link.
  - [ ] Sediakan tombol Simpan Draft dan Publikasikan; status awal sesuai pilihan.
  - [ ] Tampilkan warning dan konfirmasi jika deadline yang dimasukkan sudah lewat.
  - [ ] Saat edit, set `updated_by`; validasi course awal dan course tujuan jika PJ memindahkan tugas.
  - [ ] Delete task menghapus completion terkait (sesuai FK cascade) dan memastikan pengingat lama tidak dikirim.
  - [ ] Jika due_at berubah, hapus/invalidasi notification_log terkait agar jadwal pengingat baru tidak terhalang unique key.
  - [ ] Preview Markdown dengan `sanitizeMarkdown` (rehype-sanitize); jangan render raw markdown/html.

  **Rekap WA**
  - [ ] Buat `/pj/digest` dengan guard PJ/admin.
  - [ ] Ambil semua task published hingga 3 hari ke depan, tidak terbatas pada course yang dimiliki petugas.
  - [ ] Susun teks per tanggal WIB: Hari ini, Besok, lalu nama hari/tanggal; include link `/today?src=wa`.
  - [ ] Batasi 1500 karakter; sisakan penanda `dan N tugas lain`.
  - [ ] Bila URL wa.me encoded melebihi 2000 karakter, sembunyikan tombol buka WhatsApp tetapi tetap sediakan tombol salin.
  - [ ] Sediakan fallback area teks untuk copy manual bila Clipboard API tidak tersedia.

  **Tes:** PJ milik course vs course lain; admin lintas course;pemindahan course tanpa otorisasi; due date change invalidates reminders; markdown XSS; digest includes all courses and truncates correctly.

- **Definition of Done:**
  - [ ] PJ dapat menyimpan tugas mobile-first dengan target UAT 30 detik dan membuat digest WA sesuai format.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`
## Sprint 3 (6–12 Jan)

### `S3-AZZ-1` — UI Kurator: editor dan panel konten (🟡 Bagus kalau ada)
- **PR / tanggal review:** PR-5, Jumat, 8 Januari 2027
- **Prioritas:** 🟡 Bagus kalau ada
- **REQ:** 32, 34, 53
- **Reviewer:** Irvan
- **Deskripsi pekerjaan:**

  - [ ] Buat UI `/curator/announcements`, `/curator/scholarships`, `/curator/competitions`, `/curator/academic-pages`.
  - [ ] Sediakan list dengan status draft/published/archived dan filter/search dasar.
  - [ ] Form pengumuman: title, body, category, is_pinned, source opsional.
  - [ ] Form beasiswa: title, organizer, description, requirements, deadline, apply_url, source wajib untuk publish.
  - [ ] Form lomba: title, organizer, category, description, prize, deadline, apply_url, source wajib untuk publish.
  - [ ] Form info akademik/FAQ: kind, title, body, sort_order, status.
  - [ ] Preview markdown melalui sanitized renderer, bukan raw HTML.
  - [ ] Tombol publish mengisi `published_at`; archive mengubah status `archived`; restore mengubah archived menjadi draft.
  - [ ] Kurator tidak melihat link roster, roles, atau metrics.

  **Tes:** validation required fields per type; optional source announcement; archived hidden from public; curator UI no admin menu; HTML injection sanitization.

- **Definition of Done:**
  - [ ] UI siap dikoneksikan ke server actions content.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`

### `S3-AZZ-2` — Polishing UI konten, halaman publik, dan form bug report (🟡 Bagus kalau ada)
- **PR / tanggal review:** PR-6, Senin, 11 Januari 2027
- **Prioritas:** 🟡 Bagus kalau ada
- **REQ:** 19, 32–34, 43, 57
- **Reviewer:** Irvan
- **Deskripsi pekerjaan:**

  - [ ] Rapikan loading/empty/error/skeleton state pada panel konten dan halaman publik.
  - [ ] Pastikan archived tidak tampil di public listing; scholarship/competition deadline lewat diberi label “Sudah lewat”.
  - [ ] Pastikan `announcements.source` tidak menampilkan placeholder seolah wajib; source null tidak merusak detail.
  - [ ] Buat UI `/bug-report`: deskripsi wajib, page URL dari referrer (dapat diedit), screenshot URL opsional; tidak ada file upload.
  - [ ] Buat UI `/admin/bug-reports` hanya di area admin: urut terbaru dulu, filter status, aksi status pending/reviewed/resolved; backend action diimplementasikan Rafli.
  - [ ] Tambahkan field-level error, success message, loading, accessibility label dan target tap.
  - [ ] Pastikan teks/deskripsi markdown yang tampil sudah disanitasi.

  **Tes:** source nullable, invalid description, external screenshot URL, mobile 360 px, archived visibility.

- **Definition of Done:**
  - [ ] UI Nice-to-have yang masuk release tidak menimbulkan regresi Wajib.
  - [ ] CI hijau (lint, typecheck, vitest; pgTAP bila menyentuh DB, build).
  - [ ] Tes untuk logika baru; tidak ada secret atau data asli di repo.
  - [ ] Direview pasangan (dan Affan bila menyentuh auth/RLS/cron/service_role).
- **Dependensi:** —

- **Status:** `[ ] Belum mulai  [ ] Berjalan  [ ] Di-review  [ ] Selesai`
