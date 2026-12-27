# PRD Technical: StudentHub

| | |
|---|---|
| **Produk** | StudentHub (platform informasi digital TEK 63) |
| **Tech Lead** | Affan |
| **Status** | Draft v2.4, siap eksekusi (revisi 11 Des 2026: Brevo dengan domain sebagai pengirim utama, Gmail cadangan, Telegram `/selesai`, rekap WA per tanggal) |
| **Dokumen pasangan** | PRD-Business-StudentHub.md (ID fitur F-xx merujuk ke dokumen itu) |
| **Periode** | 23 Desember 2026 - 12 Januari 2027 (target); buffer maksimal sampai 26 Januari 2027 |

> **Catatan rilis 1 (Phase 1): tidak ada upload file dan tidak ada Supabase Storage.** Penyebutan Storage dan `attachment_url` di dokumen ini digantikan oleh [requirements](../requirements.md) (Asumsi 12) dan [design v1.1](../design-v1.1.md): lampiran hanya berupa tautan di kolom `links text[]`.

---

## 1. Tujuan Teknis

Membangun StudentHub sebagai aplikasi web yang:
- Berjalan sepenuhnya di **free tier** (target ±140 pengguna, trafik rendah).
- **Sederhana dan mudah diwariskan** ke angkatan berikutnya (tidak over-engineered).
- Aman: hanya mahasiswa yang didaftarkan admin yang bisa mengaktifkan akun dan login, dan hak akses ditegakkan di level database.
- Mudah dirawat lewat alur kerja CodeForge (PR kecil, review silang, CI otomatis).
- Mendukung metrik utama (pengguna aktif mingguan): dari tautan di grup WhatsApp, pengguna harus sampai ke daftar tugas dalam beberapa ketukan, dan aktivitas harus terukur tanpa melacak isi halaman.

## 2. Keputusan Arsitektur

| Keputusan | Pilihan | Alasan |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript** | Tim sudah familiar dengan React; SSR/ISR cocok untuk konten informasi |
| Database + Auth + Storage | **Supabase (Postgres)** | Satu paket: Postgres, sesi dan hashing password siap pakai, RLS untuk keamanan |
| Hosting | **Vercel (Hobby)** | Integrasi Next.js terbaik, preview deployment per PR |
| Domain | **studenthub.web.id** | Tautan di grup WA lebih tepercaya; memungkinkan pengirim email berdomain sendiri (SPF/DKIM) untuk pengirim Brevo (utama) |
| UI | **Tailwind CSS + shadcn/ui** | Cepat, konsisten, mudah dikustomisasi |
| Validasi | **zod** | Satu skema untuk form dan API |
| Email | **Brevo dengan domain `studenthub.web.id`** (utama, API atau SMTP) + **Gmail akun organisasi** (SMTP, cadangan) | Gratis; batas Brevo 300 email per hari dan Gmail 500 per 24 jam cukup untuk ±140 pengguna; semua pengiriman lewat satu fungsi `sendEmail()` sehingga penyedia bisa diganti |
| Bot | **Telegram Bot API** | Gratis; pengingat lewat webhook dan cron |
| Tes | **Playwright (e2e)** + tes unit seperlunya | Memastikan alur utama tidak rusak |
| CI/CD | **GitHub Actions + Vercel** | Lint, typecheck, build, preview otomatis |

**Kenapa Supabase, bukan pure Next.js:** Vercel tidak menyediakan database persisten gratis. Data StudentHub dinamis (admin CRUD, bookmark, login), sehingga butuh database dan auth. Pure Next.js dengan file statis hanya cocok untuk konten yang tidak pernah berubah oleh admin.

**Prinsip:** satu aplikasi monolit Next.js. Tidak ada microservices, tidak ada server terpisah, dan tidak ada infrastruktur yang perlu dijaga 24 jam.

### Diagram tingkat tinggi

```
Mahasiswa / Admin (browser, HP)
        │
        ▼
   Vercel (Next.js App Router)
   ├─ Server Components / Route Handlers
   ├─ Middleware (sesi + guard route + wajib ganti password)
   ├─ Webhook Telegram (hubungkan akun)
   └─ Cron (pengingat tugas dan deadline)
        │
        ▼
   Supabase
   ├─ Auth (email + password; login via NIM)
   ├─ Postgres + RLS
   └─ Storage (opsional: gambar/poster)
        │
        ▼
   Brevo dengan domain (cadangan: Gmail SMTP organisasi)  +  Telegram Bot API
```

## 3. Struktur Project

```
studenthub/
├─ src/
│  ├─ app/
│  │  ├─ (public)/            # landing, pengumuman, tugas, beasiswa, lomba, kalender, info
│  │  ├─ (auth)/login/        # input email IPB (aktivasi), login NIM; modal ganti password ada di layout
│  │  ├─ (user)/today/        # "Tugas Hari Ini" (tujuan tautan WA)
│  │  ├─ (user)/bookmarks/    # area pengguna login
│  │  ├─ admin/               # panel admin (guard role)
│  │  ├─ api/                 # route handler (aktivasi, cron, webhook Telegram, bug report)
│  │  └─ layout.tsx
│  ├─ components/
│  │  ├─ ui/                  # shadcn/ui + komponen dasar
│  │  └─ features/            # komponen per fitur
│  ├─ lib/
│  │  ├─ supabase/            # client server & browser helper
│  │  ├─ validators/          # skema zod, aturan standar password
│  │  └─ utils/
│  ├─ types/                  # tipe hasil generate dari schema Supabase
│  └─ middleware.ts
├─ supabase/
│  ├─ migrations/             # SQL migration (versi terkontrol)
│  └─ seed.sql
├─ tests/e2e/                 # Playwright
├─ .github/
│  ├─ workflows/ci.yml
│  └─ pull_request_template.md
├─ .env.example
└─ README.md, CONTRIBUTING.md
```

## 4. Model Data

Skema awal (dapat disesuaikan oleh Backend Lead). Semua tabel di schema `public`, memakai `uuid` sebagai primary key dan `timestamptz` untuk waktu.

### `student_roster` (diisi admin, sumber kebenaran siapa yang boleh masuk)
| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid (PK) | |
| nim | text | unik |
| full_name | text | |
| ipb_email | text | unik; huruf kecil; format `^[a-z0-9._-]+@apps\.ipb\.ac\.id$` (satu NIM satu email) |
| status | enum(`registered`, `password_sent`, `verified`, `disabled`) | default `registered` |
| password_sent_at | timestamptz | nullable; terisi saat password awal dikirim (hanya sekali) |
| password_expires_at | timestamptz | nullable; `password_sent_at` + 7 hari |
| verified_at | timestamptz | nullable; terisi saat login pertama berhasil |
| auth_user_id | uuid | nullable; terisi saat akun Supabase Auth dibuat |
| created_by | uuid (FK profiles) | admin yang mendaftarkan |
| created_at | timestamptz | |

Data ini sensitif: **tidak boleh di-commit ke repo**, diimpor lewat panel admin, dan hanya bisa diakses admin. Password awal tidak disimpan di tabel ini: sistem membuatnya saat dikirim, dan hanya hash-nya yang tersimpan di Supabase Auth.

### `profiles`
| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid (PK, FK ke `auth.users`) | |
| email | text | unik |
| full_name | text | |
| nim | text | unik, FK ke `student_roster.nim` |
| (peran) | | Setiap akun aktif otomatis berperan mahasiswa. Peran tambahan (`admin`, `pj_matkul`, `curator`) disimpan di tabel `user_roles`, sehingga satu pengguna bisa memegang beberapa peran |
| is_active | boolean | default true; false bila akun dinonaktifkan |
| must_change_password | boolean | default true; false setelah ganti password |
| password_changed_at | timestamptz | nullable |
| created_at | timestamptz | |

### `announcements`
| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid (PK) | |
| title | text | |
| body | text | markdown sederhana |
| category | text | mis. akademik, umum, acara |
| is_pinned | boolean | default false |
| status | enum(`draft`, `published`) | |
| published_at | timestamptz | nullable |
| created_by | uuid (FK profiles) | |
| created_at, updated_at | timestamptz | |

### `scholarships`
| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid (PK) | |
| title | text | |
| organizer | text | |
| description | text | |
| requirements | text | |
| deadline | date | |
| apply_url | text | |
| status | enum(`draft`, `published`) | |
| created_by | uuid (FK) | |
| created_at, updated_at | timestamptz | |

### `competitions`
Struktur sama seperti `scholarships`, ditambah `category` (mis. coding, desain, riset) dan `prize` (opsional).

### `bookmarks`
| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid (PK) | |
| user_id | uuid (FK profiles) | |
| item_type | enum(`scholarship`, `competition`) | |
| item_id | uuid | |
| created_at | timestamptz | |

Constraint unik pada (`user_id`, `item_type`, `item_id`).

### `courses`
`id`, `code`, `name`, `semester` (mis. `2026-2027-genap`), `is_active` (boolean). Mata kuliah berganti tiap semester: admin menambah mata kuliah semester baru dan menonaktifkan yang lama (tugas lama tetap tersimpan). Penetapan PJ-Matkul di `course_pj` mengikuti mata kuliah, sehingga otomatis berganti tiap semester.

### `user_roles` (peran tambahan)
| Kolom | Tipe | Catatan |
|---|---|---|
| user_id | uuid (FK profiles) | |
| role | enum(`admin`, `pj_matkul`, `curator`) | |
| assigned_by | uuid (FK profiles) | admin yang menetapkan |
| created_at | timestamptz | |

Unik pada (`user_id`, `role`). Satu pengguna boleh memegang beberapa peran (mis. komting sekaligus kurator). Fungsi bantu di database: `has_role(role)`, `is_admin()`, dan `can_manage_content()` (admin atau kurator). Hanya admin yang bisa menulis tabel ini.

### `course_pj` (komting/PJ per mata kuliah)
`user_id` (FK profiles), `course_id` (FK courses), `assigned_by`, `created_at`. Unik pada (`user_id`, `course_id`). Dasar kebijakan RLS: PJ-Matkul hanya bisa menulis tugas untuk mata kuliah yang ditetapkan kepadanya.

### `tasks` (tugas harian)
| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid (PK) | |
| course_id | uuid (FK courses) | |
| title | text | |
| description | text | markdown sederhana |
| due_at | timestamptz | batas pengumpulan |
| attachment_url | text | nullable (link atau file di Storage) |
| status | enum(`draft`, `published`) | |
| created_by | uuid (FK profiles) | |
| created_at, updated_at | timestamptz | |

### `task_completions`
`user_id`, `task_id`, `completed_at`. Unik pada (`user_id`, `task_id`). Dipakai agar pengingat tidak dikirim untuk tugas yang sudah selesai.

### `notification_preferences`
| Kolom | Tipe | Catatan |
|---|---|---|
| user_id | uuid (PK, FK profiles) | |
| email_enabled | boolean | default true |
| telegram_enabled | boolean | default false |
| remind_days_before | int[] | default `{1,0}` (H-1 dan hari-H) |

### `telegram_links` dan `telegram_link_codes`
- `telegram_links`: `user_id`, `chat_id` (bigint, unik), `linked_at`.
- `telegram_link_codes`: `user_id`, `code_hash`, `expires_at`, `used_at`. Kode sekali pakai, berlaku singkat.

### `notification_log`
`id`, `user_id`, `channel` (email/telegram), `item_type`, `item_id`, `kind` (mis. `D-1`), `status`, `sent_at`. Unik pada (`user_id`, `channel`, `item_type`, `item_id`, `kind`) agar pengiriman idempoten dan tidak dobel.

### `auth_attempts`
`id`, `nim`, `ip_hash`, `type` (activate/login), `success`, `attempted_at`. Dipakai untuk rate limit dan deteksi penyalahgunaan.

### `daily_activity` (pengukuran pengguna aktif mingguan)
| Kolom | Tipe | Catatan |
|---|---|---|
| user_id | uuid (FK profiles) | |
| activity_date | date | tanggal WIB |
| first_source | enum(`direct`, `wa`, `email`, `telegram`) | sumber kunjungan pertama hari itu |
| created_at | timestamptz | |

Primary key (`user_id`, `activity_date`). Satu baris per pengguna per hari, ditulis saat permintaan terautentikasi pertama hari itu. Tidak menyimpan halaman, isi, atau alamat IP. Pengguna aktif mingguan = jumlah `user_id` unik dalam 7 hari terakhir dibagi jumlah roster.

### `academic_pages` (info akademik dan FAQ)
| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid (PK) | |
| kind | enum(`academic`, `faq`) | |
| title | text | |
| body | text | markdown sederhana |
| sort_order | int | urutan tampil |
| status | enum(`draft`, `published`) | |
| updated_by | uuid (FK profiles) | |
| created_at, updated_at | timestamptz | |

### `bug_reports`
`id`, `user_id` (nullable), `message`, `page_url`, `created_at`, `status`.

### `content_suggestions` (stretch, F-14)
`id`, `submitted_by`, `type`, `payload` (jsonb), `status` (pending/approved/rejected), `reviewed_by`, `created_at`.

### Index yang disarankan
- `scholarships(deadline)`, `competitions(deadline)`, `tasks(due_at)` dan `announcements(published_at desc)`.
- `student_roster(nim)` dan `student_roster(ipb_email)` (unik), serta `auth_attempts(nim, attempted_at)`.
- `course_pj(user_id)`, `user_roles(user_id)` dan `daily_activity(activity_date)`.
- Index pencarian teks (`pg_trgm` atau `tsvector`) pada `title` untuk fitur pencarian.
- Index pada `bookmarks(user_id)`.

## 5. Autentikasi dan Otorisasi

### Akun, verifikasi, dan login (NIM + password)

Tidak ada pendaftaran mandiri dan tidak ada OAuth. Admin mendaftarkan akun lebih dulu; pengguna hanya meminta password awal lewat email IPB-nya.

**Status akun** (`student_roster.status`): `registered` → `password_sent` → `verified`; `disabled` bila dinonaktifkan admin.

**Alur**
1. **Admin mengisi `student_roster`** (NIM, nama, email IPB `@apps.ipb.ac.id`) lewat panel atau impor CSV. Status `registered`. Admin tidak mengetahui password apa pun.
2. **Halaman input email IPB (`/activate`).** Format dan domain dicek di klien untuk umpan balik cepat; server mengulang validasi (domain, rate limit, cek database). Bukan `@apps.ipb.ac.id`: minta email IPB resmi. Domain IPB tetapi tidak terdaftar: "Akun tidak terdaftar di dalam sistem" disertai arahan menghubungi admin.
3. **Pengecekan status (server):**
   - `verified`: arahkan ke `/login`.
   - `registered`: buat user di Supabase Auth (email IPB) dengan **password acak** (CSPRNG, minimal 16 karakter, unik per akun; hanya hash yang tersimpan), buat `profiles` dengan `must_change_password = true`, isi `password_sent_at` dan `password_expires_at` (7 hari), ubah status ke `password_sent`, lalu kirim email berisi password awal. **Dikirim sekali.** Arahkan ke `/login` dengan info bahwa password dikirim ke email IPB. Bila pengiriman email gagal, status dikembalikan ke `registered` agar bisa dicoba lagi (rate limit tetap berlaku).
   - `password_sent`: **tidak mengirim lagi.** Tampilkan "Password awal sudah dikirim pada [waktu], cek inbox atau folder spam. Bila tidak ada, hubungi admin."
4. **Login (`/login`).** NIM + password; server mencari akun dari NIM, memanggil `signInWithPassword`, dan membatasi percobaan gagal.
5. **Verifikasi kredensial.** Gagal: "password tidak cocok atau NIM tidak ditemukan". Berhasil: bila status `password_sent` dan memakai password awal, ubah status menjadi `verified` dan isi `verified_at`. Password awal yang melewati `password_expires_at` ditolak dengan arahan menghubungi admin. Lalu arahkan ke halaman utama.
6. **Ganti password wajib (modal).** Selama `must_change_password = true`, halaman utama menampilkan modal yang tidak bisa ditutup, lengkap dengan kriteria password. **Modal hanya lapisan tampilan: server (middleware, Server Action, dan RLS) menolak semua akses data fitur selama flag masih true**, sehingga tidak bisa dilewati lewat API. Setelah berhasil: flag false, `password_changed_at` terisi, sesi lain dicabut, dan tujuan awal (mis. tautan WA lewat `next`) dipulihkan.
7. **Reset oleh admin.** Satu-satunya jalur kirim ulang: sistem membuat password awal baru, mengirim email, mengatur ulang `must_change_password`, status ke `password_sent`, dan masa berlaku 7 hari baru.

**Aturan password baru**
- Minimal 8 karakter.
- Wajib mengandung huruf besar, huruf kecil, angka, dan simbol (dikonfirmasi).
- Harus berbeda dari password awal.
- Password tidak pernah dicatat di log; hash dikelola Supabase Auth.
- Daftar password umum tidak dipakai (keputusan PM, 5 Des 2026).

**Pembatasan percobaan** (tabel `auth_attempts`)

| Aksi | Batas |
|---|---|
| Submit email | 3 kali per jam per email, 10 kali per jam per IP |
| Login gagal | 5 kali per 15 menit per kombinasi NIM + IP, lalu jeda bertahap |
| Kunci akun | Tidak mengunci permanen per NIM, agar orang lain tidak bisa mengunci akun korban dengan sengaja |

**Keputusan yang diterima:** pesan di langkah 2 membedakan "bukan email IPB" dan "tidak terdaftar", sehingga orang bisa menebak email yang terdaftar. Risikonya kecil untuk kelompok tertutup ±140 orang dan diredam rate limit.

**Catatan keamanan akun:**
- Supabase Auth (email + password) dipakai sebagai mesin sesi dan penyimpan hash password; **NIM hanya pengenal** yang diterjemahkan server ke email akun. Sesi memakai cookie `httpOnly` dan `secure` (pola `@supabase/ssr`), bukan token di localStorage.
- **Password awal via email adalah titik lemah.** Mitigasi: acak dan unik per akun, hanya hash yang disimpan, berlaku 7 hari, dikirim sekali, wajib diganti pada login pertama (dipaksa server), dan email hanya dikirim ke alamat `@apps.ipb.ac.id` yang **sudah dicatat admin**. Orang yang mengetik email temannya tidak melihat password apa pun; ia hanya memicu satu email ke inbox pemilik.
- Alternatif yang lebih aman (opsional): kirim **tautan sekali pakai** untuk mengatur password sendiri, tanpa password default. Tidak dipilih karena alur yang diminta memakai password default, tetapi layak dipertimbangkan bila ada kekhawatiran keamanan.
- Baris `profiles` dibuat saat password awal pertama dikirim, dan akun otomatis berperan mahasiswa. Peran tambahan ditetapkan admin lewat `user_roles`. Akun admin pertama dibuat manual (seed atau SQL oleh Tech Lead), tidak lewat alur email.

### Peran dan hak akses

Peran bersifat kumulatif: setiap akun aktif adalah mahasiswa, dan admin dapat menambahkan peran PJ-Matkul, Kurator, atau admin pada pengguna yang sama.

| Aksi | Anonim | Mahasiswa | PJ-Matkul | Kurator | Admin |
|---|---|---|---|---|---|
| Lihat konten `published` | ✘ | ✔ | ✔ | ✔ | ✔ |
| Lihat draft pengumuman, beasiswa, lomba, info akademik, dan FAQ | ✘ | ✘ | ✘ | ✔ | ✔ |
| Lihat draft tugas | ✘ | ✘ | ✔ (mata kuliahnya) | ✘ | ✔ |
| Kelola bookmark sendiri | ✘ | ✔ | ✔ | ✔ | ✔ |
| Tambah, ubah, arsipkan, publikasikan pengumuman, beasiswa, lomba, info akademik, dan FAQ | ✘ | ✘ | ✘ | ✔ | ✔ |
| Usulkan konten (F-14, Nanti dulu) | ✘ | ✘ | ✔ | ✔ | ✔ |
| Setujui usulan konten informasi (F-14, Nanti dulu) | ✘ | ✘ | ✘ | ✔ | ✔ |
| Unggah/ubah tugas harian | ✘ | ✘ | ✔ (hanya mata kuliah yang ditetapkan) | ✘ | ✔ (semua) |
| Tandai tugas selesai (milik sendiri) | ✘ | ✔ | ✔ | ✔ | ✔ |
| Salin rekap WA | ✘ | ✘ | ✔ | ✘ | ✔ |
| Lihat metrik aktivitas dan pengingat | ✘ | ✘ | ✘ | ✘ | ✔ |
| Kelola akun, roster, reset password, nonaktifkan akun | ✘ | ✘ | ✘ | ✘ | ✔ |
| Tetapkan peran dan mata kuliah PJ-Matkul | ✘ | ✘ | ✘ | ✘ | ✔ |

Catatan: karena akun hanya dibuat admin, **semua konten wajib login**. Hanya landing page, `/activate`, dan `/login` yang publik. Kurator sengaja tidak mendapat akses ke roster, akun, atau metrik (hak akses minimum).

### Penegakan di level database (Row Level Security)
- RLS **aktif di semua tabel**.
- Kebijakan baca: baris `published` boleh dibaca pengguna login; `draft` konten informasi boleh dibaca admin dan Kurator (`can_manage_content()`), sedangkan `draft` tugas boleh dibaca admin dan PJ-Matkul untuk mata kuliahnya.
- Kebijakan tulis: konten informasi (pengumuman, beasiswa, lomba, info akademik, dan FAQ) oleh admin atau Kurator (fungsi `can_manage_content()`); tugas sesuai aturan di bawah. Fungsi bantu `has_role()` dan `is_admin()` membaca tabel `user_roles`.
- Selama `must_change_password = true`, kebijakan baca untuk tabel fitur (tugas, pengumuman, beasiswa, lomba, bookmark) menolak akses lewat fungsi bantu `password_ok()`. Inilah yang membuat modal ganti password tidak bisa dilewati.
- `bookmarks`, `task_completions`, `notification_preferences`, dan `telegram_links`: pengguna hanya bisa membaca dan menulis baris miliknya (`user_id = auth.uid()`).
- `student_roster` dan `auth_attempts`: hanya admin atau service role di server; tidak pernah terbaca oleh klien biasa.
- `tasks`: baris `published` terbaca semua pengguna login; tulis hanya oleh admin, atau oleh PJ-Matkul yang terdaftar di `course_pj` untuk `course_id` tugas tersebut (berlaku juga saat mengubah `course_id`).
- `course_pj`: hanya admin yang bisa menulis; pengguna hanya bisa membaca baris miliknya.
- `user_roles`: hanya admin yang bisa menulis; pengguna hanya bisa membaca baris miliknya. Kurator tidak mendapat akses ke `student_roster`, `auth_attempts`, atau `daily_activity`.
- `daily_activity`: pengguna hanya bisa menambah baris miliknya; agregat dibaca admin lewat fungsi atau view khusus.
- Guard di middleware dan route admin hanya lapisan UX; **sumber kebenaran keamanan adalah RLS**.
- `service_role key` **tidak boleh** dipakai di kode klien dan hanya dipakai di server bila benar-benar perlu (mis. cron).

## 5A. Notifikasi dan Pengingat (Email + Telegram)

- **Jenis pengingat:** tugas yang belum diselesaikan (default H-1 dan hari-H) dan beasiswa/lomba yang di-bookmark (H-3 dan H-1). Pengguna bisa mengatur saluran dan waktu lewat halaman pengaturan.
- **Pemicu:** Vercel Cron harian pada pagi hari WIB (cron memakai UTC, mis. `0 0 * * *` = 07.00 WIB). Di paket Hobby frekuensi cron terbatas, jadi pengingat dirancang **berbasis hari**, bukan jam. Bila nanti butuh presisi lebih (mis. 2 jam sebelum deadline), opsi lain: scheduler di GitHub Actions atau `pg_cron` di Supabase (cek batasan terbaru).
- **Dispatcher:** satu fungsi yang mencari item mendekati deadline, menggabungkannya per pengguna menjadi **satu pesan ringkas**, mengirim ke saluran aktif, lalu mencatat ke `notification_log`. Kunci unik pada log membuat pengiriman idempoten (aman bila cron berjalan ulang).
- **Endpoint cron** dilindungi `CRON_SECRET` dan memeriksa header resmi dari Vercel.
- **Email:** Brevo (utama; paket gratis 300 email per hari) dengan pengirim `noreply@studenthub.web.id` setelah SPF/DKIM domain terverifikasi. Cadangan: Gmail akun organisasi lewat SMTP (`smtp.gmail.com`, port 465 atau 587) dengan app password (butuh verifikasi 2 langkah, dan batal bila password akun diganti), dikirim dari server memakai nodemailer. Semua pengiriman melewati satu fungsi `sendEmail()` dengan adapter Brevo dan adapter Gmail, sehingga penggantian penyedia tidak mengubah fitur. Batas Gmail: 500 pesan per 24 jam, 100 penerima per pesan, dan sebaiknya tidak lebih dari sekitar 10 koneksi bersamaan, jadi pengiriman memakai antrean dengan jeda. Bila kuota terlampaui, Gmail bisa memblokir pengiriman sampai 24 jam, sehingga pemakaian harian dipantau dan pengingat digabung menjadi satu email per pengguna per hari.
- **Tandai selesai dari email:** tautan di email membuka `/today` (perlu login) dan tidak mengubah data lewat satu klik, karena pemindai email bisa membuka tautan secara otomatis.
- **Telegram:** bot dibuat lewat BotFather (disarankan atas nama akun organisasi). Webhook `/api/telegram/webhook` diverifikasi dengan secret token. Cara menghubungkan akun:
  1. Pengguna menekan "Hubungkan Telegram" di pengaturan; server membuat **kode sekali pakai** (disimpan sebagai hash, berlaku sekitar 10 menit).
  2. Pengguna mengirim `/start <kode>` ke bot.
  3. Webhook mencocokkan kode, menyimpan `chat_id`, dan mengaktifkan saluran Telegram.
  - `/stop` menghentikan pengingat. Bot hanya bisa mengirim ke pengguna yang sudah memulai chat, sehingga email tetap menjadi cadangan.
  - **Tandai selesai dari Telegram:** perintah `/selesai` menampilkan daftar tugas belum selesai (tombol inline per tugas muncul hanya sebagai pilihan di dalam balasan perintah itu), dan memilih satu menulis ke `task_completions` sehingga pengingat tugas itu berhenti. Pengingat biasa tidak membawa tombol. Teks bebas seperti "Tugas selesai" tidak dipakai karena tidak menyebut tugas yang mana.

## 5B. Tautan Harian WhatsApp dan Pengukuran Aktivitas (F-22, F-24)

Keputusan produk: WhatsApp adalah saluran paling aktif, tetapi tidak memakai bot WA (ketentuan WhatsApp dan biaya). Pengiriman ke grup dilakukan **manual oleh petugas rekap**; aplikasi hanya menyiapkan tautan dan teks.

**Halaman `/today`**
- Memuat tugas `published` dengan `due_at` dalam rentang hari ini sampai 7 hari ke depan, dikelompokkan: **Terlambat** (belum selesai), **Hari ini**, **Besok**, **Minggu ini**. Yang belum selesai tampil di atas; tombol "Selesai" memakai pembaruan optimistik.
- Data per pengguna, sehingga tidak di-cache bersama antar pengguna. Dirancang mobile-first dan ringan.
- Tiap tugas punya tautan langsung `/tasks/[id]`.

**Rekap WA (Server Action `generateWaDigest`, hanya PJ-Matkul dan admin)**
- Menyusun teks dari tugas `published` yang jatuh tempo dalam 3 hari ke depan, diurutkan per tanggal. Bila terlalu panjang (di atas sekitar 1500 karakter), dipotong dengan baris "dan N tugas lain".
- Tombol **Salin** (Clipboard API pada HTTPS, dengan cadangan area teks yang bisa dipilih) dan tombol opsional **Buka di WhatsApp** yang memakai tautan `https://wa.me/?text=<teks>` agar petugas tinggal memilih grup. Keduanya tanpa API dan tanpa biaya.
- Contoh keluaran:

```
*Tugas hari ini, Senin 11 Jan*
Hari ini
• [Basis Data] Laporan praktikum 3, 23.59
Besok
• [Kalkulus] Kuis daring, 10.00
Cek dan tandai selesai: https://studenthub.web.id/today?src=wa
```

**Tautan, login, dan kembali ke tujuan**
- Parameter `src` hanya untuk pengukuran, dengan nilai terbatas (`wa`, `email`, `telegram`); nilai lain dianggap `direct`. Tautan di email dan Telegram juga memakai `src`.
- Middleware menambahkan `?next=<path>` ke `/login`, lalu memulihkannya setelah login dan setelah ganti password wajib. **`next` hanya boleh path relatif internal** (diawali satu `/`, bukan `//`, tanpa skema atau host) untuk mencegah open redirect.
- Sesi dibuat tahan lama (refresh token), agar pengguna tidak login ulang tiap hari. Cek opsi pengaturan sesi di dashboard Supabase, karena beberapa batas sesi bisa bergantung pada paket.
- **Pratinjau tautan di WA:** halaman butuh login, jadi metadata OG dibuat generik dan statis (judul "Tugas Hari Ini · StudentHub" dan gambar branding), tanpa isi tugas.

**Pengukuran aktivitas (`daily_activity`)**
- Pada permintaan terautentikasi pertama tiap hari, lakukan upsert baris (`user_id`, tanggal WIB, sumber dari `src` atau `direct`). Biayanya sekitar satu tulisan per pengguna per hari, jauh di bawah batas free tier.
- Halaman `/admin/metrics`: pengguna aktif mingguan, akun terverifikasi, tugas terunggah tepat waktu (dibanding `due_at`), pembagian sumber kunjungan, serta pengingat terkirim dan gagal dari `notification_log`.
- Tidak ada pelacakan halaman, isi, atau IP; Vercel Analytics tetap sebagai pelengkap agregat.

## 6. Kebutuhan Fungsional per Area

Pemetaan ke ID fitur di PRD Business.

| Area | Kebutuhan teknis | Fitur |
|---|---|---|
| Auth | Login NIM + password, middleware sesi, redirect login/logout, rate limit, verifikasi saat login pertama dengan password awal | F-01 |
| Aktivasi akun | Halaman input email IPB (validasi domain `@apps.ipb.ac.id` di klien dan server), cek roster, kirim password awal sekali (7 hari), rate limit | F-16 |
| Ganti password wajib | Flag `must_change_password`, modal wajib di halaman utama, penolakan data oleh server selama belum diganti (middleware, Server Action, RLS), aturan password | F-17 |
| Manajemen akun (admin) | CRUD roster, impor CSV (NIM, nama, email), reset password (kirim password awal baru), nonaktifkan akun | F-18 |
| Tugas harian | Tabel `tasks` dan `courses`, halaman daftar/detail, filter mata kuliah, tandai selesai, CRUD admin/PJ-Matkul | F-19 |
| PJ-Matkul per mata kuliah | Tabel `course_pj`, UI penetapan oleh admin, RLS per mata kuliah, form input cepat mobile-first (mata kuliah, judul, deadline; sisanya opsional) | F-23 |
| Tautan harian WA | Halaman `/today`, generator rekap, tombol Salin dan wa.me, parameter `src`, `next` aman, OG generik | F-22 |
| Pengukuran aktivitas | Tabel `daily_activity`, upsert harian, halaman `/admin/metrics` | F-24 |
| Konten publik | Halaman list + detail dengan pagination, filter, pencarian, status published saja; ISR/caching bila cocok | F-02, F-03, F-04 |
| Admin dan Kurator | Admin: akun, peran, metrik. Admin dan Kurator: CRUD pengumuman, beasiswa, lomba, serta info akademik dan FAQ (panel konten), draft/publish, validasi zod di server, guard role berbasis `user_roles` | F-05 |
| Peran Kurator | Peran `curator` di `user_roles`, RLS `can_manage_content()`, sumber dan deadline wajib diisi | F-25 |
| Mobile | Desain responsif dari 360px, target tap yang cukup besar | F-06 |
| Kalender | Agregasi deadline tugas, beasiswa, dan lomba dalam tampilan bulan/daftar | F-07 |
| Bookmark | Toggle bookmark, daftar simpanan, state optimistic di UI | F-08 |
| Pengingat (email) | Cron harian: tugas belum selesai (H-1, hari-H) dan beasiswa/lomba yang di-bookmark (H-3, H-1); kirim email; catat di `notification_log` | F-09, F-20 |
| Pengingat Telegram | Bot Telegram, webhook, kode penghubung satu kali, perintah `/selesai`, kirim lewat dispatcher yang sama | F-21 |
| Info akademik dan FAQ | Tabel `academic_pages` dikelola Kurator (judul, isi markdown, urutan, draft/publish) dan halaman publik untuk pengguna login | F-10 |
| Bug report | Form yang menulis ke `bug_reports` (rate limited) | F-11 |
| Peran | Halaman admin untuk menetapkan peran (admin, PJ-Matkul, kurator) per pengguna; satu pengguna boleh memegang beberapa peran | F-12 |
| PWA (stretch) | Manifest, ikon, service worker dasar | F-13 |
| Kontribusi (Nanti dulu) | Form usulan; antrean persetujuan Kurator atau admin | F-14 |

### Konvensi API
- Utamakan **Server Components dan Server Actions** untuk akses data; Route Handler dipakai untuk cron, webhook, dan endpoint publik tertentu.
- Semua input divalidasi dengan **zod** di server.
- Format error konsisten (kode + pesan) dan tidak membocorkan detail internal.

## 7. Kebutuhan Non-Fungsional

| Aspek | Target |
|---|---|
| **Kinerja** | Halaman utama dan `/today` Lighthouse mobile ≥ 85 (performance); LCP < 2,5 dtk pada jaringan 4G; dari tautan WA ke daftar tugas maksimal 2 ketukan saat sesi masih aktif |
| **Keamanan** | RLS di semua tabel; tidak ada secret di repo; header keamanan dasar; rate limit pada aktivasi, login, dan endpoint tulis publik; password default acak, berlaku terbatas, dan wajib diganti; aturan password (minimal 8 karakter, wajib kombinasi huruf besar, huruf kecil, angka, simbol, dan berbeda dari password awal); verifikasi secret webhook Telegram dan cron; sanitasi markdown |
| **Aksesibilitas** | Kontras cukup, navigasi keyboard, label form, target WCAG 2.1 AA untuk alur utama |
| **Kompatibilitas** | Dua versi terbaru Chrome, Safari, Firefox, Edge; Android dan iOS modern |
| **Ketersediaan** | Mengandalkan SLA free tier; tidak ada jaminan formal, cukup untuk skala angkatan |
| **Maintainability** | TypeScript strict, ESLint + Prettier, PR di bawah ±400 baris, dokumentasi arsitektur |
| **Privasi** | Hanya data minimum (NIM, nama, email IPB, `chat_id` Telegram bila dihubungkan); roster tidak masuk repo dan hanya bisa diakses admin; tidak ada pelacakan berlebihan |

## 8. Batasan Free Tier dan Mitigasinya

> Batas free tier bisa berubah. **Wajib dicek ulang** pada halaman pricing resmi Vercel, Supabase, Google (batas pengiriman Gmail), dan Brevo sebelum PR-5 (code freeze).

| Layanan | Hal yang perlu diwaspadai | Mitigasi |
|---|---|---|
| **Supabase** | Project free dapat di-pause bila lama tidak aktif; ada batas ukuran DB dan storage | Pastikan ada aktivitas rutin (pengumuman, cron harian), pantau dashboard, simpan skrip backup |
| **Vercel Hobby** | Batas build, bandwidth, dan frekuensi cron yang terbatas; paket Hobby ditujukan untuk penggunaan non-komersial | Cron cukup 1 kali per hari; gunakan caching/ISR; pastikan proyek tetap non-komersial |
| **Brevo (utama)** | 300 email per hari pada paket gratis (cek stiker "Sent with Brevo" dan syarat verifikasi pengirim) | Adapter sudah ada di `sendEmail()`. Domain `studenthub.web.id` diverifikasi (SPF/DKIM) dengan pengirim `noreply@studenthub.web.id`; pantau kuota harian (300 email/hari) dan beralih ke Gmail cadangan bila kuota terlampaui atau bermasalah |
| **Gmail SMTP (akun organisasi, cadangan)** | 500 pesan per 24 jam, 100 penerima per pesan, sebaiknya tidak lebih dari ±10 koneksi bersamaan; bila terlampaui, pengiriman bisa diblokir sampai 24 jam; app password butuh verifikasi 2 langkah dan batal bila password akun diganti | Hanya jalur cadangan: antre dengan jeda, satu email gabungan per pengguna per hari, password awal dikirim sekali, pantau kuota harian |
| **Telegram Bot API** | Gratis; bot hanya bisa mengirim ke pengguna yang sudah memulai chat | Alur penghubungan dengan kode satu kali; email sebagai cadangan |
| **GitHub Actions** | Repo publik: penggunaan standar tanpa biaya (cek ketentuan terbaru) | Repo diputuskan publik; tetap jaga workflow ringan |

## 9. Lingkungan dan Konfigurasi

| Lingkungan | Tujuan | Catatan |
|---|---|---|
| **Local** | Pengembangan | `.env.local`, bisa memakai Supabase CLI atau project dev |
| **Preview** | Setiap PR | Dibuat otomatis oleh Vercel |
| **Production** | Rilis | Branch `main`, project Supabase terpisah dari dev |

- Variabel yang diperlukan (contoh di `.env.example`): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server only), `EMAIL_PROVIDER` (`brevo` default, atau `gmail`), `GMAIL_SMTP_USER`, `GMAIL_APP_PASSWORD` (cadangan), `BREVO_SMTP_USER` dan `BREVO_SMTP_KEY` (utama), `EMAIL_FROM`, `CRON_SECRET`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `IPB_EMAIL_DOMAIN` (`apps.ipb.ac.id`).
- **Secret tidak pernah di-commit.** Production dan dev memakai kredensial berbeda. **Repo bersifat publik**, jadi: aktifkan secret scanning dan push protection di GitHub; hanya `.env.example` yang ada di repo; seed dan fixture memakai data fiktif; credential Gmail (app password), Brevo, Supabase `service_role`, dan token Telegram hanya di variabel lingkungan Vercel; dokumentasi dan Issue tidak memuat data mahasiswa. Skema dan kebijakan RLS terlihat publik, sehingga keamanan bertumpu pada RLS dan secret, bukan kerahasiaan kode.
- Migrasi database hanya lewat file di `supabase/migrations/` yang ditinjau lewat PR.

## 10. Alur Kerja Pengembangan (CodeForge)

- **Branching:** `main` (dilindungi) ← `feature/<nama-singkat>`. Tidak ada push langsung ke `main`.
- **Commit:** format Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`).
- **PR:** memakai template (deskripsi, screenshot, cara tes, checklist). Ukuran kecil, idealnya di bawah 400 baris.
- **Review silang:** Azzam ↔ Irvan, Rasya ↔ Rafli, Fakhri ↔ Affan, Yazka ↔ Rafliza. Minimal 1 approval sebelum merge.
- **CI wajib hijau:** lint, typecheck, build (dan tes e2e bila sudah tersedia).
- **Preview deployment** otomatis menjadi bahan review.
- **Papan tugas:** GitHub Issues + Projects; tiap Issue merujuk ke ID fitur (F-xx).
- **Definition of Done:** kode lolos CI, direview, tidak ada secret/log debug, UI dicek di mobile, dokumentasi diperbarui bila perlu, dan di-merge ke `main`.

## 11. Strategi Pengujian

| Level | Alat | Cakupan |
|---|---|---|
| Statis | ESLint, TypeScript | Seluruh kode di CI |
| Unit | Vitest (seperlunya) | Fungsi util, validator zod |
| E2E | Playwright | Input email IPB (email di-mock) dan kirim sekali beserta pesan saat submit berikutnya, login NIM, verifikasi saat login pertama, modal ganti password dengan penolakan data oleh server, lihat daftar dan tugas, tautan `/today?src=wa` lewat login dan ganti password sampai tujuan, rekap WA, input tugas oleh PJ-Matkul, CRUD pengumuman, beasiswa, dan lomba oleh Kurator, bookmark |
| Keamanan | Review RLS manual + skenario penyalahgunaan | Student tidak bisa menulis atau melihat draft, tidak bisa memicu pengiriman password awal lebih dari sekali, tidak bisa mengakses data saat password awal belum diganti (lewat API sekalipun), tidak bisa membaca roster; PJ-Matkul tidak bisa mengubah tugas mata kuliah lain; Kurator tidak bisa membaca roster, akun, atau metrik; hanya admin yang bisa menetapkan peran; password awal yang lewat 7 hari ditolak; parameter `next` tidak bisa mengarah ke luar situs |
| UAT | 10-15 penguji | Skenario dari checklist QA (Rafliza) |
| Regresi | Playwright | Dijalankan sebelum rilis (PR-6) |

## 12. Observabilitas dan Operasional

- **Logging error:** layanan ringan (log Vercel dan penanganan error terpusat); detail dipilih Yazka pada Sprint 2.
- **Analytics:** Vercel Analytics (tanpa data pribadi).
- **Backup:** skrip backup berkala dan prosedur pemulihan terdokumentasi; verifikasi sebelum rilis.
- **Runbook CodeForge:** panduan rutin (update dependensi, cek free tier bulanan, tangani bug, rotasi secret, pemulihan backup, onboarding komting, serah terima admin).
- **Perawatan pasca-launch:** satu sprint perawatan per bulan, bug kritis ditangani dalam 48 jam, tinjauan metrik tiap Jumat (lihat PRD Business bagian 10A).
- **Kepemilikan aset:** semua akun layanan (Supabase, Vercel, GitHub organisasi, bot Telegram, domain, Brevo, Gmail organisasi cadangan) atas nama organisasi dengan minimal dua pemilik.

## 13. Rencana Implementasi per Sprint

Dua PR per orang per sprint, direview pada meeting Selasa/Jumat. Urutan kerja mengikuti prioritas MVP: **fitur Wajib selesai lebih dulu (Sprint 1-2)** dan menjadi syarat go/no-go Jum 8 Jan; fitur "Bagus kalau ada" dikerjakan di Sprint 3 dan **tidak menahan rilis** (yang belum selesai menyusul di sprint perawatan pertama); fitur "Nanti dulu" dikerjakan setelah rilis. Bila fitur Wajib belum siap, tanggal rilis bergeser (checkpoint 8, 15, 22 Jan; batas akhir 26 Jan). Kriteria go/no-go ada di PRD Business bagian 9. Data mahasiswa asli tidak dipakai di pengembangan: gunakan data fiktif berformat `nama@apps.ipb.ac.id`, dan impor data asli hanya ke production.

### Sprint 1: Fondasi (23-29 Des)

| Nama | PR-1 (review 25 Des) | PR-2 (review 29 Des) |
|---|---|---|
| **Affan** | Struktur repo, ESLint/Prettier, PR template, `.env.example` | Supabase client, helper admin (`service_role`, hanya server), types, fungsi `sendEmail()` dengan adapter Gmail dan Brevo |
| **Irvan** | Skema lengkap: roster (status baru), profiles, `user_roles`, courses (per semester), `course_pj`, tasks, `task_completions`, pengumuman, beasiswa, lomba, `academic_pages`, tabel notifikasi, `auth_attempts`, `daily_activity` | RLS (peran, `has_role`, `can_manage_content`, `password_ok`, kebijakan per mata kuliah), seed data fiktif |
| **Rafli** | Layout `/admin`, guard route, menu berdasarkan peran (skeleton) | UI manajemen akun/roster dan penetapan PJ-Matkul (mock) |
| **Azzam** | Tailwind + shadcn/ui, design token, komponen dasar | Layout global, komponen list/card, UI modal ganti password wajib |
| **Rasya** | Landing page statis | UI `/today` mobile-first (mock) |
| **Fakhri** | Routing, navigasi, SEO metadata, halaman loading/error/404 | Halaman input email IPB (validasi klien) dan halaman login NIM |
| **Yazka** | GitHub Actions CI (lint, typecheck, build) | Deploy Vercel, preview, branch protection, dokumen env dev/prod; verifikasi domain Brevo (SPF/DKIM), Gmail cadangan dengan app password, dan uji kirim ke `@apps.ipb.ac.id` |
| **Rafliza** | README, CONTRIBUTING, setup GitHub Projects | Daftar mata kuliah semester 2 dan kandidat PJ-Matkul (bila sudah ada), format data roster (NIM, nama, email), nama dua kurator dari divisi lain, draf jadwal piket rekap WA |

### Sprint 2: Fitur Wajib (30 Des-5 Jan)

| Nama | PR-3 (review 1 Jan) | PR-4 (review 5 Jan) |
|---|---|---|
| **Affan** | Alur akun di server: validasi email, kirim password awal sekali (7 hari), verifikasi saat login pertama, rate limit, middleware sesi, `next` aman, penolakan data saat password belum diganti | Dispatcher pengingat email (cron, antrean, log idempoten, tautan memakai `src`) |
| **Irvan** | Data layer tugas (query `/today`, terlambat, per mata kuliah) dan uji RLS PJ-Matkul | Upsert `daily_activity` dan query metrik |
| **Rafli** | Manajemen akun terhubung (impor CSV, reset password oleh admin, nonaktifkan) dan penetapan PJ-Matkul (F-18, F-23) | Form input tugas cepat untuk PJ-Matkul (mobile-first) |
| **Azzam** | Halaman daftar dan detail tugas terhubung DB, filter mata kuliah, tandai selesai | Generator rekap WA: Server Action, tombol Salin dan Buka di WhatsApp |
| **Rasya** | `/today` terhubung DB | Polish mobile, empty dan loading state untuk semua halaman Wajib |
| **Fakhri** | Modal ganti password wajib terhubung, status login di UI, pemulihan `next` setelah login | Pengaturan notifikasi (email), metadata OG generik untuk `/today`, halaman `/admin/metrics` |
| **Yazka** | Error logging dan skrip backup Supabase | Pemantauan kuota email harian (Brevo dan Gmail) dan e2e smoke test alur Wajib |
| **Rafliza** | Checklist QA dan skenario UAT (alur akun baru, kirim sekali, reset admin, tugas, tautan WA, pengingat) | SOP PJ-Matkul, petugas rekap, dan admin (draf); uji kirim email ke 5-10 akun `@apps.ipb.ac.id` |

### Sprint 3: Bagus kalau ada, hardening, dan rilis (6-12 Jan)

| Nama | PR-5 (review 8 Jan, go/no-go #1) | PR-6 (due 11 Jan, demo 12 Jan) |
|---|---|---|
| **Affan** | Audit keamanan (alur email dan login, password awal, `next`, modal ganti password, RLS) dan perbaikan | PR release, release notes, dokumen arsitektur |
| **Irvan** | Index DB, audit RLS, dan perbaikan | Migrasi ke production, impor roster asli, verifikasi backup |
| **Rafli** | Panel Kurator: CRUD pengumuman, beasiswa, lomba, serta info akademik dan FAQ, draft/publish (F-05, F-10, F-25; Bagus) | Bot Telegram: webhook, kode penghubung, perintah `/selesai`, kirim lewat dispatcher (F-21; Bagus) |
| **Azzam** | Halaman publik pengumuman, beasiswa, lomba beserta detail (F-02 sampai F-04; Bagus) | Info akademik dan FAQ (F-10; Bagus) dan aksesibilitas |
| **Rasya** | Kalender deadline termasuk tugas (F-07; Bagus) | Perbaikan UI dari UAT, aset OG dan branding |
| **Fakhri** | Bookmark (UI dan server action) dan form bug report (F-08, F-11; Bagus) | Optimasi performa `/today`, analytics, perbaikan bug UAT |
| **Yazka** | Konfigurasi production dan monitoring | Regression test, runbook CodeForge, serah terima aset organisasi |
| **Rafliza** | UAT dengan 10-15 penguji termasuk minimal 3 penguji input tugas (PJ-Matkul semester 1 atau relawan), bug masuk Issues, checklist go/no-go | Panduan pengguna, SOP final, materi pengumuman launch, jadwal piket rekap minggu pertama, jadwal pelatihan PJ-Matkul semester 2, konten awal untuk fitur Bagus yang siap |

Catatan: pengingat bookmark (F-09) dan manajemen peran lengkap (F-12) belum punya PR khusus dan menyusul di sprint perawatan pertama. PWA, alur usulan konten, dan pencarian global masuk "Nanti dulu".

## 14. Risiko Teknis

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Schema (Irvan) dan Supabase client (Affan) terlambat | Menghambat PR Sprint 2 | Frontend memakai mock data; kabari di grup bila ada blocker |
| Konfigurasi RLS salah | Data bocor atau tidak bisa diakses | Review silang khusus RLS, tes skenario per role, audit di PR-5 |
| Penyalahgunaan input email (spam ke inbox orang lain, menebak email terdaftar) | Inbox korban dibanjiri atau daftar email terdaftar terbaca | Password dikirim sekali, rate limit per email dan per IP, password tidak pernah tampil di layar; risiko enumerasi diterima untuk kelompok tertutup |
| Password awal bocor di email | Akses tidak sah | Acak dan unik, hanya hash tersimpan, berlaku 7 hari, wajib diganti pada login pertama, bisa direset admin |
| Email password tidak sampai (spam atau terblokir) | Mahasiswa tidak bisa masuk | Verifikasi SPF/DKIM domain dan uji kirim dari Brevo ke `@apps.ipb.ac.id` sebelum kickoff, pesan jelas untuk cek spam, reset oleh admin, Gmail akun organisasi sebagai cadangan |
| Kuota email terlampaui | Pengiriman diblokir sampai 24 jam, termasuk email password | Antre dengan jeda, satu email gabungan per pengguna per hari, pemantauan kuota harian, beralih ke penyedia cadangan (Gmail) bila perlu |
| Akun Gmail organisasi hanya dipegang satu orang | Akses hilang bila orang itu tidak bisa dihubungi | Dua pemilik, data pemulihan atas nama organisasi, credential hanya di variabel lingkungan Vercel |
| Secret bocor lewat repo publik | Akses tidak sah ke Gmail, Supabase, atau Telegram | Secret scanning dan push protection, hanya `.env.example` di repo, rotasi secret bila terlanjur ter-commit |
| Modal ganti password dilewati lewat API | Data terbuka sebelum password diganti | Penolakan di middleware, Server Action, dan RLS (`password_ok()`), diuji di e2e dan audit PR-5 |
| Kebocoran data roster | Pelanggaran privasi | Tidak di repo, RLS ketat, akses admin terbatas |
| Cron harian terlalu kasar untuk deadline jam tertentu | Pengingat kurang presisi | Pengingat berbasis hari; opsi scheduler lain bila perlu |
| Cakupan sprint bertambah | PR meleset dari jadwal | Fitur Wajib dijaga; fitur Bagus kalau ada tidak menahan rilis dan bisa menyusul di sprint perawatan pertama; checkpoint go/no-go dan rilis bergeser maksimal sampai 26 Jan |
| Parameter `next` disalahgunakan (open redirect) | Pengguna diarahkan ke situs berbahaya lewat tautan WA | Terima hanya path relatif internal, uji otomatis di e2e dan audit PR-5 |
| PJ-Matkul mengubah tugas mata kuliah lain | Data tugas salah atau dirusak | RLS berbasis `course_pj`, uji skenario penyalahgunaan |
| Penumpukan hak akses lewat peran ganda | Pengguna memegang hak lebih dari seharusnya | Peran disimpan di `user_roles`, hanya admin yang menetapkan, audit daftar peran tiap awal semester |
| Kurator salah publikasi atau sumber tidak valid | Mahasiswa dirugikan info yang keliru | Draft sebelum publish, kolom sumber wajib, deadline yang lewat otomatis ditandai |
| Rekap WA tidak dikirim | Kebiasaan buka aplikasi lemah | Jadwal piket dengan cadangan; pengingat email/Telegram tetap berjalan; pantau sumber kunjungan |
| Cron terbatas di Vercel Hobby | Pengingat tidak tepat waktu | Jalankan 1x/hari, desain query berbasis tanggal, bukan jam |
| Supabase pause karena tidak aktif | Aplikasi mati tiba-tiba | Aktivitas rutin + pemantauan + runbook pemulihan |
| Kompleksitas berlebih | Sulit dirawat | Ikuti prinsip monolit sederhana; fitur stretch bisa ditunda |
| Libur Natal/Tahun Baru | Kecepatan turun | PR kecil, tugas async, checkpoint go/no-go, rilis boleh mundur maksimal 2 minggu |

## 15. Pertanyaan Terbuka (Teknis)

1. Pilihan layanan logging dan monitoring yang akan dipakai Yazka? (belum dijawab)
2. Opsi pengaturan sesi di Supabase pada paket gratis: berapa lama sesi dapat bertahan tanpa login ulang? (belum dijawab)

Sudah diputuskan (11 Des 2026): pengirim utama Brevo dengan domain `studenthub.web.id` dan Gmail cadangan; rekap WA dikelompokkan per tanggal untuk 3 hari ke depan; tandai selesai di Telegram lewat `/selesai`; pemilik kedua Gmail, data pemulihan, dan pengelola DNS ditangani PM dan tidak dicatat di dokumen ini.
