# PRD Business: StudentHub

| | |
|---|---|
| **Produk** | StudentHub (platform informasi digital TEK 63) |
| **Divisi** | Sistem Informasi CoDev, Teknologi Rekayasa Komputer IPB |
| **Product Owner / PM** | Rafliza Ardiansa |
| **Status** | Draft v2.4, siap eksekusi (revisi 11 Des 2026: Brevo dengan domain studenthub.web.id sebagai pengirim email utama dan Gmail cadangan, tandai selesai di Telegram lewat /selesai, rekap WA dikelompokkan per tanggal) |
| **Periode** | Kickoff 23 Desember 2026, target rilis 12 Januari 2027 (buffer maksimal sampai 26 Januari 2027) |

---

## 1. Ringkasan

StudentHub adalah platform web yang mengumpulkan informasi penting untuk mahasiswa TEK 63 dalam satu tempat: kebutuhan akademik, **tugas harian**, info beasiswa, kompetisi, dan pengumuman penting. Akses bersifat tertutup (akun dibuat oleh admin, login dengan NIM dan password), dan pengguna diingatkan tentang tugas serta deadline lewat email atau bot Telegram, dan mendapat **tautan "Tugas Hari Ini" yang dibagikan ke grup WhatsApp angkatan setiap pagi**. Fokus utama produk adalah memastikan tidak ada tugas dan deadline yang terlewat. Platform dikerjakan oleh tim developer CoDev melalui program rutin **CodeForge** (updating, testing, debugging, dan pengembangan fitur baru), sehingga produk terus hidup dan terawat, bukan proyek sekali jadi.

## 2. Latar Belakang dan Masalah

Informasi untuk mahasiswa saat ini tersebar di banyak tempat (grup WhatsApp, media sosial, pesan berantai, dokumen pribadi). Akibatnya:

- Info beasiswa dan lomba mudah terlewat karena tenggelam di chat.
- Tugas harian dan batas pengumpulannya tersebar di chat, sehingga mudah terlupa.
- Deadline tidak terlihat jelas dan tidak ada pengingat.
- Pengumuman penting sulit dicari ulang setelah lewat beberapa hari.
- Tidak ada sumber tunggal yang dipercaya dan selalu diperbarui.

> Catatan: angka dan bukti kuantitatif masalah di atas belum diukur. Lihat bagian 11 (Pertanyaan Terbuka) untuk rencana validasi cepat.

## 3. Tujuan dan Non-Tujuan

### Tujuan
1. **(Prioritas utama)** Memastikan tidak ada tugas dan deadline yang terlewat: daftar tugas yang lengkap, pengingat, dan kebiasaan membuka StudentHub setiap hari.
   Pendukung: menyediakan **satu sumber informasi resmi** untuk beasiswa, kompetisi, akademik, dan pengumuman TEK 63.
2. Mengurangi info dan tugas yang terlewat dengan **kalender deadline serta pengingat lewat email atau Telegram**.
3. Membuat proses input konten **mudah bagi pengurus** lewat panel admin tanpa coding.
4. Menjadikan proyek ini **wadah belajar dan portofolio** bagi seluruh anggota CoDev.
5. Menjaga biaya operasional **nol rupiah** dengan memanfaatkan free tier.
6. Menjaga akses **hanya untuk mahasiswa TEK 63 yang terdaftar**, dengan proses aktivasi akun dan standar password yang aman.

### Non-Tujuan (di luar cakupan versi 1)
- Bukan pengganti sistem akademik resmi kampus (nilai, KRS, dan sejenisnya).
- Bukan forum atau media sosial (tidak ada komentar atau chat).
- Bukan aplikasi native Android/iOS (cukup web yang responsif, PWA sebagai tambahan).
- Tidak mencakup pembayaran atau transaksi apa pun.
- Tidak ada pendaftaran mandiri: akun hanya dibuat oleh admin.

### Keputusan Produk (hasil klarifikasi PM, 4 Desember 2026)

| # | Topik | Keputusan | Dampak pada produk |
|---|---|---|---|
| 1 | Masalah utama | Tugas dan deadline sering terlewat | Tugas harian dan pengingat jadi inti; beasiswa, lomba, dan kalender jadi pendukung |
| 2 | Penginput tugas | Komting/PJ per mata kuliah | Peran PJ-Matkul per mata kuliah jadi fitur Wajib (F-23) |
| 3 | Sumber info tugas | Campuran, tergantung dosen | Form input sangat singkat dan mobile-first; lampiran, tautan, dan deskripsi opsional |
| 4 | Saluran paling aktif | WhatsApp | Tautan "Tugas Hari Ini" dan rekap siap-tempel untuk grup WA (F-22) |
| 5 | Saluran pengingat | Tetap email + Telegram; tidak memakai bot WA | WA hanya lewat tautan yang dikirim manual; risiko adopsi dicatat |
| 6 | Ukuran sukses | Pengguna aktif mingguan ≥ 40% | Metrik utama; butuh pengukuran aktivitas (F-24) |
| 7 | Data dan izin | Data mahasiswa siap, angkatan sudah setuju | Risiko izin turun; aturan penyimpanan data tetap berlaku |
| 8 | Bila jadwal meleset | Tidak ada fitur dipotong; tanggal rilis bergeser | Checkpoint go/no-go (bagian 9) |
| 9 | Toleransi mundur | Maksimal 2 minggu (sekitar 26 Januari) | 12 Januari jadi target dengan buffer |
| 10 | Perawatan | Tim CoDev yang sama lewat CodeForge | Bagian 10A: perawatan pasca-launch |
| 11 | Peran pengelola informasi | Dipisah dari Admin menjadi peran **Kurator** yang mengelola pengumuman, beasiswa, dan lomba (sesi lanjutan, 5 Des 2026) | Hak akses minimum: kurator tidak melihat data mahasiswa (F-25) |
| 12 | Susunan MVP | Lima fitur Wajib, kelompok Bagus kalau ada, dan Nanti dulu | Wajib menjadi syarat go/no-go; sisanya tidak menahan rilis |
| 13 | Email pengirim | Brevo dengan domain `studenthub.web.id` (utama), Gmail akun organisasi (cadangan) | Batas Brevo 300 email per hari (Gmail cadangan 500 per 24 jam); password awal dikirim sekali; penyedia bisa diganti lewat satu fungsi |
| 14 | Alur login | Admin pra-daftar akun; email IPB `@apps.ipb.ac.id` meminta password awal sekali; login NIM; verifikasi saat login pertama; ganti password lewat modal | Lihat bagian 5 dan PRD Technical |
| 15 | Izin kanal resmi | Persetujuan prodi/himpunan sudah diperoleh | Tidak lagi menjadi hambatan peluncuran |
| 16 | Domain | `studenthub.web.id` | Alamat aplikasi dan tautan WA; membuka opsi pengirim email berdomain sendiri |
| 17 | Peluncuran dan PJ-Matkul | Peluncuran di awal semester 2; PJ-Matkul dan mata kuliah berganti tiap semester | Penetapan PJ-Matkul diulang tiap semester; admin menginput tugas sementara bila PJ belum ditetapkan |
| 18 | Kurator | Dari divisi lain (bukan CoDev); mengelola pengumuman, beasiswa, lomba, serta info akademik dan FAQ | Perlu pelatihan singkat dan koordinasi |
| 19 | Pengingat | Default H-1 dan hari-H, bisa dimatikan; menandai tugas selesai menghentikan pengingatnya, termasuk lewat bot Telegram | F-20 dan F-21 |
| 20 | Perawatan | Satu sprint per bulan | Bagian 10A |

## 4. Pengguna Target

Perkiraan jumlah pengguna: **sekitar 140 mahasiswa TEK 63**.

| Peran | Deskripsi | Kebutuhan utama |
|---|---|---|
| **Mahasiswa** | Pengguna umum, mayoritas akses lewat HP | Menemukan info cepat, melihat dan menandai tugas harian, menyimpan bookmark, diingatkan sebelum deadline |
| **PJ-Matkul (komting/PJ mata kuliah)** | Penginput utama tugas harian, ditetapkan admin per mata kuliah | Mengunggah tugas dalam hitungan detik dari HP, dari sumber apa pun (WA, LMS, penjelasan di kelas) |
| **Kurator** | Pengurus dari divisi lain yang menjaga informasi angkatan: pengumuman, beasiswa, lomba, serta info akademik dan FAQ (mencari, memverifikasi sumber dan deadline, lalu menerbitkan) | Menambah dan memperbarui informasi dengan cepat, tanpa mengakses data mahasiswa |
| **Admin** | Pengurus yang bertanggung jawab atas akun mahasiswa, peran, dan metrik; juga bisa mengelola semua konten | Mendaftarkan akun, mereset password, menetapkan peran (PJ-Matkul dan kurator), dan memantau metrik tanpa coding |
| **Tim CoDev** | Developer dan maintainer | Kode yang rapi, mudah dirawat, dan bisa diwariskan |

### Persona singkat
- **Dina (mahasiswa):** sering membuka info lewat HP di sela kuliah. Ingin tahu beasiswa apa yang sedang buka dan kapan batas daftarnya.
- **Bayu (admin):** pengurus yang mengelola akun, peran, dan metrik. Ingin cukup mengisi satu form atau mengimpor daftar mahasiswa, lalu hasilnya langsung tampil rapi.
- **Nadia (kurator):** pengurus dari divisi lain yang rajin mengikuti info beasiswa, lomba, dan kabar akademik angkatan. Ingin memasukkan satu peluang atau pengumuman lengkap dalam beberapa menit, tanpa perlu mengakses data mahasiswa.
- **Sari (komting):** menerima info tugas dari dosen lewat berbagai cara. Ingin input tugas selesai kurang dari 30 detik di HP, tanpa harus membuka laptop.

## 5. Cakupan Fitur

Prioritas MVP memakai tiga kelompok: **Wajib** (maksimal 5, menjadi syarat go/no-go), **Bagus kalau ada** (dikerjakan, tetapi tidak menahan rilis), dan **Nanti dulu**. ID fitur dipakai sebagai acuan Issue di GitHub.

### Wajib

| # | Fitur (ID) | User story | Kriteria penerimaan | Alasan |
|---|---|---|---|---|
| 1 | **Akun dan login aman** (F-01, F-16, F-17, F-18) | Sebagai mahasiswa, saya masuk dengan NIM dan password setelah menerima password awal di email IPB saya | Hanya email `@apps.ipb.ac.id` yang sudah didaftarkan admin yang bisa meminta password awal; password awal dikirim sekali dan berlaku 7 hari; akun berstatus terverifikasi saat login pertama berhasil; pengguna wajib mengganti password lewat modal sebelum bisa memakai fitur; admin bisa mendaftarkan, mengimpor, mereset, dan menonaktifkan akun; ada pembatasan percobaan | Tanpa ini tidak ada yang bisa masuk, dan akses harus tertutup untuk TEK 63 |
| 2 | **Tugas harian dan PJ-Matkul** (F-19, F-23) | Sebagai PJ-Matkul, saya menginput tugas mata kuliah saya dari HP. Sebagai mahasiswa, saya melihat dan menandai tugas selesai | Tiap tugas punya mata kuliah, judul, dan deadline (deskripsi, lampiran, tautan opsional); admin menetapkan PJ-Matkul per mata kuliah dan PJ-Matkul hanya bisa mengubah tugas mata kuliahnya; input selesai di bawah 30 detik; mahasiswa bisa memfilter mata kuliah dan menandai selesai | Inti masalah angkatanmu. Tanpa penginput, aplikasinya kosong |
| 3 | **Tugas Hari Ini dan rekap WA** (F-22, F-06) | Sebagai mahasiswa, saya menekan tautan di grup WA dan langsung melihat tugas yang jatuh tempo. Sebagai petugas rekap, saya menyalin rekap siap tempel | Halaman "Tugas Hari Ini" menampilkan tugas terlambat, hari ini, besok, dan 7 hari ke depan, yang belum selesai di atas; tautan membuka halaman yang benar setelah login dan ganti password; tombol "Salin rekap WA" menghasilkan teks siap tempel dalam 2 ketukan; pratinjau tautan generik dan tidak membocorkan isi tugas; semua halaman nyaman di layar 360px ke atas | Pendorong kebiasaan buka aplikasi lewat saluran paling aktif (WhatsApp) dan penentu target pengguna aktif mingguan |
| 4 | **Pengingat tugas lewat email** (F-20) | Sebagai mahasiswa, saya diingatkan sebelum tugas jatuh tempo | Email dari `noreply@studenthub.web.id` (Brevo) pada H-1 dan hari-H (default, bisa dimatikan pengguna) untuk tugas yang belum ditandai selesai; menandai tugas selesai menghentikan pengingat tugas itu; satu email gabungan per pengguna per hari | Menjaga tugas tidak terlewat, termasuk bagi yang tidak membuka grup WA |
| 5 | **Pengukuran pengguna aktif mingguan** (F-24, versi minimal) | Sebagai PM, saya melihat berapa mahasiswa aktif tiap minggu dan dari mana mereka datang | Aktivitas harian per pengguna dan sumber kunjungan (WA, email, Telegram, langsung) tercatat tanpa menyimpan isi halaman; admin melihat pengguna aktif mingguan dan jumlah akun terverifikasi | Ukuran suksesmu. Datanya tidak bisa dikumpulkan mundur, jadi harus aktif sejak hari pertama |

### Bagus kalau ada

Dikerjakan paralel setelah fitur Wajib, tetapi **tidak menahan rilis**. Yang belum selesai menyusul di sprint perawatan pertama.

| Fitur (ID) | Kriteria penerimaan singkat | Catatan |
|---|---|---|
| **Pengumuman, beasiswa, lomba + peran Kurator** (F-02, F-03, F-04, F-05, F-25) | Pengumuman: judul, kategori, tanggal, pin di atas, filter kategori. Beasiswa: penyelenggara, deadline, syarat, tautan daftar, cari dan filter. Lomba: seperti beasiswa dengan status terbuka atau lewat. Admin dan Kurator bisa tambah, ubah, arsipkan, dan publikasikan lewat panel konten; Kurator tidak bisa melihat roster, akun, atau metrik; setiap item wajib mencantumkan sumber dan deadline | Berguna, tetapi bukan alasan utama aplikasi dipakai |
| **Pengingat Telegram** (F-21) | Pengguna menghubungkan Telegram dengan kode satu kali dan menerima pengingat tugas dan deadline; perintah `/selesai` menampilkan daftar tugas belum selesai untuk dipilih dan ditandai selesai dan menghentikan pengingatnya; email tetap cadangan | Gratis dan mengurangi volume email, tetapi bukan saluran utama angkatan |
| **Kalender deadline** (F-07) | Deadline tugas, beasiswa, dan lomba dalam satu tampilan | Halaman "Tugas Hari Ini" sudah menutup kebutuhan dasar |
| **Bookmark dan pengingat beasiswa/lomba** (F-08, F-09) | Pengguna menyimpan item dan menerima email sebelum deadline | Bergantung pada katalog beasiswa dan lomba |
| **Info akademik dan FAQ** (F-10) | Kalender akademik, tautan materi, pertanyaan umum; dikelola Kurator | Konten yang bisa diisi belakangan |
| **Form bug report** (F-11) | Pengguna melaporkan masalah dari dalam aplikasi | Sementara bisa lewat Google Form atau chat ke pengurus |
| **Manajemen peran lengkap** (F-12) | Admin menetapkan peran PJ-Matkul, Kurator, dan admin; satu pengguna boleh memegang beberapa peran | Penetapan PJ-Matkul sudah ada di Wajib; peran lain bisa diatur manual dulu |

### Nanti dulu

| Fitur | Catatan |
|---|---|
| PWA (F-13) | Web responsif sudah cukup untuk awal |
| Alur usulan konten dari pengguna (F-14) | Menambah antrean persetujuan yang belum dibutuhkan |
| Pencarian global (F-15) | Datanya masih sedikit |
| Bot pengumpul draf info beasiswa dan lomba (ide Yazka) | Baru berguna setelah katalog berjalan |
| Reset password mandiri | Cukup direset admin dulu untuk ±140 orang |
| Bot WhatsApp otomatis | Tidak direncanakan; rekap harian F-22 sengaja dikirim manual oleh petugas |

### Aturan Akun dan Alur Login

**Status akun:** Terdaftar (admin menambahkan NIM, nama, email IPB) → Password dikirim → Terverifikasi (login pertama berhasil dengan password awal). Admin juga bisa menonaktifkan akun.

**Alur**
1. **Halaman input email IPB.** Pengguna memasukkan email dan menekan submit. Format dan domain `@apps.ipb.ac.id` dicek di klien untuk umpan balik cepat, dan jumlah percobaan dibatasi.
2. **Validasi di server** (domain, batas percobaan, cek database). Bukan email IPB: ditolak dengan pesan untuk memakai email IPB resmi. Domain IPB tetapi tidak ada di database: "Akun tidak terdaftar di dalam sistem", disertai arahan menghubungi admin.
3. **Pengecekan status akun:**
   - Sudah terverifikasi: langsung ke halaman login.
   - Belum pernah dikirimi password: sistem membuat password awal acak dan unik, mengirimnya ke email IPB **satu kali**, berlaku 7 hari, lalu mengarahkan pengguna ke halaman login dengan info bahwa password sudah dikirim.
   - Password sudah pernah dikirim: tidak dikirim lagi. Tampil pesan "Password awal sudah dikirim pada [waktu], cek inbox atau folder spam. Bila tidak ada, hubungi admin."
4. **Halaman login (NIM dan password).** Percobaan gagal dibatasi.
5. **Verifikasi kredensial.** Salah: "password tidak cocok atau NIM tidak ditemukan". Benar: bila akun belum terverifikasi dan memakai password awal, statusnya menjadi **Terverifikasi**, lalu pengguna masuk ke halaman utama. Password awal yang lewat 7 hari ditolak, dan admin harus mereset.
6. **Ganti password wajib (modal).** Di halaman utama muncul modal yang menampilkan kriteria password. Selama belum diganti, server menolak semua akses data fitur, sehingga modal tidak bisa dilewati lewat jalur lain. Setelah berhasil, pengguna memakai seluruh fitur dan kembali ke tujuan awalnya (mis. tautan dari WA).

**Aturan password baru:** minimal 8 karakter; wajib kombinasi huruf besar, huruf kecil, angka, dan simbol; harus berbeda dari password awal.

**Reset oleh admin:** satu-satunya jalur kirim ulang. Admin menekan reset, sistem membuat password awal baru, mengirimnya ke email IPB, dan masa berlaku 7 hari dihitung ulang. Reset mandiri masuk "Nanti dulu".

**Batas percobaan**

| Aksi | Batas |
|---|---|
| Submit email | 3 kali per jam per email, 10 kali per jam per IP |
| Login gagal | 5 kali per 15 menit per kombinasi NIM + IP, lalu jeda bertahap |
| Kunci akun | Tidak mengunci permanen per NIM, supaya orang lain tidak bisa mengunci akun korban dengan sengaja |

**Keputusan dan batasan**
- Admin tidak mengetahui password mahasiswa: sistem yang membuatnya saat dikirim, dan hanya bentuk terenkripsinya yang tersimpan.
- Setiap mahasiswa punya tepat satu email IPB berformat `[nama akun]@apps.ipb.ac.id`.
- Pesan di langkah 2 membedakan "bukan email IPB" dan "tidak terdaftar", sehingga orang bisa menebak email yang terdaftar. Risiko ini diterima untuk kelompok tertutup ±140 orang dan diredam pembatasan percobaan.
- Email IPB harus sudah tercatat oleh admin dan dicocokkan di server. Orang yang mengetik email temannya tidak melihat password apa pun; ia hanya memicu satu email ke inbox pemilik.

### Alur Harian (Rekap WhatsApp)

1. **Komting/PJ menginput tugas** begitu info datang dari dosen, lewat form singkat di HP.
2. **Setiap pagi hari kuliah** (target sebelum 07.30), petugas rekap membuka StudentHub, menekan **Salin rekap WA**, dan menempelkannya di grup WhatsApp angkatan.
3. **Mahasiswa menekan tautan**, login (sesi dibuat tahan lama agar tidak login ulang tiap hari), melihat tugas, dan menandai yang sudah selesai.
4. **Pengingat email/Telegram** menyusul sesuai preferensi masing-masing.

> Pengiriman ke WhatsApp sengaja manual: tanpa bot WA, tidak melanggar ketentuan WhatsApp, dan biaya tetap Rp 0. Bila petugas lupa, pengingat email dan Telegram tetap berjalan.

## 6. Operasional Konten

Aplikasi yang bagus tapi kosong atau basi adalah risiko terbesar. Karena itu:

- **Penanggung jawab konten:** ditetapkan 2 kurator (utama dan cadangan) dari divisi lain di luar CoDev, untuk pengumuman, beasiswa, lomba, serta info akademik dan FAQ, dengan koordinasi Rafliza. Kurator memakai akun mahasiswa biasa dengan peran Kurator dan dilatih singkat.
- **Seed awal sebelum launch:** tugas harian yang sedang berjalan (Wajib). Bila fitur Bagus siap: minimal 10 pengumuman, 10 beasiswa, dan 10 lomba nyata.
- **Ritme pembaruan:** konten dicek dan diperbarui minimal **1 kali per minggu**.
- **Tugas harian:** diunggah oleh admin atau PJ-Matkul (komting/PJ mata kuliah) paling lambat 1 hari setelah tugas diberikan, lengkap dengan mata kuliah, deadline, dan tautan/lampiran.
- **Data mahasiswa (NIM, nama, email IPB):** sudah tersedia dan angkatan sudah menyetujui (dikonfirmasi PM, 4 Des 2026). Tetap berlaku: divalidasi formatnya sebelum 23 Desember, disimpan hanya di database (tidak di repository), dan hanya admin yang bisa melihat. Pengembangan memakai data fiktif.
- **PJ-Matkul per mata kuliah:** PJ-Matkul dan mata kuliah berganti tiap semester, dan PJ semester 2 baru diketahui menjelang atau di awal semester. Saat rilis, admin menginput tugas sementara; PJ-Matkul dilatih (10 menit) di minggu pertama memakai form input. Tiap awal semester, admin memperbarui daftar mata kuliah dan penetapan PJ-Matkul.
- **Petugas rekap WA:** jadwal piket bergilir (admin atau pengurus ber-role PJ-Matkul), dipublikasikan di grup pengurus. Satu petugas utama dan satu cadangan per minggu.
- **SOP admin, PJ-Matkul, dan kurator:** panduan singkat input konten, tugas, beasiswa dan lomba, serta rekap WA disiapkan di PR-4 (draf) dan PR-6 (final), oleh Rafliza.
- **Standar kualitas konten:** wajib mencantumkan sumber dan deadline yang jelas; kurator memverifikasi sumber sebelum publish; konten yang sudah lewat otomatis ditandai.

## 7. Metrik Keberhasilan

**Metrik utama: pengguna aktif mingguan.** Metrik lain adalah pendukung dan tidak menjadi patokan keputusan utama. Target awal dievaluasi pada minggu ke-4 setelah launch dan dapat disesuaikan:

| Metrik | Target |
|---|---|
| Akun terverifikasi (login pertama berhasil) | ≥ 70% dari ±140 mahasiswa (≈ 100 orang) dalam 2 minggu setelah launch |
| Password default sudah diganti | 100% akun yang pernah login |
| Tugas harian terunggah tepat waktu | ≥ 80% terunggah dalam 1 hari |
| Pengingat terkirim berhasil | ≥ 95% (email dan Telegram) |
| **Pengguna aktif mingguan (metrik utama)** | ≥ 40% dari roster (≈ 56 dari ±140); "aktif" = membuka StudentHub minimal sekali dalam 7 hari |
| Kunjungan dari tautan WA | Dipantau tanpa target awal; dipakai menilai apakah rekap harian efektif dibanding email dan Telegram |
| Kesegaran konten | Ada pembaruan minimal 1 kali per minggu |
| Item beasiswa/lomba aktif | ≥ 10 item tampil dengan deadline benar |
| Kepuasan (survei singkat) | ≥ 4 dari 5 |
| Bug kritis terbuka setelah launch | 0 |
| Biaya operasional | Rp 0 |

Pengukuran memakai catatan aktivitas harian di database (F-24, tanpa isi halaman) dan Vercel Analytics, ditambah survei singkat melalui grup angkatan.

## 8. Tim dan Tanggung Jawab

| Nama | Peran | Fokus |
|---|---|---|
| Rafliza | Kadiv / PM | Prioritas, koordinasi, konten, UAT, dokumentasi |
| Affan | Tech Lead | Arsitektur, standar kode, auth, review krusial |
| Azzam | Frontend Lead | Arsitektur frontend dan komponen inti |
| Rasya | Frontend (UI) | Halaman publik, responsivitas, polish |
| Fakhri | Frontend + integrasi | Integrasi API, SEO, performa |
| Irvan | Backend Lead | Skema DB, keamanan, role |
| Rafli | Backend + Admin Panel | Dashboard admin, panel kurator, alur PJ-Matkul |
| Yazka | DevOps + QA + Automation | CI/CD, monitoring, backup, tes e2e |

## 9. Jadwal dan Milestone

> **Jadwal di bagian ini sudah direvisi.** Tanggal meeting dan sprint yang berlaku, serta usulan target rilis baru, ada di [Kalender Review Meeting](../review-meetings.md).

Meeting rutin **Selasa dan Jumat**, dengan kickoff di hari Rabu.

| Tanggal | Milestone |
|---|---|
| Rab 23 Des 2026 | Kickoff, Sprint 1 dimulai |
| Jum 25 Des | Review PR-1 |
| Sel 29 Des | Review PR-2, retro Sprint 1 |
| Jum 1 Jan 2027 | Review PR-3 |
| Sel 5 Jan | Review PR-4, retro Sprint 2 |
| Jum 8 Jan | Review PR-5, code freeze fitur, mulai UAT, **checkpoint go/no-go #1** |
| Sen 11 Jan | PR-6 (release) selesai |
| **Sel 12 Jan 2027** | **Demo final dan rilis (target)** |
| Jum 15 Jan | Checkpoint go/no-go #2 (hanya jika #1 No-Go), rilis cadangan Sel 19 Jan |
| Jum 22 Jan | Checkpoint go/no-go #3 (hanya jika #2 No-Go), rilis cadangan Sel 26 Jan (batas akhir) |

**Sprint 1 (23-29 Des):** fondasi. **Sprint 2 (30 Des-5 Jan):** fitur inti. **Sprint 3 (6-12 Jan):** polish dan launch.

Target throughput: 2 PR per orang per sprint (total 48 PR).

### Checkpoint Go/No-Go

Prinsip: **lima fitur Wajib (bagian 5) menjadi syarat rilis.** Fitur "Bagus kalau ada" dikerjakan paralel tetapi **tidak menahan rilis**; yang belum selesai menyusul di sprint perawatan pertama. Fitur "Nanti dulu" dikerjakan setelah rilis. Bila fitur Wajib belum siap, yang bergeser adalah tanggal rilis (maksimal 26 Januari), bukan cakupannya.

Kriteria **Go** pada Jum 8 Jan:
1. Alur akun lulus UAT end-to-end: input email IPB → password awal diterima → login pertama (terverifikasi) → ganti password lewat modal → lihat tugas → tandai selesai.
2. Minimal 3 penguji (PJ-Matkul semester 1 atau relawan, karena PJ semester 2 belum ditetapkan) sudah mencoba input tugas dari HP dan bisa menyelesaikannya; admin bisa menginput semua tugas saat peluncuran.
3. Email dari domain `studenthub.web.id` (Brevo) terkirim ke alamat `@apps.ipb.ac.id` nyata dan masuk inbox (bukan spam), termasuk pengingat tugas.
4. Tautan "Tugas Hari Ini" dan rekap WA berfungsi, termasuk kembali ke halaman tujuan setelah login dan ganti password.
5. Pengukuran pengguna aktif mingguan sudah mencatat data.
6. Tidak ada bug kritis terbuka (data bocor, login gagal, email tidak terkirim, modal ganti password bisa dilewati).
7. Data mahasiswa sudah diimpor ke production dan backup terverifikasi.

Bila **No-Go**: rilis bergeser ke Sel 19 Jan dan dievaluasi lagi Jum 15 Jan; bila masih No-Go, rilis bergeser ke Sel 26 Jan dan dievaluasi Jum 22 Jan. Setelah 26 Jan tidak ada penggeseran otomatis: PM memutuskan bersama Tech Lead (rilis terbatas untuk fitur yang stabil atau geser lagi).

## 10. Rencana Peluncuran dan Adopsi

1. **UAT (6-9 Jan):** 10-15 penguji dari angkatan, bug dicatat sebagai GitHub Issues.
2. **Soft launch (12 Jan):** demo ke seluruh anggota dan pengurus angkatan.
3. **Pengumuman:** broadcast ke grup WA angkatan dengan link dan panduan singkat, lalu mulai rutinitas rekap harian WA pada hari rilis (petugas piket pekan pertama ditetapkan sebelum rilis).
4. **Minggu pertama:** pantau bug dan kumpulkan masukan melalui form bug report.
5. **Survei kepuasan:** dikirim sekitar 2 minggu setelah launch.

## 10A. Perawatan Pasca-Launch (CodeForge)

Aplikasi dirawat oleh tim CoDev yang sama melalui CodeForge. Ritme satu sprint per bulan sudah disepakati; detail lain dapat disesuaikan:

- **Ritme:** satu sprint perawatan (2 minggu) setiap bulan untuk bug, pembaruan dependensi, dan perbaikan kecil. Bug kritis (login, data, pengingat) ditangani dalam 48 jam.
- **Tinjauan mingguan:** setiap Jumat, PM melihat pengguna aktif mingguan, tugas terunggah tepat waktu, dan pengingat terkirim.
- **Aset atas nama organisasi:** akun Supabase, Vercel, GitHub organisasi, bot Telegram, domain, dan email pengirim (Brevo dengan domain, Gmail organisasi sebagai cadangan) memakai akun organisasi dengan minimal dua pemilik (Kadiv dan Tech Lead), bukan akun pribadi. Kuota kirim email (Brevo dan Gmail) dipantau rutin.
- **Runbook CodeForge** (Yazka, PR-6): update dependensi, cek batas free tier tiap bulan, rotasi secret, pemulihan backup, onboarding komting baru, dan reset password massal.
- **Rotasi:** tiap awal semester, daftar mata kuliah, PJ-Matkul, kurator, petugas rekap, dan roster diperbarui (PJ-Matkul berganti tiap semester).
- **Serah terima ke pengurus berikutnya:** checklist akun, dokumentasi, daftar PJ-Matkul, dan jadwal perawatan, agar pengetahuan tidak bergantung pada satu orang.

## 11. Risiko, Asumsi, dan Pertanyaan Terbuka

### Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Konten tidak diperbarui | Pengguna meninggalkan aplikasi | Kurator tetap (utama dan cadangan), ritme mingguan, ide bot draf pasca-launch |
| Adopsi rendah | Produk tidak terpakai, metrik utama (pengguna aktif mingguan) tidak tercapai | Tautan "Tugas Hari Ini" di grup WA tiap pagi (F-22), sesi login tahan lama, UX mobile, pantau sumber kunjungan (F-24) |
| Pengingat email/Telegram jarang dibaca | Mahasiswa tetap terlewat tugas | Rekap WA harian sebagai pendorong; bandingkan kunjungan per sumber dan tinjau saluran bila rendah |
| Komting/PJ tidak konsisten menginput | Daftar tugas tidak lengkap, pengingat tidak berguna | Form input kurang dari 30 detik, pelatihan singkat, PJ-Matkul cadangan per mata kuliah, pantau metrik "tugas terunggah tepat waktu" |
| PJ-Matkul semester 2 belum diketahui saat rilis | Tugas tidak terinput di minggu pertama | Admin menginput sementara, PJ dilatih di minggu pertama, daftar mata kuliah semester 2 dikumpulkan sebelum rilis |
| Kurator tidak aktif atau salah publikasi | Katalog dan info akademik basi atau keliru | Dua kurator dari divisi lain dengan SOP singkat dan pelatihan, koordinator Rafliza, tinjau mingguan, sumber wajib diisi, deadline yang lewat otomatis ditandai |
| Petugas rekap WA tidak konsisten | Kebiasaan buka aplikasi tidak terbentuk | Jadwal piket dengan petugas cadangan; pengingat email/Telegram tetap berjalan |
| Keterlambatan karena libur akhir tahun | Jadwal bergeser | Tugas async, checkpoint go/no-go, rilis boleh mundur maksimal 2 minggu |
| Skill anggota berbeda-beda | Kualitas tidak merata | Review silang, PR kecil, sesi sharing |
| Batas free tier berubah | Layanan terbatas | Cek ulang kebijakan sebelum launch, dokumentasi opsi migrasi |
| Regenerasi pengurus | Pengetahuan hilang | Dokumentasi arsitektur dan runbook CodeForge |
| Password awal dikirim lewat email | Bisa disalahgunakan bila inbox dibaca orang lain | Password acak dan unik, disimpan hanya sebagai hash, berlaku 7 hari, dikirim sekali, wajib diganti pada login pertama, admin bisa mereset |
| Email password tidak diterima dan tidak ada kirim ulang mandiri | Mahasiswa tidak bisa masuk dan beban admin naik | Pesan jelas ("cek spam, hubungi admin"), tombol reset admin, SOP respons admin, petugas admin yang jelas |
| Kuota email terlampaui atau email masuk spam | Email password dan pengingat gagal; pengiriman bisa diblokir sampai 24 jam | Utama: Brevo dengan domain `studenthub.web.id` (batas 300 email/hari, SPF/DKIM terverifikasi), satu email gabungan per pengguna per hari, uji kirim ke `@apps.ipb.ac.id` sebelum 23 Des, pantau kuota harian. Cadangan: Gmail akun organisasi (500 pesan/24 jam, antre dengan jeda) |
| Akun Gmail organisasi hanya dipegang satu orang | Akses hilang bila orang itu tidak bisa dihubungi (verifikasi 2 langkah, pemulihan) | Dua pemilik (Kadiv dan Tech Lead), data pemulihan atas nama organisasi, credential hanya di variabel lingkungan dan tidak pernah di repo publik atau chat |
| Data mahasiswa tidak lengkap atau salah | Mahasiswa tidak bisa aktivasi | Kumpulkan dan validasi data sebelum kickoff; admin bisa memperbaiki data dan reset akun |
| Cakupan bertambah (login, tugas, PJ-Matkul, rekap WA, pengukuran, Telegram) | Target 12 Jan terancam | Fitur Wajib dijaga; fitur Bagus kalau ada tidak menahan rilis dan bisa menyusul di sprint perawatan pertama; bila Wajib belum siap, tanggal rilis bergeser lewat go/no-go (maksimal 26 Jan) |
| Tugas tidak diunggah tepat waktu | Pengingat tidak berguna | Tetapkan pengunggah per mata kuliah dan SOP singkat |

### Asumsi
- PRD dan perencanaan dianggap sudah matang saat kickoff.
- Jumlah pengguna sekitar 140 orang, dengan trafik rendah.
- Data mahasiswa TEK 63 (NIM, nama, email IPB) sudah tersedia dan angkatan sudah menyetujui penggunaannya (dikonfirmasi PM, 4 Des 2026).
- Setiap mahasiswa punya tepat satu email IPB berformat `[nama akun]@apps.ipb.ac.id`, dan datanya (NIM, nama, email) sudah ada di admin.
- Akun Gmail organisasi (cadangan) sudah dibuat dan credential-nya dipegang PM; pengirim utama Brevo memakai domain `studenthub.web.id` dengan SPF/DKIM terverifikasi sebelum 23 Desember; verifikasi 2 langkah dan app password aktif sebelum 23 Desember, dan pemilik kedua serta data pemulihan ditetapkan.
- Persetujuan prodi/himpunan untuk kanal resmi sudah diperoleh, dan domain `studenthub.web.id` tersedia.
- Komting/PJ tiap mata kuliah bersedia menginput tugas, dan ada pengurus yang bersedia piket rekap WA.
- Ada minimal dua mahasiswa yang bersedia menjadi kurator beasiswa dan lomba (utama dan cadangan).
- Mahasiswa paling aktif di WhatsApp; email IPB dan Telegram bukan saluran utama mereka, sehingga rekap WA (F-22) menjadi pendorong kunjungan.
- Admin konten tersedia dan bersedia memperbarui konten rutin.

### Pertanyaan terbuka
1. Siapa PJ-Matkul semester 2 dan apa daftar mata kuliah semester 2? (belum diketahui; dikumpulkan sebelum atau di awal semester). Siapa petugas rekap WA (utama dan cadangan) untuk minggu pertama?
2. Siapa 2 kurator dari divisi lain (nama dan kontak) dan dari mana sumber info mereka?

Sudah diputuskan (11 Des 2026): rekap WA dikelompokkan per tanggal; pengirim email utama Brevo dengan domain dan Gmail cadangan; tandai selesai di Telegram lewat `/selesai`; pemilik kedua akun Gmail, data pemulihan, dan pengelola DNS ditangani PM dan tidak dicatat di dokumen ini.
