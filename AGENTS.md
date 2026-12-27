# Catatan Kerja Rasya — StudentHub TEKOM 63

## Ringkasan proyek

StudentHub adalah platform web informasi digital untuk sekitar 140 mahasiswa TEK 63. Fokus MVP-nya adalah agar tugas dan deadline tidak terlewat, dengan akses hanya untuk mahasiswa yang telah didaftarkan admin. Stack yang direncanakan: Next.js App Router dan TypeScript, Supabase (Postgres, Auth, RLS), Vercel Hobby, Tailwind CSS, dan shadcn/ui. Arsitekturnya monolit sederhana, memakai free tier, mudah diwariskan, dan tidak over-engineered.

Waktu dan batas tanggal memakai Asia/Jakarta (WIB); data waktu direncanakan disimpan sebagai `timestamptz`. Target rilis dokumentasi adalah 12 Januari 2027, dengan buffer hingga 26 Januari 2027.

## Konteks Git dan progres

- Branch aktif: `s1-ras-1-task-card-group`.
- Status pemeriksaan awal: bersih; tidak ada perubahan terlacak atau tidak terlacak yang dilaporkan oleh `git status --short --branch`.
- Clone repository berhasil dan branch untuk pekerjaan ini telah dibuat.
- Implementasi S1-RAS-1 belum dimulai.
- Pengujian belum dimulai.
- Pada pemeriksaan ini root repository hanya berisi `.git`, `.qodo`, dan `docs`; fondasi aplikasi Next.js belum tersedia pada branch saat ini. Tidak dilakukan inisialisasi Next.js, pemasangan dependensi, maupun perubahan kode aplikasi.

## Tanggung jawab Rasya

Rasya memiliki area Task UI, daftar tugas, UI metrik, kalender, serta aksesibilitas/performa. Reviewer pasangan adalah Rafli. Satu task adalah satu PR; target ukuran PR sekitar 400 baris. PR yang menyentuh auth, RLS, cron, atau `service_role` juga wajib ditinjau Affan.

Peta kepemilikan menyatakan `/today`, `/tasks`, `/pj/*`, dan UI kit dimiliki bersama Azzam dan Rasya. Rasya tidak mengambil alih `lib/supabase`, `lib/auth`, `lib/validators` (Affan), migrasi/RLS/pgTAP/middleware/lib metrics (Irvan), notifikasi/cron/CI/deploy (Yazka), `/curator/*` serta Telegram (Rafli), atau auth/settings UI (Fakhri). Peta tersebut juga menempatkan `/admin/*` pada Rafli, sementara `Task-Rasya.md` menugaskan Rasya membuat `/admin/metrics` pada S2; pengecualian/koordinasi kepemilikan itu belum dijelaskan lebih lanjut dan tidak berdampak pada S1-RAS-1.

## Fokus aktif: S1-RAS-1 — TaskCard dan TaskGroup

Status: **belum mulai**. Prioritas: Wajib. Reviewer: Rafli. Target review: PR-1, 25 Desember 2026. Requirement terkait: REQ-15, REQ-16, REQ-18, dan REQ-19.

### Ruang lingkup dan acceptance criteria

- Buat `TaskCard` yang menampilkan judul, kode/nama mata kuliah, deadline, tautan, indikator selesai, serta tombol **Tandai Selesai** atau **Batalkan Selesai**.
- Buat `TaskGroup` untuk Terlambat, Hari ini, Besok, dan Minggu ini. Daftar tugas hari ini mencakup tugas `published`: terlambat yang belum selesai (maksimal tujuh hari ke belakang), hari ini, besok, serta 2–7 hari ke depan.
- Dalam setiap kelompok, tugas belum selesai berada di atas tugas selesai; kemudian urutkan deadline paling dekat lebih dahulu.
- Dukung state loading, error, kosong, action pending, dan action sukses.
- Gunakan fixture lokal saja. Komponen presentasional tidak boleh memasang query Supabase atau bergantung pada data nyata.
- Mobile-first: pada lebar minimum 360 px tidak ada scroll horizontal; target sentuh minimal 44 × 44 px; layout juga harus tampil baik pada 768 px dan 1280 px.
- Semua kontrol harus memiliki nama/label yang dapat dibaca screen reader. Tombol/link berbasis ikon wajib memakai `aria-label` atau teks tersembunyi yang setara.
- Siapkan tes render untuk tugas normal, selesai, terlambat, kelompok kosong, serta tampilan 360/768/1280 px.
- Komponen harus dapat digunakan kembali oleh `/today` dan `/tasks` tanpa ketergantungan data real.

Completion pada S1 adalah state UI berbasis fixture. Integrasi Server Action, optimistic update terhadap database, dan operasi idempoten pada `task_completions` merupakan pekerjaan tahap integrasi berikutnya, bukan pekerjaan yang dimulai pada S1-RAS-1.

## Batas keamanan dan data

- Jangan menyimpan secret, API key, password, file `.env`/`.env.local`, kredensial, maupun data mahasiswa asli di repository atau log.
- Gunakan hanya fixture fiktif untuk pekerjaan UI.
- Jangan memakai atau mengekspos `SUPABASE_SERVICE_ROLE_KEY` di klien. Service role hanya boleh di server untuk operasi khusus.
- Jangan melewati RLS atau menjadikan UI sebagai satu-satunya otorisasi. Kelak, data tugas published dan completion harus tetap tunduk pada RLS; completion hanya untuk `user_id = auth.uid()` dan pengguna yang tidak wajib ganti password.
- Bila deskripsi tugas atau tautan dirender pada tahap berikutnya, markdown harus disanitasi dan tautan hanya menerima `http`/`https`; tautan eksternal memakai `rel="noopener noreferrer"`.
- Jangan memasukkan data roster asli. Roster hanya berisi data minimum dan tidak boleh disimpan di repo.

## Aturan koordinasi dan batas pekerjaan saat ini

- Kerjakan hanya S1-RAS-1 sampai ada instruksi berikutnya; jangan mulai S1-RAS-2 atau tugas sprint setelahnya.
- Jangan mengubah pekerjaan anggota lain, melakukan commit/push/merge, atau menginisialisasi proyek/dependensi tanpa instruksi eksplisit.
- Reuse UI kit ketika fondasinya tersedia dari Azzam; jangan membangun ulang kepemilikan UI kit atau app shell.
- Kontrak data, Supabase, migrasi, RLS, auth, cron, dan implementasi server berada di luar S1-RAS-1.
- Definition of Done umum saat implementasi nanti: lint, typecheck, Vitest, dan build hijau; pgTAP hanya bila menyentuh DB; tes logika baru tersedia; tidak ada secret/data asli; requirement terpenuhi dan review Rafli selesai.

## Informasi belum tersedia / perlu dikonfirmasi

- Scaffold Next.js, struktur sumber aktual, package manager, dependensi, konfigurasi lint/typecheck/Vitest/build, dan UI kit belum tersedia di branch ini.
- Lokasi/nama file komponen aktual, bentuk TypeScript `Task`/`Course`, format fixture, kontrak props `TaskCard`/`TaskGroup`, dan pola state/loading/error belum ditetapkan dalam artefak kode yang tersedia.
- Kontrak tindakan completion dan query data belum tersedia; jangan menebaknya pada S1.
- Batas tugas terlambat tujuh hari (Asumsi 11) masih dicatat sebagai perlu konfirmasi PM dalam pembagian tugas, meski digunakan sebagai arahan S1 saat ini.
- Status kesiapan pekerjaan dependensi tim (scaffold Affan, UI kit Azzam, schema/RLS Irvan, serta CI Yazka) tidak dapat ditentukan dari branch ini.
- Ada ketidaksesuaian dokumentasi kepemilikan untuk `/admin/metrics`: peta modul menempatkan `/admin/*` pada Rafli, tetapi `Task-Rasya.md` menugaskan `/admin/metrics` kepada Rasya pada S2. Perlu konfirmasi pemilik/koordinasi sebelum S2; tidak diasumsikan untuk S1.

## Dokumen sumber yang diperiksa

- `docs/Requirements/Requirements.md` — Requirements v1.1, khususnya REQ-15/16/18/19 dan keamanan, RLS, privasi, aksesibilitas.
- `docs/Design/Design.md` — desain arsitektur, struktur proyek rencana, dan model data.
- `docs/PRD/PRD-Business-StudentHub.md` — tujuan produk, pengguna, dan fitur MVP.
- `docs/PRD/PRD-Technical-StudentHub.md` — keputusan teknis dan struktur proyek rencana.
- `docs/Tasks/0-Tasks-All.md` — pembagian tugas tim, aturan PR/review, Sprint 1, dan peta kepemilikan.
- `docs/Tasks/Task-Rasya.md` — mandat dan Definition of Done Rasya, termasuk S1-RAS-1.

## Rancangan S1-RAS-1 — tipe presentasional dan fixture

Status rancangan: siap ditinjau. Implementasi dan pengujian menunggu persetujuan. Scaffold dan UI kit belum tersedia di branch `s1-ras-1-task-card-group`.

### Usulan tipe dan lokasi

```ts
type TaskCardData = {
  id: string
  title: string
  course: { code: string; name: string }
  dueAt: string // ISO 8601 dengan offset eksplisit atau Z
  links: readonly string[]
  isCompleted: boolean
}

type TaskGroupKey = 'overdue' | 'today' | 'tomorrow' | 'thisWeek'
type TaskGroupData = { key: TaskGroupKey; tasks: readonly TaskCardData[] }
```

- `tasks` menyumbang `id`, `title`, `due_at` dan `links`. `course_id` merujuk ke `courses` untuk kode dan nama. Keberadaan baris `task_completions` bagi pasangan pengguna aktif dan tugas diproyeksikan menjadi `isCompleted`. Fixture menetapkan boolean langsung. UI menerima proyeksi minimal tanpa ID pengguna. Tipe database tetap dihasilkan oleh Supabase CLI.
- Design mendefinisikan `links text[]`, sedangkan PRD Technical mencantumkan `attachment_url` tunggal. Rancangan UI memakai daftar URL sesuai Design dan skenario multi-tautan. Pemetaan aktual menunggu skema hasil generate.
- Usulan lokasi sesuai Design §2: `src/components/features/tasks/TaskCard.tsx`, `TaskGroup.tsx`, `presentation.ts` dan `fixtures.ts` dalam direktori yang sama. Fungsi pengelompokan murni di `src/lib/utils/group-tasks.ts` mengikuti batas UI dan logika Design. Nama file dan penempatan tes mengikuti scaffold saat tersedia.
- `TaskGroup` menerima daftar yang sudah diurutkan. Label bagian diturunkan dari `key`. State loading/error/empty daftar dan pending/success/error aksi dipisahkan dari data bisnis. Kontrak props, callback penyelesaian, dan komponen UI kit masih usulan terbuka.

### Fixture fiktif dan hasil yang diharapkan

Gunakan `now = 2026-12-24T10:00:00+07:00`. Semua tanggal tabel menggunakan WIB. Tiap judul dapat berupa `Latihan <ID>` dan mata kuliah `SIM-01 / Praktikum Simulasi`. `0` URL berarti `[]`. Untuk dua URL gunakan `https://example.com/panduan` dan `https://example.org/lampiran`.

| ID | Deadline WIB | Selesai | URL | Kelompok yang diharapkan |
|---|---|---|---|---|
| T1 | 2026-12-23 19:00 | Tidak | 0 | Terlambat |
| T2 | 2026-12-24 16:00 | Tidak | 2 | Hari ini |
| T3 | 2026-12-24 12:00 | Ya | 0 | Hari ini |
| T4 | 2026-12-24 14:00 | Tidak | 0 | Hari ini |
| T5 | 2026-12-25 00:00 | Tidak | 0 | Besok |
| T6 | 2026-12-26 09:00 | Tidak | 0 | Minggu ini |
| T7 | 2026-12-31 23:59 | Tidak | 0 | Minggu ini |

Masukkan data dalam urutan tabel. Ekspektasi Hari ini ialah T4 → T2 → T3. Untuk skenario satu kelompok kosong, gunakan fixture tanpa T5. Untuk semua kelompok kosong, gunakan `[]` dan periksa pesan REQ-18 "Tidak ada tugas dalam 7 hari ke depan".

### Usulan grouping dan sorting WIB

1. Terima tugas yang sudah disaring sebagai `published` oleh pemanggil. Terima `now` sebagai parameter. Bandingkan deadline sebagai instan dan hitung selisih tanggal kalender di `Asia/Jakarta`.
2. Prioritaskan Terlambat bila belum selesai, deadline `< now`, dan tanggal WIB berada pada H−7 hingga H0. Jika tidak masuk Terlambat, kelompokkan H0 sebagai Hari ini, H+1 sebagai Besok dan H+2 hingga H+7 sebagai Minggu ini. Deadline lampau bertanggal sebelum H0 yang sudah selesai, serta tanggal di luar jendela tersebut, tidak masuk kelompok.
3. Urut bagian Terlambat → Hari ini → Besok → Minggu ini. Di dalam bagian, urutkan belum selesai dahulu, kemudian waktu deadline menaik dan ID menaik untuk hasil deterministis saat seri.

### Edge case dan konfirmasi

- Uji deadline tepat `now` (Hari ini), lewat satu detik pada H0 (Terlambat jika belum selesai), selesai pada H0 setelah deadline (Hari ini), dan tugas selesai pada H−1 (di luar kelompok). Konfirmasi prioritas Terlambat vs Hari ini dengan Rafli karena REQ-18 tumpang tindih untuk deadline yang lewat pada H0.
- Uji inklusi H−7 dan H+7 serta eksklusi H−8 dan H+8. Konfirmasi dengan PM apakah batas Terlambat tujuh hari mengikuti tanggal kalender atau durasi 168 jam (Asumsi 11). T5 setara dengan `2026-12-24T17:00:00Z`. Uji pergantian tanggal dan tahun tanpa mengikuti zona waktu mesin.
- Uji deadline seri, ID duplikat, timestamp tidak valid/tanpa offset, relasi mata kuliah hilang, dan URL selain HTTP(S). Usulan: gunakan ID unik dan validasi data di batas pemanggil. Perilaku fallback untuk input invalid belum ditetapkan.
- Konfirmasi penanganan satu seksi kosong, label/fokus tombol, dan perilaku aksi gagal dengan reviewer. Uji render serta target sentuh 44 × 44 px pada 360/768/1280 px sesuai spesifikasi S1-RAS-1.

### Progres implementasi tipe, fixture, dan grouping

- Tipe presentasional, fixture T1–T7, dan `groupTasks(tasks, now)` tersedia. Fungsi mengharapkan tugas yang sudah disaring sebagai `published` dan mengembalikan empat kelompok secara berurutan, termasuk kelompok kosong. Sorting hanya berjalan pada array kelompok yang baru dibuat.
- Keputusan sementara sambil menunggu konfirmasi PM (Asumsi 11): gunakan jendela H−7 sampai H+7 inklusif berdasarkan tanggal kalender Asia/Jakarta. Deadline yang sudah lewat diprioritaskan ke Terlambat bila tugas belum selesai dan masih dalam jendela.
- `now` dan `dueAt` menerima timestamp ISO dengan detik dan offset eksplisit (`Z` atau `±HH:MM`). Timestamp invalid, tanpa offset, atau tanggal yang dinormalisasi JavaScript memicu `RangeError` dengan nama field dan ID tugas bila relevan. Fungsi gagal sebelum mengembalikan hasil parsial.
- Assertion Node 24 lulus dengan zona mesin UTC, America/Los_Angeles, dan Pacific/Auckland. Cakupan mencakup urutan T1–T7, input beku, kelompok kosong, batas kalender, pergantian tahun, deadline seri, dan timestamp invalid. Typecheck formal menunggu compiler TypeScript. Implementasi komponen dan tes render masih tertunda.

### Progres implementasi TaskCard

- `TaskCard.tsx` menyediakan komponen presentasional React dengan judul, mata kuliah, tenggat Asia/Jakarta, status, dan daftar tautan HTTP(S). Tautan valid dibuka di tab baru dengan `rel="noopener noreferrer"`. URL invalid disaring dan daftar kosong disembunyikan.
- Props: `task: TaskCardData`, `isPending?: boolean` (default `false`), dan `onToggleComplete(taskId: string, nextIsCompleted: boolean): void`. Parent mengelola status penyelesaian dan mengaktifkan pending selama aksi berjalan. Saat pending, tombol dinonaktifkan dan perubahan diumumkan lewat `role="status"`.
- Styling sementara memakai HTML semantik dan gaya inline. Tombol menetapkan ukuran minimum 44 × 44 px. Tes render, pengukuran viewport, dan typecheck formal menunggu lingkungan React/TypeScript. TaskGroup masih tertunda.

### Progres implementasi TaskGroup

- `TaskGroup.tsx` memakai `section` berlabel heading, daftar kartu satu kolom, dan empat label sesuai `TaskGroupKey`. Urutan kartu mengikuti `group.tasks` dari `groupTasks`.
- Props: `group: TaskGroupData`, `pendingTaskIds?: readonly string[]` (default kosong), dan `onToggleComplete: TaskCardProps['onToggleComplete']`. Callback diteruskan langsung dan pending hanya aktif pada kartu yang ID-nya tercantum.
- Kelompok kosong sementara menampilkan “Tidak ada tugas di kelompok ini.” Pesan global dan penyembunyian seksi kosong saat semua kelompok kosong sesuai REQ-18 menjadi tanggung jawab pemanggil.
- Catatan final review timestamp ditutup dengan validator bersama. Lihat bagian validasi timestamp di bawah.
- Tes render dan typecheck formal menunggu lingkungan proyek React/TypeScript.

### Progres implementasi TaskListState

- `TaskListState.tsx` mendukung `state: 'loading' | 'empty' | 'error'`. Varian `error` mewajibkan `onRetry: () => void`. Parent menentukan state dan menjalankan retry.
- Loading dan empty memakai `role="status"`. Placeholder loading dekoratif disembunyikan dari teknologi bantu. Error memakai `role="alert"` dengan pesan umum. Tombol Coba Lagi menetapkan ukuran minimum 44 × 44 px.
- Empty menampilkan pesan global REQ-18 “Tidak ada tugas dalam 7 hari ke depan”. Parent merendernya sebagai pengganti kelompok ketika semua kelompok kosong. Styling inline bersifat sementara.
- Tes render, interaksi retry, dan typecheck formal menunggu lingkungan proyek React/TypeScript.

### Progres feedback aksi S1-RAS-1

- `TaskActionFeedback` menyediakan status `idle`, `pending`, `success`, dan `error`. Varian `success` mewajibkan `isCompleted: boolean` sebagai hasil yang sudah dikonfirmasi parent untuk memilih pesan sukses.
- `TaskCard` menerima `actionFeedback?: TaskActionFeedback` menggantikan `isPending`. `TaskGroup` menerima `actionFeedbackByTaskId?: Readonly<Partial<Record<string, TaskActionFeedback>>>` menggantikan `pendingTaskIds` dan mengambil entri berdasarkan ID kartu. Entri absen dianggap idle. Signature `onToggleComplete` tetap sama.
- Parent menetapkan pending saat memulai aksi, memperbarui data tugas dan feedback sukses setelah konfirmasi, atau menetapkan error agar pengguna dapat mencoba lagi. Kartu menurunkan kondisi disabled dari pending. Pending dan sukses diumumkan melalui `role="status"`, sedangkan error memakai `role="alert"` dengan pesan umum.
- Tes render, pengumuman pembaca layar, interaksi klik, dan typecheck formal menunggu lingkungan React/TypeScript.

### Validasi timestamp dan pemeriksaan keamanan S1-RAS-1

- `task-timestamp.ts` menjadi sumber tunggal validasi ketat timestamp. `groupTasks` tetap melempar `RangeError` untuk `now` atau deadline invalid. `TaskCard` menangani `RangeError` dengan teks “Tidak tersedia” dan memformat deadline valid dalam WIB.
- Pemeriksaan lokal mengonfirmasi allowlist HTTP(S), penolakan skema lain serta URL relatif, dan atribut `noopener noreferrer`. Feedback tetap berasal dari parent per ID tugas. Pending menonaktifkan tombol, pesan sukses memakai hasil aksi yang dikonfirmasi, dan error menampilkan pesan umum.
- Assertion Node lulus untuk offset/Z, tanggal 30 Februari, tahun kabisat valid dan invalid, timestamp tanpa offset, offset invalid, format WIB, dan regresi T1–T7 di UTC, America/Los_Angeles, serta Pacific/Auckland. Tes URL juga lulus. Render React dan typecheck formal belum dijalankan.

### Integrasi fondasi Next.js setelah merge 65a2725

- S1-RAS-1 sedang berjalan. Aplikasi memakai `studenthub_apps/app/` dan alias `@/*` mengarah ke root aplikasi. Sesuai panduan lokal Next.js tentang struktur proyek dan batas client/server, komponen bersama serta utilitas ditempatkan sejajar dengan `app/`.
- `src/components/features/tasks/` berpindah ke `studenthub_apps/components/features/tasks/` untuk TaskCard.tsx, TaskGroup.tsx, TaskListState.tsx, presentation.ts, dan fixtures.ts. `src/lib/utils/` berpindah ke `studenthub_apps/lib/utils/` untuk group-tasks.ts dan task-timestamp.ts.
- Dua import lintas direktori pada TaskCard dan group-tasks memakai alias `@/`. Import lokal tetap relatif. Ketiga komponen interaktif mempertahankan `'use client'`. Parent klien menyediakan callback interaksi.
- Verifikasi terhadap HEAD menunjukkan tujuh file sudah berpindah dengan perubahan terbatas pada dua import. Pemeriksaan PowerShell berhasil setelah pemanggilan Git dari proses Node terkena EPERM.
- Di `studenthub_apps`, `npm run lint` dan `npx --no-install tsc --noEmit` lulus tanpa diagnostik. Tipe Next.js sudah tersedia. UI kit Azzam dan Vitest masih tertunda. Tes render, interaksi, dan viewport belum dijalankan pada tahap ini.

### Preview lokal sementara S1-RAS-1

- `studenthub_apps/app/rasya-preview/page.tsx` hanya untuk pemeriksaan lokal. Biarkan untracked dan keluarkan dari PR. Jalankan `npm run dev -- -H 127.0.0.1 -p 3137` dari `studenthub_apps`, lalu buka `/rasya-preview`.
- Preview memakai `TASK_FIXTURES`, `TASK_FIXTURE_NOW`, `groupTasks`, `TaskGroup` (termasuk TaskCard), dan `TaskListState`. Pilih Normal, Loading, Error dengan Coba Lagi, atau Empty. Pilih hasil aksi sebelum klik kartu. Pending dapat diselesaikan per ID dengan Sukses atau Gagal. Reset fixture memulihkan kondisi awal.
- Lint dan typecheck lulus. GET lokal menghasilkan HTTP 200 dengan urutan T1, T4 → T2 → T3, T5, T6 → T7. Chrome headless lulus untuk state daftar, retry, pending per kartu, gagal, sukses, pembatalan, perubahan urutan T4, keluarnya T1 setelah selesai, dan reset.
- Assertion gabungan viewport awal gagal. Pengukuran ulang setelah halaman siap dan React terhidrasi pada 360/768/1280 px menunjukkan lebar dokumen dalam viewport dan ukuran minimum tombol 62 × 44 px. Review visual manual dan pembaca layar masih tertunda.

### Tahap 15.5 — Penyempurnaan UI/UX S1-RAS-1

- TaskCard, TaskGroup, dan TaskListState memakai utility Tailwind lokal, fokus keyboard, dan varian terang/gelap. Status terlambat mengikuti atribut kelompok dari hasil grouping WIB. Kartu selesai memakai label dan tanda centang. Heading kelompok menyertakan jumlah tugas. Skeleton menghormati preferensi pengurangan gerak.
- Preview sementara menata kontrol simulasi dan ringkasan penyelesaian fixture. Biarkan `app/rasya-preview/` untracked dan di luar PR. Styling komponen siap disesuaikan saat UI kit Azzam tersedia.
- `npm run lint` dan `npx --no-install tsc --noEmit` lulus. Server lokal berhasil setelah izin tambahan untuk spawn EPERM. GET preview HTTP 200. Pemeriksaan Chrome headless lulus setelah perbaikan selector hitungan dan serialisasi DOM pada skrip uji.
- Pada 360/768/1280 px dalam mode terang dan gelap, lebar dokumen dalam viewport, termasuk saat teks panjang disuntikkan sementara di DOM. Target tombol dan tautan minimal 44 × 44 px. Fokus keyboard diperiksa pada 17 kontrol.
- Interaksi daftar, retry, pending per ID, sukses, gagal, pembatalan, perubahan urutan, kelompok kosong, dan reset lulus. Pengujian pembaca layar dan review visual manual masih tertunda.

### Tahap 16.1 — Rencana unit test Vitest S1-RAS-1

Status: rencana, belum diimplementasikan atau dijalankan sebagai tes Vitest. Prioritas Wajib di bawah menurunkan cakupan dari Task-Rasya S1-RAS-1, REQ-15/16/18/19 dan DoD. Gunakan fixture fiktif T1–T7 dan `now = 2026-12-24T10:00:00+07:00`, kecuali disebut lain. Expected output adalah perilaku yang harus diverifikasi, bukan hasil tes.

**TaskCard — Wajib**

- T2 → judul Latihan T2, SIM-01, Praktikum Simulasi, waktu 24 Desember 2026 pukul 16.00 WIB, status belum selesai, dua tautan, tombol berlabel aksesibel Tandai Selesai. T3 → status selesai dan Batalkan Selesai. T1 dalam TaskGroup overdue → penanda Terlambat dan status belum selesai dapat dikenali.
- Klik T2 → callback sekali dengan `('T2', true)`. Klik T3 → `('T3', false)`. Input feedback pending untuk T2 → status memproses, tombol T2 disabled dan callback tidak terpanggil saat klik. Setelah rerender error → pesan umum dengan role alert dan tombol kembali aktif. Tanpa feedback/idle → tidak ada pesan sukses.
- Success `isCompleted: true` → “Tugas berhasil ditandai selesai.” Success `false` → “Status selesai berhasil dibatalkan.” Keduanya role status. Error → “Gagal mengubah status tugas. Silakan coba lagi.” dengan role alert dan tanpa detail internal. Success hanya diuji setelah parent memasok feedback tersebut.
- T1 dengan `links: []` → tidak ada daftar tautan. Input dua URL HTTP(S) → dua link dengan target blank dan rel noopener noreferrer. `javascript:`, `data:`, `ftp:`, URL relatif dan malformed → tidak dirender. Dua URL identik → satu link. Deadline `2026-02-30T10:00:00Z` atau tanpa offset → “Tidak tersedia”, tanpa crash.

**TaskGroup — Wajib**

- Masing-masing key overdue/today/tomorrow/thisWeek → heading Terlambat/Hari ini/Besok/Minggu ini dengan jumlah tugas dan section berlabel heading. `today: [T4,T2,T3]` → tiga kartu dalam urutan yang sama. `tasks: []` → jumlah 0 dan “Tidak ada tugas di kelompok ini.”
- Feedback `{T2: pending, T3: error}` → hanya T2 disabled dan hanya T3 menampilkan error. Klik T4 → callback `('T4', true)`. Rerender tanpa entri T2 → T2 aktif kembali.

**TaskListState — Wajib**

- `loading` → role status berisi “Memuat tugas...” dan skeleton tersembunyi dari assistive technology. `empty` → role status berisi tepat “Tidak ada tugas dalam 7 hari ke depan”. `error` → role alert “Gagal memuat tugas.” dan tombol Coba Lagi. Klik tombol → callback retry sekali, tanpa raw error.

**group-tasks — Wajib**

- T1–T7 → overdue [T1], today [T4,T2,T3], tomorrow [T5], thisWeek [T6,T7]. `[]` → empat kelompok kosong berurutan. Freeze input dan task, lalu kelompokkan → input tidak berubah.
- Dua tugas H0 belum selesai sebelum dan sesudah `now` → yang lewat di overdue dan yang belum lewat di today. Deadline tepat `now` → today. Tugas selesai yang sudah lewat pada H0 → today. Tugas selesai pada H−1 → tidak ditampilkan.
- Dengan referensi tetap, tugas belum selesai H−7 00:00 → overdue, H−8 23:59:59 → tidak ditampilkan, H+1 00:00 → tomorrow, H+2 00:00 dan H+7 23:59:59 → thisWeek, H+8 00:00 → tidak ditampilkan. H−7 kalender adalah keputusan sementara yang masih memerlukan konfirmasi PM.
- Dalam satu grup, input [selesai deadline 11:00, belum selesai 16:00, belum selesai 14:00] → urutan 14:00, 16:00, selesai 11:00. Deadline dan status identik dengan ID B, A → A, B. Status berubah melalui parent dan grouping dipanggil ulang → urutan berubah sesuai aturan.
- `now` invalid → RangeError menyebut now. `dueAt` invalid untuk T1 → RangeError menyebut dueAt dan T1 tanpa hasil parsial. Waktu `2026-12-24T17:00:00Z` → tanggal 25 Desember WIB dan tomorrow. Jalankan kasus representatif dalam proses TZ UTC, America/Los_Angeles, Pacific/Auckland → output identik.

**task-timestamp — Wajib**

- `2026-12-25T00:00:00+07:00` dan `2026-12-24T17:00:00Z` → epoch identik. `2024-02-29T12:00:00Z` valid → epoch sesuai UTC. Fraksi detik valid → epoch sesuai presisi milidetik JavaScript.
- `2026-02-30T10:00:00Z`, `2025-02-29T12:00:00Z`, `1900-02-29T12:00:00Z`, timestamp tanpa offset, `+24:00`, `+07:60`, string kosong → RangeError memuat nama field. Uji juga `now` dan `dueAt` melalui pemanggil.

**Tambahan dan batas alat**

- Test komponen dalam container dengan teks judul, nama course, URL panjang → semua teks tetap dapat diakses. Verifikasi fokus, target 44 × 44 px, tidak ada scroll horizontal, label status terlambat aktual dan layout 360/768/1280 px lewat browser nyata. DOM simulator tidak menghitung layout atau Tailwind secara andal. Uji reduced motion, mode gelap, screen reader, dan kesesuaian feedback saat parent mereset state. Tambahan tahun baru: `now=2026-12-31T12:00:00+07:00`, deadline `2026-12-31T17:00:00Z` → tomorrow.
- Dependency usulan untuk diselaraskan dengan konfigurasi tim: Vitest dan environment DOM seperti jsdom; React Testing Library dan user-event untuk render/interaksi; jest-dom opsional untuk matcher aksesibilitas. React, React DOM, TypeScript sudah tersedia. Alias `@/*` harus diresolusikan dalam runner sesuai konfigurasi tim. Pilih lokasi, versi dan setup setelah tooling tim tersedia; browser runner diperlukan untuk geometri dan CSS nyata.
- Blocker: Vitest, environment DOM dan konfigurasi tes tim belum tersedia pada pemeriksaan package.json. UI kit Azzam belum tersedia. Jangan menganggap assertion Node/Chrome terdahulu sebagai hasil Vitest. Preview lokal tetap di luar PR.

### Tahap 16.7.1 — Unit test grouping dan sorting (BLOCKED)

- Pada HEAD `0624f0d`, dibuat `studenthub_apps/lib/utils/group-tasks.test.ts` dengan 11 skenario deterministis. Input memakai fixture lokal dan waktu tetap. Cakupan meliputi urutan empat seksi, daftar kosong, status selesai, deadline, ID seri, perubahan completion, input beku, batas WIB, tahun baru, dan RangeError dari groupTasks.
- REQ-18 dan Task-Rasya menetapkan empat seksi, prioritas belum selesai lalu deadline, serta batas tujuh hari. ID menaik saat seri dan retensi empat kelompok kosong mengikuti kontrak utilitas. H−7 kalender WIB inklusif masih menunggu konfirmasi PM (Asumsi 11, C6). Prioritas overdue untuk tugas H0 yang sudah lewat mengikuti keputusan sementara di atas.
- `npm test -- --run lib/utils/group-tasks.test.ts` dari `studenthub_apps` terkena spawn EPERM. Setelah izin tambahan, Vitest 5.1.2 gagal mengumpulkan suite karena alias `@/components/features/tasks/fixtures` tidak teresolusi. Satu file gagal dimuat, nol tes dieksekusi. Pemeriksaan lanjutan ditunda sesuai instruksi berhenti saat alias bermasalah.
- Koordinasikan resolusi alias dengan Yazka atau persetujuan import relatif pada tes. Konfigurasi bersama tetap dikelola tim. Setelah blocker teratasi, jalankan ulang tes terarah, suite penuh, Prettier, lint, typecheck, dan diff check.

### Tahap 16.7.1a — Resolusi import Vitest (PASS)

- Branch `s1-ras-1-task-card-group`, HEAD `0624f0d`. Di `lib/utils/group-tasks.test.ts`, import fixture dan tipe presentasional memakai `../../components/features/tasks/`. Alias produksi di `group-tasks.ts` hanya untuk tipe yang dihapus saat transformasi. Import runtime `./task-timestamp` dan import tipe fixture `./presentation` sudah relatif. Blocker alias tahap 16.7.1 teratasi untuk suite ini.
- Dari `studenthub_apps`, worker awal terkena `spawn EPERM`. Dengan izin tambahan, `npm test -- --run lib/utils/group-tasks.test.ts` lulus 11/11. `npm test -- --run` lulus 12/12 dalam dua file termasuk sanity. Semua assertion dan ekspektasi dipertahankan.
- Prettier awal meminta format. Setelah `npx --no-install prettier --write lib/utils/group-tasks.test.ts`, kedua perintah Vitest diulang dan lulus. `npx --no-install prettier --check lib/utils/group-tasks.test.ts`, `npm run lint`, `npx --no-install tsc --noEmit` dan `git diff --check` lulus. Git memperingatkan konversi LF ke CRLF pada AGENTS.md. File tes masih untracked sehingga diff biasa hanya memeriksa AGENTS.md.

### Tahap 16.7.2 — Validasi timestamp dengan Vitest (PASS)

- Di branch `s1-ras-1-task-card-group` pada HEAD `0624f0d`, ditambahkan `studenthub_apps/lib/utils/task-timestamp.test.ts` dengan import relatif `./task-timestamp`. Ekspektasi memakai epoch tetap dan `Date.UTC`, termasuk kesetaraan WIB/Z, offset positif dan negatif, pergantian kalender, tahun kabisat, pecahan detik, dan batas waktu.
- Dari `studenthub_apps`, percobaan awal terhambat `spawn EPERM`. Setelah izin worker tambahan, `npm test -- --run lib/utils/task-timestamp.test.ts` lulus 34/34. Sebanyak 12 kasus valid dan 22 kasus invalid sesuai kontrak. Setiap input invalid memicu `RangeError` dengan nama field. `npm test -- --run` lulus 46/46 di tiga file, termasuk grouping 11/11 dan sanity 1/1.
- `npx --no-install prettier --check lib/utils/task-timestamp.test.ts`, `npm run lint`, `npx --no-install tsc --noEmit` dan `git diff --check` lulus. Peringatan LF ke CRLF untuk AGENTS.md. Kedua file tes masih untracked sehingga diff biasa hanya mencakup AGENTS.md. Blocker aktif nihil.

### Tahap 16.7.3 — Component test TaskCard (BLOCKED)

- Branch `s1-ras-1-task-card-group`, HEAD `0624f0d`. Dibuat `studenthub_apps/components/features/tasks/TaskCard.test.tsx` dengan jsdom, React Testing Library, cleanup eksplisit, vi.fn, fireEvent dan import lokal relatif. Cakupan meliputi informasi tugas, tenggat WIB dan fallback, aksi terkontrol, feedback, keamanan URL dan aksesibilitas. Tampilan terlambat mengikuti konteks kelompok melalui CSS. Pending memakai disabled dan role status.
- Dari `studenthub_apps`, `npm test -- --run components/features/tasks/TaskCard.test.tsx` awalnya terkena `spawn EPERM`. Dengan izin tambahan, Vitest 5.1.2 memulai worker tetapi gagal memuat import runtime `@/lib/utils/task-timestamp` di `components/features/tasks/TaskCard.tsx:4:31`. Validator tersedia di `lib/utils/task-timestamp.ts`. Satu suite gagal dimuat, nol tes dieksekusi.
- Sesuai instruksi berhenti saat alias produksi gagal, suite penuh, Prettier, lint, typecheck dan diff check ditunda. Baseline 46/46 berasal dari tahap 16.7.2. Resolusi alias runtime perlu dikoordinasikan dengan Yazka.

### Tahap 16.7.3a — Resolusi import runtime TaskCard (PASS)

- Branch `s1-ras-1-task-card-group`, HEAD `0624f0d`. Satu baris import parseTimestamp di TaskCard.tsx berubah dari `@/lib/utils/task-timestamp` ke `../../../lib/utils/task-timestamp`. Pemetaan tsconfig dan Resolve-Path mengonfirmasi keduanya menuju `studenthub_apps/lib/utils/task-timestamp.ts`.
- Dari `studenthub_apps`, setelah spawn EPERM diatasi dengan izin worker tambahan, `npm test -- --run components/features/tasks/TaskCard.test.tsx` lulus 17/17 (render 6, interaksi 5, keamanan tautan 4, aksesibilitas 2). `npm test -- --run` lulus 63/63 di empat file, termasuk grouping 11, timestamp 34 dan sanity 1.
- Prettier awal meminta format. Setelah format khusus TaskCard.test.tsx, kedua suite diulang dengan hasil sama. `npx --no-install prettier --check components/features/tasks/TaskCard.test.tsx`, `npm run lint`, `npx --no-install tsc --noEmit` dan `git diff --check` lulus. Git memberi peringatan LF ke CRLF pada AGENTS.md dan TaskCard.tsx. Ketiga file tes masih untracked. Blocker alias TaskCard teratasi.

### Tahap 16.7.4 — Component test TaskGroup (PASS)

- Branch `s1-ras-1-task-card-group`, HEAD `0624f0d`. Ditambahkan `studenthub_apps/components/features/tasks/TaskGroup.test.tsx` dengan jsdom, React Testing Library, cleanup per tes dan TaskCard asli. Import runtime lokal relatif berhasil. Fixture T1–T7 memakai TASK_FIXTURE_NOW. Tes memeriksa urutan hasil groupTasks dan urutan input terbalik secara terpisah.
- Worker awal terkena spawn EPERM dan berjalan setelah izin tambahan. Lima assertion nama aksesibel awal gagal karena jsdom merapatkan angka dan teks heading. Matcher kini menerima variasi spasi dengan label, hitungan dan kata tugas tetap wajib. Penanda keterlambatan diperiksa lewat data-overdue pada section.
- Setelah format khusus TaskGroup.test.tsx, dari `studenthub_apps` tes terarah lulus 14/14 (kelompok 4, tugas 3, kosong 1, interaksi 5, aksesibilitas 1). Suite penuh lulus 77/77 dalam 5 file termasuk 63 tes regresi. Prettier check, lint, typecheck dan git diff --check lulus. Git memperingatkan LF ke CRLF pada AGENTS.md dan TaskCard.tsx. File tes untracked berada di luar diff biasa. Blocker aktif nihil.

### Tahap 16.7.5 — Component test TaskListState (PASS)

- Branch `s1-ras-1-task-card-group`, HEAD `0624f0d`. File baru `studenthub_apps/components/features/tasks/TaskListState.test.tsx` memakai jsdom, React Testing Library, import relatif, cleanup eksplisit dan callback retry lokal. Enam tes mencakup loading, error dengan satu callback per klik, empty REQ-18, serta transisi loading → error, error → loading dan loading → empty lewat rerender.
- Loading dan empty memakai role status, skeleton dekoratif memakai aria-hidden, dan error memakai role alert dengan tombol bernama Coba Lagi. Pemeriksaan DOM tidak menemukan masalah aksesibilitas pada cakupan tersebut. Pengumuman aktual pembaca layar memerlukan pemeriksaan terpisah.
- Dari `studenthub_apps`, spawn EPERM teratasi dengan izin worker tambahan. Prettier awal meminta format khusus file baru. Setelah format, `npm test -- --run components/features/tasks/TaskListState.test.tsx` lulus 6/6 dan `npm test -- --run` lulus 83/83 dalam enam file, termasuk 77 tes sebelumnya. Prettier check file baru, lint, typecheck dan git diff --check lulus. Git memperingatkan LF ke CRLF pada AGENTS.md dan TaskCard.tsx. Diff biasa hanya mencakup file terlacak. Blocker aktif nihil.

### Tahap 16.7.6 — Regresi dan pemeriksaan kualitas S1-RAS-1 (PARTIAL)

- Branch `s1-ras-1-task-card-group`, HEAD `0624f0d`, pembanding lokal `origin/main` 4f5394c. Hanya bagian ini ditambahkan pada tahap QA. Bukti browser di tabel berasal dari catatan preview dan tahap 15.5. Tahap ini memakai pemeriksaan statis, Node, Vitest dan jsdom.
- Di `studenthub_apps`, `npm test -- --run --reporter=verbose` lulus setelah izin worker tambahan untuk spawn EPERM. Vitest 5.1.2 menjalankan 6/6 file, 83 lulus, 0 gagal, 0 skip/todo. S1-RAS-1 mencakup 82 tes (grouping 11, timestamp 34, TaskCard 17, TaskGroup 14, TaskListState 6). Sanity 1 hanya memeriksa runner.
- `npm run lint` dan `npx --no-install tsc --noEmit` lulus. `npm run build` awal gagal mengunduh Geist dan Geist Mono dari Google Fonts di layout. Setelah izin jaringan tambahan, build lulus dan menghasilkan lima halaman statis termasuk `/rasya-preview`.
- `npm run format:check` gagal, exit 1 pada 20 file. Workflow CI menjalankan pemeriksaan ini sebelum typecheck, Vitest dan build. Tujuh file implementasi terdampak di components/features/tasks (TaskCard.tsx, TaskGroup.tsx, TaskListState.tsx, presentation.ts, fixtures.ts) dan lib/utils (group-tasks.ts, task-timestamp.ts), ditambah app/rasya-preview/page.tsx sementara. Dua belas file bersama meliputi AGENTS.md aplikasi, app/globals.css, app/layout.tsx, app/page.tsx, eslint.config.mjs, lib/utils/sanity.test.ts, next.config.ts, package-lock.json, package.json, README.md, tsconfig.json, vitest.config.mts. Kelima tes fitur lolos pemeriksaan format.

**Matriks cakupan S1-RAS-1** — Acuan Task-Rasya, REQ-15/16/18/19, REQ-53 dan REQ-57. Kolom Chrome merujuk hasil terdokumentasi. Tanda — berarti bukti spesifik belum tercatat.

| Kriteria | Implementasi | Bukti Vitest | Chrome terdahulu | Perlu diperiksa |
|---|---|---|---|---|
| Judul | Ya, h3 | TaskCard T2 dan urutan artikel TaskGroup | Urutan T1–T7 | Judul panjang secara visual |
| Kode/nama mata kuliah | Ya | TaskCard T2 memeriksa kedua nilai | Teks panjang, umum | Kode panjang dan nama multibaris |
| Deadline | Ya, WIB dan fallback | TaskCard T1, UTC lintas hari, input invalid dan 34 tes parser | — | Format lokal lintas browser |
| Tautan | Ya | TaskCard filter, deduplikasi, target dan rel | Ukuran dan fokus | Navigasi eksternal aktual |
| Indikator selesai | Ya, teks dan centang | TaskCard T2/T3, TaskGroup data-overdue | Perubahan completion | Visibilitas label terlambat lewat CSS |
| Aksi completion | Ya, callback parent lokal | ID, boolean, klik sekali dan rerender | Tandai dan batalkan | Fokus setelah kartu pindah atau hilang |
| Grouping | Ya, 4 kelompok WIB | T1 / T4,T2,T3 / T5 / T6,T7, batas H±7 dan tahun baru | Urutan awal, T1 keluar | Konfirmasi PM H−7 kalender dan prioritas H0 dengan Rafli |
| Sorting | Ya, status lalu waktu dan ID | groupTasks urutan seri dan completion, TaskGroup menjaga input | Perubahan urutan T4 | Tinjau data seri dengan reviewer |
| Loading | Ya | TaskListState status dan skeleton | State daftar | Pengumuman pembaca layar |
| Error | Ya | Alert, retry sekali dan transisi | Retry dan gagal | Fokus setelah retry |
| Empty | Ya, global dan per kelompok | Pesan REQ-18, kelompok nol kartu | Empty dan kelompok kosong | Verifikasi parent menyembunyikan semua seksi kosong |
| Pending | Ya, per ID | Disabled dan isolasi kartu | Pending per ID | Pengumuman aktual |
| Sukses | Ya, dua arah | Status sesuai hasil parent | Sukses dan pembatalan | Pengumuman ketika kartu keluar |
| Aksesibilitas | Sebagian terverifikasi | Role, nama, label, status dan alert | Fokus 17 kontrol | Kontras, nama bagian dan pembaca layar |
| Mobile dan sentuhan | Ya | Geometri memerlukan browser | 360/768/1280 px terang/gelap, teks panjang, tanpa overflow horizontal, target minimal 44 × 44 px | Review manual perangkat sentuh |
| Reusability | Ya, props dan callback | Render terisolasi dan rerender | Komposisi preview | Validasi pemakaian ulang saat halaman tersedia |
| Fixture lokal | Ya, T1–T7 | Input tetap, array beku dan waktu eksplisit | Reset fixture | Pastikan preview keluar dari PR |

**Temuan QA**

- Lima suite memakai input tetap, callback lokal dan cleanup eksplisit di ketiga suite React. Tidak ditemukan ketergantungan jam sistem, mock produksi, assertion kosong, tes dinonaktifkan atau duplikasi tanpa tujuan. Overlap grouping dan TaskGroup menguji logika dan penerusan urutan. Matcher heading menerima spasi nol sehingga nama seperti Terlambat1tugas bisa lulus. Periksa pemisahan label dan jumlah di accessibility tree browser. Pemeriksaan skeleton hanya membuktikan adanya elemen aria-hidden. jsdom tidak membuktikan visibilitas Tailwind atau pengumuman aktual. Layout global memakai lang=en sedangkan preview memakai lang=id. Verifikasi bahasa dengan pemilik layout.
- Review statis komponen, utilitas, fixture, tes dan preview menemukan allowlist protokol HTTP(S), target _blank dan rel noopener noreferrer. Data simulasi lokal. Tidak ditemukan indikasi kredensial, roster nyata, query Supabase, service role, import server-only, atau perubahan konfigurasi bersama. Filter published merupakan prasyarat pemanggil. Jendela tujuh hari masih mengikuti Asumsi 11.
- Git diff --check working tree, staged dan origin/main...HEAD lulus. Ada peringatan LF ke CRLF untuk AGENTS.md dan TaskCard.tsx. Lima tes untracked diperiksa langsung, tanpa trailing whitespace atau conflict marker dan semua berakhir newline. Staging kosong. Sembilan file tambahan terhadap basis lokal mencakup tujuh file S1, AGENTS.md root dan preview yang sudah tracked. Perubahan lokal sebelum QA berupa AGENTS.md, satu import relatif TaskCard.tsx dan lima tes untracked. CI yang hanya memakai HEAD belum menerima lima tes tersebut.
- Blocker untuk CI adalah format. Koordinasikan 12 file bersama dengan pemiliknya dan format tujuh file S1 setelah izin. Hapus route preview sebelum PR final, konfirmasi cakupan AGENTS.md, sertakan kelima tes beserta perbaikan import saat penyiapan PR, lalu verifikasi ulang. Review Rafli dan pemeriksaan aksesibilitas manual masih terbuka.

### Tahap 16.7.7 — Format Prettier terbatas (PASS untuk lingkup S1-RAS-1)

- Branch `s1-ras-1-task-card-group`, HEAD `0624f0d`. Status awal sudah memuat AGENTS.md, import relatif TaskCard dan lima tes untracked. Prettier lokal --write hanya pada TaskCard.tsx, TaskGroup.tsx, TaskListState.tsx, fixtures.ts, presentation.ts, group-tasks.ts dan task-timestamp.ts.
- Diff ditinjau terhadap kondisi awal. Setelah memperhitungkan import relatif `../../../lib/utils/task-timestamp` yang sudah ada, ketujuh file sesuai hasil Prettier atas sumber HEAD. Struktur AST TypeScript dan literal setara setelah normalisasi spasi JSX dan tanda kurung. Hash lima tes dan preview sama sebelum dan sesudah.
- Dari studenthub_apps, Prettier scoped lulus untuk 7 implementasi dan 5 tes fitur. Vitest dengan izin worker tambahan lulus 83/83 di 6 file. Lint, tsc --noEmit dan git diff --check lulus. Build awal terkena spawn EPERM saat TypeScript. Build ulang dengan izin tambahan lulus, termasuk route sementara /rasya-preview yang perlu dikeluarkan sebelum PR final.
- Format global masih gagal (exit 1), turun dari 20 ke 13 file. Sisa berupa preview serta 12 file bersama pada daftar QA 16.7.6. Format global masih memblokir CI. Git memperingatkan konversi LF ke CRLF.

### Tahap 16.8.5 — Migrasi struktur src S1-RAS-1 (verifikasi statis)

- Branch `s1-ras-1-task-card-group`, HEAD `9b9be0e`, basis lokal origin/main `a1c561b` sudah menjadi ancestor. Working tree awal bersih. Seluruh 13 file berpindah di dalam studenthub_apps. Lima file di `src/components/features/tasks/` (TaskCard, TaskGroup, TaskListState, presentation dan fixtures), dua di `src/lib/utils/` (group-tasks dan task-timestamp), lima tes fitur di `tests/unit/`, dan preview sementara di `src/app/rasya-preview/page.tsx`. Hapus preview sebelum PR final.
- README aplikasi dan Design §2 menempatkan tes unit di tests/unit bersama env dan boundaries. Vitest memakai glob **/*.test.{ts,tsx}, default node dan directive jsdom pada tiga tes React. TypeScript strict dan Vitest memetakan @ ke src. TaskCard dan lima tes memakai alias untuk import lintas lokasi. Import lokal sesama direktori tetap relatif. Komponen mematuhi batas ESLint client/server.
- Dokumentasi Next.js lokal 16.5.3 sesuai manifest. Root app lama sudah hilang sehingga src/app menjadi App Router dan path preview tetap /rasya-preview. Sanity Yazka tetap di lib/utils/sanity.test.ts, sedangkan modul UI kit src/lib/utils.ts berdampingan dengan direktori src/lib/utils/.
- Perbandingan statis terhadap HEAD setelah normalisasi EOL dan import menunjukkan 7 file identik dan 6 hanya berubah pada import. Target import lokal tersedia dan sama dengan modul asal setelah relokasi. Seluruh lokasi lama fitur kosong atau sudah dihapus. Pemeriksaan langsung file tujuan mencakup whitespace, newline dan conflict marker. Git menampilkan penghapusan serta file baru untracked sampai tahap staging yang terpisah.
- CI memakai Node 22 dan npm ci. Lockfile memuat Vitest 5.1.2, Next 16.5.3, React 19.3.1, ESLint 9.39.5, serta tambahan paket UI dan Supabase. Build CI memasok NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, EMAIL_PROVIDER dan CRON_SECRET. NEXT_PUBLIC_APP_URL opsional. Tes fitur berbasis fixture lokal. Konfigurasi bersama dikelola tim.
- Tahap ini hanya verifikasi statis. Instalasi bersih npm ci dan pengujian runtime menunggu tahap berikut. Baseline 83/83 berasal dari sebelum merge. Jumlah tes setelah merge perlu dihitung ulang karena ada tes tim baru. Belum dilakukan integrasi UI kit.


### Tahap 16.8.7 — Integrasi UI Kit resmi S1-RAS-1

- TaskCard memakai Card, CardContent, CardFooter, Badge dan Button dari @/components/ui. Article dan h3 tetap memberi nama kartu. Badge asChild mempertahankan strong. Button default untuk menandai selesai dan outline untuk membatalkan. Pending menonaktifkan tombol per ID. Validasi HTTP(S), rel aman, WIB, fallback dan callback tetap berlaku.
- TaskGroup memisahkan label heading dari hitungan Badge secondary/destructive. TaskListState memakai Card, Skeleton dekoratif dengan motion-reduce:animate-none dan Button untuk retry. Preview /rasya-preview memakai Card dan Button dengan kontrol fixture serta simulasi lokal yang sama. Hapus preview sebelum PR.
- Token mengikuti tema aplikasi, termasuk primary, secondary, card, muted-foreground, destructive, border dan ring. Target interaktif memakai min-h-11 min-w-11. Ukuran aktual, fokus, pembacaan heading, wrapping URL dan pergantian badge terlambat via CSS perlu QA browser.
- Dari studenthub_apps, npm test -- --run awal terhambat spawn EPERM sebelum tes berjalan. Setelah izin worker tambahan, 90/90 tes lulus dalam 8 file. npm run lint, npx --no-install next typegen, npx --no-install tsc --noEmit dan Prettier scoped pada 13 file termasuk preview lulus. Format --write terbatas pada empat TSX yang diizinkan.
- git diff --check lulus dengan peringatan LF ke CRLF untuk AGENTS.md. Pemeriksaan langsung 13 file untracked lulus untuk trailing whitespace, newline akhir dan conflict marker. Migrasi masih unstaged. Tidak ada blocker aktif. Build, dev server, QA browser dan format global belum dijalankan pada tahap ini.


### Tahap 16.8.8 — Final Browser QA S1-RAS-1 (PARTIAL)

- Branch s1-ras-1-task-card-group pada 9b9be0e. Chrome Headless lewat CDP, /rasya-preview HTTP 200 di 127.0.0.1:3137. Next dev menerima env dummy lokal dan provider email memory. Layout lang=id, Inter loaded, slot UI kit dan token aktif. Tema gelap lewat class dark pada html. Tidak ada exception, error console, hydration error atau request Supabase yang teramati. Import klien diperiksa statis. Server, profil Chrome dan log sementara dibersihkan.
- 37 PASS, 5 FAIL, 1 UNVERIFIED. Delapan kombinasi 360x640, 768x1024, 1280x800, 768x360 dalam tema terang dan gelap lulus pemeriksaan layout normal. Lebar kartu 313/705/792/705 px. Badge 1/3/1/2 dan tujuh waktu WIB terlihat. Judul 300 dan nama mata kuliah 280 karakter tanpa spasi membungkus di DOM sementara. Target minimum 59,375 x 44 CSS px termasuk pemeriksaan kontrol pending dan retry. Data sementara dipulihkan lewat reload.
- 17 skenario fungsi lulus. Urutan T1 | T4 T2 T3 | T5 | T6 T7. Selesai, batal, urutan status dan waktu, T1 keluar, pending terisolasi dan disabled, hasil sukses/gagal, coba ulang aksi, loading, error dan retry daftar, empty serta reset sesuai fixture. URL sementara di memori Chrome hanya merender HTTP(S) unik dengan noopener noreferrer dan target _blank. Tidak membuka tautan eksternal.
- AX Chrome memisahkan label dan jumlah pada empat region dan heading. Nama artikel dan tombol, daftar, status, alert, Tab/Shift+Tab, Enter/Space serta lima skeleton aria-hidden dengan pulse menjadi none saat reduce terverifikasi. Pembaca layar nyata UNVERIFIED. Hitungan mencakup 8 layout, 1 teks panjang, 1 ukuran target, 17 fungsi, 10 keyboard/AX, 2 kontras tema dan 3 pemeriksaan runtime/keamanan.
- Sedang (TaskCard.tsx, TaskGroup.tsx): tema terang, buka Terlambat. Target QA teks kecil 4,5:1. Kontras angka dan status sekitar 4,2:1 dan 4,38:1. Sampel teks gelap terendah 4,64:1.
- Sedang (TaskCard.tsx, TaskGroup.tsx, rasya-preview/page.tsx): pada 768x360 fokus T4 lalu Enter dalam mode Sukses. Fokus seharusnya terlihat setelah urutan berubah. Fokus tetap pada tombol Batalkan Selesai di y=625–669 di luar viewport dalam kedua tema.
- Rendah (TaskCard.tsx): pada 360x640 Tab dari Reset ke T4 dan T5. Ring 3 px seharusnya terlihat utuh, tetapi batas bawah tombol berada di y=639,5 dan 639,75 sehingga sebagian ring terpotong.
- Sedang (rasya-preview/page.tsx dan TaskGroup.tsx): fokus T1 lalu Space. Kartu keluar dengan benar, fokus kembali ke BODY. Tab berikutnya ke T4. Sedang (rasya-preview/page.tsx dan TaskListState.tsx): Error lalu Tab lewat Empty ke Coba Lagi dan Enter. Daftar pulih, fokus kembali ke BODY. Tab berikutnya ke T1. Kedua alur memerlukan tujuan fokus yang jelas setelah kontrol dilepas. Pending juga melepas fokus ketika tombol disabled.
- Tahap QA saja. Build produksi dan perbaikan ditunda. Preview tetap sementara dan harus dihapus sebelum PR. Migrasi belum di-stage.


### Tahap 16.8.9 — Accessibility fixes S1-RAS-1

- F1. Warna teks destructive di atas tint destructive kurang kontras di tema terang. TaskGroup dan TaskCard mempertahankan Badge destructive serta label Terlambat dengan text-foreground lokal. Chrome CDP, komposit warna sRGB untuk jumlah/status memberi 15,08:1 dan 15,86:1 di tema terang, 14,69:1 dan 12,84:1 di tema gelap. Token bersama tetap utuh.
- F2. Sorting mempertahankan node tombol tetapi mengubah posisi setelah render. Parent preview mengingat ID aksi dengan fokus keyboard sekali saja lalu memakai useLayoutEffect dan ref daftar. Fokus tanpa scroll otomatis, scroll instan hanya saat kontrol di luar viewport. Pada 768x360 Enter di T4 mempertahankan fokus di tombol y=158–202 dalam dua tema, termasuk saat reduced motion. Klik pointer tidak memicu scroll pemulihan.
- F3. Di 360x640 batas bawah T4/T5 saat Tab adalah 639,5/639,75 px dan batas kartu 655,5/655,75 px. Ring 3 px berada di luar viewport dan utuh setelah scroll 12 px. Tidak ditemukan clipping oleh ancestor kartu. Perilaku viewport masih terlihat, tanpa workaround.
- F4/F5. Saat kartu terakhir overdue atau tombol Coba Lagi dilepas, browser menjatuhkan fokus ke body. Parent sekarang memfokuskan heading kelompok pertama berisi tugas (Hari ini 3 tugas). Tab berikutnya ke T4. Saat pending, disabled native dan guard dipertahankan. Fokus keyboard menuju status lokal lalu kembali ke aksi terkait bila menyelesaikan simulasi via keyboard. Klik berulang diblokir dan kartu lain tetap aktif.
- Panduan /today dan /tasks sebelum menghapus preview: parent menyimpan ID aksi keyboard yang masih relevan, mencari button[data-task-action] dalam ref daftar setelah commit, memakai status artikel untuk pending, dan heading kelompok berisi tugas bila kartu hilang atau retry berhasil. Bila daftar habis, sediakan heading atau pesan kosong yang bisa difokuskan. Untuk hasil async, batalkan permintaan fokus ketika pengguna telah berpindah. Komponen presentasional hanya menyediakan target, tabIndex -1 dan indikator fokus. Props dan callback tetap sama.
- Validasi lulus: Vitest 90/90 di 8 file, lint, Next typegen, tsc --noEmit, Prettier scoped 13 file setelah format preview saja, git diff --check dengan peringatan EOL AGENTS.md. Chrome Headless CDP di loopback memakai dummy env. Regresi 17/17, empat viewport 360x640, 768x1024, 1280x800, 768x360 dalam dua tema. Minimum 59,375 x 44 CSS px. Judul 300 dan nama mata kuliah 280 karakter sementara membungkus tanpa overflow. Tidak teramati error console, hydration atau request eksternal. Screen reader aktual belum diuji. Server, Chrome dan direktori sementara telah dibersihkan.


### Tahap 16.8.11 — Kontrak integrasi S1-RAS-1 setelah preview

- Parent klien menyimpan daftar tugas dan feedback per ID. Untuk satu kartu, gunakan `<TaskCard task={task} actionFeedback={feedback[task.id]} onToggleComplete={handleToggle} />`. Callback `handleToggle(taskId: string, nextIsCompleted: boolean): void` menerima status tujuan. Parent menetapkan pending per ID, memperbarui isCompleted setelah konfirmasi dan mengirim `{ status: "success", isCompleted }` atau `{ status: "error" }` saat gagal. Feedback absen berarti idle.
- Untuk daftar, parent memanggil `groupTasks(tasks, now)` pada tugas published dengan now ISO berzona, lalu merender `<TaskGroup key={group.key} group={group} actionFeedbackByTaskId={feedback} onToggleComplete={handleToggle} />` per kelompok sesuai urutan hasil. Jika semua kelompok kosong, tampilkan `<TaskListState state="empty" />` sebagai pengganti kelompok. Gunakan state loading saat memuat dan error dengan onRetry untuk mencoba lagi.
- Terapkan panduan fokus parent tahap 16.8.9 setelah commit DOM. Cocokkan dataset.taskAction dengan ID, cari status pending melalui `closest("article")` lalu `[role="status"]`. Setelah pengurutan ulang, fokuskan kembali tombol yang tersedia. Sesudah penghapusan overdue atau retry, pilih heading lewat `section:has(article) h2` di dalam ref daftar. Siapkan heading stabil dengan tabIndex -1 di parent saat daftar habis. Batalkan pemulihan bila fokus pengguna berpindah selama respons async.


**Hasil cleanup dan validasi 16.8.11**

- Port 3137 bebas, proses dev preview berhenti dan staging kosong. Halaman sementara beserta direktori kosong di src/app dihapus. Path lama app tetap terhapus. Pencarian di source, tes dan konfigurasi tidak menemukan referensi aktif.
- Git mengabaikan .next dan tidak melacak isinya. Tipe lama di .next/types dan .next/dev/types masih menyebut preview sehingga kedua direktori generated itu dibersihkan. Next typegen lulus dan tipe baru bebas dari route preview.
- SHA-256 seluruh 12 deliverable identik sebelum dan sesudah cleanup. Vitest 90/90 di 8 file, tsc --noEmit, ESLint, Prettier scoped 12 file serta git diff --check lulus. Peringatan EOL AGENTS.md. Pemeriksaan langsung 12 file untracked bersih dari trailing whitespace dan penanda konflik. Staging tetap kosong.
- Catatan F3 dan keterbatasan pembaca layar tahap 16.8.9 masih berlaku. Verifikasi pemulihan fokus saat integrasi parent berikutnya. Build produksi belum dijalankan.


### Tahap 16.8.12 — Final Production Build S1-RAS-1

- Pemeriksaan awal pada branch s1-ras-1-task-card-group, HEAD 9b9be0e. origin/main sudah terintegrasi, staging kosong, port 3137 bebas, dependency tersedia dan .next diabaikan Git. Env dummy per proses dengan URL Supabase loopback, kunci dummy dan EMAIL_PROVIDER=memory.
- npm run build pertama exit 1 karena next/font dari layout bersama gagal mengambil Inter. Pengulangan dengan izin jaringan untuk Google Fonts berhasil (exit 0). Next.js 16.5.3 Turbopack, kompilasi 620 ms, TypeScript 3,5 s, koleksi data dengan 10 worker, generasi statis 9/9 dalam 547 ms. Ringkasan statis /, /_not-found, /403, /activate, /login, /today dan /ui. Manifest juga memuat /_global-error dan /favicon.ico, tanpa route dinamis. Preview absen di manifest produksi. Referensi lama hanya ditemukan di cache .next/dev.
- npm run start -- -H 127.0.0.1 -p 3137 siap dalam 206 ms. GET / HTTP 200 dengan konten halaman awal dan GET /rasya-preview HTTP 404. Stderr kosong, tidak teramati error runtime S1-RAS-1 pada dua request. Server dan worker dihentikan, port bebas, log sementara dibersihkan. Integrasi halaman konsumen belum diuji.
- Vitest 90/90 (8 file), ESLint, tsc --noEmit, Prettier scoped 12 file dan git diff --check lulus. Peringatan EOL pada AGENTS.md. Hash SHA-256 12/12 identik dan snapshot 85 file kerja non-env sama sebelum append ini. npm run format:check exit 1 pada 41 file bersama, 0 deliverable. Langkah wajib di .github/workflows/ci.yml ini perlu koordinasi tim. CI remote dan ukuran PR belum dievaluasi.
- F3 di batas viewport Chrome masih berlaku tanpa clipping Card atau ancestor. Pembaca layar aktual belum diuji. Parent /today dan /tasks bertanggung jawab atas pemulihan fokus. Seluruh perubahan masih unstaged.
