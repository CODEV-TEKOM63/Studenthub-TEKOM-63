# Kalender Review Meeting

Jadwal ini berlaku sejak revisi 27 Desember 2026 dan **menggantikan semua tanggal review dan sprint di dokumen lain** (PRD, requirements, design, dan `docs/Tasks/`). Nomor PR pada task tetap sama: task PR-3 jatuh tempo di PR Checkpoint 03.

Polanya: meeting live diadakan **sehari sebelum (H-1)** PR checkpoint, yaitu Jumat → Sabtu atau Selasa → Rabu. Meeting tetap berjalan pada hari libur.

| Sprint | Meeting live | PR checkpoint |
|---|---|---|
| **1: Foundation**<br>23–30 Desember 2026 | 01: Jumat, 25 Desember 2026 (hari libur) | 01: Sabtu, 26 Desember 2026 |
| | 02: Selasa, 29 Desember 2026 | 02: Rabu, 30 Desember 2026 |
| **2: Core Features & E2E**<br>31 Desember 2026 – 13 Januari 2027 | 03: Selasa, 5 Januari 2027 | 03: Rabu, 6 Januari 2027 |
| | 04: Selasa, 12 Januari 2027 | 04: Rabu, 13 Januari 2027 |
| **3: Hardening & Go-Live**<br>14–23 Januari 2027 | 05: Selasa, 19 Januari 2027 | 05: Rabu, 20 Januari 2027 |
| | 06: Jumat, 22 Januari 2027 | 06: Sabtu, 23 Januari 2027 |

**Target rilis: Senin, 25 Januari 2027. Masih usulan, menunggu persetujuan Product Manager dan Tech Lead.** Bila disetujui, tanggal ini menggantikan target 12 Januari 2027 di PRD dan requirements. Masa buffer sampai 26 Januari 2027.

**Belum ditetapkan:**

- **Jam meeting:** pilihan 10.00 WIB atau 14.00 WIB, masih divoting. Satu jam yang sama dipakai untuk semua meeting.
- **Tempat atau tautan:** diisi PM. Jangan menaruh tautan meeting privat di repository ini.
- **Go/no-go, code freeze, dan UAT:** tanggal lamanya (mulai 8 Januari 2027) mengikuti jadwal sebelumnya dan perlu ditetapkan ulang.

## Tujuan

Mendemokan PR yang jatuh tempo di checkpoint keesokan harinya, memutuskan hal yang menghambat, dan memastikan task benar-benar selesai. PR yang belum lolos review tidak dihitung selesai.

## Persiapan

- **Pemilik PR:** PR sudah dibuka, CI hijau, template terisi, dan perubahan siap didemokan.
- **Reviewer:** sudah membaca PR dan menulis komentar sebelum meeting. Lihat [pasangan review](../CONTRIBUTING.md#pasangan-review).
- **Semua:** task yang terhambat diberi label `blocked` dan dijelaskan di issue-nya.

## Usulan agenda

Susunan ini usulan dan boleh diubah tim.

1. Tindak lanjut dari meeting sebelumnya.
2. Demo tiap PR yang jatuh tempo.
3. Hambatan dan keputusan yang dibutuhkan.
4. Retro pada meeting terakhir tiap sprint.
5. Pembagian tindak lanjut.

## Mencatat tindak lanjut

- Setiap tindak lanjut menjadi GitHub Issue dengan satu pemilik, lalu masuk project board (Backlog, In progress, In review, Done).
- Perbaikan untuk PR tertentu ditulis sebagai komentar di PR tersebut.
- Keputusan yang mengubah requirements atau design dimasukkan ke dokumennya lewat PR.
- Catatan tidak memuat data mahasiswa, kredensial, atau kontak pribadi.
