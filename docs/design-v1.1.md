# Design: StudentHub

| | |
|---|---|
| **Produk** | StudentHub (platform informasi digital TEK 63) |
| **Product Manager** | Rafliza |
| **Tech Lead** | Affan |
| **Status** | Draft v1.1 |
| **Tanggal** | 19 Desember 2026 |

> **Kebijakan rilis 1 (Phase 1): tidak ada fitur upload file dan tidak ada Supabase Storage.** Lampiran hanya berupa tautan (URL). Jangan membuat bucket Storage, tabel upload, atau kolom `attachment_url`.

> **Dokumen ini adalah rancangan target, bukan gambaran kode saat ini.** Perbedaan yang sudah diketahui per 27 Desember 2026:
>
> - Aplikasi berada di `studenthub_apps/`, jadi path di bawah relatif terhadap folder itu, kecuali `.github/` dan `docs/`.
> - Tailwind CSS v4 dikonfigurasi di `src/app/globals.css` (tidak ada `tailwind.config.ts`), dan konfigurasi Next.js memakai `next.config.ts`.
> - Migrasi, seed, middleware, `lib/auth`, `lib/notifications`, API route, `vercel.json`, pgTAP, dan Playwright belum ada di `main`.
> - Status pengerjaan dicatat di [docs/Tasks](Tasks/0-Tasks-All.md) dan GitHub Issues.

---

## 1. Arsitektur Tingkat Tinggi

Monolit Next.js (App Router), Supabase (Auth + Postgres + RLS), Vercel Hobby, free tier, repo publik. Lampiran dan referensi eksternal disimpan sebagai tautan di kolom `links text[]`.

```mermaid
graph TB
    Client[Browser/Mobile]
    subgraph Vercel
        Next[Next.js App Router]
        MW[Middleware]
        SC[Server Components]
        SA[Server Actions]
        RH[Route Handlers]
        Cron[Vercel Cron GET]
    end
    subgraph Supabase
        Auth[Supabase Auth]
        PG[(Postgres + RLS)]
    end
    subgraph External
        Brevo[Brevo API]
        Gmail[Gmail SMTP]
        TG[Telegram Bot API]
    end
    Client -->|HTTPS| Next
    Next --> MW
    MW --> SC
    MW --> SA
    MW --> RH
    SC --> Auth
    SC --> PG
    SA --> Auth
    SA --> PG
    RH --> Auth
    RH --> PG
    Cron -->|CRON_SECRET| RH
    RH -->|sendEmail fallback| Brevo
    RH -->|sendEmail fallback| Gmail
    RH -->|notifikasi| TG
    TG -->|webhook TELEGRAM_WEBHOOK_SECRET| RH
```

**Prinsip:**
- Satu aplikasi, tidak ada microservices.
- Server Components default, Server Actions untuk mutasi.
- RLS sebagai sumber kebenaran keamanan (REQ-51).
- Signup publik Supabase Auth dinonaktifkan; aktivasi dan bootstrap admin memakai `auth.admin.createUser({ email_confirm: true })` dari server/script tepercaya.
- Middleware memverifikasi identitas memakai `auth.getUser()`; layout peran dan Server Actions tetap menegakkan otorisasi.
- Middleware hanya guard route dan sesi, bukan logika bisnis.
- Endpoint cron menggunakan `GET`, dilindungi `CRON_SECRET`, dan dapat dilanjutkan secara idempoten (REQ-23, REQ-28, REQ-59).
- Webhook Telegram dilindungi `TELEGRAM_WEBHOOK_SECRET` (REQ-39).

**Memenuhi:** REQ-02, REQ-28, REQ-39, REQ-50, REQ-51, REQ-59, REQ-67, REQ-68

---

## 2. Struktur Folder dan Batas Modul

```
studenthub/
├─ src/
│  ├─ app/
│  │  ├─ (public)/              # landing, metadata OG
│  │  ├─ (auth)/
│  │  │  ├─ activate/           # REQ-02, REQ-03
│  │  │  └─ login/              # REQ-04, REQ-05
│  │  ├─ (user)/
│  │  │  ├─ today/              # REQ-18, REQ-19, REQ-20
│  │  │  ├─ tasks/              # REQ-15, REQ-16
│  │  │  ├─ announcements/      # REQ-33
│  │  │  ├─ scholarships/       # REQ-33
│  │  │  ├─ competitions/       # REQ-33
│  │  │  ├─ calendar/           # REQ-40
│  │  │  ├─ bookmarks/          # REQ-41
│  │  │  ├─ info/               # REQ-34
│  │  │  ├─ faq/                # REQ-34
│  │  │  ├─ bug-report/         # REQ-43
│  │  │  └─ settings/
│  │  │     └─ notifications/   # REQ-27, REQ-35
│  │  ├─ pj/                    # guard: PJ-Matkul atau admin
│  │  │  ├─ tasks/new           # REQ-12
│  │  │  └─ digest/             # REQ-21 (generator rekap WA)
│  │  ├─ curator/               # guard: Kurator atau admin
│  │  │  ├─ announcements/      # REQ-32
│  │  │  ├─ scholarships/       # REQ-32
│  │  │  ├─ competitions/       # REQ-32
│  │  │  └─ academic-pages/     # REQ-34
│  │  ├─ admin/                 # layout guard: admin + must_change_password
│  │  │  ├─ layout.tsx          # guard peran admin (REQ-06, REQ-67)
│  │  │  ├─ roster/             # REQ-01, REQ-07, REQ-08
│  │  │  ├─ roles/              # REQ-11, REQ-44
│  │  │  ├─ metrics/            # REQ-30, REQ-31
│  │  │  └─ tasks/              # REQ-14 (kelola semua tugas)
│  │  ├─ pj/layout.tsx          # guard peran pj_matkul (REQ-06)
│  │  ├─ curator/layout.tsx     # guard peran curator (REQ-06)
│  │  ├─ api/
│  │  │  ├─ cron/
│  │  │  │  └─ reminders/       # GET, REQ-23, REQ-24, REQ-28, cleanup auth_attempts
│  │  │  └─ telegram/
│  │  │     └─ webhook/         # REQ-35, REQ-36, REQ-37, REQ-38, REQ-39
│  │  ├─ layout.tsx             # modal ganti password (REQ-06), nav
│  │  └─ error.tsx, not-found.tsx
│  ├─ components/
│  │  ├─ ui/                    # shadcn/ui
│  │  └─ features/
│  │     ├─ auth/               # FormLogin, FormActivate, ModalChangePassword
│  │     ├─ tasks/              # TaskCard, TaskList, TaskForm, CompletionToggle
│  │     ├─ content/            # ContentCard, ContentForm (pengumuman/beasiswa/lomba)
│  │     ├─ notifications/      # NotificationSettings, TelegramLink
│  │     └─ admin/              # RosterTable, RosterImport, RoleManager, MetricsDashboard
│  ├─ lib/
│  │  ├─ supabase/
│  │  │  ├─ client.ts           # createBrowserClient (komponen klien)
│  │  │  ├─ server.ts           # createServerClient (Server Component, middleware)
│  │  │  ├─ admin.ts            # server-only createAdminClient (service_role; allowlist di bawah)
│  │  │  └─ types.ts            # generated dari Supabase CLI
│  │  ├─ auth/
│  │  │  ├─ activation.ts       # server-only; createUser, REQ-02, rate limit REQ-03
│  │  │  ├─ login.ts            # server-only; IP/roster dari server, REQ-04, REQ-05
│  │  │  ├─ rate-limit.ts       # server-only; HMAC IP + count head, REQ-03/05
│  │  │  ├─ password.ts         # server-only; cek password awal, REQ-06, REQ-09
│  │  │  ├─ admin.ts            # server-only; reset/disable/revoke sesi
│  │  │  └─ session.ts          # helper sesi, safe next, must_change_password/logout
│  │  ├─ notifications/
│  │  │  ├─ dispatcher.ts       # server-only; 3 query set-based, resumable, REQ-23/24/42
│  │  │  ├─ email.ts            # server-only; Brevo API + Gmail SMTP + memory CI, REQ-24/25/26/60
│  │  │  └─ telegram.ts         # server-only; webhook, atomic code, /selesai, REQ-35/36/37
│  │  ├─ validators/
│  │  │  ├─ auth.ts             # zod schema email IPB, NIM, password
│  │  │  ├─ tasks.ts            # zod schema tugas
│  │  │  └─ content.ts          # zod schema pengumuman/beasiswa/lomba
│  │  ├─ metrics/
│  │  │  └─ activity.ts         # REQ-29, upsert daily_activity
│  │  └─ utils/
│  │     ├─ date.ts             # helper zona waktu WIB, H-1, hari-H
│  │     ├─ format.ts           # format teks rekap WA
│  │     └─ sanitize.ts         # sanitasi markdown, REQ-53
│  ├─ types/
│  │  ├─ database.ts            # generated dari Supabase
│  │  └─ shared.ts              # Role, Status, NotificationChannel, Source
│  ├─ middleware.ts             # auth.getUser(), sesi + redirect must_change_password, REQ-06/68
├─ scripts/
│  └─ bootstrap-admin.ts        # provisioning admin awal; kredensial dimasukkan interaktif, REQ-67
├─ supabase/
│  ├─ migrations/
│  │  ├─ 20261223090000_roster_profiles.sql
│  │  ├─ 20261223090100_courses_tasks.sql
│  │  ├─ 20261223090200_content.sql
│  │  ├─ 20261223090300_notifications.sql
│  │  ├─ 20261223090400_rls_functions.sql
│  │  └─ 20261223090500_rls_policies.sql
│  └─ seed.sql                  # data fiktif untuk dev
├─ tests/
│  ├─ unit/
│  │  ├─ validators.test.ts     # aturan password, format email
│  │  └─ date.test.ts           # H-1, hari-H WIB
│  ├─ rls/
│  │  └─ policies.test.sql      # pgTAP + set_config JWT per peran (REQ-69)
│  └─ e2e/
│     ├─ activate-login.spec.ts # REQ-02, REQ-04, REQ-06
│     ├─ today-wa.spec.ts       # REQ-20, REQ-21, REQ-22
│     ├─ pj-tasks.spec.ts       # REQ-12, REQ-13, REQ-17
│     ├─ curator-content.spec.ts# REQ-32
│     └─ telegram.spec.ts       # REQ-35, REQ-37
├─ .github/
│  ├─ workflows/
│  │  └─ ci.yml                 # lint, typecheck, build, test
│  └─ pull_request_template.md
├─ vercel.json                 # cron harian + maxDuration konservatif (REQ-59)
├─ .env.example
├─ package.json
├─ tsconfig.json
├─ next.config.js
├─ tailwind.config.ts
└─ README.md, CONTRIBUTING.md
```

### Batas Modul dan Aturan Impor

| Modul | Boleh impor | Tidak boleh impor |
|---|---|---|
| `components/features/*` | `lib/validators/*`, utilitas client-safe, `types/*`, `components/ui` | `app/*` dan semua modul `server-only` (`lib/supabase/admin`, `lib/auth/*`, `lib/notifications/*`); Server Action diterima lewat props
| `lib/auth/*` | `lib/supabase/*`, `lib/validators/*`, `lib/utils/*`, `types/*` | `app/*`, `components/*` |
| `lib/notifications/*` | `lib/supabase/admin`, `lib/validators/*`, `types/*` | `app/*`, `components/*`; seluruh file memakai `import 'server-only'` |
| `lib/metrics/*` | `lib/supabase/server`, `types/*` | `app/*`, `components/*` |
| `app/(user)/*` | `components/*`, `lib/supabase/server`, `lib/metrics/activity`, `types/*` | `lib/supabase/admin` (tidak boleh pakai service_role) |
| `app/api/*` | `lib/*`, `types/*` | `components/*` |
| `middleware.ts` | `lib/supabase/server`, `lib/auth/session`, `types/*` | `lib/supabase/admin`, `components/*`; gunakan `auth.getUser()` bukan `getSession()` |

**Prinsip:** Logika bisnis di `lib/`, UI di `components/`, route di `app/`. Komponen klien terima Server Action sebagai props, tidak impor langsung. `lib/supabase/admin.ts` diawali `import 'server-only'`. Pemanggil `service_role` dibatasi eksplisit pada: `scripts/bootstrap-admin.ts`; `lib/auth/activation.ts`; `lib/auth/login.ts` (lookup/update roster server-side); `lib/auth/rate-limit.ts` (auth_attempts); `lib/auth/password.ts` (update profile password flags after Auth confirms password change); `lib/auth/admin.ts`; `lib/notifications/dispatcher.ts`; `lib/notifications/email.ts`; `lib/notifications/telegram.ts`; serta Route Handler `/api/cron/reminders` dan `/api/telegram/webhook` hanya melalui modul tersebut. Tidak boleh dipakai dari komponen, middleware, Server Component umum, halaman pengguna, atau `lib/metrics/activity.ts`. Setiap modul di `src/lib/**` yang mengimpor client admin atau menggunakannya diawali `import 'server-only'`; `scripts/bootstrap-admin.ts` adalah CLI Node terpisah dan tidak pernah diimpor ke graph aplikasi/client. Build CI memeriksa agar `SUPABASE_SERVICE_ROLE_KEY` tidak memiliki prefix `NEXT_PUBLIC_` dan tidak terjangkau dari client bundle (REQ-51, REQ-65).

**Memenuhi:** REQ-65 (maintainability)

---

## 3. Model Data

### ERD (Relasi Utama)

```mermaid
erDiagram
    student_roster ||--o| profiles : "NIM"
    profiles ||--o{ user_roles : "user_id"
    profiles ||--o{ course_pj : "user_id"
    profiles ||--o{ task_completions : "user_id"
    profiles ||--o{ bookmarks : "user_id"
    profiles ||--o{ notification_preferences : "user_id"
    profiles ||--o{ telegram_links : "user_id"
    profiles ||--o{ daily_activity : "user_id"
    profiles ||--o{ email_log : "user_id (nullable)"
    
    courses ||--o{ course_pj : "course_id"
    courses ||--o{ tasks : "course_id"
    
    tasks ||--o{ task_completions : "task_id"
    tasks ||--o{ notification_log : "item_id (polymorphic)"
    
    scholarships ||--o{ bookmarks : "item_id (polymorphic)"
    scholarships ||--o{ notification_log : "item_id (polymorphic)"
    
    competitions ||--o{ bookmarks : "item_id (polymorphic)"
    competitions ||--o{ notification_log : "item_id (polymorphic)"
    
    profiles ||--o{ announcements : "created_by"
    profiles ||--o{ scholarships : "created_by"
    profiles ||--o{ competitions : "created_by"
    profiles ||--o{ academic_pages : "updated_by"
    profiles ||--o{ bug_reports : "user_id"
```

### Tabel Detail

#### `student_roster`

Sumber kebenaran siapa yang boleh aktivasi akun. **Tidak di-commit** (data fiktif di seed, data asli diimpor production).

| Kolom | Tipe | Constraint | Catatan |
|---|---|---|---|
| id | uuid | PK, default gen_random_uuid() | |
| nim | text | UNIQUE, NOT NULL, CHECK (nim ~ '^[A-Z][0-9]{10}$') | 11 karakter; satu huruf kapital + 10 digit; contoh fiktif: `J0404269001` |
| full_name | text | NOT NULL | |
| ipb_email | text | UNIQUE, NOT NULL | huruf kecil, regex `^[a-z0-9._-]+@apps\.ipb\.ac\.id$` |
| status | enum | NOT NULL, default 'registered' | 'registered' \| 'password_sent' \| 'verified' \| 'disabled' |
| status_before_disabled | enum | NULL, CHECK nilai hanya `registered`/`password_sent`/`verified` | snapshot status roster sebelum akun dinonaktifkan; disimpan saat status menjadi `disabled` dan dipakai untuk memulihkan status saat admin mengaktifkan kembali akun |
| password_sent_at | timestamptz | NULL | terisi saat password awal dikirim pertama kali |
| password_expires_at | timestamptz | NULL | password_sent_at + 7 hari |
| verified_at | timestamptz | NULL | terisi saat login pertama berhasil |
| auth_user_id | uuid | NULL, FK auth.users(id) ON DELETE SET NULL | terisi saat Supabase Auth user dibuat |
| created_by | uuid | NULL, FK profiles(id) | admin yang mendaftarkan |
| created_at | timestamptz | default now() | |

**Index:** `idx_roster_nim` (nim), `idx_roster_email` (ipb_email), `idx_roster_status` (status). Normalisasi NIM ke huruf besar dilakukan sebelum validasi pada form login dan setiap baris impor CSV; CHECK constraint tetap menegakkan format di database.

**Memenuhi:** REQ-01, REQ-02, REQ-07, REQ-08, REQ-09

---

#### `profiles`

Profil pengguna setelah aktivasi. `id` sama dengan `auth.users.id`.

| Kolom | Tipe | Constraint | Catatan |
|---|---|---|---|
| id | uuid | PK, FK auth.users(id) ON DELETE CASCADE | |
| email | text | UNIQUE, NOT NULL | sama dengan ipb_email di roster |
| full_name | text | NOT NULL | |
| nim | text | UNIQUE, NOT NULL, FK student_roster(nim) | |
| is_active | boolean | default true | false bila akun dinonaktifkan |
| must_change_password | boolean | default true | false setelah ganti password pertama kali |
| password_changed_at | timestamptz | NULL | terisi saat ganti password |
| created_at | timestamptz | default now() | |

**Index:** `idx_profiles_nim` (nim)

**Memenuhi:** REQ-04, REQ-06, REQ-08

---

#### `user_roles`

Peran tambahan selain mahasiswa (kumulatif). Satu pengguna boleh punya beberapa peran.

| Kolom | Tipe | Constraint | Catatan |
|---|---|---|---|
| user_id | uuid | FK profiles(id) ON DELETE CASCADE | |
| role | enum | NOT NULL | 'admin' \| 'pj_matkul' \| 'curator' |
| assigned_by | uuid | FK profiles(id) | admin yang menetapkan |
| created_at | timestamptz | default now() | |

**PK:** (user_id, role)

**Index:** `idx_user_roles_user` (user_id)

**Memenuhi:** REQ-11, REQ-32, REQ-44

---

#### `courses`

Mata kuliah per semester. `is_active` false bila semester berganti.

| Kolom | Tipe | Constraint | Catatan |
|---|---|---|---|
| id | uuid | PK | |
| code | text | NOT NULL | contoh: 'KOM201' |
| name | text | NOT NULL | contoh: 'Basis Data' |
| semester | text | NOT NULL | format '2026-2027-genap' |
| is_active | boolean | default true | false bila semester lama |
| created_at | timestamptz | default now() | |

**Unique:** `(code, semester)` agar satu kode mata kuliah tidak ganda pada semester yang sama.

**Index:** `idx_courses_active` (is_active), `idx_courses_semester` (semester)

**Memenuhi:** REQ-10

---

#### `course_pj`

Penetapan PJ-Matkul per mata kuliah. Satu mahasiswa boleh PJ beberapa mata kuliah.

| Kolom | Tipe | Constraint | Catatan |
|---|---|---|---|
| user_id | uuid | FK profiles(id) ON DELETE CASCADE | |
| course_id | uuid | FK courses(id) ON DELETE CASCADE | |
| assigned_by | uuid | FK profiles(id) | admin yang menetapkan |
| created_at | timestamptz | default now() | |

**PK:** (user_id, course_id)

**Index:** `idx_course_pj_user` (user_id), `idx_course_pj_course` (course_id)

**Memenuhi:** REQ-11, REQ-12, REQ-13, REQ-17

---

#### `tasks`

Tugas harian.

| Kolom | Tipe | Constraint | Catatan |
|---|---|---|---|
| id | uuid | PK | |
| course_id | uuid | FK courses(id) ON DELETE RESTRICT | |
| title | text | NOT NULL | |
| description | text | NULL | markdown sederhana |
| due_at | timestamptz | NOT NULL | deadline |
| links | text[] | NOT NULL, default '{}' | daftar URL lampiran/LMS/Drive; unggah file tidak termasuk rilis 1 |
| status | enum | default 'draft' | 'draft' \| 'published' |
| created_by | uuid | FK profiles(id) | PJ-Matkul atau admin |
| updated_by | uuid | FK profiles(id) | |
| created_at | timestamptz | default now() | |
| updated_at | timestamptz | default now() | |

**Index:** `idx_tasks_due` (due_at), `idx_tasks_course` (course_id), `idx_tasks_status` (status), `idx_tasks_created_by` (created_by)

**Memenuhi:** REQ-12, REQ-13, REQ-14, REQ-15, REQ-18

---

#### `task_completions`

Tugas yang sudah ditandai selesai per pengguna.

| Kolom | Tipe | Constraint | Catatan |
|---|---|---|---|
| user_id | uuid | FK profiles(id) ON DELETE CASCADE | |
| task_id | uuid | FK tasks(id) ON DELETE CASCADE | |
| completed_at | timestamptz | default now() | |

**PK:** (user_id, task_id)

**Index:** `idx_completions_user` (user_id), `idx_completions_task` (task_id)

**Memenuhi:** REQ-16, REQ-23

---

#### `notification_preferences`

Preferensi notifikasi per pengguna.

| Kolom | Tipe | Constraint | Catatan |
|---|---|---|---|
| user_id | uuid | PK, FK profiles(id) ON DELETE CASCADE | |
| email_enabled | boolean | default true | |
| telegram_enabled | boolean | default false | true setelah akun Telegram terhubung |
| remind_days_before | integer[] | default '{1,0}' | H-1 dan hari-H; mahasiswa boleh ubah |
| created_at | timestamptz | default now() | |
| updated_at | timestamptz | default now() | |

**Trigger:** `AFTER INSERT ON profiles` membuat baris preferensi default secara otomatis (`email_enabled = true`, `telegram_enabled = false`, `remind_days_before = '{1,0}'`) dengan `ON CONFLICT DO NOTHING`.

```sql
CREATE OR REPLACE FUNCTION public.create_default_notification_preferences()
RETURNS trigger LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  INSERT INTO public.notification_preferences(user_id, email_enabled, telegram_enabled, remind_days_before)
  VALUES (NEW.id, true, false, ARRAY[1, 0])
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;
CREATE TRIGGER profiles_default_notification_preferences
AFTER INSERT ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.create_default_notification_preferences();
```

**Memenuhi:** REQ-23, REQ-27

---

#### `notification_log`

Log pengiriman pengingat. Constraint unik untuk idempotensi (REQ-24).

| Kolom | Tipe | Constraint | Catatan |
|---|---|---|---|
| id | uuid | PK | |
| user_id | uuid | FK profiles(id) ON DELETE CASCADE | |
| channel | enum | NOT NULL | 'email' \| 'telegram' |
| item_type | enum | NOT NULL | 'task' \| 'scholarship' \| 'competition' |
| item_id | uuid | NOT NULL | FK tasks/scholarships/competitions |
| kind | text | NOT NULL | 'D-1', 'D-0', 'D-3' (hari relatif) |
| status | enum | NOT NULL | 'sent' \| 'failed' |
| created_at | timestamptz | default now() | waktu percobaan pengiriman |
| sent_at | timestamptz | NULL | hanya diisi setelah provider mengonfirmasi sukses; hanya status `sent` menahan retry |

**Unique:** (user_id, channel, item_type, item_id, kind)

**Index:** `idx_notif_log_user` (user_id), `idx_notif_log_sent_at` (sent_at) dengan filter `status = 'sent'`

**Memenuhi:** REQ-24, REQ-26, REQ-31, REQ-36, REQ-42

---

#### `email_log`

Satu sumber kebenaran kuota untuk seluruh email, bukan hanya pengingat.

| Kolom | Tipe | Constraint | Catatan |
|---|---|---|---|
| id | uuid | PK, default gen_random_uuid() | |
| user_id | uuid | NULL, FK profiles(id) ON DELETE SET NULL | boleh NULL untuk bootstrap/aktivasi sebelum profile selesai dibuat |
| recipient | text | NOT NULL | alamat tujuan; alamat IPB berasal dari roster |
| provider | enum | NOT NULL | `brevo` \| `gmail` \| `memory` (`memory` hanya CI/test) |
| purpose | enum | NOT NULL | `password` \| `reset` \| `reminder` |
| status | enum | NOT NULL | `sending` \| `sent` \| `failed` |
| provider_message_id | text | NULL | ID respons provider jika tersedia |
| error_code | text | NULL | kode error teredaksi, tanpa isi credential |
| created_at | timestamptz | default now() | |
| sent_at | timestamptz | NULL | hanya diisi jika provider mengonfirmasi sukses |

**Index:** `(provider, status, sent_at)` untuk hitung kuota, `(created_at)` untuk audit. Kuota terpakai dihitung dari baris `status = 'sent'` pada 24 jam terakhir; status `sending` dipakai sebagai reservasi saat operasi kuota diserialisasi.

**Memenuhi:** REQ-26, REQ-60, REQ-69

---

#### `telegram_updates`

Deduplicasi update webhook Telegram.

| Kolom | Tipe | Constraint | Catatan |
|---|---|---|---|
| update_id | bigint | PK | ID unik dari Telegram Update |
| status | enum | NOT NULL | `processing` \| `processed` \| `failed` |
| received_at | timestamptz | default now() | |
| processed_at | timestamptz | NULL | |
| error_code | text | NULL | kode error teredaksi |

**Index:** `(status, received_at)` untuk pemulihan update gagal.

**Memenuhi:** REQ-39

---

#### `telegram_link_attempts`

Rate limit penukaran kode Telegram, dikelola server/webhook.

| Kolom | Tipe | Constraint | Catatan |
|---|---|---|---|
| id | uuid | PK, default gen_random_uuid() | |
| chat_id | bigint | NOT NULL | kunci pembatasan; bukan data publik |
| attempted_at | timestamptz | default now() | |

**Index:** `(chat_id, attempted_at)`; batas 5 percobaan per 15 menit.

---

#### `auth_attempts`

Percobaan aktivasi dan login untuk rate limiting.

| Kolom | Tipe | Constraint | Catatan |
|---|---|---|---|
| id | uuid | PK | |
| identifier | text | NOT NULL | email untuk aktivasi; NIM ternormalisasi untuk login |
| ip_hash | text | NOT NULL | HMAC-SHA256 IP dengan secret `IP_HASH_SECRET`; IP asli tidak disimpan |
| attempt_type | enum | NOT NULL | 'activate' \| 'login' |
| success | boolean | NOT NULL | |
| attempted_at | timestamptz | default now() | |

**Index:** `idx_auth_attempts_activation_email_at` (identifier, attempted_at; partial `attempt_type = 'activate'`), `idx_auth_attempts_activation_ip_at` (ip_hash, attempted_at; partial activation), `idx_auth_attempts_login_key` (identifier, ip_hash, attempted_at; partial `attempt_type = 'login'`). Login dihitung hanya berdasarkan kombinasi NIM + IP; tidak ada counter atau lockout mandiri per NIM.

**Memenuhi:** REQ-03, REQ-05

---

#### `daily_activity`

Aktivitas harian per pengguna untuk metrik pengguna aktif mingguan.

| Kolom | Tipe | Constraint | Catatan |
|---|---|---|---|
| user_id | uuid | FK profiles(id) ON DELETE CASCADE | |
| activity_date | date | NOT NULL | tanggal WIB |
| first_source | enum | default 'direct' | 'direct' \| 'wa' \| 'email' \| 'telegram' |
| created_at | timestamptz | default now() | |

**PK:** (user_id, activity_date)

**Index:** `idx_activity_date` (activity_date)

**Memenuhi:** REQ-29, REQ-30, REQ-54 (tidak menyimpan IP atau halaman)

---

#### `announcements`

Pengumuman.

| Kolom | Tipe | Constraint | Catatan |
|---|---|---|---|
| id | uuid | PK | |
| title | text | NOT NULL | |
| body | text | NOT NULL | markdown sederhana |
| category | text | NULL | 'akademik', 'umum', 'acara' |
| is_pinned | boolean | default false | pin di atas |
| status | enum | default 'draft' | 'draft' \| 'published' \| 'archived' |
| published_at | timestamptz | NULL | terisi saat publish |
| source | text | NULL | URL atau teks sumber; opsional untuk pengumuman |
| created_by | uuid | FK profiles(id) | Kurator atau admin |
| created_at | timestamptz | default now() | |
| updated_at | timestamptz | default now() | |

**Index:** `idx_announcements_published_at` (published_at DESC), `idx_announcements_status` (status)

**Memenuhi:** REQ-32, REQ-33

---

#### `scholarships`

Beasiswa.

| Kolom | Tipe | Constraint | Catatan |
|---|---|---|---|
| id | uuid | PK | |
| title | text | NOT NULL | |
| organizer | text | NOT NULL | |
| description | text | NOT NULL | markdown |
| requirements | text | NULL | markdown |
| deadline | date | NOT NULL | |
| apply_url | text | NULL | |
| source | text | NOT NULL | wajib (REQ-32) |
| status | enum | default 'draft' | 'draft' \| 'published' \| 'archived' |
| created_by | uuid | FK profiles(id) | |
| created_at | timestamptz | default now() | |
| updated_at | timestamptz | default now() | |

**Index:** `idx_scholarships_deadline` (deadline), `idx_scholarships_status` (status)

**Memenuhi:** REQ-32, REQ-33, REQ-41, REQ-42

---

#### `competitions`

Lomba.

| Kolom | Tipe | Constraint | Catatan |
|---|---|---|---|
| id | uuid | PK | |
| title | text | NOT NULL | |
| organizer | text | NOT NULL | |
| category | text | NULL | 'coding', 'desain', 'riset' |
| description | text | NOT NULL | markdown |
| prize | text | NULL | hadiah |
| deadline | date | NOT NULL | |
| apply_url | text | NULL | |
| source | text | NOT NULL | wajib (REQ-32) |
| status | enum | default 'draft' | 'draft' \| 'published' \| 'archived' |
| created_by | uuid | FK profiles(id) | |
| created_at | timestamptz | default now() | |
| updated_at | timestamptz | default now() | |

**Index:** `idx_competitions_deadline` (deadline), `idx_competitions_status` (status), `idx_competitions_category` (category)

**Memenuhi:** REQ-32, REQ-33, REQ-41, REQ-42

---

#### `academic_pages`

Info akademik dan FAQ.

| Kolom | Tipe | Constraint | Catatan |
|---|---|---|---|
| id | uuid | PK | |
| kind | enum | NOT NULL | 'academic' \| 'faq' |
| title | text | NOT NULL | |
| body | text | NOT NULL | markdown |
| sort_order | integer | default 0 | urutan tampil |
| status | enum | default 'draft' | 'draft' \| 'published' \| 'archived' |
| updated_by | uuid | FK profiles(id) | Kurator atau admin |
| created_at | timestamptz | default now() | |
| updated_at | timestamptz | default now() | |

**Index:** `idx_academic_pages_kind_order` (kind, sort_order)

**Memenuhi:** REQ-34

---

#### `bookmarks`

Item yang di-bookmark mahasiswa.

| Kolom | Tipe | Constraint | Catatan |
|---|---|---|---|
| id | uuid | PK | |
| user_id | uuid | FK profiles(id) ON DELETE CASCADE | |
| item_type | enum | NOT NULL | 'scholarship' \| 'competition' |
| item_id | uuid | NOT NULL | FK scholarships atau competitions |
| created_at | timestamptz | default now() | |

**Unique:** (user_id, item_type, item_id)

**Index:** `idx_bookmarks_user` (user_id)

**Memenuhi:** REQ-41, REQ-42

---

#### `telegram_links`

Akun Telegram yang terhubung.

| Kolom | Tipe | Constraint | Catatan |
|---|---|---|---|
| user_id | uuid | PK, FK profiles(id) ON DELETE CASCADE | |
| chat_id | bigint | UNIQUE, NOT NULL | Telegram chat_id |
| linked_at | timestamptz | default now() | |

**Memenuhi:** REQ-35, REQ-36

---

#### `telegram_link_codes`

Kode sekali pakai untuk hubungkan Telegram.

| Kolom | Tipe | Constraint | Catatan |
|---|---|---|---|
| id | uuid | PK | |
| user_id | uuid | FK profiles(id) ON DELETE CASCADE | |
| code_hash | text | UNIQUE, NOT NULL | hash SHA256 dari kode 8 karakter |
| expires_at | timestamptz | NOT NULL | 10 menit dari sekarang |
| used_at | timestamptz | NULL | terisi saat kode dipakai |
| created_at | timestamptz | default now() | |

**Index:** `idx_tg_codes_hash` (code_hash), `idx_tg_codes_expires` (expires_at)

**Memenuhi:** REQ-35

---

#### `bug_reports`

Laporan bug dari pengguna.

| Kolom | Tipe | Constraint | Catatan |
|---|---|---|---|
| id | uuid | PK | |
| user_id | uuid | FK profiles(id) ON DELETE CASCADE, NOT NULL | hanya laporan dari pengguna terautentikasi; harus sama dengan `auth.uid()` |
| message | text | NOT NULL | |
| page_url | text | NULL | referrer |
| screenshot_url | text | NULL | tautan screenshot opsional; tidak ada unggah berkas |
| status | enum | default 'pending' | 'pending' \| 'reviewed' \| 'resolved' |
| created_at | timestamptz | default now() | |

**Index:** `idx_bug_reports_status` (status), `idx_bug_reports_created_at` (created_at), `idx_bug_reports_user_created_at` (user_id, created_at) untuk rate limit maksimal 5 laporan per pengguna per jam.

**Memenuhi:** REQ-43

---

### Migrasi dan Seed

- **Migrasi:** setiap nama file memakai timestamp 14 digit `YYYYMMDDHHMMSS`, lalu nama grup, misalnya `20261223090000_roster_profiles.sql`, `20261223090100_courses_tasks.sql`, `20261223090200_content.sql`, `20261223090300_notifications.sql`, `20261223090400_rls_functions.sql`, dan `20261223090500_rls_policies.sql`.
- **RLS functions dan policies:** file terpisah; seluruh fungsi `SECURITY DEFINER` menetapkan `SET search_path = public, pg_temp` dan mereferensikan fungsi auth secara eksplisit (`auth.uid()`).
- **Seed:** data fiktif untuk dev (10 mahasiswa, 5 mata kuliah, 10 tugas, 5 pengumuman, 5 beasiswa, 5 lomba). NIM seed hanya rentang fiktif `J0404269001` sampai `J0404269010`, bukan NIM asli. Email seed memakai alamat contoh `student1@apps.ipb.ac.id` sampai `student10@apps.ipb.ac.id`.
- **Data asli:** diimpor production lewat panel admin, dinormalisasi ke huruf besar, dan tidak di-commit ke repo (REQ-01, REQ-50, REQ-54).
- **Lampiran:** tugas dan referensi eksternal menggunakan URL di `links text[]`; tidak ada unggah berkas langsung pada rilis 1.

**Memenuhi:** REQ-01, REQ-12, REQ-50, REQ-54

## 4. Kebijakan RLS (Row Level Security)

### Matriks Peran × Operasi

`service_role` melewati RLS dan tidak dicantumkan sebagai policy `TO authenticated`; pengguna tidak pernah menerima key tersebut.

| Tabel | Mahasiswa | PJ-Matkul | Kurator | Admin | Jalur service_role |
|---|---|---|---|---|---|
| `student_roster` | ✘ | ✘ | ✘ | read/write | activation, admin account ops, bootstrap |
| `profiles` | read sendiri | read sendiri | read sendiri | read all | activation/admin ops; notifikasi read |
| `user_roles` | read sendiri | read sendiri | read sendiri | read/write all | bootstrap/admin ops |
| `courses` | read active | read active | read active | read all/write all | ✘ |
| `course_pj` | read sendiri | read sendiri | ✘ | read/write all | ✘ |
| `tasks` published | read | read | read | read | dispatcher read |
| `tasks` draft | ✘ | read/write mata kuliah sendiri | ✘ | read/write all | dispatcher hanya published |
| `task_completions` | read/write sendiri | read/write sendiri | read/write sendiri | read all, write sendiri | Telegram `/selesai` insert |
| `announcements`, `scholarships`, `competitions`, `academic_pages` published | read | read | read | read | dispatcher read bookmark content |
| konten draft/archived | ✘ | ✘ | read/write | read/write | ✘ |
| `bookmarks` | read/write sendiri | read/write sendiri | read/write sendiri | read all, write sendiri | ✘ |
| `notification_preferences` | read/write sendiri | read/write sendiri | read/write sendiri | read all | Telegram toggle; profile trigger |
| `notification_log` | ✘ | ✘ | ✘ | read all | dispatcher write |
| `email_log` | ✘ | ✘ | ✘ | read all | email adapter write/read quota |
| `auth_attempts` | ✘ | ✘ | ✘ | read all | activation/login + daily cleanup |
| `daily_activity` | insert sendiri | insert sendiri | insert sendiri | agregat via fungsi admin | ✘ |
| `telegram_links` | read sendiri, no write | read sendiri, no write | read sendiri, no write | read all | Telegram linking/read |
| `telegram_link_codes` | read sendiri, no write | read sendiri, no write | read sendiri, no write | read all | Telegram code lifecycle |
| `telegram_updates`, `telegram_link_attempts` | ✘ | ✘ | ✘ | read all terbatas | webhook Telegram |
| `bug_reports` | insert sendiri | insert sendiri | insert sendiri | read all | ✘ |

**Ketentuan umum:**
- Seluruh policy untuk pengguna aplikasi memakai `TO authenticated`; semua pemeriksaan UID memakai `(select auth.uid())` agar tidak dievaluasi ulang per baris.
- Tabel fitur tetap memakai `password_ok()` sebagai blocker, kecuali `profiles` milik sendiri. Pengecualian ini disengaja agar layout dapat membaca `must_change_password` dan memaksa alur perubahan password.
- PJ-Matkul hanya dapat mengelola tugas pada mata kuliah yang ada di `course_pj`; perubahan `course_id` dicek ulang pada `WITH CHECK`.
- Kurator dapat mengelola konten informasi, tetapi tidak dapat membaca roster, percobaan auth, aktivitas mentah, atau log notifikasi.
- `telegram_links` tidak mempunyai policy INSERT/UPDATE/DELETE untuk pengguna; linking/unlinking dan perubahan Telegram hanya melalui server/webhook tepercaya.
- `bug_reports` hanya dapat dibuat oleh pengguna terautentikasi dan `user_id` wajib sama dengan UID sesi. Tidak ada submission anonim.

### Fungsi Bantu RLS (SQL)

```sql
-- File: supabase/migrations/20261223090400_rls_functions.sql
CREATE OR REPLACE FUNCTION public.has_role(check_role text)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = (select auth.uid())
      AND ur.role = check_role::public.user_role_enum
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public, pg_temp
AS $$ SELECT public.has_role('admin'); $$;

CREATE OR REPLACE FUNCTION public.can_manage_content()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public, pg_temp
AS $$ SELECT public.has_role('admin') OR public.has_role('curator'); $$;

CREATE OR REPLACE FUNCTION public.password_ok()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT COALESCE((
    SELECT NOT p.must_change_password
    FROM public.profiles p
    WHERE p.id = (select auth.uid()) AND p.is_active = true
  ), false);
$$;

CREATE OR REPLACE FUNCTION public.is_pj_for_course(check_course_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.course_pj cp
    WHERE cp.user_id = (select auth.uid())
      AND cp.course_id = check_course_id
  );
$$;

-- Mengembalikan agregat saja; tidak menyediakan view yang dapat dibaca non-admin.
CREATE OR REPLACE FUNCTION public.admin_weekly_active_users()
RETURNS TABLE(active_users bigint, total_roster bigint, percentage numeric,
              week_start date, week_end date)
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_today_wib date := timezone('Asia/Jakarta', now())::date;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'admin only' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  WITH bounds AS (
    SELECT (v_today_wib - 6) AS start_date, v_today_wib AS end_date
  ), counts AS (
    SELECT count(DISTINCT da.user_id)::bigint AS active_count
    FROM public.daily_activity da
    JOIN public.profiles p ON p.id = da.user_id AND p.is_active = true
    JOIN public.student_roster sr ON sr.nim = p.nim AND sr.status <> 'disabled'
    CROSS JOIN bounds b
    WHERE da.activity_date BETWEEN b.start_date AND b.end_date
  ), roster AS (
    SELECT count(*)::bigint AS roster_count
    FROM public.student_roster sr
    WHERE sr.status <> 'disabled'
  )
  SELECT c.active_count, r.roster_count,
         round(100.0 * c.active_count / nullif(r.roster_count, 0), 2),
         b.start_date, b.end_date
  FROM counts c CROSS JOIN roster r CROSS JOIN bounds b;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_weekly_active_users() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_weekly_active_users() TO authenticated;
```

### Kebijakan RLS (SQL)

Berikut kebijakan eksplisit untuk seluruh tabel yang diakses pengguna aplikasi. Semua `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` diterapkan pada setiap tabel `public`.

```sql
-- File: supabase/migrations/20261223090500_rls_policies.sql

-- student_roster: admin saja; service_role bypass RLS.
ALTER TABLE public.student_roster ENABLE ROW LEVEL SECURITY;
CREATE POLICY roster_admin_select ON public.student_roster
  FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY roster_admin_insert ON public.student_roster
  FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY roster_admin_update ON public.student_roster
  FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY roster_admin_delete ON public.student_roster
  FOR DELETE TO authenticated USING (public.is_admin());

-- profiles: read-own sengaja tidak tergantung password_ok().
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY profiles_read_own ON public.profiles
  FOR SELECT TO authenticated USING (id = (select auth.uid()));
CREATE POLICY profiles_admin_read_all ON public.profiles
  FOR SELECT TO authenticated USING (public.is_admin());

-- user_roles: mahasiswa melihat perannya sendiri; admin mengelola seluruhnya.
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY user_roles_read_own ON public.user_roles
  FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) AND public.password_ok());
CREATE POLICY user_roles_admin_all ON public.user_roles
  FOR ALL TO authenticated USING (public.is_admin() AND public.password_ok())
  WITH CHECK (public.is_admin() AND public.password_ok());

-- courses: authenticated membaca mata kuliah aktif; admin juga melihat yang lama dan menulis.
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY courses_read_active ON public.courses
  FOR SELECT TO authenticated USING (is_active AND public.password_ok());
CREATE POLICY courses_admin_all ON public.courses
  FOR ALL TO authenticated USING (public.is_admin() AND public.password_ok())
  WITH CHECK (public.is_admin() AND public.password_ok());

-- course_pj: hanya pemilik assignment dan admin yang dapat membaca; hanya admin menulis.
ALTER TABLE public.course_pj ENABLE ROW LEVEL SECURITY;
CREATE POLICY course_pj_read_own ON public.course_pj
  FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) AND public.password_ok());
CREATE POLICY course_pj_admin_all ON public.course_pj
  FOR ALL TO authenticated USING (public.is_admin() AND public.password_ok())
  WITH CHECK (public.is_admin() AND public.password_ok());

-- tasks: published untuk semua pengguna valid; draft hanya sesuai peran.
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY tasks_read_published ON public.tasks
  FOR SELECT TO authenticated
  USING (status = 'published' AND public.password_ok());
CREATE POLICY tasks_read_draft_pj ON public.tasks
  FOR SELECT TO authenticated
  USING (status = 'draft' AND public.is_pj_for_course(course_id) AND public.password_ok());
CREATE POLICY tasks_admin_all ON public.tasks
  FOR ALL TO authenticated USING (public.is_admin() AND public.password_ok())
  WITH CHECK (public.is_admin() AND public.password_ok());
CREATE POLICY tasks_pj_insert ON public.tasks
  FOR INSERT TO authenticated
  WITH CHECK (public.is_pj_for_course(course_id) AND public.password_ok());
CREATE POLICY tasks_pj_update ON public.tasks
  FOR UPDATE TO authenticated
  USING (public.is_pj_for_course(course_id) AND public.password_ok())
  WITH CHECK (public.is_pj_for_course(course_id) AND public.password_ok());
CREATE POLICY tasks_pj_delete ON public.tasks
  FOR DELETE TO authenticated
  USING (public.is_pj_for_course(course_id) AND public.password_ok());

-- task_completions: mahasiswa CRUD milik sendiri; admin tambahan hanya read.
ALTER TABLE public.task_completions ENABLE ROW LEVEL SECURITY;
CREATE POLICY completions_read_own ON public.task_completions
  FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) AND public.password_ok());
CREATE POLICY completions_insert_own ON public.task_completions
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()) AND public.password_ok());
CREATE POLICY completions_delete_own ON public.task_completions
  FOR DELETE TO authenticated
  USING (user_id = (select auth.uid()) AND public.password_ok());
CREATE POLICY completions_admin_read ON public.task_completions
  FOR SELECT TO authenticated USING (public.is_admin() AND public.password_ok());

-- Konten: published dapat dibaca pengguna valid; draft/archived hanya curator/admin.
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
CREATE POLICY announcements_read_published ON public.announcements
  FOR SELECT TO authenticated USING (status = 'published' AND public.password_ok());
CREATE POLICY announcements_manage ON public.announcements
  FOR ALL TO authenticated USING (public.can_manage_content() AND public.password_ok())
  WITH CHECK (public.can_manage_content() AND public.password_ok());

ALTER TABLE public.scholarships ENABLE ROW LEVEL SECURITY;
CREATE POLICY scholarships_read_published ON public.scholarships
  FOR SELECT TO authenticated USING (status = 'published' AND public.password_ok());
CREATE POLICY scholarships_manage ON public.scholarships
  FOR ALL TO authenticated USING (public.can_manage_content() AND public.password_ok())
  WITH CHECK (public.can_manage_content() AND public.password_ok());

ALTER TABLE public.competitions ENABLE ROW LEVEL SECURITY;
CREATE POLICY competitions_read_published ON public.competitions
  FOR SELECT TO authenticated USING (status = 'published' AND public.password_ok());
CREATE POLICY competitions_manage ON public.competitions
  FOR ALL TO authenticated USING (public.can_manage_content() AND public.password_ok())
  WITH CHECK (public.can_manage_content() AND public.password_ok());

ALTER TABLE public.academic_pages ENABLE ROW LEVEL SECURITY;
CREATE POLICY academic_pages_read_published ON public.academic_pages
  FOR SELECT TO authenticated USING (status = 'published' AND public.password_ok());
CREATE POLICY academic_pages_manage ON public.academic_pages
  FOR ALL TO authenticated USING (public.can_manage_content() AND public.password_ok())
  WITH CHECK (public.can_manage_content() AND public.password_ok());

-- Bookmarks dan preferensi hanya untuk pengguna sendiri.
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
CREATE POLICY bookmarks_own_all ON public.bookmarks
  FOR ALL TO authenticated
  USING (user_id = (select auth.uid()) AND public.password_ok())
  WITH CHECK (user_id = (select auth.uid()) AND public.password_ok());

ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY notif_pref_own_all ON public.notification_preferences
  FOR ALL TO authenticated
  USING (user_id = (select auth.uid()) AND public.password_ok())
  WITH CHECK (user_id = (select auth.uid()) AND public.password_ok());

-- Telegram: pengguna hanya boleh membaca status koneksi/kode miliknya; write server-only.
ALTER TABLE public.telegram_links ENABLE ROW LEVEL SECURITY;
CREATE POLICY tg_links_read_own ON public.telegram_links
  FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) AND public.password_ok());

ALTER TABLE public.telegram_link_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY tg_codes_read_own ON public.telegram_link_codes
  FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) AND public.password_ok());

-- Log operasional hanya admin yang membaca; penulisan dilakukan service_role.
ALTER TABLE public.notification_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY notif_log_admin_read ON public.notification_log
  FOR SELECT TO authenticated USING (public.is_admin());

ALTER TABLE public.email_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY email_log_admin_read ON public.email_log
  FOR SELECT TO authenticated USING (public.is_admin());

ALTER TABLE public.auth_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY auth_attempts_admin_read ON public.auth_attempts
  FOR SELECT TO authenticated USING (public.is_admin());

ALTER TABLE public.telegram_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.telegram_link_attempts ENABLE ROW LEVEL SECURITY;
-- Tidak ada policy pengguna pada kedua tabel webhook ini.

-- Activity: insert hanya untuk UID sesi sendiri; agregat admin melalui RPC admin-only.
ALTER TABLE public.daily_activity ENABLE ROW LEVEL SECURITY;
CREATE POLICY activity_insert_own ON public.daily_activity
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

-- Bug report harus berasal dari pengguna authenticated dan UID harus cocok.
ALTER TABLE public.bug_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY bug_reports_insert_own ON public.bug_reports
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY bug_reports_admin_read ON public.bug_reports
  FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY bug_reports_admin_update ON public.bug_reports
  FOR UPDATE TO authenticated USING (public.is_admin())
  WITH CHECK (public.is_admin());
```

**Catatan:**
- Jangan membuat view publik `admin_weekly_active_users`. Halaman `/admin/metrics` memanggil RPC `admin_weekly_active_users()`; fungsi menolak selain admin, memakai rentang 7 tanggal kalender WIB, dan denominator menghitung seluruh `student_roster` dengan status selain `disabled`.
- Telegram linking, kode, webhook update, email log, auth attempts, dan notification log ditulis melalui server-only/service_role sesuai allowlist di Bagian 2; service role tidak mendapat policy `authenticated`.
- `profiles_read_own` tidak memanggil `password_ok()` agar data diri sendiri tetap terbaca saat `must_change_password = true`; seluruh tabel fitur lainnya tetap memblokir sesi tersebut.

**Memenuhi:** REQ-06, REQ-11, REQ-13, REQ-17, REQ-30, REQ-32, REQ-43, REQ-51

## 5. Alur Autentikasi

### Sequence Diagram: Aktivasi dan Login

```mermaid
sequenceDiagram
    actor User
    participant Browser
    participant Server as Server Action
    participant MW as Middleware
    participant Auth as Supabase Auth
    participant DB as Postgres + RLS
    participant Email as sendEmail

    User->>Browser: Submit email IPB /activate
    Browser->>Server: activateAccount(email)
    Server->>Server: Ambil IP dari request; cek rate limit
    Server->>DB: Catat setiap submit (email + HMAC IP)
    Server->>DB: Lookup roster setelah rate check
    alt Email registered
        Server->>Auth: auth.admin.createUser({ email, password, email_confirm: true })
        Auth-->>Server: user_id
        Server->>DB: INSERT profiles (must_change_password=true); roster=password_sent
        Server->>Email: Kirim password awal
        alt Email gagal
            Server->>Auth: hapus user dan rollback profile/roster
        else Email berhasil
            Server-->>Browser: Arahkan ke /login
        end
    else Email tidak eligible / disabled / telah dikirim
        Server-->>Browser: Pesan sesuai status roster
    end

    User->>Browser: Submit NIM + password /login
    Browser->>Server: loginWithNIM(nim, password)
    Server->>Server: Normalisasi NIM; ambil IP dari request; hitung NIM + IP
    alt Rate limit kombinasi NIM + IP terlampaui
        Server->>DB: Catat kegagalan tanpa lookup roster
        Server-->>Browser: Pesan rate limit + retryAfter
    else Rate limit lolos
        Server->>DB: Lookup roster
        alt NIM tidak ada
        Server->>DB: Catat login gagal untuk NIM + IP
        Server-->>Browser: Pesan generik
    else status roster = disabled
        Server-->>Browser: Akun dinonaktifkan (tanpa cek password)
    else akun boleh login
        Server->>Auth: signInWithPassword(email dari roster, password)
        alt Auth gagal
            Server->>DB: Catat login gagal untuk NIM + IP
            Server-->>Browser: Pesan generik
        else Auth berhasil
            Auth-->>Server: session + user
            Server->>DB: Baca profile + roster password_sent expiry
            alt Password awal kedaluwarsa dan must_change_password=true
                Server->>Auth: signOut(scope=global); cabut sesi baru
                Server->>Server: Hapus cookie sesi
                Server-->>Browser: Password awal kedaluwarsa; hubungi admin
            else Password awal masih berlaku
                Server->>DB: roster=verified; verified_at; reset counter NIM + IP
                Server->>Server: Simpan next internal yang tervalidasi di cookie HttpOnly
                Server-->>Browser: Redirect next atau /today (modal ganti password)
            end
        end
        end
    end

    Browser->>MW: Request halaman terlindungi
    MW->>Auth: auth.getUser()
    Auth-->>MW: user terverifikasi
    MW->>DB: Baca profile must_change_password
    alt must_change_password=true
        MW->>Browser: Redirect /today untuk modal; tujuan awal tetap di cookie next
        User->>Browser: Submit password baru
        Browser->>Server: changePassword(newPassword)
        Server->>Auth: signInWithPassword(email, newPassword) via client terisolasi
        alt Password baru sama dengan password awal
            Server-->>Browser: Tolak: password harus berbeda
        else Password berbeda dan lolos kriteria
            Server->>Auth: updateUser({ password: newPassword })
            Server->>Auth: signOut(scope=others)
            Server->>DB: must_change_password=false; password_changed_at
            Server-->>Browser: Redirect ke next tersimpan, lalu hapus cookie next
        end
    else password sudah diganti
        MW-->>Browser: Lanjutkan request
    end
```

**Pengaturan Auth:**
- Matikan **Allow new users to sign up** pada Supabase Auth. Tidak ada pemanggilan `auth.signUp()` dari aplikasi.
- Aktivasi memakai `supabase.auth.admin.createUser({ email, password, email_confirm: true })` di server dengan service_role. Proses harus atomik dari sisi aplikasi: bila email gagal, hapus Auth user dan profile serta kembalikan roster ke `registered`.
- Password awal acak CSPRNG minimal 16 karakter, unik, hanya diteruskan ke email terdaftar, tidak ditulis ke log. Hash credential dikelola Supabase Auth.
- Cookie sesi memakai `httpOnly`, `secure` di production, `sameSite: 'lax'`; atur refresh token/session agar target minimal 7 hari tercapai (REQ-68). Jangan mengandalkan lifetime cookie saja untuk memperpanjang refresh token Supabase.

### Admin Pertama (REQ-67)

`/activate` bukan jalur pembuatan admin. Tech Lead menjalankan `scripts/bootstrap-admin.ts` secara manual untuk masing-masing dari minimal dua admin (Kadiv dan Tech Lead):

1. Script meminta NIM, nama, email, dan password sementara secara interaktif pada terminal; jangan membaca credential dari argumen CLI, menyimpannya di seed, repository, atau `.env.example`, atau mencetaknya ke log.
2. Validasi NIM/email, buat Auth user dengan `auth.admin.createUser({ email, password, email_confirm: true })`, lalu buat `student_roster` berstatus `password_sent`, `profiles.must_change_password = true`, dan `user_roles.role = 'admin'` dalam transaksi/urutan yang memiliki kompensasi rollback bila langkah DB gagal.
3. Password sementara diserahkan langsung melalui kanal aman kepada pemilik akun; set `password_sent_at` dan `password_expires_at` (7 hari). Login pertama wajib mengganti password.
4. Jalankan script dua kali untuk dua akun terpisah; verifikasi keduanya dapat login dan memiliki role admin sebelum rilis.

### Rate Limiting (REQ-03, REQ-05)

**Sumber IP:** fungsi server-only mengambil alamat dari request header tepercaya platform (`x-forwarded-for`/`x-real-ip`), memvalidasi format IP, dan tidak menerima `ipAddress` dari client. Deploy hanya di belakang proxy tepercaya; jangan menerima header arbitrer yang dapat dikirim pengguna.

**Pseudocode `lib/auth/rate-limit.ts`:**

```typescript
import 'server-only'
import { createHmac } from 'node:crypto'
import { headers } from 'next/headers'
import { createAdminClient } from '@/lib/supabase/admin'

async function getRequestIp(): Promise<string> {
  const h = await headers()
  const forwarded = h.get('x-forwarded-for')?.split(',')[0]?.trim()
  const ip = forwarded || h.get('x-real-ip')
  if (!ip || !isValidIp(ip)) throw new Error('IP request tidak tersedia/valid')
  return ip
}

async function getIpHash(): Promise<string> {
  const secret = process.env.IP_HASH_SECRET
  if (!secret) throw new Error('IP_HASH_SECRET wajib di production')
  return createHmac('sha256', secret).update(await getRequestIp()).digest('hex')
}

async function countAttempts(filters: Record<string, unknown>, since: string) {
  const db = createAdminClient()
  return db.from('auth_attempts').select('id', { count: 'exact', head: true })
    .match(filters).gte('attempted_at', since)
}

// Aktivasi: setiap submit dihitung (success maupun failure), per email dan per IP.
// Batas: 3/email/jam dan 10/IP/jam. Login: hanya gagal, batas 5 untuk kombinasi
// NIM + IP/15 menit; tidak ada penghitung yang mengunci NIM secara mandiri.
// Saat mencapai batas, ambil attempted_at tertua dalam window untuk menghitung:
// retryAfter = max(1, ceil((oldest + window - now) / 1000)).
// Semua count menggunakan select('id', { count: 'exact', head: true });
// query login selalu memakai identifier=NIM DAN ip_hash=HMAC(IP).
```

`recordAttempt()` juga memperoleh IP/hash di server, bukan sebagai parameter. Aktivasi mencatat setiap submit (sukses maupun gagal) dan memeriksa dua counter: email + IP. Login hanya menghitung kegagalan dengan pasangan `(identifier = NIM, ip_hash = HMAC(IP))`; tidak ada query/counter terpisah untuk NIM saja. Login sukses menghapus/reset counter untuk pasangan tersebut. `retryAfter` dihitung dari timestamp percobaan tertua di window yang relevan: `max(1, ceil((oldestAttemptAt + windowMs - nowMs) / 1000))`. Tidak menyimpan IP mentah. Cron harian menghapus `auth_attempts` dengan `attempted_at < now() - interval '30 days'`.

### Middleware: Identitas, Must Change Password, dan Role Guard

```typescript
// middleware.ts — tidak memakai getSession(); getUser() memvalidasi JWT ke Auth.
import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { safeInternalPath, saveNextCookie } from '@/lib/auth/session'

function copySupabaseCookies(source: NextResponse, target: NextResponse) {
  source.cookies.getAll().forEach(cookie => target.cookies.set(cookie))
}

export async function middleware(request: NextRequest) {
  const { supabase, response } = createServerClient(request)
  const { data: { user } } = await supabase.auth.getUser()
  const path = request.nextUrl.pathname
  const isPublic = path === '/' || path.startsWith('/login') || path.startsWith('/activate')
  const isApiRoute = path.startsWith('/api/')
  const isServerAction = request.headers.has('next-action')
  const isSecretEndpoint = path === '/api/cron/reminders' || path === '/api/telegram/webhook'
  // Endpoint rahasia lolos middleware; autentikasi masing-masing wajib memeriksa secret sendiri.
  if (isPublic || isSecretEndpoint) return response

  if (!user) {
    const next = safeInternalPath(path + request.nextUrl.search)
    const redirect = NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(next ?? '')}`, request.url))
    copySupabaseCookies(response, redirect) // pertahankan cookie refresh yang diperbarui oleh createServerClient
    return redirect
  }

  const { data: profile } = await supabase.from('profiles')
    .select('must_change_password').eq('id', user.id).single()

  // API/Server Action tidak di-redirect ke HTML: handler/action mengembalikan 403
  // bila must_change_password masih true. Halaman biasa diarahkan ke modal /today.
  if (profile?.must_change_password && !isApiRoute && !isServerAction && path !== '/today') {
    const next = safeInternalPath(path + request.nextUrl.search)
    const redirect = NextResponse.redirect(new URL('/today?mustChangePassword=1', request.url))
    if (next) saveNextCookie(redirect, next) // HttpOnly, Secure prod, SameSite=Lax, TTL 10 menit
    copySupabaseCookies(response, redirect)
    return redirect
  }

  return response
}
```

Middleware memeriksa identitas dan flag password saja; API/Server Actions tetap memanggil helper server-side untuk autentikasi, otorisasi dan RLS. Implementasikan guard otorisasi pada tiga layout server, bukan hanya menyembunyikan navigasi:

```typescript
// pola src/app/admin/layout.tsx; pj/layout.tsx dan curator/layout.tsx memakai role masing-masing
import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { supabase } = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: profile } = await supabase.from('profiles')
    .select('must_change_password').eq('id', user.id).single()
  if (profile?.must_change_password) redirect('/today?mustChangePassword=1')
  const { data: roles } = await supabase.from('user_roles').select('role').eq('user_id', user.id)
  if (!roles?.some(row => row.role === 'admin')) redirect('/403')
  return children
}
```

- `pj/layout.tsx`: izinkan `pj_matkul` atau `admin`; `curator/layout.tsx`: izinkan `curator` atau `admin`. Ketiganya memeriksa `must_change_password` sebelum render children.
- Helper `requireRole()` yang sama dipakai dalam setiap Server Action/Route Handler sensitif; layout bukan satu-satunya batas keamanan.
- Parameter `next` harus path relatif internal (diawali satu `/`, bukan `//`, tanpa scheme/host); validasi saat login dan simpan hanya path hasil validasi di cookie HttpOnly. Setelah ganti password, baca cookie, validasi ulang, redirect ke sana atau `/today`, lalu hapus cookie.
- Logout memakai Server Action/Route Handler: `supabase.auth.signOut({ scope: 'local' })`, hapus seluruh cookie auth dari response, lalu redirect `/login` (REQ-68). Sesi invalid/kedaluwarsa memakai pola redirect login dengan `next` yang tervalidasi.

### Validasi dan Normalisasi NIM

```typescript
// lib/validators/auth.ts
import { z } from 'zod'

export const nimSchema = z.preprocess(
  value => typeof value === 'string' ? value.trim().toUpperCase() : value,
  z.string().regex(/^[A-Z][0-9]{10}$/, 'NIM harus terdiri dari 1 huruf dan 10 digit')
)
```

Login dan setiap baris impor CSV menjalankan normalisasi `trim().toUpperCase()` sebelum zod parse; database juga memiliki `CHECK (nim ~ '^[A-Z][0-9]{10}$')`. Format contoh seed hanya rentang fiktif `J0404269001`–`J0404269010`.

### Ganti Password Wajib (REQ-06)

- Signature menerima hanya `newPassword`; `userId`, email, dan status sesi dibaca di server melalui `auth.getUser()` dan `profiles` (bukan argumen dari client).
- Setelah kriteria password divalidasi, periksa bahwa kandidat **bukan** password awal menggunakan client Supabase terisolasi (`persistSession: false`, `autoRefreshToken: false`, tanpa cookie): panggil `signInWithPassword({ email: profile.email, password: newPassword })`. Jika autentikasi berhasil, kandidat sama dengan password awal dan harus ditolak; jika error bukan `Invalid login credentials`, gagalkan dengan error verifikasi, jangan menganggapnya password berbeda.
- Bila lolos, jalankan `auth.updateUser({ password: newPassword })`, `auth.signOut({ scope: 'others' })`, update `must_change_password = false` dan `password_changed_at`. Jangan menulis password lama/baru ke log.
- Akses langsung ke fitur oleh akun `must_change_password=true` tetap ditolak Server Action/Route Handler dan RLS dengan 403.

**Memenuhi:** REQ-02, REQ-03, REQ-04, REQ-05, REQ-06, REQ-07, REQ-08, REQ-09, REQ-67, REQ-68

## 6. Rancangan Modul Notifikasi

### Arsitektur Dispatcher

```mermaid
graph TB
    Cron[Vercel Cron GET 00:00 UTC] --> Handler[/api/cron/reminders]
    Handler --> Auth[Validasi CRON_SECRET constant-time]
    Auth --> Dispatcher[lib/notifications/dispatcher.ts]
    Dispatcher --> Q1[Query 1: recipients + preferences + status aktif]
    Dispatcher --> Q2[Query 2: RPC kandidat tasks + bookmark]
    Dispatcher --> Q3[Query 3: notification_log status sent]
    Q1 --> Group[Pengelompokan di memori per user + channel]
    Q2 --> Group
    Q3 --> Group
    Group --> Email[Email adapter]
    Group --> TG[Telegram adapter]
    Email --> Brevo[Brevo API]
    Email --> Gmail[Gmail SMTP fallback]
    TG --> Bot[Telegram Bot API]
    Email --> EmailLog[email_log: semua email]
    Email --> NotifLog[notification_log per item/channel]
    TG --> NotifLog
```

### Dispatcher Set-Based (REQ-23, REQ-24, REQ-42)

**Tiga pembacaan utama per batch; tidak ada loop query per pengguna/tugas:**

1. Ambil penerima sekali: `notification_preferences` join `profiles`, `student_roster`, dan opsional `telegram_links`; hanya `roster.status = 'verified'`, `profiles.is_active = true`, dan `must_change_password = false`.
2. Satu RPC `get_reminder_candidates(user_ids, today_wib)` mengembalikan set gabungan: tugas `published` dan belum selesai (`NOT EXISTS task_completions`) untuk offset preferensi H-3 sampai Hari-H, serta beasiswa/lomba yang di-bookmark untuk H-3 dan H-1. Bookmark memakai jadwal tetap H-3/H-1 dan tidak mengikuti preferensi tugas. Konten `archived` tidak pernah menjadi kandidat.
3. Ambil seluruh `notification_log` untuk kombinasi kandidat dengan `status = 'sent'`. Hanya baris `sent` yang menekan pengiriman berikutnya; `failed` bukan tanda selesai dan boleh dicoba kembali.

Gabungkan hasil dalam memori berdasarkan `(user_id, channel)`: satu ringkasan email per pengguna dan satu pesan Telegram per pengguna. Unique `(user_id, channel, item_type, item_id, kind)` pada `notification_log` menjaga idempotensi **per channel dan item**. Setelah provider mengonfirmasi sukses, tulis item terkait sebagai `sent`; bila gagal, tulis `failed`. Retry mengubah `failed` menjadi `sent` setelah sukses; status `sent` tidak boleh ditimpa `failed`.

**Batas tanggal WIB:**

```typescript
// lib/utils/date.ts
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz'
const WIB = 'Asia/Jakarta'
const addDays = (ymd: string, n: number) => {
  const [y, m, d] = ymd.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10)
}
export function getWibWindow(now = new Date()) {
  const today = formatInTimeZone(now, WIB, 'yyyy-MM-dd')
  return {
    today,
    start: fromZonedTime(`${today}T00:00:00`, WIB),
    end: fromZonedTime(`${addDays(today, 4)}T00:00:00`, WIB)
  }
}
```

Tanggal target adalah tanggal kalender Asia/Jakarta; batas query `timestamptz` dibentuk dengan `fromZonedTime`, bukan `startOfDay()` pada timezone server.

**Resume dan timeout:** dispatcher menetapkan deadline internal 45 detik untuk route `maxDuration = 60`, memproses penerima dengan urutan `user_id` stabil, lalu berhenti di batas antar-user bila waktu tersisa tidak cukup. Response memuat `hasMore`, `dispatchDate` (tanggal WIB), dan `lastUserId`. Pemanggilan ulang memakai tanggal yang sama, menghitung ulang kandidat, skip hanya kombinasi yang sudah `sent`, dan mengirim sisanya. Baris `failed` boleh dicoba kembali. Gunakan advisory lock per tanggal dispatch agar dua eksekusi pada tanggal yang sama tidak berjalan bersamaan. Email password/reset didahulukan daripada reminder. Cron tetap menghapus `auth_attempts` yang berumur lebih dari 30 hari walaupun tidak ada reminder.

### Adapter Email (REQ-24, REQ-25, REQ-26, REQ-60)

Semua email (password awal/aktivasi, reset, dan pengingat) dicatat ke `email_log`; tabel ini adalah sumber kebenaran kuota. Jumlah terpakai yang dilaporkan dihitung dari `status = 'sent'` per provider selama 24 jam terakhir: Brevo maksimum 300 dan Gmail maksimum 500. Reservasi `sending` ikut menahan slot kuota sementara; RPC `reserve_email_quota()` memakai transaction/advisory lock per provider, menghitung sent 24 jam terakhir + reservasi `sending`, lalu menginsert satu reservation sebelum network call. `finish_email_log(id, ...)` memperbarui baris reservasi yang sama menjadi `sent` atau `failed`; `sent_at` hanya diisi setelah provider mengonfirmasi sukses. Reservasi `sending` yang menggantung dilepas setelah batas waktu dan ditandai gagal. Dashboard menampilkan jumlah sent dan sisa kuota.

```typescript
// lib/notifications/email.ts
import 'server-only'
import nodemailer from 'nodemailer'
import { createAdminClient } from '@/lib/supabase/admin'

const GMAIL_MAX_PER_EXECUTION = 20
export interface EmailExecutionContext { gmailSent: number }
export const createEmailExecutionContext = (): EmailExecutionContext => ({ gmailSent: 0 })
const escapeHtml = (s: string) => s.replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))

function buildReminderEmail(userName: string, titles: string[]) {
  const htmlItems = titles.map(title => `<li>${escapeHtml(title)}</li>`).join('')
  return {
    html: `<p>Halo ${escapeHtml(userName)}, berikut pengingat Anda:</p><ul>${htmlItems}</ul>`,
    text: `Halo ${userName}, berikut pengingat Anda:\n${titles.map(title => `- ${title}`).join('\n')}`
  }
}


async function sendReserved(
  payload: EmailPayload,
  provider: 'brevo' | 'gmail',
  limit: number,
  send: () => Promise<{ success: boolean; messageId?: string; errorCode?: string }>
) {
  // RPC membuat reservation status='sending' di email_log secara atomik,
  // menghitung sent + sending pada rolling window 24 jam dengan advisory lock.
  const reservation = await reserveEmailQuota({ provider, limit, purpose: payload.purpose, payload })
  if (!reservation.allowed) return { sent: false, reason: 'quota' as const }
  try {
    const result = await send()
    await finishEmailLog(reservation.logId, {
      status: result.success ? 'sent' : 'failed',
      provider_message_id: result.messageId,
      error_code: result.errorCode
    })
    return { sent: result.success, reason: result.errorCode }
  } catch (error) {
    await finishEmailLog(reservation.logId, { status: 'failed', error_code: safeErrorCode(error) })
    return { sent: false, reason: 'provider_error' as const }
  }
}

export async function sendEmail(payload: EmailPayload, execution: EmailExecutionContext) {
  if (process.env.NODE_ENV === 'test' && process.env.EMAIL_PROVIDER === 'memory')
    return memoryEmailAdapter.send(payload) // tidak ada network call

  // Reminder tidak mengonsumsi slot prioritas saat email password/reset sedang antre.
  if (payload.purpose === 'reminder' && await hasPendingPriorityEmail())
    return deferReminder(payload, 'priority_email_pending')

  const preferred = process.env.EMAIL_PROVIDER || 'brevo'
  const brevoLimit = payload.purpose === 'reminder' ? 280 : 300 // headroom password/reset
  const gmailLimit = payload.purpose === 'reminder' ? 480 : 500

  if (preferred === 'brevo') {
    const b = await sendReserved(payload, 'brevo', brevoLimit, () => sendViaBrevoApi(payload))
    if (b.sent) return { success: true, provider: 'brevo' }
  }

  // Gmail dibatasi global oleh rolling quota dan lokal maksimal 20 per invocation.
  if (execution.gmailSent >= GMAIL_MAX_PER_EXECUTION)
    return deferReminderOrFail(payload, 'gmail_execution_limit')
  await delay(2000)
  const g = await sendReserved(payload, 'gmail', gmailLimit, () => sendViaGmail(payload))
  if (g.sent) execution.gmailSent++
  if (!g.sent && g.reason === 'quota') return deferReminderOrFail(payload, 'provider_quota_exhausted')
  return { success: g.sent, provider: 'gmail', error: g.reason }
}

async function sendViaBrevoApi(payload: EmailPayload) {
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': process.env.BREVO_API_KEY!, accept: 'application/json', 'content-type': 'application/json' },
    body: JSON.stringify({ sender: { email: process.env.EMAIL_FROM || 'noreply@studenthub.web.id', name: 'StudentHub' },
      to: [{ email: payload.to }], subject: payload.subject,
      htmlContent: payload.html, textContent: payload.text })
  })
  const data = await response.json().catch(() => ({}))
  return response.ok ? { success: true, messageId: data.messageId }
    : { success: false, errorCode: String(data.code || response.status) }
}

async function sendViaGmail(payload: EmailPayload) {
  const transporter = nodemailer.createTransport({ host: 'smtp.gmail.com', port: 587, secure: false,
    auth: { user: process.env.GMAIL_SMTP_USER, pass: process.env.GMAIL_APP_PASSWORD } })
  try {
    const info = await transporter.sendMail({ from: `"StudentHub" <${process.env.GMAIL_SMTP_USER}>`,
      to: payload.to, subject: payload.subject, html: payload.html, text: payload.text })
    return { success: true, messageId: info.messageId }
  } catch (e) { return { success: false, errorCode: safeErrorCode(e) } }
  finally { transporter.close() }
}
```

- Brevo memakai API `POST /v3/smtp/email` dengan `BREVO_API_KEY`; fallback Gmail memakai `nodemailer.createTransport()` (bukan `createTransporter`) dan jeda minimal 2 detik.
- Buat satu `EmailExecutionContext` pada awal setiap invocation dan teruskan ke seluruh pemanggilan `sendEmail`; batasi Gmail maksimal 20 email per eksekusi agar sisa penerima tetap resumable. Password/reset juga mendapat konteks invocation sendiri dan prioritas tertinggi di antrean pengiriman.
- Payload email menyediakan `html` dan `text` plain text. Semua field dinamis di HTML wajib di-escape (`escapeHtml`); jangan menyisipkan markdown mentah.
- Password awal/reset memiliki prioritas tertinggi. Scheduler tidak menghabiskan kuota Gmail untuk reminder saat ada email password/reset antrean; reminder ditunda jika kuota tidak cukup.
- Adapter `memory` hanya aktif pada `NODE_ENV=test`/CI melalui dependency injection, menyimpan payload dalam memori test dan tidak memanggil provider jaringan. Provider ini hanya untuk test, bukan kuota production.

### Adapter Telegram (REQ-35, REQ-36, REQ-37, REQ-38, REQ-39)

```typescript
// lib/notifications/telegram.ts
import 'server-only'
import { createHash } from 'node:crypto'
import { createAdminClient } from '@/lib/supabase/admin'

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN!
const API_URL = `https://api.telegram.org/bot${BOT_TOKEN}`
const escapeHtml = (s: string) => s.replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))
const hashCode = (code: string) => createHash('sha256').update(code.toUpperCase()).digest('hex')

async function handleUpdate(update: TelegramUpdate) {
  // INSERT telegram_updates(update_id,status='processing') ON CONFLICT DO NOTHING RETURNING.
  // Duplicate processing/processed di-ack tanpa efek samping; failed dapat diklaim ulang atomik.
  if (!await claimTelegramUpdate(update.update_id)) return { ok: true }
  try {
    await processTelegramUpdate(update)
    await markTelegramUpdate(update.update_id, 'processed')
    return { ok: true }
  } catch (e) {
    await markTelegramUpdate(update.update_id, 'failed', safeErrorCode(e))
    logTelegramProcessingError(update.update_id, safeErrorCode(e))
    return { ok: true } // webhook tetap ACK 200; retry dilakukan terkontrol dari status failed
  }
}

async function handleStartCommand(chatId: bigint, code: string) {
  // Batas 5 penukaran per chat_id dalam 15 menit, diperiksa dan dicatat sebelum verifikasi kode.
  const allowed = await recordTelegramCodeAttemptIfAllowed(chatId)
  if (!allowed) return sendHtml(chatId, 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.')
  const result = await createAdminClient().rpc('redeem_telegram_link_code', {
    p_code_hash: hashCode(code), p_chat_id: chatId.toString()
  })
  // RPC atomik: lock row code, check `used_at IS NULL` + `expires_at > now()` + akun verified/active,
  // set used_at, upsert telegram_links, dan upsert notification_preferences telegram_enabled=true.
  if (result.error || !result.data) return sendHtml(chatId, 'Kode tidak valid/kedaluwarsa atau akun tidak aktif.')
  return sendHtml(chatId, 'Akun Telegram Anda berhasil terhubung dengan StudentHub! 🎉')
}

async function handleSelesaiCommand(chatId: bigint, cursor?: TaskCursor) {
  const link = await getActiveVerifiedTelegramUser(chatId) // roster verified + profile is_active
  if (!link) return sendHtml(chatId, 'Akun Telegram belum terhubung atau tidak aktif.')
  // Query set-based berpaginasikan keyset; pakai NOT EXISTS, bukan loop query completion.
  // SQL inti listIncompleteTasks:
  // SELECT t.id, t.title, t.due_at FROM public.tasks t
  // WHERE t.status = 'published'
  //   AND NOT EXISTS (SELECT 1 FROM public.task_completions c
  //                  WHERE c.task_id = t.id AND c.user_id = :userId)
  //   AND (:cursorDueAt IS NULL OR (t.due_at, t.id) > (:cursorDueAt, :cursorId))
  // ORDER BY t.due_at, t.id LIMIT 10;
  const tasks = await listIncompleteTasks({ userId: link.userId, cursor, limit: 10 })
  // Inline keyboard maksimal 10 tugas; tombol Lanjut meneruskan cursor due_at + id.
  // Semua title dan teks dinamis di-escape; callback memvalidasi kembali user/chat.
  return sendHtmlTaskPage(chatId, tasks, escapeHtml)
}

async function sendHtml(chatId: bigint, text: string) {
  const response = await fetch(`${API_URL}/sendMessage`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId.toString(), text, parse_mode: 'HTML' })
  })
  const data = await response.json().catch(() => ({}))
  if (response.status === 403) { await disableTelegramForChat(chatId); return { success: false, error: 'bot_blocked' } }
  if (response.status === 429) return { success: false, retryAfter: data.parameters?.retry_after ?? 30 }
  if (!response.ok) return { success: false, error: safeTelegramError(data) }
  return { success: true }
}
```

- Semua dynamic content (judul tugas, nama, source) die-escape dan dikirim dengan `parse_mode: 'HTML'`; jangan memakai Markdown parse mode untuk input bebas.
- `/selesai` menjalankan query `NOT EXISTS (SELECT 1 FROM task_completions ...)`, mengurutkan `(due_at, id)`, membatasi 10 baris, dan memakai cursor keyset untuk halaman berikutnya. Callback mengulang cek pemilik chat dan status akun aktif sebelum upsert completion.
- Penukaran kode memakai RPC/transaksi atomik sehingga kode hanya bisa ditebus sekali; rate limit 5 kali/15 menit per `chat_id`. Setelah berhasil, upsert `telegram_links` dan upsert `notification_preferences` (`telegram_enabled=true`, `onConflict: user_id`).
- Webhook menyimpan `update_id` ke `telegram_updates` sebelum memproses; unique primary key mencegah update duplikat. Bila pemrosesan gagal, tandai `failed`, catat error teredaksi dan tetap ACK HTTP 200 sesuai REQ-39; pemrosesan ulang dilakukan secara terkontrol dari baris `failed`, bukan mengandalkan retry Telegram.
- Setiap perintah dan pengiriman mengecek `student_roster.status = 'verified'` serta `profiles.is_active = true`. HTTP 403 menandakan bot diblokir/akses hilang dan menonaktifkan preferensi Telegram; HTTP 429 menghormati `parameters.retry_after` dan membiarkan retry.
- `telegram_links` tidak memiliki policy tulis untuk pengguna. Perubahan koneksi hanya dilakukan server/webhook/service_role.

**Memenuhi:** REQ-23, REQ-24, REQ-25, REQ-26, REQ-35, REQ-36, REQ-37, REQ-38, REQ-39, REQ-42, REQ-60

## 7. Antarmuka Antar-Modul

### Signature Fungsi Utama

```typescript
// Server-only auth; IP, userId, email, dan role dibaca dari request/session di server.
export async function activateAccount(email: string): Promise<AuthActionResult>
export async function loginWithNIM(nim: string, password: string): Promise<LoginResult>
export async function changePassword(newPassword: string): Promise<ChangePasswordResult>
export async function logout(): Promise<never> // signOut server-side, clear cookie, redirect /login
export function validatePassword(password: string): { valid: boolean; errors: string[] }

// lib/notifications/dispatcher.ts
export async function dispatchReminders(options?: { dispatchDate?: string; afterUserId?: string }): Promise<{
  sent: number; failed: number; hasMore: boolean; dispatchDate: string; lastUserId?: string
}>

// lib/notifications/email.ts
export async function sendEmail(payload: EmailPayload, execution: EmailExecutionContext): Promise<EmailResult>

// lib/notifications/telegram.ts
export async function sendTelegram(payload: TelegramPayload): Promise<TelegramResult>
export async function handleTelegramWebhook(update: TelegramUpdate): Promise<{ ok: boolean }>

// lib/metrics/activity.ts — UID berasal dari auth.getUser(), bukan argumen.
export async function recordActivity(source: 'direct' | 'wa' | 'email' | 'telegram'): Promise<void>

// lib/utils/format.ts
export function generateWADigest(tasks: Task[], date: Date): string
```

### Tipe Bersama

```typescript
// types/shared.ts
export type Role = 'admin' | 'pj_matkul' | 'curator'
export type AccountStatus = 'registered' | 'password_sent' | 'verified' | 'disabled'
export type RestorableAccountStatus = Exclude<AccountStatus, 'disabled'>
export type TaskStatus = 'draft' | 'published'
export type ContentStatus = 'draft' | 'published' | 'archived'
export type NotificationChannel = 'email' | 'telegram'
export type EmailProvider = 'brevo' | 'gmail' | 'memory'
export type EmailPurpose = 'password' | 'reset' | 'reminder'
export type Source = 'direct' | 'wa' | 'email' | 'telegram'
export type AttemptType = 'activate' | 'login'
export type NIM = string // validated: /^[A-Z][0-9]{10}$/

export interface Task {
  id: string
  course_id: string
  title: string
  description: string | null
  due_at: string
  links: string[]
  status: TaskStatus
  created_by: string
  created_at: string
  updated_at: string
}

export interface StudentRoster {
  nim: NIM
  status: AccountStatus
  status_before_disabled: RestorableAccountStatus | null
}

export interface Announcement {
  id: string
  title: string
  body: string
  source: string | null
  status: ContentStatus
}

export interface Scholarship {
  id: string
  title: string
  source: string
  status: ContentStatus
}

export interface Competition {
  id: string
  title: string
  source: string
  status: ContentStatus
}

export interface AcademicPage {
  id: string
  title: string
  status: ContentStatus
}

export interface Profile {
  id: string
  email: string
  full_name: string
  nim: NIM
  is_active: boolean
  must_change_password: boolean
  password_changed_at: string | null
  created_at: string
}

export interface NotificationPreference {
  user_id: string
  email_enabled: boolean
  telegram_enabled: boolean
  remind_days_before: number[]
  created_at: string
  updated_at: string
}
```

`ContentStatus` dipakai pada pengumuman, beasiswa, lomba, dan info akademik; generated Supabase TypeScript enum harus mengikuti nilai status database `draft`, `published`, dan `archived`. Tugas memakai `TaskStatus` terpisah.

### Endpoint API

#### `/api/cron/reminders` (GET)

**Auth:** Header `Authorization: Bearer [CRON_SECRET]`, perbandingan waktu-konstan.

**Query opsional untuk resume:** `date=YYYY-MM-DD` (tanggal WIB), `afterUserId=<uuid>`; keduanya divalidasi. Cron normal tidak memerlukan parameter.

**Response:**
```json
{
  "success": true,
  "sent": 45,
  "failed": 2,
  "hasMore": false,
  "dispatchDate": "2026-12-23"
}
```

Contoh konfigurasi route dan jadwal Vercel:

```typescript
// src/app/api/cron/reminders/route.ts
export const runtime = 'nodejs'
export const maxDuration = 60 // detik; handler berhenti lebih awal untuk resume

export async function GET(request: Request) {
  // Validasi Authorization: Bearer CRON_SECRET memakai timingSafeEqual.
  // Jalankan cleanup auth_attempts > 30 hari dan dispatchReminders().
  // Return 200 + summary; error tak terduga menghasilkan 500.
}
```

File `vercel.json`:

```json
{
  "crons": [
    { "path": "/api/cron/reminders", "schedule": "0 0 * * *" }
  ],
  "functions": {
    "src/app/api/cron/reminders/route.ts": { "maxDuration": 60 }
  }
}
```

Route Handler memakai `GET`; `maxDuration` ditetapkan pada route dan `vercel.json` sebagai 60 detik konservatif. Dokumentasi Vercel saat revisi ini menyebut maksimum Hobby 300 detik saat Fluid Compute aktif; 60 detik dipilih sebagai batas aplikasi yang lebih ketat. Periksa kembali konfigurasi Fluid Compute dan batas paket saat PR-5 ([Vercel Function Duration](https://vercel.com/docs/functions/configuring-functions/duration)). Dispatcher memiliki budget internal lebih pendek agar dapat mengembalikan cursor resume sebelum timeout.

```typescript
// lib/utils/secret.ts
import 'server-only'
import { createHash, timingSafeEqual } from 'node:crypto'

export function secretMatches(candidate: string, expected: string): boolean {
  // Hash ke buffer fixed-length sebelum timingSafeEqual agar panjang input tak
  // menyebabkan pemanggilan timingSafeEqual dengan ukuran berbeda.
  const a = createHash('sha256').update(candidate).digest()
  const b = createHash('sha256').update(expected).digest()
  return timingSafeEqual(a, b)
}
```

Gunakan helper yang sama untuk `CRON_SECRET` dan `TELEGRAM_WEBHOOK_SECRET`; periksa konfigurasi secret tersedia sebelum memproses request.

**Memenuhi:** REQ-23, REQ-28, REQ-59

---

#### `/api/telegram/webhook` (POST)

**Auth:** Header `X-Telegram-Bot-Api-Secret-Token: [TELEGRAM_WEBHOOK_SECRET]`, diverifikasi dengan perbandingan waktu-konstan.

**Body:** Telegram Update object; `update_id` dideduplikasi ke `telegram_updates`.

**Response:** selalu `200 { "ok": true }` untuk update valid, termasuk bila proses internal gagal; kegagalan ditandai pada `telegram_updates` dan dicatat untuk retry terkontrol (REQ-39). Secret salah menghasilkan 401.

**Memenuhi:** REQ-39

## 8. Halaman dan Komponen Utama

### `/activate` (REQ-02, REQ-03)

**Layout:** Public (tidak ada nav)

**Komponen:**
- `FormActivate`: input email IPB, tombol submit
- State kosong: form kosong
- State loading: spinner di tombol
- State error: pesan error di bawah input (domain salah, tidak terdaftar, rate limit, dll.)
- State success: pesan "Password dikirim ke [email], cek inbox atau folder spam"

**Server Action:** `activateAccount(email)`; IP diambil dari request headers di server.

---

### `/login` (REQ-04, REQ-05)

**Layout:** Public

**Metadata OG:** Generik, sama seperti landing page, tanpa data akun atau konten privat.

**Komponen:**
- `FormLogin`: input NIM, input password, tombol submit
- Link "Belum punya akun? Aktivasi di sini" → `/activate`
- State kosong: form kosong
- State loading: spinner di tombol
- State error: "NIM atau password tidak cocok" atau "Password kedaluwarsa, hubungi admin" atau rate limit
- State success: redirect ke `next` atau `/today`

**Server Action:** `loginWithNIM(nim, password)`; IP dan email dibaca di server, NIM dinormalisasi ke huruf besar.

---

### Modal ganti password pada halaman utama `/today` (REQ-06)

**Layout:** Authenticated, cek `must_change_password` di Server Component

**Komponen:**
- `ModalChangePassword`: modal tidak bisa ditutup, input password baru, input konfirmasi, daftar kriteria password (checklist dinamis), tombol submit
- Modal muncul bila `must_change_password = true`
- State error: pesan spesifik per kriteria yang gagal
- State success: tutup modal, redirect ke tujuan awal (`next`)

**Server Action:** `changePassword(newPassword)`; `userId`, email, dan sesi dibaca di server. `next` diambil dari cookie tervalidasi setelah password berhasil diganti.

**Enforcement:** Middleware mengarahkan ke halaman utama dengan modal; Server Action dan RLS menolak akses data bila flag masih true.

---

### `/today` (REQ-18, REQ-19, REQ-20, REQ-22)

**Layout:** Authenticated, mobile-first

**Komponen:**
- `TaskList`: kelompok Terlambat (merah), Hari ini (kuning), Besok (hijau), Minggu ini (abu)
- `TaskCard`: judul, mata kuliah, deadline (jam), tombol "Tandai Selesai" (optimistic update)
- State kosong: "Tidak ada tugas dalam 7 hari ke depan 🎉"
- State loading: skeleton
- State error: pesan error dengan retry

**Metadata OG:** Generik tanpa isi tugas (REQ-22)

**Server Component:** Query tasks sesuai REQ-18, record activity lewat `recordActivity(src)`; UID diambil dari `auth.getUser()` di server (REQ-29).

---

### `/pj/digest` (REQ-21)

**Layout:** Authenticated, guard PJ-Matkul atau admin

**Komponen:**
- `DigestGenerator`: pratinjau teks rekap WA, tombol "Salin", tombol "Buka di WhatsApp"
- Teks: format per tanggal untuk 3 hari ke depan, maksimal 1500 karakter
- State kosong: "Tidak ada tugas dalam 3 hari ke depan"

**Server Action:** `generateWADigest()`

**Clipboard API:** fallback ke area teks bila tidak tersedia

---

### `/pj/tasks/new` (REQ-12)

**Layout:** Authenticated, guard PJ-Matkul atau admin, mobile-first

**Komponen:**
- `TaskForm`: dropdown mata kuliah (hanya yang di-PJ atau semua bila admin), input judul, date+time picker deadline, textarea deskripsi (opsional), daftar input tautan (opsional, disimpan ke `links text[]`), tombol "Simpan Draft" dan "Publikasikan". Tidak ada unggah berkas.
- State kosong: form kosong
- State loading: spinner di tombol
- State error: pesan validasi per field
- State success: redirect ke daftar tugas dengan notifikasi "Tugas berhasil disimpan"

**Server Action:** `createTask(data)` dengan validasi zod

**Target UX:** selesai dalam 30 detik (REQ-12)

---

### `/curator/*` (REQ-32)

**Layout:** Authenticated, guard Kurator atau admin

**Komponen:**
- `ContentForm` (pengumuman/beasiswa/lomba/info akademik/FAQ): field judul, body markdown, deadline (bila relevan), sumber (opsional untuk pengumuman; wajib untuk beasiswa/lomba sesuai REQ-32), kategori, tombol "Simpan Draft", "Publikasikan", dan "Arsipkan"
- `ContentList`: daftar item dengan status, filter draft/published/archived
- State kosong: "Belum ada [jenis konten]"
- State loading: skeleton
- State error: pesan error

**Server Action:** `createContent(type, data)`, `updateContent(id, data)`, `publishContent(id)`

**Validasi:** sumber opsional untuk pengumuman; sumber dan deadline wajib untuk beasiswa/lomba.

---

### `/admin/roster` (REQ-01, REQ-07, REQ-08)

**Layout:** Authenticated, guard admin

**Komponen:**
- `RosterTable`: daftar mahasiswa dengan NIM, nama, email, status, aksi (Reset Password, Nonaktifkan)
- `RosterImport`: upload CSV, tombol "Impor", preview baris gagal
- Pencarian: NIM atau nama
- Filter: per status
- State kosong: "Belum ada mahasiswa terdaftar"

**Server Actions:** `importRoster(csv)`, `resetPassword(targetRosterId)`, `disableAccount(targetRosterId)`, `reactivateAccount(targetRosterId)`. `targetRosterId` hanya menunjuk akun yang dipilih admin; identitas admin pelaku (`actorUserId`/`assigned_by`/`created_by`) dan IP selalu dibaca dari sesi/request di server, tidak diterima sebagai argumen.

- **Reset password:** tolak akun `disabled`; buat password awal baru, perbarui Auth, set `must_change_password=true`, perbarui `password_sent_at`/`password_expires_at` tujuh hari, kirim email prioritas, dan cabut semua sesi aktif. Jika email gagal, password Auth lama sudah tidak berlaku; pertahankan flag wajib ganti dan tampilkan bahwa reset harus diulang.
- **Nonaktifkan:** simpan `status` roster saat ini ke `status_before_disabled`, set roster `disabled` dan `profiles.is_active=false`, cabut semua sesi, serta hentikan pengingat karena dispatcher hanya mengambil akun aktif+verified.
- **Aktifkan kembali:** pulihkan `student_roster.status` dari `status_before_disabled`, kosongkan snapshot tersebut, dan set `profiles.is_active=true`; bila snapshot kosong, tolak dan minta admin melakukan pemulihan manual.

---

### `/admin/metrics` (REQ-30, REQ-31)

**Layout:** Authenticated, guard admin

**Komponen:**
- `MetricsDashboard`: card pengguna aktif mingguan (%), akun terverifikasi, sumber kunjungan (chart), tugas terunggah tepat waktu, pengingat terkirim/gagal, kuota email dalam 24 jam terakhir
- State loading: skeleton
- State error: pesan error

**Server Component:** Panggil RPC admin-only `admin_weekly_active_users()` dan query metrik lain; tidak ada view agregat yang dapat dibaca umum.

---

### `/settings/notifications` (REQ-27, REQ-35)

**Layout:** Authenticated

**Komponen:**
- `NotificationSettings`: toggle Email, toggle Telegram (disable bila belum terhubung), checkbox hari pengingat (H-3, H-2, H-1, Hari-H), tombol "Simpan"
- `TelegramLink`: tombol "Hubungkan Telegram", modal dengan kode 8 karakter dan instruksi, status terhubung
- State kosong: preferensi default
- State loading: spinner di tombol
- State success: notifikasi "Preferensi disimpan"

**Server Action:** `updateNotificationPreferences(data)`, `generateTelegramLinkCode()`

---

## 9. Strategi Pengujian

Pengujian menjadi bagian dari Definition of Done, bukan pekerjaan akhir. CI menjalankan lint, typecheck, unit test, pgTAP/RLS, dan build; E2E dimulai pada Sprint 2 untuk menangkap alur auth dan tugas sejak fitur wajib mulai terintegrasi (REQ-69).

### Unit Test (Vitest)

| File | Cakupan | Memenuhi |
|---|---|---|
| `lib/validators/auth.test.ts` | zod schema email IPB, NIM 1 huruf + 10 digit, uppercase normalization, password | REQ-02, REQ-04, REQ-06 |
| `lib/auth/password.test.ts` | aturan password (min 8, kombinasi, berbeda dari password awal melalui pemeriksaan auth) | REQ-06, REQ-09 |
| `lib/auth/rate-limit.test.ts` | kombinasi NIM+IP, activation submit counter, HMAC IP hash, retryAfter | REQ-03, REQ-05 |
| `lib/utils/date.test.ts` | batas hari WIB dengan `fromZonedTime`, H-1/Hari-H, H-3 bookmark, lintas tengah malam | REQ-23, REQ-42 |
| `lib/notifications/dispatcher.test.ts` | tiga query set-based, grouping in-memory, hanya `sent` suppress, retry `failed`, resume dan budget waktu | REQ-23, REQ-24 |
| `lib/notifications/email.test.ts` | kuota Brevo/Gmail, prioritas password, Gmail cap per eksekusi, escaping HTML dan text/plain | REQ-24, REQ-25, REQ-26, REQ-60 |
| `lib/notifications/telegram.test.ts` | HTML escaping, duplicate `update_id`, atomik redeem code, rate limit, status 403/429 | REQ-35, REQ-37, REQ-39 |
| `lib/utils/format.test.ts` | generateWADigest, pemotongan 1500 karakter | REQ-21 |

### Tes RLS (pgTAP + Supabase CLI)

`tests/rls/policies.test.sql` menggunakan pgTAP (`plan`, `ok`, `throws_ok`) dan JWT claims standar Supabase. Fixture test menyediakan UUID deterministik untuk mahasiswa, PJ, kurator, admin, dan dua mata kuliah (satu aktif, satu nonaktif); simbol `UUID_*` pada contoh mereferensikan fixture tersebut dan diganti ID aktual oleh test setup. Setiap skenario mengatur role dan `request.jwt.claim.sub` melalui `set_config`; jangan memakai helper fiktif `auth.set_current_user()`.

```sql
SELECT plan(11);

BEGIN;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', 'UUID_MAHASISWA', true);
SELECT set_config('request.jwt.claim.role', 'authenticated', true);

-- profiles_read_own tetap mengizinkan profil sendiri meski password belum diganti.
SELECT ok(
  (SELECT count(*) = 1 FROM public.profiles WHERE id = 'UUID_MAHASISWA'),
  'user can read own profile during mandatory password change'
);
SELECT is(
  (SELECT count(*)::int FROM public.tasks WHERE status = 'published'),
  0,
  'must_change_password blocks feature reads'
);
SELECT is(
  (SELECT count(*)::int FROM public.scholarships WHERE status = 'published'),
  0,
  'must_change_password blocks content reads'
);
ROLLBACK;

BEGIN;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', 'UUID_PJ', true);
SELECT set_config('request.jwt.claim.role', 'authenticated', true);
-- Fixture role/assignment disiapkan oleh seed test.
SELECT ok(
  EXISTS (SELECT 1 FROM public.tasks WHERE course_id = 'UUID_COURSE_PJ' AND status = 'draft'),
  'PJ reads draft task for assigned course'
);
SELECT throws_ok(
  $$ INSERT INTO public.tasks(course_id,title,due_at,status,created_by)
     VALUES ('UUID_COURSE_LAIN','Forbidden',now()+interval '1 day','draft','UUID_PJ') $$,
  '42501', NULL, 'PJ cannot create task for another course'
);
ROLLBACK;

BEGIN;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', 'UUID_CURATOR', true);
SELECT set_config('request.jwt.claim.role', 'authenticated', true);
SELECT ok(EXISTS (SELECT 1 FROM public.announcements WHERE status = 'draft'),
          'curator can read draft announcement');
SELECT is((SELECT count(*)::int FROM public.student_roster), 0,
          'curator cannot read roster');
SELECT throws_ok(
  $$ INSERT INTO public.bug_reports(user_id,message)
     VALUES ('UUID_ORANG_LAIN','test') $$,
  '42501', NULL, 'bug report user_id must equal auth.uid()'
);
ROLLBACK;

BEGIN;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', 'UUID_ADMIN', true);
SELECT set_config('request.jwt.claim.role', 'authenticated', true);
SELECT ok(public.is_admin(), 'admin role detected');
SELECT ok((SELECT count(*) >= 0 FROM public.task_completions),
          'admin can read task completions');
SELECT ok((SELECT count(*) >= 0 FROM public.courses), 'admin can read courses');
ROLLBACK;

SELECT * FROM finish();
```

Perluas suite pgTAP dengan assertion terpisah untuk: mahasiswa hanya baca `courses` aktif; admin dapat menulis `courses`; `course_pj` hanya dibaca pemilik/admin dan hanya ditulis admin; published content dapat dibaca pengguna yang sudah mengganti password; draft/archived content hanya curator/admin; `task_completions` CRUD milik sendiri dan admin read-only; `telegram_links` tidak dapat di-insert/update/delete oleh authenticated; `bug_reports` hanya dapat di-insert dengan `user_id = auth.uid()` sementara admin dapat membaca dan memperbarui status; semua policy memakai `TO authenticated`; serta fungsi `admin_weekly_active_users()` menolak non-admin. Perluas nilai `plan()` sesuai jumlah assertion.

### E2E Test (Playwright) — mulai Sprint 2

| File | Alur | Memenuhi |
|---|---|---|
| `activate-login.spec.ts` | Aktivasi email, submit berulang terhitung, login NIM+password, akun disabled ditolak sebelum pemeriksaan password, password awal kedaluwarsa mencabut sesi, modal ganti password, pemulihan `next` | REQ-02, REQ-03, REQ-04, REQ-05, REQ-06 |
| `session-logout.spec.ts` | sesi bertahan minimal 7 hari sesuai konfigurasi, logout server-side menghapus cookie, sesi invalid redirect ke login dengan `next` | REQ-68 |
| `today-wa.spec.ts` | tautan `/today?src=wa` tanpa login → redirect login dengan `next` → login/ganti password → kembali ke `/today`; task list dan OG generik | REQ-20, REQ-22 |
| `pj-tasks.spec.ts` | PJ buat tugas dengan beberapa `links`, publish, tandai selesai, perubahan course ilegal mendapat 403 | REQ-12, REQ-13, REQ-16, REQ-17 |
| `curator-content.spec.ts` | Kurator buat/publish/archive konten, source pengumuman boleh kosong, beasiswa/lomba menolak source kosong, guard `/admin` menolak | REQ-32 |
| `cron-reminders.spec.ts` | GET cron dengan CRON_SECRET valid/invalid, WIB date edges, resume batch, idempotensi `sent`, retry `failed`, email adapter memory | REQ-23, REQ-24, REQ-28, REQ-59, REQ-69 |
| `telegram.spec.ts` | link code atomic, duplicate update_id diabaikan, `/selesai` paginated, akun nonaktif ditolak, 403/429 ditangani | REQ-35, REQ-37, REQ-39 |
| `admin-bootstrap.spec.ts` | verifikasi akun admin dibuat dari skrip/fixture admin awal, bukan activation; must_change_password dan role admin aktif | REQ-67 |

### Email Adapter untuk CI

Pada CI, set `EMAIL_PROVIDER=memory` dan inject adapter yang menyimpan pesan di memory test sehingga skenario activation/reset/reminder dapat memeriksa recipient, subject, HTML dan text tanpa jaringan atau email nyata. Provider `memory` hanya tersedia pada environment test/CI; production hanya menerima `brevo` atau `gmail`. Tidak memakai MailHog/Ethereal sebagai dependency CI.

### Kriteria Lulus CI / REQ-69

- `lint`, `typecheck`, unit test, pgTAP/RLS, dan `build` semuanya lulus pada pull request.
- Tes RLS mencakup jalur allow dan deny untuk mahasiswa, PJ-Matkul, Kurator, admin, dan `must_change_password=true`.
- E2E untuk activation → login → ganti password, akses PJ dan kurator, `/today`, tandai selesai, logout, cron, serta fake email berjalan di CI.
- Build CI memastikan `SUPABASE_SERVICE_ROLE_KEY` tidak memakai prefix `NEXT_PUBLIC_` dan modul klien tidak mengimpor modul service_role.

**Memenuhi:** REQ-17, REQ-51, REQ-65, REQ-67, REQ-68, REQ-69

---

## 10. Konfigurasi dan Keamanan

### Variabel Lingkungan

File: `.env.example` (nama variabel dan placeholder saja), `.env.local` (local), Vercel env (production). Jangan masukkan nilai secret, password admin awal, atau credential personal ke repository.

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY= # server only; tidak pernah NEXT_PUBLIC_

# IP pseudonymization untuk rate limiting
IP_HASH_SECRET= # secret acak independen; HMAC-SHA256, server only

# Email (Brevo API utama)
EMAIL_PROVIDER=brevo # production: 'brevo' | 'gmail'; CI: 'memory'
BREVO_API_KEY=
EMAIL_FROM=noreply@studenthub.web.id

# Email (Gmail fallback)
GMAIL_SMTP_USER= # alamat Gmail organisasi
GMAIL_APP_PASSWORD=

# Cron
CRON_SECRET=

# Telegram
TELEGRAM_BOT_TOKEN=
TELEGRAM_WEBHOOK_SECRET=

# Domain
IPB_EMAIL_DOMAIN=apps.ipb.ac.id
NEXT_PUBLIC_APP_URL=https://studenthub.web.id
```

**Memenuhi:** REQ-28, REQ-39, REQ-50, REQ-52, REQ-65

---

### Header Keamanan dan CSP Nonce (REQ-52)

Middleware membuat nonce kriptografis per request dengan Web Crypto (`crypto.getRandomValues`, kompatibel dengan runtime Edge), meneruskannya melalui request header internal untuk Next.js, dan menetapkan CSP di request serta response. `script-src` memakai nonce dan `'strict-dynamic'` bila diperlukan oleh versi Next.js yang digunakan; production tidak menyertakan `'unsafe-inline'` atau `'unsafe-eval'`. Gaya harus memakai nonce atau stylesheet eksternal; jangan melonggarkan CSP untuk memperbaiki komponen yang belum kompatibel.

```typescript
// middleware.ts — contoh inti, digabung dengan refresh cookie Supabase dan auth guards.
import { NextResponse, type NextRequest } from 'next/server'

export function applySecurityHeaders(request: NextRequest) {
  const nonceBytes = new Uint8Array(16)
  crypto.getRandomValues(nonceBytes)
  const nonce = btoa(String.fromCharCode(...nonceBytes))

  const directives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    `style-src 'self' 'nonce-${nonce}'`,
    "img-src 'self'",
    "font-src 'self'",
    "connect-src 'self' https://*.supabase.co",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'"
  ]
  const csp = directives.join('; ')
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  requestHeaders.set('Content-Security-Policy', csp)
  const response = NextResponse.next({ request: { headers: requestHeaders } })
  response.headers.set('Content-Security-Policy', csp)
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  }
  // Tidak mengirim X-XSS-Protection; header tersebut dihapus.
  return response
}
```

Jalankan helper nonce pada setiap response, bukan sebagai `headers()` statis di `next.config.js`, agar CSP nonce cocok dengan nonce script Next.js pada request yang sama. Cookie auth `httpOnly`, `secure` di production, `sameSite=lax`. Semua API kustom yang mengubah data memvalidasi `Origin === 'https://studenthub.web.id'`; Server Actions memakai proteksi Origin bawaan Next.js.

---

### Sanitasi Markdown (REQ-53)

Render Markdown melalui Unified pipeline dan sanitasi menggunakan `rehype-sanitize`; skema hanya mengizinkan elemen heading, paragraph, list, link, bold/italic, code/pre, dan blockquote. Link hanya menerima skema `http`/`https`; link eksternal diberi `rel="noopener noreferrer"`.

```typescript
// lib/utils/sanitize.ts
import 'server-only'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize'
import rehypeExternalLinks from 'rehype-external-links'
import rehypeStringify from 'rehype-stringify'

const schema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    a: [...(defaultSchema.attributes?.a ?? []), ['target', '_blank'], ['rel', 'noopener', 'noreferrer']]
  },
  protocols: { ...defaultSchema.protocols, href: ['http', 'https'] }
}

export async function sanitizeMarkdown(markdown: string): Promise<string> {
  const result = await unified()
    .use(remarkParse)
    .use(remarkRehype)
    .use(rehypeSanitize, schema)
    .use(rehypeExternalLinks, { target: '_blank', rel: ['noopener', 'noreferrer'] })
    .use(rehypeStringify)
    .process(markdown)
  return String(result)
}
```

`rehype-sanitize` menghapus `<script>`, `<iframe>`, event handler, atribut berbahaya, serta URL `javascript:`/`data:` sebelum HTML ditampilkan. Terapkan fungsi yang sama untuk deskripsi tugas, pengumuman, beasiswa, lomba, dan academic pages.

---

### Secret Scanning (REQ-50)

**GitHub:** Enable di Settings > Security > Code security and analysis

- **Secret scanning:** Aktif (mendeteksi secret yang ter-commit)
- **Push protection:** Aktif (tolak push bila ada secret)
- CI gagal bila `SUPABASE_SERVICE_ROLE_KEY` diberi prefix `NEXT_PUBLIC_` atau terdeteksi dalam bundle klien.

**Pre-commit hook (opsional):**

```bash
# .husky/pre-commit
#!/bin/sh
if git diff --cached --name-only | grep -E '\.env$|\.env\.local$'; then
  echo "Error: .env file tidak boleh di-commit"
  exit 1
fi
```

---

## 11. Pemetaan Urutan Implementasi

### Dependency Graph (Sprint 1-3)

```mermaid
graph TB
    A[Struktur repo + ESLint + CI] --> B[Supabase schema + RLS]
    A --> C[Tailwind + shadcn/ui]
    
    B --> D[lib/supabase clients]
    D --> E[lib/auth: activation, login]
    D --> F[lib/validators]
    
    E --> G[/activate page]
    E --> H[/login page]
    E --> I[middleware — Irvan]
    
    F --> G
    F --> H
    
    H --> J[ModalChangePassword]
    I --> J
    
    B --> K[lib/notifications: dispatcher, email, telegram — Yazka]
    K --> L[/api/cron/reminders GET — Yazka]
    K --> M[/api/telegram/webhook]
    
    B --> N[lib/metrics: activity]
    N --> O[/today page]
    
    D --> P[/tasks routes]
    P --> Q[TaskForm PJ-Matkul]
    P --> R[/pj/digest]
    
    C --> G
    C --> H
    C --> J
    C --> O
    C --> Q
    C --> R
    
    B --> S[/curator routes]
    B --> T[/admin routes]
    
    D --> S
    D --> T
    
    C --> S
    C --> T
    
    L --> U[E2E tests]
    M --> U
    O --> U
    Q --> U
    S --> U
```

### Urutan per Sprint (dari PRD Technical)

**Sprint 1 (23-29 Des):** Fondasi
1. Struktur repo, ESLint, CI (Yazka, Affan)
2. Supabase schema + RLS (Irvan)
3. Supabase clients (Affan)
4. Tailwind + shadcn/ui (Azzam)
5. Layout global + routing (Fakhri, Azzam)
6. UI roster mock (Rafli)
7. Vercel deploy + domain Brevo (Yazka)

**Sprint 2 (30 Des-5 Jan):** Fitur Wajib + E2E awal
1. lib/auth (activation, login, password, rate limit) (Affan)
2. /activate, /login, ModalChangePassword (Fakhri, Azzam)
3. middleware dan guard role layout (Irvan)
4. lib/notifications (dispatcher, email, telegram) (Yazka)
5. /api/cron/reminders GET + vercel.json (Yazka)
6. lib/metrics/activity (Irvan)
7. /today page (Azzam, Rasya)
8. /tasks routes + TaskForm PJ-Matkul (Rafli, Azzam)
9. /pj/digest (Azzam)
10. /admin/roster terhubung DB (Rafli)
11. /admin/metrics (Fakhri)
12. E2E awal: activate-login, PJ task, today, email adapter memory (Yazka)

**Sprint 3 (6-12 Jan):** Bagus kalau ada + hardening
1. /curator routes (Rafli, Azzam)
2. /api/telegram/webhook (Rafli)
3. /settings/notifications + TelegramLink (Fakhri, Azzam)
4. /calendar, /bookmarks (Rasya, Fakhri)
5. Lengkapi dan stabilkan E2E seluruh REQ-69 (Yazka)
6. Audit RLS + hardening headers/CSP (Affan, Irvan)
7. Migrasi production + impor roster (Irvan)
8. Runbook CodeForge (Yazka, Rafliza)

**Prinsip:** Backend schema dan lib/* selesai dulu (Sprint 1-2), baru UI paralel (Sprint 2-3). Fitur Wajib prioritas, Bagus kalau ada tidak menahan rilis.

---

## 12. Tabel Keterlacakan REQ-xx ke Bagian Design

| Requirement ID | Bagian Design |
|---|---|
| REQ-01 | 3. Model Data (`student_roster`), 8. Halaman `/admin/roster` |
| REQ-02 | 3. Model Data (`student_roster`, `profiles`), 5. Alur Autentikasi (`auth.admin.createUser`), 8. Halaman `/activate` |
| REQ-03 | 5. Alur Autentikasi (HMAC IP, setiap submit, count head/retryAfter), 3. Model Data (`auth_attempts`) |
| REQ-04 | 5. Alur Autentikasi (login), 8. Halaman `/login` |
| REQ-05 | 5. Alur Autentikasi (kombinasi NIM+IP), 3. Model Data (`auth_attempts`) |
| REQ-06 | 3. Model Data (`profiles.must_change_password`), 4. RLS (`profiles_read_own` tanpa blocker; fitur memakai `password_ok`), 5. Alur autentikasi, 8. `ModalChangePassword` |
| REQ-07 | 8. Halaman `/admin/roster` (reset password) |
| REQ-08 | 8. Halaman `/admin/roster` (nonaktifkan akun) |
| REQ-09 | 5. Alur Autentikasi (keamanan password awal), 7. Signature `validatePassword` |
| REQ-10 | 3. Model Data (`courses`) |
| REQ-11 | 3. Model Data (`course_pj`), 8. Halaman `/admin/roles` |
| REQ-12 | 3. Model Data (`tasks.links text[]`), 8. Halaman `/pj/tasks/new` tanpa upload |
| REQ-13 | 4. RLS (`is_pj_for_course`), 8. Halaman `/pj/tasks/new` (edit) |
| REQ-14 | 4. RLS (admin write all tasks), 8. Halaman `/admin/tasks` |
| REQ-15 | 3. Model Data (`tasks`), 8. Halaman `/tasks` |
| REQ-16 | 3. Model Data (`task_completions`), 8. Halaman `/today` (tombol Tandai Selesai) |
| REQ-17 | 4. RLS (kebijakan tasks), 9. Tes RLS |
| REQ-18 | 3. Model Data (`tasks`), 8. Halaman `/today` |
| REQ-19 | 8. Halaman `/today` (responsivitas) |
| REQ-20 | 5. Alur Autentikasi (parameter `next`), 8. Halaman `/today` |
| REQ-21 | 7. Signature `generateWADigest`, 8. Halaman `/pj/digest` |
| REQ-22 | 8. Halaman `/today` (metadata OG) |
| REQ-23 | 6. Rancangan Modul Notifikasi (dispatcher), 3. Model Data (`notification_preferences`) |
| REQ-24 | 6. Rancangan Modul Notifikasi (dispatcher/adapter), 3. Model Data (`notification_log`, `email_log`) |
| REQ-25 | 6. Rancangan Modul Notifikasi (adapter email, fallback), 10. Variabel Lingkungan |
| REQ-26 | 6. Rancangan Modul Notifikasi (kuota email), 8. Halaman `/admin/metrics` |
| REQ-27 | 3. Model Data (`notification_preferences`), 8. Halaman `/settings/notifications` |
| REQ-28 | 7. Endpoint GET `/api/cron/reminders`, 10. `CRON_SECRET` constant-time, `vercel.json` |
| REQ-29 | 3. Model Data (`daily_activity`), 7. Signature `recordActivity` |
| REQ-30 | 4. Fungsi admin-only `admin_weekly_active_users()`, 8. Halaman `/admin/metrics` |
| REQ-31 | 8. Halaman `/admin/metrics` |
| REQ-32 | 3. Model Data (`announcements`, `scholarships`, `competitions`, `academic_pages`), 4. RLS (`can_manage_content`), 8. Halaman `/curator/*` |
| REQ-33 | 8. Halaman `/announcements`, `/scholarships`, `/competitions` |
| REQ-34 | 3. Model Data (`academic_pages`), 8. Halaman `/info`, `/faq` |
| REQ-35 | 3. Model Data (`telegram_links`, `telegram_link_codes`, `telegram_updates`), 4. RLS no user write, 6. Adapter Telegram, 8. `/settings/notifications` |
| REQ-36 | 6. Rancangan Modul Notifikasi (adapter Telegram) |
| REQ-37 | 6. Rancangan Modul Notifikasi (Telegram `/selesai`) |
| REQ-38 | 6. Rancangan Modul Notifikasi (Telegram `/stop`) |
| REQ-39 | 7. Endpoint `/api/telegram/webhook`, 10. Variabel Lingkungan |
| REQ-40 | 8. Halaman `/calendar` |
| REQ-41 | 3. Model Data (`bookmarks`), 8. Halaman `/bookmarks` |
| REQ-42 | 6. Rancangan Modul Notifikasi (pengingat bookmark) |
| REQ-43 | 3. Model Data (`bug_reports`), 8. Halaman `/bug-report` |
| REQ-44 | 3. Model Data (`user_roles`), 8. Halaman `/admin/roles` |
| REQ-45 sampai REQ-49 | (Nanti dulu, belum di-design) |
| REQ-50 | 1. Arsitektur (repo publik), 10. Konfigurasi dan Keamanan |
| REQ-51 | 4. Kebijakan RLS eksplisit, 9. pgTAP + JWT `set_config` |
| REQ-52 | 10. Header HTTP, CSP nonce, HSTS, Permissions-Policy |
| REQ-53 | 10. Sanitasi Markdown (`rehype-sanitize`) |
| REQ-54 | 3. Model Data (`student_roster`, `daily_activity`), 4. RLS (Kurator tidak akses roster) |
| REQ-55 | (Non-fungsional, diukur saat tes performa) |
| REQ-56 | 5. Middleware (sesi tahan lama), 8. Halaman `/today` (performa) |
| REQ-57 | (Non-fungsional, diukur saat tes aksesibilitas) |
| REQ-58 | (Non-fungsional, diukur saat tes kompatibilitas) |
| REQ-59 | 1. Arsitektur, 6. Dispatcher resumable, 7. Cron GET, 10. `vercel.json` |
| REQ-60 | 3. Tabel `email_log`, 6. Kuota/priority provider |
| REQ-61 | 8. Halaman `/admin/metrics` |
| REQ-62 | 11. Urutan Implementasi (Sprint 3: backup) |
| REQ-63 | (Runbook CodeForge, di luar cakupan design.md) |
| REQ-64 | (Non-fungsional, bergantung SLA Vercel + Supabase) |
| REQ-65 | 2. Struktur Folder, server-only/service_role allowlist, 9. CI, 11. Sprint |
| REQ-66 | 11. Urutan Implementasi (Sprint 3: dokumentasi) |
| REQ-67 | 2. `scripts/bootstrap-admin.ts`, 5. Admin Pertama, 9. E2E bootstrap admin |
| REQ-68 | 5. Cookie/session/logout/restore `next`, 7. Signature `logout`, 9. `session-logout.spec.ts` |
| REQ-69 | 9. Vitest, pgTAP, Playwright, email adapter `memory`, CI go/no-go |

---

## 13. Risiko dan Keputusan Terbuka

### Risiko Teknis Teridentifikasi

1. **Jendela eksekusi Cron Vercel Hobby:** Cron hanya dapat dijadwalkan sekali per hari. Untuk `0 0 * * *`, jadwal adalah pukul 00:00 UTC (07:00 WIB), tetapi tidak boleh mengasumsikan pemanggilan tepat pada menit 00; eksekusi dapat terjadi dalam jam jadwalnya. Pengingat memakai tanggal kalender WIB, idempotensi `sent`, dan cursor resume agar aman dari keterlambatan/eksekusi ulang. Tidak cocok untuk presisi menit atau pengingat beberapa jam sebelum deadline.

2. **Kuota email Brevo 300 dan Gmail 500 per 24 jam:** Untuk 140 mahasiswa dengan pengingat H-1 dan hari-H, maksimal 280 email per hari bila semua aktif. **Mitigasi:** Satu email gabungan per pengguna per hari, fallback Gmail, pantau kuota harian di `/admin/metrics`.

3. **Password awal via email:** Titik lemah keamanan. **Mitigasi:** Password acak unik, berlaku 7 hari, wajib diganti, rate limit, SPF/DKIM. **Alternatif:** Kirim tautan sekali pakai (passwordless), tidak dipilih karena alur yang diminta memakai password default.

4. **Performa dispatcher dan RLS:** Dispatcher menghindari query per pengguna dengan tiga pembacaan set-based dan pengelompokan di memori, dibatasi anggaran waktu serta dapat dilanjutkan. Uji dengan roster penuh dan beban notifikasi maksimum; bila target eksekusi terlewati, optimalkan RPC/index dan ukuran batch tanpa mengubah aturan idempotensi atau melemahkan RLS.

5. **Supabase pause project bila tidak aktif 1 minggu:** **Mitigasi:** Cron harian menjaga aktivitas rutin.

6. **Repo publik + RLS visible:** Skema database dan kebijakan RLS terlihat publik, sehingga keamanan bertumpu pada RLS dan secret, bukan kerahasiaan kode. **Keputusan:** Diterima, karena RLS adalah sumber kebenaran dan secret dilindungi GitHub secret scanning.

7. **Enumerasi roster di aktivasi (pesan berbeda untuk "tidak terdaftar" vs "bukan IPB"):** **Keputusan PM:** Diterima, dimitigasi rate limit 3 email/jam dan 10 IP/jam.

### Keputusan Terbuka (Butuh Konfirmasi)

1. **Layanan logging dan monitoring (Yazka):** Belum diputuskan. **Usulan:** Sentry (free tier 5k error/bulan) atau log Vercel + custom aggregator.

2. **Opsi sesi Supabase di free tier:** Berapa lama sesi bertahan tanpa login ulang? **Target:** Minimal 7 hari (refresh token). **Perlu cek:** Dokumentasi Supabase Auth settings.

3. **Daftar PJ-Matkul dan kurator semester 2:** Belum dikumpulkan. **Dampak:** Admin input tugas sementara, PJ dilatih minggu pertama.

4. **Library tambahan:** Apakah boleh tambah library besar di luar stack? **Contoh:** `date-fns` (sudah umum), `zod` (wajib), `rehype-sanitize` (wajib), `nodemailer` (wajib). Bila ada usulan lain (mis. Zustand, React Query), diskusi dulu dengan Tech Lead.


