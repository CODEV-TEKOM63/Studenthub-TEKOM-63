# StudentHub

> One Hub. Every Update.

StudentHub adalah portal informasi untuk sekitar 140 mahasiswa TEK 63 IPB: tugas dan deadline, pengumuman, beasiswa, kompetisi, info akademik, dan pengingat. Tujuan utamanya supaya tidak ada tugas dan deadline yang terlewat. Dibuat oleh tim CoDev TEK 63.

**Stack:** Next.js 16 (App Router), React 19, TypeScript strict, Tailwind CSS v4, shadcn/Radix UI, Supabase (Postgres, Auth, RLS), Vitest, ESLint, Prettier, GitHub Actions, Vercel.

**Status:** tahap awal (Sprint 1). Halaman yang ada masih memakai data fiktif dan belum terhubung ke Supabase.

> **Kebijakan rilis 1 (Phase 1): tidak ada fitur upload file dan tidak ada Supabase Storage.** Lampiran hanya berupa tautan (URL). Impor CSV roster hanya membaca isi file untuk divalidasi; filenya tidak disimpan.

## Struktur repository

```text
.
├─ .github/            # CI, CODEOWNERS, template issue dan PR
├─ docs/               # PRD, requirements, design, pembagian task
└─ studenthub_apps/    # aplikasi Next.js; semua command npm dijalankan di sini
   ├─ src/app/         # halaman, layout, route
   ├─ src/components/  # ui/ (komponen dasar) dan features/ (per fitur)
   ├─ src/lib/         # env, client Supabase, validator, fixture
   ├─ src/types/       # tipe TypeScript
   ├─ supabase/        # migrasi dan seed (belum ada isinya)
   └─ tests/           # unit test
```

Aturan batas server/client dan pemakaian `service_role` ada di [studenthub_apps/README.md](studenthub_apps/README.md).

## Setup lokal

### 1. Prasyarat

| Kebutuhan | Versi | Keterangan |
|---|---|---|
| Node.js | 22.22.2 ke atas di jalur 22, 24.15 ke atas di jalur 24, atau 26+ | Batas bawah dari dependensi di `package-lock.json`. CI memakai Node 22. |
| npm | bawaan Node.js | Jangan memakai pnpm atau yarn; lockfile project adalah `package-lock.json`. |
| Git | versi terbaru | |
| Supabase CLI dan Docker | belum diperlukan | Lihat [Supabase lokal](#supabase-lokal). |

Cek versi dengan `node -v` dan `npm -v`.

### 2. Clone dan install

```bash
git clone https://github.com/CODEV-TEKOM63/Studenthub-TEKOM-63.git
cd Studenthub-TEKOM-63/studenthub_apps
npm ci
```

Pakai `npm ci`, bukan `npm install`, supaya versinya sama dengan CI. `npm install <paket>` hanya untuk menambah dependensi.

### 3. Siapkan `.env.local`

```bash
cp .env.example .env.local
```

Command yang sama berlaku di PowerShell. Untuk saat ini semua nilai **boleh dibiarkan kosong**, karena belum ada halaman yang memanggil Supabase. Penjelasan tiap variabel ada di [Environment variable](#environment-variable).

### 4. Jalankan

```bash
npm run dev
```

Buka <http://localhost:3000>. Setup berhasil bila halaman berikut terbuka tanpa error:

- `/`: halaman awal (masih template bawaan Next.js).
- `/admin/roster`: tabel roster dengan 8 mahasiswa fiktif.
- `/ui`: contoh komponen UI, hanya tersedia di mode development.

Hentikan server dengan `Ctrl+C`.

## Command

Jalankan dari `studenthub_apps/`. Semuanya, kecuali `dev`, `format`, dan `start`, juga dijalankan CI pada setiap PR.

| Command | Fungsi |
|---|---|
| `npm run dev` | Server development |
| `npm run lint` | ESLint, termasuk batas impor server/client |
| `npm run format:check` | Cek format Prettier |
| `npm run format` | Rapikan format otomatis |
| `npx tsc --noEmit` | Cek tipe TypeScript |
| `npm test -- --run` | Unit test sekali jalan (tanpa `-- --run`, Vitest masuk mode watch) |
| `npm run build` | Build production |
| `npm run start` | Menjalankan hasil build |

## Environment variable

Sumber kebenaran: [`.env.example`](studenthub_apps/.env.example) dan validasi di [`src/lib/env.ts`](studenthub_apps/src/lib/env.ts).

| Variabel | Akses | Kapan wajib | Sumber nilai |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Browser | Saat kode memakai client Supabase | Supabase lokal atau project dev |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser | Saat kode memakai client Supabase | Supabase lokal atau project dev |
| `NEXT_PUBLIC_APP_URL` | Browser | Opsional | `http://localhost:3000` di lokal |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server saja** | Saat kode memakai admin client | Supabase lokal atau project dev |
| `IPB_EMAIL_DOMAIN` | Server | Belum dipakai kode | Sudah terisi |
| `EMAIL_PROVIDER`, `EMAIL_FROM` | Server | Belum dipakai kode | Sudah terisi; CI memakai `memory` |
| `BREVO_API_KEY`, `GMAIL_SMTP_USER`, `GMAIL_APP_PASSWORD` | **Server saja** | Belum dipakai kode | Akun organisasi |
| `CRON_SECRET`, `TELEGRAM_WEBHOOK_SECRET`, `IP_HASH_SECRET` | **Server saja** | Belum dipakai kode | String acak, dibuat sendiri untuk lokal |
| `TELEGRAM_BOT_TOKEN` | **Server saja** | Belum dipakai kode | Bot milik organisasi |

- Variabel berawalan `NEXT_PUBLIC_` ikut terkirim ke browser. Jangan pernah memberi awalan itu pada secret; `env.ts` dan CI akan menolaknya.
- `.env.local` tidak boleh di-commit. Jangan mengirim isinya lewat chat, issue, PR, atau screenshot.
- Kredensial production hanya disimpan di Vercel dan berbeda dari kredensial development. Bila task Anda butuh kredensial bersama, minta ke Tech Lead atau PM secara privat.

## Supabase lokal

> **Belum bisa dijalankan dan belum diperlukan.** Folder `studenthub_apps/supabase/` masih kosong: belum ada file konfigurasi, migrasi, maupun seed. Konfigurasi dan migrasi awal dikerjakan di task `S1-IRV-1`. PR yang menambahkannya harus ikut memperbarui bagian ini.

Setelah konfigurasi dan migrasi tersedia, alurnya memakai [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started) dan container runtime seperti Docker Desktop. Jalankan dari `studenthub_apps/`:

| Command | Fungsi |
|---|---|
| `supabase start` | Menyalakan Supabase lokal dan menampilkan URL serta key |
| `supabase db reset` | Membangun ulang database lokal dari semua migrasi dan seed (data lokal terhapus) |
| `supabase stop` | Mematikan Supabase lokal; data tetap tersimpan |

Salin nilai dari output `supabase start` ke `.env.local`. CLI terbaru menamai key-nya *Publishable* (untuk `NEXT_PUBLIC_SUPABASE_ANON_KEY`) dan *Secret* (untuk `SUPABASE_SERVICE_ROLE_KEY`).

**Untuk pembuat konfigurasi:** job pgTAP di CI hanya aktif bila ada `supabase/config.toml`, sedangkan `supabase init` versi terbaru membuat `config.jsonc`. Konversi dengan `supabase config convert --to toml`, atau sesuaikan deteksi di `ci.yml`. Kalau tidak, tes database dilewati tanpa peringatan.

## Troubleshooting

| Gejala | Penyebab dan solusi |
|---|---|
| `npm warn EBADENGINE` atau tes gagal di `jsdom` | Versi Node terlalu lama. Pasang versi sesuai [Prasyarat](#1-prasyarat), lalu ulangi `npm ci`. |
| `npm ci` gagal karena `package.json` dan lockfile tidak sinkron | Jalankan `npm install`, lalu commit `package.json` dan `package-lock.json` bersamaan. |
| `format:check` gagal di hampir semua file | File ter-checkout dengan CRLF (clone lama di Windows). Pastikan tidak ada perubahan yang belum di-commit, lalu jalankan `npm run format`. |
| `Missing required environment variable: ...` | Variabel di `.env.local` masih kosong, padahal kode yang dijalankan memakai Supabase. Isi, lalu restart `npm run dev`. |
| `Security violation: ... must not use the NEXT_PUBLIC_ prefix` | Ada secret berawalan `NEXT_PUBLIC_`. Hapus awalannya. |
| Port 3000 sudah dipakai | Next.js otomatis pindah ke port berikutnya; lihat URL di terminal. Untuk memilih sendiri: `npm run dev -- --port 3001`. |

## Dokumentasi

| Dokumen | Isi |
|---|---|
| [CONTRIBUTING.md](CONTRIBUTING.md) | Branch, commit, PR, review, file sensitif |
| [docs/requirements.md](docs/requirements.md) | Requirements v1.1 (REQ-01 sampai REQ-69) |
| [docs/design-v1.1.md](docs/design-v1.1.md) | Arsitektur, model data, RLS, keamanan |
| [docs/review-meetings.md](docs/review-meetings.md) | Kalender review meeting |
| [docs/uat-plan.md](docs/uat-plan.md) | Skenario UAT dan data uji fiktif |
| [docs/copy.md](docs/copy.md) | Teks antarmuka dan email Bahasa Indonesia |
| [docs/Tasks/0-Tasks-All.md](docs/Tasks/0-Tasks-All.md) | Pembagian task per sprint |
| [PRD Business](docs/PRD/PRD-Business-StudentHub.md), [PRD Technical](docs/PRD/PRD-Technical-StudentHub.md) | Latar belakang produk dan keputusan teknis |
