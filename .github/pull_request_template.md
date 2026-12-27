## Ringkasan Perubahan
<!-- Apa yang berubah dan mengapa? -->
-

## Issue dan REQ Terkait
- Kode Task (misal: `S1-YAZ-1`):
- Issue: Closes #
- REQ:

## Test Plan
- [ ] Lolos di lokal: `npm run lint`, `npm run format:check`, `npx tsc --noEmit`, `npm test -- --run`, `npm run build`
- [ ] Unit test / Vitest (jika menambah logika baru)
- [ ] pgTAP / test database (jika menyentuh DB/RLS)
- [ ] Ukuran PR ±400 baris atau kurang (di luar migrasi dan file generated)
- Cara reviewer mengetes:

## Bukti UI (Screenshot / Screen Recording)
<!-- Lampirkan tampilan mobile dan desktop dengan data fiktif, atau tulis "N/A" -->

## Migrasi Database
- [ ] Tidak ada perubahan skema/migrasi DB
- [ ] Ada file migrasi baru, sudah dicek RLS-nya, dan lolos pgTAP

## Security Checklist
- [ ] Tidak ada secret, API key, atau data mahasiswa asli yang ter-commit
- [ ] Tidak menggunakan prefix `NEXT_PUBLIC_` untuk key sensitif
- [ ] Tidak ada komponen `'use client'` yang mengimpor `lib/supabase/admin` atau `server-only`
- [ ] Affan ditambahkan sebagai reviewer (jika menyentuh auth, RLS, cron, notifikasi, atau `service_role`)

## Risiko dan Rollback
<!-- Fitur lain yang bisa terdampak, dan cara rollback. Misal: "Rendah, cukup revert PR ini" -->

## Checklist Reviewer
- [ ] Sesuai scope task dan REQ
- [ ] Fitur lain yang terdampak masih berfungsi
- [ ] Tes dan dokumentasi ikut diperbarui
