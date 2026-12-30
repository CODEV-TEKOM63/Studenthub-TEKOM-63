# Copy Bahasa Indonesia

Teks yang tampil ke pengguna untuk alur Wajib. UAT membandingkan layar dengan teks di sini, dan `S2-RFZ-1` memindahkannya ke `src/lib/copy/id.ts` dengan kunci yang sama.

- **Sumber `REQ-xx`:** teks wajib dari [requirements](requirements.md). Mengubahnya berarti mengubah requirements lewat PR.
- **Sumber `usulan`:** requirements tidak menetapkan teksnya. Tetap usulan sampai PM menyetujuinya.
- **Sapaan:** "Anda", bukan "kamu". Halaman 403 yang sekarang masih memakai "Kamu" dan perlu disesuaikan.
- **Isian:** bagian dalam `[...]` diganti nilai sebenarnya. `[waktu tersisa]` dibulatkan ke atas ke menit ("12 menit"); di bawah satu menit ditulis "kurang dari 1 menit". `[waktu]` ditulis "20 Januari 2027 pukul 09.15 WIB".

Pesan tidak boleh memuat password, email orang lain, atau detail error teknis.

## Aktivasi

| Kunci | Teks | Sumber |
|---|---|---|
| `activate.domain` | Gunakan email IPB resmi Anda (@apps.ipb.ac.id) | REQ-02 |
| `activate.notRegistered` | Akun tidak terdaftar di dalam sistem. Hubungi admin untuk didaftarkan | REQ-02 |
| `activate.alreadyActive` | Akun Anda sudah aktif, silakan login | REQ-02 |
| `activate.sent` | Password awal telah dikirim ke email IPB Anda. Cek inbox atau folder spam | REQ-02 |
| `activate.alreadySent` | Password awal sudah dikirim pada [waktu]. Cek inbox atau folder spam. Bila tidak ada, hubungi admin | REQ-02 |
| `activate.emailFailed` | Gagal mengirim email. Coba lagi beberapa saat lagi | REQ-02 |

## Login dan rate limit

| Kunci | Teks | Sumber |
|---|---|---|
| `login.invalid` | NIM atau password tidak cocok | REQ-04 |
| `login.nimFormat` | NIM harus terdiri dari 1 huruf dan 10 digit | usulan |
| `login.expired` | Password awal Anda sudah kedaluwarsa. Hubungi admin untuk reset | REQ-04 |
| `account.disabled` | Akun Anda dinonaktifkan. Hubungi admin | REQ-04 |
| `rate.email` | Terlalu banyak percobaan. Coba lagi dalam [waktu tersisa] | REQ-03 |
| `rate.device` | Terlalu banyak percobaan dari perangkat ini. Coba lagi dalam [waktu tersisa] | REQ-03 |
| `rate.login` | Terlalu banyak percobaan login gagal. Coba lagi dalam [waktu tersisa] | REQ-05 |

`login.invalid` dipakai untuk NIM yang tidak ada **dan** password yang salah. Jangan dibedakan, karena perbedaannya membocorkan NIM mana yang terdaftar.

## Ganti password

| Kunci | Teks | Sumber |
|---|---|---|
| `password.title` | Ganti password awal Anda | usulan |
| `password.intro` | Demi keamanan akun, buat password baru sebelum melanjutkan. | usulan |
| `password.length` | Password minimal 8 karakter | usulan |
| `password.upper` | Password harus memuat minimal satu huruf besar | usulan |
| `password.lower` | Password harus memuat minimal satu huruf kecil | usulan |
| `password.number` | Password harus memuat minimal satu angka | usulan |
| `password.symbol` | Password harus memuat minimal satu simbol | usulan |
| `password.same` | Password baru harus berbeda dari password awal | usulan |
| `password.confirm` | Konfirmasi password tidak sama | usulan |
| `password.saved` | Password berhasil diganti | usulan |

## Tugas dan preferensi

| Kunci | Teks | Sumber |
|---|---|---|
| `task.saved` | Tugas berhasil disimpan | usulan |
| `task.pastDeadline` | Deadline ini sudah terlewati. Tetap simpan tugas? | usulan |
| `task.noAccess` | Anda tidak memiliki akses untuk mata kuliah ini | REQ-12 |
| `task.moveDenied` | Anda tidak memiliki akses untuk memindahkan tugas ke mata kuliah ini | REQ-13 |
| `course.pjDuplicate` | Mahasiswa ini sudah menjadi PJ-Matkul untuk mata kuliah tersebut | REQ-11 |
| `today.empty` | Tidak ada tugas dalam 7 hari ke depan | REQ-18 |
| `digest.empty` | Tidak ada tugas dalam 3 hari ke depan | REQ-21 |
| `prefs.saved` | Preferensi disimpan | usulan |
| `prefs.allOff` | Anda tidak akan menerima pengingat apa pun | REQ-27 |

## Admin

| Kunci | Teks | Sumber |
|---|---|---|
| `admin.resetDone` | Reset password berhasil untuk [NIM]. Status diubah ke Password Terkirim (berlaku 7 hari). | usulan |
| `admin.resetEmailFailed` | Email gagal dikirim. Password lama [NIM] sudah tidak berlaku. Ulangi reset password. | usulan |
| `admin.resetDisabled` | Reset password ditolak untuk akun berstatus Nonaktif. Aktifkan kembali akun terlebih dulu sebelum melakukan reset password. | usulan |
| `admin.disabled` | Akun [NIM] berhasil dinonaktifkan. | usulan |
| `admin.enabled` | Akun [NIM] berhasil diaktifkan kembali. | usulan |
| `admin.importDone` | Impor CSV selesai: [N] berhasil didaftarkan, [M] gagal validasi. | usulan |

Teks admin ini sama dengan UI roster yang sudah ada, kecuali `admin.resetEmailFailed` yang belum dibuat.

## Aturan email

- Sapaan "Hai [Nama],", lalu "Anda" di seluruh isi.
- Satu ajakan utama per email, dengan alamat lengkap.
- Subject tidak memuat password, NIM, atau judul tugas. Isi tidak memuat NIM.
- Password hanya ada di isi email password awal dan reset. Tautannya hanya ke `/login`, tanpa password, token, atau NIM di URL (REQ-09).

## Email password awal

Status: usulan.

```text
Subject: [StudentHub] Password awal akun Anda

Hai [Nama],

Akun StudentHub Anda sudah siap. Password awal Anda:

[password]

Masuk ke StudentHub:
https://studenthub.web.id/login

Gunakan NIM Anda dan password di atas, lalu buat password baru saat diminta.

Password ini berlaku 7 hari, sampai [waktu].
Jangan bagikan password ini kepada siapa pun, termasuk admin.

Jika Anda tidak meminta aktivasi akun, abaikan email ini dan beri tahu admin.
```

## Email reset password

Status: usulan.

```text
Subject: [StudentHub] Password Anda telah direset

Hai [Nama],

Admin telah mereset password akun StudentHub Anda. Password lama tidak berlaku lagi. Password awal baru Anda:

[password]

Masuk ke StudentHub:
https://studenthub.web.id/login

Gunakan NIM Anda dan password di atas, lalu buat password baru saat diminta.

Password ini berlaku 7 hari, sampai [waktu].
Jangan bagikan password ini kepada siapa pun, termasuk admin.

Jika Anda tidak meminta reset password, segera beri tahu admin.
```

## Email pengingat

Teks dari REQ-24. Urutan "Hari ini" lalu "Besok" sudah disetujui PM. Kelompok tanpa tugas tidak ditampilkan.

```text
Subject: [StudentHub] Pengingat Tugas - 20 Januari 2027

Hai [Nama],

Anda memiliki 2 tugas yang akan jatuh tempo:

Hari ini:
• Algoritma Uji - Kuis Rekursi, deadline 20 Januari 2027 23.59

Besok:
• Basis Data Uji - Laporan Normalisasi, deadline 21 Januari 2027 12.00

Lihat dan tandai selesai: https://studenthub.web.id/today?src=email

Anda menerima email ini karena pengingat email Anda aktif.
Ubah preferensi: https://studenthub.web.id/settings/notifications
```
