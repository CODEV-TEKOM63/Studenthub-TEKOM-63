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
