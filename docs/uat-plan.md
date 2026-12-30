# UAT Plan StudentHub

Skenario uji manual untuk 5 grup Wajib. Setiap langkah punya expected result dari [requirements](requirements.md). Kode seperti `login.invalid` merujuk ke teks persis di [copy.md](copy.md).

**Kapan bisa dijalankan:** sebagian besar skenario butuh staging dengan database, auth, dan email (Sprint 2). Yang sudah bisa dicoba sekarang hanya B-01 sampai B-04 di mock `/admin/roster`.

## 1. Aturan

1. Jalankan hanya di **staging**, tidak pernah di production. Alamatnya diisi operator: `[URL STAGING]`.
2. Pakai hanya akun di bagian 2. NIM, nama, dan email mahasiswa nyata tidak boleh muncul di screenshot, issue, atau repository.
3. **Akun bertanda "kotak masuk" memakai email IPB milik penguji yang bersedia.** Alamatnya dicatat operator di luar repository dan disamarkan di screenshot.
4. **Semua pengiriman email UAT wajib dimatikan, atau dibatasi dengan allowlist** yang hanya berisi alamat kotak masuk yang sudah diverifikasi operator bersama pemiliknya. Aturan ini berlaku untuk aktivasi, reset, pengingat, dan cron, baik lewat Brevo maupun Gmail. Pembatasannya harus di sisi pengiriman. Larangan mengaktivasi akun impor dan preferensi pengingat yang dimatikan hanya lapisan tambahan, karena alamat fiktif memakai domain asli dan bisa milik orang lain.
   - Tanpa allowlist yang berfungsi, email tetap dimatikan, cron tidak dipanggil dengan secret yang benar, dan skenario yang butuh email masuk dicatat `BLOCKED`.
5. Jangan memfoto atau menyalin password, isi `.env`, atau `CRON_SECRET` ke bukti uji.

**Peran:** *penguji* memakai aplikasi. *Operator* (Yazka atau Affan) menyiapkan data, mengubah env staging, memanggil cron, dan membaca database.

**Hasil tiap skenario:** `PASS` bila semua expected result terpenuhi, `FAIL` bila ada satu saja yang berbeda, `BLOCKED` bila tidak bisa dijalankan. Setiap `FAIL` dibuatkan [bug report](https://github.com/CODEV-TEKOM63/Studenthub-TEKOM-63/issues/new/choose) dengan ID skenario di judul. Grup lolos bila semua skenarionya `PASS`.

## 2. Data uji

**H** adalah tanggal uji menurut WIB. Contoh di dokumen ini memakai H = Rabu, 20 Januari 2027.

### Akun dan peran

Semua NIM diawali `J04042699` dan semua nama berakhiran "(Fiktif)". Password dibuat operator dan dibagikan langsung ke penguji, tidak ditulis di repository.

| Kode | NIM | Nama | Peran | Status roster | Email dan kondisi |
|---|---|---|---|---|---|
| ADM-1 | J0404269901 | Admin Satu | admin | `verified` | `uat.admin1` |
| ADM-2 | J0404269902 | Admin Dua | admin | `verified` | `uat.admin2` |
| PJ-A | J0404269903 | Penanggung Satu | PJ UAT101 | `verified` | `uat.pj1` |
| PJ-B | J0404269904 | Penanggung Dua | PJ UAT101 dan UAT102 | `verified` | `uat.pj2` |
| MHS-1 | J0404269905 | Mahasiswa Satu | mahasiswa | `verified` | **kotak masuk**, preferensi default |
| MHS-2 | J0404269906 | Mahasiswa Dua | mahasiswa | `verified` | **kotak masuk**, pengingat hanya H-1 |
| MHS-3 | J0404269907 | Mahasiswa Tiga | mahasiswa | `verified` | **kotak masuk**, preferensi default |
| BARU | J0404269908 | Mahasiswa Baru | mahasiswa | `registered` | **kotak masuk** |
| TERKIRIM | J0404269909 | Mahasiswa Terkirim | mahasiswa | `password_sent` | `uat.terkirim`, berlaku sampai H+6 |
| BASI | J0404269910 | Mahasiswa Basi | mahasiswa | `password_sent` | `uat.basi`, kedaluwarsa sejak H-1 |
| MATI | J0404269911 | Mahasiswa Nonaktif | mahasiswa | `disabled` | `uat.mati`, status sebelumnya `verified` |
| KUR | J0404269912 | Kurator Satu | kurator | `verified` | `uat.kurator` |

Email selain kotak masuk memakai domain `@apps.ipb.ac.id`. **Pengingat email dimatikan untuk semua akun selain kotak masuk**, supaya cron tidak mengirim ke alamat fiktif. Semua akun `verified` sudah mengganti password. TERKIRIM dan BASI masih `must_change_password = true`.

### Mata kuliah dan tugas

Semester `2026-2027-genap`: **UAT101** Algoritma Uji (aktif), **UAT102** Basis Data Uji (aktif), **UAT199** Matkul Lama Uji (nonaktif).

| Kode | Judul | Mata kuliah | Deadline (WIB) | Status |
|---|---|---|---|---|
| T1 | Latihan Array | UAT101 | H-1, 20.00 | published |
| T2 | Kuis Rekursi | UAT101 | H, 23.59 | published |
| T3 | Laporan Normalisasi | UAT102 | H+1, 12.00 | published |
| T4 | Desain ERD | UAT102 | H+3, 09.00 | published |
| T5 | Proyek Sorting | UAT101 | H+7, 23.59 | published |
| T6 | Proyek Akhir | UAT101 | H+8, 09.00 | published |
| T7 | Soal Belum Terbit | UAT101 | H+1, 10.00 | **draft** |
| T8 | Tugas Lampau | UAT102 | H-8, 09.00 | published |

Tidak ada tugas yang ditandai selesai, kecuali **MHS-3 sudah menyelesaikan T3**.

### Persiapan operator

- [ ] Data di atas terpasang di staging dan tidak ada akun atau tugas lain.
- [ ] `daily_activity`, `notification_log`, `email_log`, dan `auth_attempts` kosong.
- [ ] Allowlist penerima aktif untuk Brevo dan Gmail, dan isinya hanya empat kotak masuk yang sudah diverifikasi. Periksa sebelum email dinyalakan dan setiap kali env diubah.
- [ ] Brevo dan Gmail organisasi di staging berfungsi untuk penerima di allowlist.
- [ ] Cron otomatis tidak berjalan di staging pada hari H.
- [ ] Penguji menerima password akunnya dan mencatat jaringan yang dipakai.

**Urutan:** A, B, C, D, E, lalu F. Beberapa skenario memakai hasil skenario sebelumnya. Selesaikan B sampai F pada tanggal H yang sama; A-17 menyusul pada H+7.

**Rate limit dihitung per jaringan.** Penguji di Wi-Fi yang sama berbagi jatah 10 aktivasi per jam. Pakai data seluler untuk skenario yang bertanda **(jaringan terpisah)**.

## 3. Grup A: Akun dan login

| ID | Akun | Langkah | Expected result | REQ |
|---|---|---|---|---|
| A-01 | tanpa akun | Di `/activate`, kirim `uat@example.com` | `activate.domain` | 02 |
| A-02 | MATI | Kirim emailnya di `/activate` | `account.disabled`; tidak ada email | 02 |
| A-03 | MHS-1 | Kirim emailnya di `/activate` | Pindah ke `/login` dengan `activate.alreadyActive`; tidak ada email | 02 |
| A-04 | BARU | Jalankan F-01 (kedua email mati) | `activate.emailFailed`; status tetap `registered` | 02 |
| A-05 | BARU | Setelah email dipulihkan, aktivasi lagi | Pindah ke `/login` dengan `activate.sent`. Satu email datang sesuai "Email password awal"; password minimal 16 karakter; tautan hanya ke `/login`. Status `password_sent` | 02, 09 |
| A-06 | BARU | Aktivasi sekali lagi | `activate.alreadySent` dengan waktu A-05; tidak ada email kedua | 02 |
| A-07 | BARU | Buka `/today?src=wa` tanpa login, lalu login dengan NIM **huruf kecil** dan password awal | Alamat menjadi `/login?next=%2Ftoday%3Fsrc%3Dwa`. Setelah login muncul modal ganti password. Status `verified` | 04, 06, 20 |
| A-08 | BARU | Coba tutup modal (Esc, klik luar, Kembali), lalu buka `/tasks` | Modal tetap ada dan daftar tugas tidak pernah tampil | 06 |
| A-09 | BARU | Kirim berurutan: `Ab1!`, `abcdef1!`, `ABCDEF1!`, `Abcdefg!`, `Abcdefg1`, lalu password awalnya | Ditolak dengan berurutan `password.length`, `password.upper`, `password.lower`, `password.number`, `password.symbol`, `password.same` | 06 |
| A-10 | BARU | Isi password yang memenuhi semua kriteria dengan konfirmasi berbeda, lalu samakan | Pertama `password.confirm`. Lalu `password.saved`, modal tertutup, tiba di `/today?src=wa`, tugas tampil | 06, 20 |
| A-11 | BARU | Keluar, login dengan password awal, lalu dengan password baru | Password awal: `login.invalid`. Password baru: masuk ke `/today` tanpa modal | 04, 68 |
| A-12 | BASI | Login dengan password yang benar | `login.expired`; membuka `/today` kembali ke `/login`; status tetap `password_sent` | 04 |
| A-13 | MATI | Login dengan password asal | `account.disabled` | 04, 08 |
| A-14 | MHS-1 | Login dengan password salah, dengan NIM `J0404269999`, lalu dengan NIM `123` | Dua yang pertama **persis** `login.invalid`; NIM `123`: `login.nimFormat` | 04 |
| A-15 | MHS-1 | Login, tekan "Keluar", lalu tekan Kembali di browser | Tiba di `/login`; halaman tugas tidak bisa dibuka lagi | 68 |
| A-16 | MHS-1 | Buka `/login?next=https://example.com`, lalu ulangi dengan `next=//example.com`; login tiap kali | Selalu tiba di `/today`, tidak pernah di `example.com` | 04, 20 |
| A-17 | MHS-1 | Login, tutup browser, buka lagi pada H+7 tanpa keluar | Masih login | 68 |
| A-18 | TERKIRIM | **(jaringan terpisah)** Password salah 5 kali dalam 15 menit, lalu password **benar** | Percobaan 1–5: `login.invalid`. Ke-6: `rate.login`, walau password benar | 05 |
| A-19 | TERKIRIM | Segera login dengan password benar dari jaringan lain | Login berhasil dan modal wajib ganti password muncul | 05, 06 |
| A-20 | tanpa akun | **(jaringan terpisah)** Kirim `uat.tidakada@apps.ipb.ac.id` 4 kali dalam satu jam | Kirim 1–3: `activate.notRegistered`. Ke-4: `rate.email` | 02, 03 |
| A-21 | tanpa akun | **(jaringan terpisah, tanpa aktivasi selama 60 menit)** Kirim `uat.ip01` sampai `uat.ip11@apps.ipb.ac.id`, masing-masing sekali | 1–10: `activate.notRegistered`. Ke-11: `rate.device` | 03 |
| A-22 | tanpa akun | Ulangi A-20 dan A-21 setelah waktu tunggu yang tertulis habis | `activate.notRegistered`, bukan rate limit | 03 |

## 4. Grup B: Roster, tugas, dan PJ

**File uji:** [roster-uji.csv](uat-data/roster-uji.csv) (10 baris data) dan [roster-tanpa-email.csv](uat-data/roster-tanpa-email.csv). Impor tidak mengirim email. **Jangan aktivasi akun hasil impor.**

| ID | Akun | Langkah | Expected result | REQ |
|---|---|---|---|---|
| B-01 | ADM-1 | Di `/admin/roster`, impor `roster-tanpa-email.csv` | "Header kolom tidak lengkap: ipb_email / email tidak ditemukan."; tidak ada yang bisa diimpor | 01 |
| B-02 | ADM-1 | Pilih `roster-uji.csv`, lihat pratinjau | 2 valid, 8 gagal, dengan alasan persis seperti tabel di bawah | 01 |
| B-03 | ADM-1 | Tekan "Impor 2 Baris Valid" | `admin.importDone` dengan 2 dan 8. Hanya J0404269921 dan J0404269922 bertambah, status Terdaftar | 01 |
| B-04 | ADM-1 | Impor file yang sama sekali lagi | 0 valid, 10 gagal; tombol impor nonaktif; tidak ada data ganda | 01 |
| B-05 | ADM-1 | Tetapkan PJ-A ke UAT101 lagi | `course.pjDuplicate` | 11 |
| B-06 | ADM-1 | Tetapkan MHS-1 sebagai PJ UAT102, lalu cabut | Setelah ditetapkan, MHS-1 bisa membuka `/pj/tasks/new`. Setelah dicabut, 403 | 11 |
| B-07 | PJ-A | Buka form tugas | Dropdown hanya berisi UAT101. Tidak ada unggah file | 12 |
| B-08 | PJ-A | Dari HP, buat "Tugas UAT B" UAT101, H+10 pukul 10.00, tekan Publikasikan. Ukur sejak form terbuka | `task.saved` dalam **30 detik atau kurang**; tampil di `/tasks` MHS-1 | 12, 15 |
| B-09 | PJ-A | Buat "Tugas UAT Draft" H+10, tekan Simpan Draft | `task.saved`; tampil bagi PJ-A dan ADM-1, tidak bagi MHS-1 | 12, 17 |
| B-10 | PJ-A | Buat tugas dengan deadline H-1, lalu batalkan di konfirmasi | `task.pastDeadline`; tidak ada tugas tersimpan | 12 |
| B-11 | PJ-A | Buka alamat ubah untuk T3 (UAT102) | 403; T3 tidak berubah | 13 |
| B-12 | PJ-B | Pindahkan "Tugas UAT B" ke UAT102, lalu kembalikan ke UAT101 | Keduanya berhasil, karena PJ-B memegang dua mata kuliah | 13 |
| B-13 | ADM-1 | Buka form tugas | Dropdown berisi UAT101 dan UAT102, tanpa UAT199 | 10, 14 |
| B-14 | MHS-1, KUR | Buka `/pj/tasks/new`, `/pj/digest`, dan `/admin/roster` | 403 di ketiganya, untuk kedua akun | 17, 21 |
| B-15 | MHS-1 | Buka `/tasks`, lalu filter UAT102 | Tanpa filter: T1, T2, T3, T4, T5, T6, "Tugas UAT B". Dengan filter: T3, T4 | 15 |
| B-16 | PJ-A, ADM-1 | PJ-A menghapus "Tugas UAT B"; ADM-1 menghapus "Tugas UAT Draft" | Keduanya hilang dari semua akun | 13, 14 |

**Hasil pratinjau B-02** (nomor baris mengikuti file; baris 9 kosong dan dilewati):

| Baris | NIM tampil | Hasil |
|---|---|---|
| 2 | J0404269921 | Valid |
| 3 | J0404269922 | Valid; NIM dan email dirapikan, nama tampil `Impor, Dua (Fiktif)` |
| 4 | J0404269923 | Email harus menggunakan domain @apps.ipb.ac.id |
| 5 | J040426992 | Format NIM tidak valid (harus 1 huruf + 10 digit) |
| 6 | J0404269901 | NIM sudah terdaftar di roster |
| 7 | J0404269921 | NIM duplikat di dalam CSV |
| 8 | J0404269927 | Nama lengkap wajib diisi |
| 10 | J0404269928 | Format tanda kutip (") tidak valid |
| 11 | J0404269929 | Kolom tidak lengkap; Email IPB wajib diisi |
| 12 | J0404269930 | Email IPB duplikat di dalam CSV |

Di mock sekarang ADM-1 belum ada di roster, sehingga baris 6 valid. B-02 dan B-03 menghasilkan 3 valid dan 7 gagal. B-04 tetap 0 valid dan 10 gagal.

`task.noAccess` dan `task.moveDenied` tidak bisa dipicu dari form, karena dropdown hanya berisi mata kuliah milik PJ. Keduanya diuji lewat tes otomatis Server Action dan RLS (REQ-17).

## 5. Grup C: Halaman `/today` dan rekap WhatsApp

Jalankan sebelum pukul 23.59 WIB. **MHS-2 dan MHS-3 belum boleh membuka aplikasi hari itu** sebelum C-06 dan C-07.

| ID | Akun | Langkah | Expected result | REQ |
|---|---|---|---|---|
| C-01 | MHS-1 | Buka `/today` | **Terlambat:** T1. **Hari ini:** T2. **Besok:** T3. **Minggu ini:** T4 lalu T5. T6, T7, T8 tidak tampil | 18 |
| C-02 | MHS-1 | Tandai T4 selesai, muat ulang, lalu tekan "Batalkan Selesai" | Kartu berubah tanpa muat ulang penuh. T5 naik di atas T4 dan status bertahan setelah dimuat ulang. Setelah dibatalkan, urutan kembali | 16, 18 |
| C-03 | MHS-1 | Tekan judul T2 | Detail di `/tasks/[id]`: Algoritma Uji, Kuis Rekursi, deadline H 23.59 | 15, 18 |
| C-04 | MHS-1 | Buka `/today` di lebar 360px, lalu di laptop | Tidak ada geser horizontal; tombol minimal 44×44px; tata letak laptop rapi | 19 |
| C-05 | MHS-3, PJ-A | *Setelah C-07:* operator mengubah T1–T6 dan T8 menjadi draft. MHS-3 membuka `/today`, PJ-A membuka `/pj/digest`. Operator mengembalikannya ke published | `/today`: `today.empty` tanpa judul seksi. Rekap: `digest.empty` beserta tautan | 18, 21 |
| C-06 | MHS-2 | Buka `/today?src=wa` tanpa login, login, lalu buka `/today?src=email` | Tiba di `/today?src=wa`. `daily_activity` hari H tepat satu baris dengan `first_source = wa` | 20, 29 |
| C-07 | MHS-3 | Buka `/today?src=abc` tanpa login, lalu login | `/today` tampil normal; `first_source = direct` | 20, 29 |
| C-08 | PJ-A | Buka `/pj/digest`, tekan "Salin", tempel di aplikasi catatan | Teks persis seperti contoh di bawah, termasuk tugas UAT102 | 21 |
| C-09 | PJ-A | Tekan "Buka di WhatsApp" | Tab baru `wa.me` dengan teks yang sama. **Jangan dikirim ke grup** | 21 |
| C-10 | PJ-A | Operator menambah 30 tugas dengan SQL di bawah, muat ulang | Teks diakhiri "dan N tugas lain"; "Buka di WhatsApp" hilang; "Salin" tetap ada | 21 |
| C-11 | PJ-A | Blokir izin clipboard untuk situs ini, tekan "Salin" | Teks tampil di area yang bisa dipilih dan disalin manual | 21, 58 |
| C-12 | tanpa akun | Kirim `[URL STAGING]/today?src=wa` ke chat WhatsApp milik sendiri | Pratinjau "Tugas Hari Ini · StudentHub" dan "Cek tugas dan deadline Anda hari ini", tanpa judul tugas | 22 |

Teks C-08 untuk H = 20 Januari 2027:

```text
*Tugas 3 hari ke depan - Rabu, 20 Jan*

*Hari ini*
• Algoritma Uji Kuis Rekursi, 23.59

*Besok*
• Basis Data Uji Laporan Normalisasi, 12.00

*Sabtu, 23 Jan*
• Basis Data Uji Desain ERD, 09.00

Cek dan tandai selesai:
https://studenthub.web.id/today?src=wa
```

Tugas tambahan C-10 (staging saja). Hapus dengan baris terakhir setelah selesai:

```sql
insert into public.tasks (course_id, title, status, due_at)
select id, 'UAT Panjang ' || n || ' ' || repeat('uji ', 12), 'published', now() + interval '2 days'
from public.courses cross join generate_series(1, 30) as n
where code = 'UAT101';

delete from public.tasks where title like 'UAT Panjang %';
```

## 6. Grup D: Pengingat email

**Jangan memanggil cron sebelum allowlist di bagian 2 dicentang.** Operator memanggil cron di staging. Isi `STAGING_URL` dan `CRON_SECRET` di terminal, jangan ditulis ke file atau bukti uji:

```bash
curl -i -H "Authorization: Bearer $CRON_SECRET" "$STAGING_URL/api/cron/reminders"
```

Sebelum mulai, pastikan T1–T8 seperti bagian 2 dan BARU sudah lolos A-10. **Penerima yang benar pada hari H:**

| Akun | Isi email | Alasan |
|---|---|---|
| MHS-1 | 2 tugas: T2 (Hari ini), T3 (Besok) | Default H-1 dan Hari-H |
| BARU | 2 tugas: T2, T3 | Default, sudah `verified` dan ganti password |
| MHS-2 | 1 tugas: T3 | Hanya H-1 |
| MHS-3 | 1 tugas: T2 | T3 sudah selesai |

Akun lain tidak menerima email. T7 tidak pernah muncul karena masih draft.

| ID | Pelaku | Langkah | Expected result | REQ |
|---|---|---|---|---|
| D-01 | Operator | Panggil cron tanpa header, lalu dengan secret salah | Keduanya 401; tidak ada email | 28 |
| D-02 | Operator | Jalankan F-02 (kedua email mati) | Lihat F-02 | 24 |
| D-03 | Operator | Jalankan F-03 (cron resume) | Setelah selesai, tiap penerima punya **tepat satu** email sesuai tabel | 23, 24 |
| D-04 | Penerima | Periksa email | Subject dan isi sesuai "Email pengingat"; pengirim `noreply@studenthub.web.id`; tidak di folder spam | 24, 25 |
| D-05 | MHS-1 | Tekan tautan di email saat masih login | Langsung `/today?src=email` tanpa login ulang | 20, 24 |
| D-06 | MHS-1 | Di `/settings/notifications`, matikan Email, simpan, muat ulang, lalu nyalakan lagi | `prefs.allOff` lalu `prefs.saved` tampil; pilihan bertahan setelah dimuat ulang | 27 |
| D-07 | PJ-B, Operator | PJ-B mengubah deadline T3 ke H+2; panggil cron. Kembalikan ke H+1 12.00; panggil cron lagi | Pertama: tidak ada email. Kedua: MHS-1, BARU, MHS-2 menerima satu email berisi **hanya T3** | 13, 23 |

## 7. Grup E: Metrik dan operasional

| ID | Akun | Langkah | Expected result | REQ |
|---|---|---|---|---|
| E-01 | ADM-1 | Buka `/admin/metrics`, tunggu 5 menit, muat ulang; operator menjalankan SQL di bawah | Semua angka sama dengan hasil SQL. Target yang tertulis: aktif mingguan ≥40%, terverifikasi ≥70% | 26, 30, 31 |
| E-02 | MHS-1 | Buka `/admin/metrics` | 403 | 30 |
| E-03 | Operator | Periksa isi `daily_activity` | Paling banyak satu baris per akun per hari; tidak ada kolom IP, User-Agent, atau halaman | 29, 54 |
| E-04 | Operator | Cari password uji dan email penguji di log aplikasi staging | Tidak ditemukan | 02, 06, 54 |
| E-05 | ADM-2 | Login dan buka `/admin/roster` | Berhasil: ada dua akun admin yang berfungsi | 67 |

```sql
-- Pengguna aktif mingguan (%)
select round(100.0 * (
  select count(distinct a.user_id) from public.daily_activity a
  join public.profiles p on p.id = a.user_id
  join public.student_roster r on r.nim = p.nim and r.status <> 'disabled'
  where a.activity_date > (now() at time zone 'Asia/Jakarta')::date - 7
) / (select count(*) from public.student_roster where status <> 'disabled'), 2);

-- Akun per status, termasuk terverifikasi
select status, count(*) from public.student_roster group by status;

-- Sumber kunjungan 7 hari terakhir
select first_source, count(*) from public.daily_activity
where activity_date > (now() at time zone 'Asia/Jakarta')::date - 7 group by first_source;

-- Tugas tepat waktu (%): dibuat minimal 24 jam sebelum deadline
select round(100.0 * count(*) filter (where created_at <= due_at - interval '24 hours') / count(*), 2)
from public.tasks where status = 'published';

-- Pengingat 7 hari terakhir, dan email terkirim 24 jam terakhir
select status, count(*) from public.notification_log
where created_at > now() - interval '7 days' group by status;
select provider, count(*) from public.email_log
where status = 'sent' and created_at > now() - interval '24 hours' group by provider;
```

Hitungan 24 jam terakhir masih menunggu konfirmasi (K-3 di bagian 9). Sisa kuota yang tampil = 300 dikurangi jumlah Brevo, dan 500 dikurangi jumlah Gmail.

## 8. Grup F: Email gagal, cron resume, reset, dan nonaktif

"Email mati" berarti operator mengisi nilai salah untuk `BREVO_API_KEY`, `GMAIL_APP_PASSWORD`, atau keduanya **di staging**, lalu deploy ulang. Kembalikan nilainya segera setelah skenario selesai. Jangan menguji kegagalan dengan alamat email palsu.

**F-01: Aktivasi saat kedua email mati** (BARU; REQ-02)

1. Kirim email BARU di `/activate`. → `activate.emailFailed`.
2. Operator memeriksa database. → Roster tetap `registered`; tidak ada user Auth atau `profiles` untuk BARU.
3. Pulihkan email, lanjut ke A-05.

**F-02: Pengingat saat kedua email mati** (REQ-24, 28)

1. Panggil cron. → 200, `failed` lebih dari 0, `sent` 0. Tidak ada email masuk.
2. Periksa `notification_log`. → 6 baris `failed`: MHS-1 dua, BARU dua, MHS-2 satu, MHS-3 satu.
3. Pulihkan email, lanjut ke F-03. Baris `failed` harus dicoba lagi di sana.

**F-03: Cron resume** (REQ-23)

1. Urutkan `id` keempat penerima di `profiles` dari kecil ke besar, catat `id` kedua sebagai `U2`.
2. Panggil cron dengan `?date=<H, YYYY-MM-DD>&afterUserId=<U2>`. Ini meniru proses yang dilanjutkan di tengah. → 200, `failed` 0, `hasMore` false, `dispatchDate` sama dengan H. Hanya penerima ketiga dan keempat mendapat email.
3. Panggil cron tanpa parameter. → Hanya penerima pertama dan kedua mendapat email.
4. Panggil sekali lagi. → 200, `sent` 0. Tidak ada email baru.
5. Periksa `notification_log`. → 6 baris, semuanya `sent`, tanpa duplikat.

Berhenti otomatis karena batas waktu (`hasMore: true`) tidak bisa dipicu dengan data sekecil ini. Itu dicakup tes otomatis `cron-reminders.spec.ts`.

**F-04: Brevo mati, Gmail hidup** (MHS-3; REQ-07, 24, 25)

1. Operator mengisi nilai salah hanya untuk `BREVO_API_KEY`. Login MHS-3 di HP dan biarkan terbuka. ADM-1 menekan "Reset Password" untuk MHS-3. → `admin.resetDone`; status `password_sent`; password tidak tampil di layar admin.
2. Periksa kotak masuk. → Satu email sesuai "Email reset password", dikirim dari Gmail organisasi.
3. Periksa `email_log`. → Satu baris Brevo `failed` dan satu baris Gmail `sent`.
4. Muat ulang aplikasi di HP. → Kembali ke `/login`.
5. Login dengan password lama, lalu dengan password dari email. → Lama: `login.invalid`. Baru: modal ganti password. Selesaikan ganti password; status `verified`. Pulihkan Brevo.

**F-05: Reset saat kedua email mati** (MHS-3; REQ-07)

1. ADM-1 mereset password MHS-3. → `admin.resetEmailFailed`; status tetap `verified`.
2. Login dengan password terakhir. → `login.invalid`.
3. Pulihkan email, reset lagi. → `admin.resetDone` dan email datang. Selesaikan ganti password.

**F-06: Nonaktifkan dan aktifkan kembali** (MHS-3; REQ-07, 08)

1. Login MHS-3 di HP. ADM-1 menekan "Nonaktifkan". → `admin.disabled`; status `disabled`.
2. Muat ulang di HP, lalu login lagi. → Keluar ke `/login`, lalu `account.disabled`.
3. ADM-1 mencoba reset password MHS-3. → `admin.resetDisabled`; tombol konfirmasi nonaktif.
4. Operator menghapus baris MHS-3 di `notification_log`, lalu memanggil cron. → MHS-3 tidak menerima email.
5. ADM-1 menekan "Aktifkan Kembali". → `admin.enabled`; status kembali ke `verified`, dan login dengan password terakhir berhasil.
6. Nonaktifkan lalu aktifkan J0404269922 (hasil impor). → Status kembali ke **`registered`**, bukan `verified`.

## 9. Keputusan dan dependency

### Keputusan

| ID | Topik | Isi | Status |
|---|---|---|---|
| K-1 | Urutan email pengingat | "Hari ini" lebih dulu, lalu "Besok". Contoh di REQ-24 masih terbalik | **Disetujui PM** |
| K-2 | Tugas tepat waktu | Tugas `published` yang dibuat minimal 24 jam sebelum deadline, dibagi seluruh tugas `published` (REQ-31) | **Disetujui PM** |
| K-3 | Kuota email | Rolling 24 jam, agar sejalan dengan limit provider. REQ-26 menyebut "hari ini" | **Menunggu konfirmasi Yazka dan Affan**; PM cenderung setuju |
| K-4 | Akun yang belum mengganti password awal | Tidak menerima pengingat sampai password diganti. REQ-23 tidak mengaturnya | **Menunggu konfirmasi Affan**; PM cenderung setuju |

Bila K-3 berubah, sesuaikan E-01 dan SQL-nya. K-4 belum punya skenario sendiri; tambahkan ke Grup D setelah dikonfirmasi.

### Blocker schema database

**Pemilik: Irvan.** S-1 sampai S-3 menghalangi penyiapan data uji. S-4 tidak menghalangi data, tetapi kode yang mengikuti design akan gagal menyimpan. S-5 hanya memengaruhi seed lokal, bukan akun di bagian 2. Perbandingan ini antara [requirements](requirements.md) atau [design](design-v1.1.md) dan empat migrasi `20261223*` di `supabase/migrations/`, diperiksa 27 Desember 2026. Perbaikannya lewat PR migrasi terpisah, bukan di branch dokumentasi.

| ID | Yang belum ada | Yang dibutuhkan | Skenario terdampak |
|---|---|---|---|
| S-1 | `student_roster.full_name` | Nama tersimpan sejak pendaftaran, sebelum `profiles` dibuat (REQ-01) | Akun BARU, A-05, B-02 sampai B-04 |
| S-2 | `student_roster.password_expires_at` | Masa berlaku password awal 7 hari (REQ-02, 04, 07) | A-05, A-12, F-04, F-05 |
| S-3 | `courses.is_active` | Mata kuliah bisa dinonaktifkan (REQ-10) | UAT199, B-13 |
| S-4 | `tasks.created_by`, `tasks.updated_by`, `course_pj.assigned_by` | Pelaku tercatat (REQ-11, 12) | B-05, B-06, B-08, B-12 |
| S-5 | Email seed berdomain `@apps.ipb.ac.id` | Seed memakai `@example.com`, yang ditolak aktivasi (REQ-02) | Semua aktivasi dengan data seed |

**Perbedaan lain yang perlu dikonfirmasi Irvan.** Tidak menghalangi penyiapan data, tetapi bisa membuat kode atau hasil uji salah:

| ID | Migrasi sekarang | Design | Risiko |
|---|---|---|---|
| S-6 | `student_roster.email_ipb`, `notification_preferences.remind_days` | `ipb_email`, `remind_days_before` | Query yang mengikuti design gagal |
| S-7 | `profiles.must_change_password` default `false` | Default `true` | Akun bisa lolos dari wajib ganti password bila kode lupa mengisinya |
| S-8 | `daily_activity.activity_date` default `CURRENT_DATE` | Tanggal WIB | Dengan zona waktu database UTC, kunjungan sebelum 07.00 WIB tercatat di hari sebelumnya bila kode tidak mengisinya |
| S-9 | `tasks.due_at` boleh kosong | `NOT NULL` | Tugas tanpa deadline bisa tersimpan |

**Dependency RLS (Irvan, `S1-IRV-2`):** belum ada tabel yang mengaktifkan RLS, dan fungsi `password_ok()` belum dibuat. Ini belum membuktikan bahwa tabel bisa diakses lewat API: itu bergantung pada grants dan konfigurasi schema Data API, yang belum diperiksa. Irvan perlu memeriksa keduanya. Jangan membuka staging untuk penguji sebelum task itu selesai.

**Dependency allowlist email (Yazka):** design dan kode belum punya pembatas penerima untuk staging. Mekanismenya perlu ditetapkan sebelum skenario email dijalankan.

**Dependency CI (Yazka):** job pgTAP mencari `studenthub_apps/supabase/config.toml`, sedangkan konfigurasinya ada di `supabase/config.jsonc`. Tes database selalu dilewati, sehingga perbaikan schema belum diuji otomatis.
