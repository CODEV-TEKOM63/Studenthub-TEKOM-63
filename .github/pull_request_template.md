## Ringkasan Perubahan
- 

## REQ Terkait
- Kode Task (misal: `S1-YAZ-1`): 
- REQ: 

## Test Plan
- [ ] Sudah dites di lokal (`npm run lint`, `npm run format:check`, `npx tsc --noEmit`, `npm run build`)
- [ ] Unit test / Vitest (jika menambah logika baru)
- [ ] pgTAP / test database (jika menyentuh DB/RLS)
- [ ] Ukuran PR ±400 baris atau kurang (di luar migrasi dan file generated)

## Bukti UI (Screenshot / Screen Recording)
- *(Lampirkan jika ada perubahan tampilan, sertakan mobile dan desktop. Atau tulis "N/A")*

## Migrasi Database
- [ ] Tidak ada perubahan skema/migrasi DB
- [ ] Ada file migrasi baru, sudah dicek RLS-nya, dan lolos pgTAP

## Security Checklist
- [ ] Tidak ada *secret* / API key asli yang ter-commit (`.env.local`, `BREVO_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`)
- [ ] Tidak menggunakan prefix `NEXT_PUBLIC_` untuk key sensitif
- [ ] Tidak ada komponen `'use client'` yang mengimpor `lib/supabase/admin` atau `server-only`

## Risiko Rollback
- *(Jelaskan dampak & cara rollback jika terjadi error di production, misal: "Rendah — cukup revert PR ini")*