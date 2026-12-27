# Panduan Kontribusi

Setup lokal ada di [README.md](README.md). Dokumen ini berisi aturan kerja tim (REQ-65 dan REQ-66).

**Ringkasnya:** satu task = satu branch = satu PR → CI hijau → disetujui reviewer → merge ke `main`.

## Branch

- `main` dilindungi: perubahan hanya lewat PR, tanpa push langsung dan tanpa force-push.
- Buat branch dari `main` terbaru:

  ```bash
  git fetch origin
  git switch -c s2-aff-3-activation-lib --no-track origin/main
  ```

- **Nama:** `<id-task>-<deskripsi-singkat>` dengan huruf kecil, misalnya `s2-aff-3-activation-lib`. Prefix jenis perubahan seperti `feature/`, `fix/`, atau `docs/` boleh ditambahkan. Untuk pekerjaan tanpa ID task, pakai prefix dan deskripsi, misalnya `fix/ci-security-env-scan`.
- PR yang molor tidak ditumpuk. Kerjakan task berikutnya di branch terpisah dari `main`.

### Sinkronisasi dengan `main`

Branch harus up-to-date dengan `main` sebelum bisa di-merge:

```bash
git fetch origin
git merge origin/main
```

- Pakai merge untuk branch yang sudah di-push atau dipakai orang lain. Rebase hanya untuk branch yang belum pernah di-push.
- Jangan force-push ke branch yang dipakai bersama tanpa persetujuan semua pemakainya.
- Konflik `package-lock.json` tidak diselesaikan manual: selesaikan `package.json`, jalankan `npm install`, lalu cek dengan `npm ci`.

## Commit

Pakai [Conventional Commits](https://www.conventionalcommits.org/): `<jenis>(<area>): <ringkasan>`. Area boleh dihilangkan.

| Jenis | Untuk | Contoh |
|---|---|---|
| `feat` | Fitur baru | `feat(admin): add CSV import preview` |
| `fix` | Perbaikan bug | `fix(admin): reject malformed CSV quotes` |
| `docs` | Dokumentasi | `docs: add local setup guide` |
| `test` | Tes | `test(tasks): cover overdue grouping` |
| `refactor` | Ubah struktur tanpa ubah perilaku | `refactor(admin): move roster to src` |
| `chore` | Dependensi dan perawatan | `chore: update prettier` |

Jenis lain yang sudah dipakai di repo: `ci` dan `style`.

Tulis ringkasan yang menjelaskan perubahannya, bukan "revisi" atau "update". Bila alasannya tidak terlihat dari kode, jelaskan di body commit. Pisahkan perubahan yang tidak berhubungan ke commit berbeda.

## Pull request

1. Jalankan semua pemeriksaan dari `studenthub_apps/`:

   ```bash
   npm run lint
   npm run format:check
   npx tsc --noEmit
   npm test -- --run
   npm run build
   ```

2. Buka PR ke `main` dan isi template. Format judul sama dengan commit, ditambah ID task: `feat(admin): add mock roster UI (S1-RAF-1)`.
3. Hubungkan issue dengan `Closes #<nomor>`, dan cantumkan REQ yang dipenuhi.
4. Sertakan tes untuk logika baru. Untuk perubahan tampilan, lampirkan screenshot mobile dan desktop dengan data fiktif.
5. Minta review sesuai [pasangan review](#pasangan-review).

**Ukuran:** maksimal sekitar 400 baris, tidak termasuk migrasi SQL dan file generated. PR yang lebih besar dipecah. Bila tidak bisa dipecah, jelaskan alasannya di PR.

**Dokumentasi:** perubahan arsitektur, command, atau environment variable harus memperbarui dokumennya di PR yang sama.

### Menanggapi review

- Balas setiap komentar dengan perbaikan atau alasan, lalu tandai *resolved*. Merge terblokir selama masih ada percakapan yang belum selesai.
- Push commit baru **menggugurkan approval** yang sudah ada. Selesaikan semua perubahan dulu, baru minta review ulang.

### Syarat merge

- Job CI **Lint, Typecheck, Security, Test & Build** hijau. Tes pgTAP juga harus lulus bila PR menyentuh database.
- Minimal satu approval, ditambah Tech Lead untuk kode sensitif (lihat di bawah).
- Branch up-to-date dengan `main` dan semua percakapan selesai.

Gunakan **Squash and merge** supaya satu PR menjadi satu commit di `main`.

### Definition of Done

- CI hijau dan sudah direview.
- REQ yang tercantum terpenuhi dan bisa didemokan di [review meeting](docs/review-meetings.md).
- Ada tes untuk logika baru.
- Tidak ada secret, data asli, atau log debug.
- Tampilan sudah dicek di layar mobile.

## Pasangan review

| Pasangan | |
|---|---|
| Azzam | Irvan |
| Rasya | Rafli |
| Fakhri | Affan |
| Yazka | Rafliza |

- Pasangan saling mereview, kecuali [daftar task](docs/Tasks/0-Tasks-All.md) menetapkan reviewer lain.
- PR yang menyentuh **auth, RLS, cron, notifikasi, atau `service_role`** wajib direview juga oleh Affan (Tech Lead). Tambahkan secara manual; jangan hanya mengandalkan CODEOWNERS.
- PR milik Affan direview Fakhri dan Irvan.

## File dan data sensitif

Repository ini **publik**. Apa pun yang pernah di-push harus dianggap sudah bocor.

| Jangan pernah di-commit | Gunakan |
|---|---|
| `.env`, `.env.local`, dan variannya | `.env.example` dengan nilai kosong |
| Password, API key, token, `service_role` key | Vercel env (production) atau `.env.local` (lokal) |
| Private key dan sertifikat (`.pem`, `.key`, `.p12`, `.pfx`) | Penyimpanan privat organisasi |
| NIM, nama, email, atau nomor telepon mahasiswa asli | Data fiktif: NIM `J0404269001` sampai `J0404269010` |
| CSV roster asli, dump atau backup database | Penyimpanan organisasi dengan akses terbatas |

Aturan ini juga berlaku untuk issue, komentar, screenshot, dan log.

**Sebelum commit:** cek `git status` dan `git diff --staged`, dan tambahkan file satu per satu, bukan `git add .`. `.gitignore` hanya jaring pengaman; file data seperti CSV tidak otomatis diabaikan.

**Bila secret atau data asli terlanjur ter-commit:**

1. Segera beri tahu Tech Lead dan PM secara privat, bukan lewat issue publik.
2. Rotasi kredensialnya. Menghapus file atau commit saja tidak cukup.
3. Catat insidennya tanpa menuliskan nilai secret (REQ-50).

## Batasan rilis 1

**Tidak ada fitur upload file dan tidak ada Supabase Storage di rilis 1 (Phase 1).** Lampiran disimpan sebagai tautan di kolom `links text[]`. PR yang menambah input upload, bucket Storage, atau kolom `attachment_url` akan ditolak.
