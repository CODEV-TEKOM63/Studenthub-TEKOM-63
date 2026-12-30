# Panduan Deployment — StudentHub TEKOM 63

Dokumen ini menjelaskan alur deployment Preview & Production di Vercel, prosedur rollback, daftar environment variables, dan verifikasi domain/email.

## 1. Alur Preview & Production Deployment

- **Preview Deployment:** Setiap Pull Request (PR) yang dibuka ke branch `main` akan otomatis memicu build Preview di Vercel. Tautan preview muncul langsung pada komentar PR dan harus dipastikan bisa diakses sebelum merge.
- **Production Deployment:** Setiap perubahan yang sudah di-review, lolos CI, dan di-merge ke branch `main` akan otomatis di-deploy ke domain production `https://www.studenthub.web.id` (dan `https://studenthub.web.id`).
- **Root Directory:** Project Vercel mengarah ke folder `studenthub_apps` pada repositori `CODEV-TEKOM63/Studenthub-TEKOM-63`.

## 2. Prosedur Rollback

Jika ditemukan kendala kritis setelah deployment ke production:
1. Buka dashboard Vercel project **`studenthub-tekom-63`** (tim **Tekom 63**).
2. Masuk ke menu **Deployments**.
3. Cari deployment terakhir yang berstatus **Ready** dan stabil.
4. Klik tombol **`...`** di sebelah kanan deployment tersebut → pilih **Instant Rollback** (atau **Promote to Production**).
5. Verifikasi ulang akses di `https://www.studenthub.web.id`.

## 3. Environment Variables

Seluruh nilai asli disimpan **hanya** di `.env.local` (lokal, tidak di-commit) dan di **Vercel → Project Settings → Environment Variables**. File `.env.example` hanya menyimpan nama variabel dan nilai default non-sensitif.

| Nama Variabel | Tipe | Keterangan |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Config (Publik) | Project URL Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Config (Publik) | Publishable/anon key Supabase (aman untuk client, dilindungi RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret (Server-only) | Service role key Supabase |
| `NEXT_PUBLIC_APP_URL` | Config (Publik) | URL aplikasi (opsional; lokal: `http://localhost:3000`) |
| `IPB_EMAIL_DOMAIN` | Config (Server) | Domain email IPB untuk aktivasi akun (`apps.ipb.ac.id`) |
| `EMAIL_PROVIDER` | Config (Server) | Penyedia email: `brevo` (utama), `gmail` (cadangan), `memory` (test/CI) |
| `EMAIL_FROM` | Config (Server) | Alamat pengirim email (`noreply@studenthub.web.id`) |
| `BREVO_API_KEY` | Secret (Server-only) | API key Brevo untuk pengiriman email utama |
| `GMAIL_SMTP_USER` | Secret (Server-only) | Akun Gmail SMTP cadangan (opsional) |
| `GMAIL_APP_PASSWORD` | Secret (Server-only) | App password Gmail SMTP cadangan (opsional) |
| `CRON_SECRET` | Secret (Server-only) | Token otorisasi untuk endpoint cron `/api/cron/reminders` |
| `TELEGRAM_WEBHOOK_SECRET` | Secret (Server-only) | Token verifikasi webhook bot Telegram |
| `IP_HASH_SECRET` | Secret (Server-only) | Secret salt untuk hashing alamat IP |
| `TELEGRAM_BOT_TOKEN` | Secret (Server-only) | Token bot Telegram dari BotFather |

> **Catatan:** Jangan pernah menambahkan awalan `NEXT_PUBLIC_` pada variabel bertipe **Secret**.

## 4. Verifikasi Domain & Email

- **Domain Web (`studenthub.web.id`):** Dikelola di **Vercel → Settings → Domains**. Pastikan status DNS untuk `studenthub.web.id` dan `www.studenthub.web.id` aktif tanpa error SSL.
- **Email Domain (Brevo):** Pengirim resmi **`StudentHub TEK 63 <noreply@studenthub.web.id>`** telah diverifikasi di dashboard Brevo (**Senders, Domains, & Dedicated IPs**) dengan status **DKIM** dan **DMARC** aktif.

## 5. Cron Skeleton

Konfigurasi awal cron berada di `studenthub_apps/vercel.json` dengan jadwal `0 0 * * *` (00:00 UTC / 07:00 WIB) mengarah ke `/api/cron/reminders`. Implementasi dan peninjauan jadwal final dilakukan pada Sprint 2.
