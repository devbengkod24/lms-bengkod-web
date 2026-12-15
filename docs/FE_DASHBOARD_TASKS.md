# Rencana kerja FE untuk lima peran dashboard

**Usulan untuk PL dan tim · 16 Desember 2026 · acuan development `5d80c49`.** Gunakan bersama [panduan tim FE dan AI](./FE_TEAM_AI_GUIDE.md). Kode A1 sampai N7 adalah penanda paket kerja lokal. Belum ada penugasan atau issue GitHub yang dibuat.

## Apa yang masih perlu dikerjakan?

Ada **78 file `page.tsx`** di `app/(dashboard)/dashboard/`. Sebanyak 66 berada di `[user]` dan 12 di `student`. Satu file dihitung sekali meski digunakan beberapa peran atau banyak ID. Halaman publik, autentikasi, modal dan tab tanpa route sendiri tidak termasuk.

- **11 file acuan** dikeluarkan dari antrean utama atas dasar progres admin yang disampaikan PL. Rinciannya Dashboard (1), Kelas (6), Kategori Kelas (3), Absensi (1). Kelas mencakup daftar, detail bersama, serta tambah dan edit Free/Premium. Pertahankan desain detail Free sesuai keputusan sebelumnya.
- **67 file tersisa untuk ditinjau** termasuk satu redirect kursus dan dua route yang perlu dikonfirmasi penggunaannya. Sebagian halaman mungkin sudah sesuai. Tetapkan hasil audit per halaman sebagai pertahankan, refactor, redesign, atau perbaikan bug.
- **Alur bersama tetap butuh pengujian.** Dashboard, Kelas, dan Absensi dosen/asisten memakai sebagian file acuan. Hasil admin tidak membuktikan tampilan peran lain sudah selesai.

### Sisa admin berdasarkan menu

| Tujuan sidebar di luar empat modul acuan | File route | PIC |
| --- | ---: | --- |
| Pengguna Dosen, Asisten, Mahasiswa | 6 | Aisha |
| Pertanyaan, Feedback, Event | 7 | Aisha |
| Token | 1 | Aisha |
| Kategori Learning Path | 3 | Nafi |
| Learning Path | 6 | Nafi |
| Kursus | 9 | Nafi |
| **10 tujuan menu** | **32** | |

Di luar angka 32, tinjau juga Template (4) dari halaman Kursus, Profil (1) dan Notifikasi (1). Itu menghasilkan **38 file kandidat admin** termasuk redirect `kursus/[id]`. Periksa terpisah apakah `kelas/tambah` lama dan `pilih-periode` masih dipakai. Jangan hapus route hanya karena tidak terlihat di sidebar.

### Cakupan lima peran

| Peran | Alur yang diperiksa |
| --- | --- |
| Admin | Sepuluh tujuan di atas, tautan Template dan halaman akun. Uji regresi empat modul acuan bila menyentuh komponen bersama. |
| Superadmin | Uji ulang fitur admin yang juga tersedia di menu superadmin. Tambahan khusus menu ini adalah Pengguna Admin (2), Aset Gambar (2), dan Log Aktivitas (1). Kategori Kelas tidak tercantum di sidebar superadmin. |
| Dosen | Dashboard, daftar dan detail kelas, sesi, tugas, kuis, penilaian, absensi, akun. Periksa izin tiap tindakan. |
| Asisten | Dashboard, kelas dari menu dinamis, detail dan kegiatan yang diizinkan, absensi, akun. Jangan menyamakan wewenang dengan dosen. |
| Mahasiswa | Dashboard, riwayat dan detail kelas, tugas, Learning Path, pendaftaran, sertifikat, profil dan notifikasi. |

Sumber pemetaan adalah [konfigurasi navigasi](../features/shared/dashboard-navigation/config/index.ts), [pemetaan role](../app/lib/getRolePath.ts), [middleware](../middleware.ts) dan route di lampiran. `lecture` dipetakan ke `dosen`, `assistant` ke `asisten`, dan mahasiswa memakai `student`. Verifikasi izin lewat akun uji serta API. Keberadaan file atau menu saja tidak membuktikan izin.

## Pembagian yang disarankan

Mulai dari baris pertama tiap PIC secara paralel. Satu paket dapat dipecah menjadi beberapa PR per alur. Jumlah file membantu melacak cakupan, bukan untuk menyamakan bobot kerja. Nafi memegang lebih sedikit file karena editor materi, preview dan pengurutan section saling bergantung.

### Aisha · Pengguna, konten dan administrasi · 25 file

| Paket | File | Pekerjaan dan bukti penerimaan |
| --- | ---: | --- |
| A1 | 8 | Mulai dari daftar dan tambah Dosen. Setelah pola stabil, lanjutkan Asisten, Mahasiswa, lalu Admin khusus superadmin. Uji pencarian, validasi, dan larangan akses lintas peran. |
| A2 | 7 | Pertanyaan, Feedback, Event. Pisahkan PR per modul. Bandingkan nilai awal edit dan payload, terutama tanggal Event. |
| A3 | 4 | Token, Log Aktivitas, Aset Gambar. Gunakan data uji tersamarkan. Cek akses superadmin dan kegagalan unggah. |
| A4 | 2 | Profil dan Notifikasi dinamis. Pastikan identitas dan navigasi sesuai role yang sedang masuk. |
| A5 | 4 | Template, builder baru dan edit, preview. Koordinasikan tautan masuk dari Kursus dengan Nafi. Pastikan hasil simpan dapat dibuka kembali tanpa kehilangan isi. |

### Nafi · Kurikulum dan editor kursus · 18 file

| Paket | File | Pekerjaan dan bukti penerimaan |
| --- | ---: | --- |
| F1 | 3 | Kategori Learning Path. Gunakan Kategori Kelas sebagai pembanding visual. Uji ID edit, validasi, batal, dan kembali ke daftar dengan role yang sama. |
| F2 | 6 | Learning Path dan itemnya. Cek relasi item ke jalur yang benar, tambah, edit, serta urutan sebelum dan sesudah simpan. |
| F3 | 3 | Daftar, tambah, edit Kursus. Pastikan data gambar dan nilai form tetap sesuai API. Cek tujuan tautan Template bersama Aisha. |
| F4 | 4 | Redirect detail, daftar section, detail dan tambah materi. Pertahankan parameter role dan ID. Redirect cukup diuji tanpa membuat UI tambahan. |
| F5 | 2 | Form builder dan preview materi. Uji buka → edit → simpan → buka ulang menggunakan data uji. Periksa isi, gambar, dan hasil preview. |

### Naia · Mahasiswa dan kegiatan belajar · 24 file

| Paket | File | Pekerjaan dan bukti penerimaan |
| --- | ---: | --- |
| N1 | 1 | Audit dashboard mahasiswa. Catat bagian yang sudah sesuai dan cek navigasi kelas aktif serta kondisi tanpa kelas. |
| N2 | 6 | Learning Path mahasiswa, pendaftaran, sertifikat. Uji daftar dan detail, status pendaftaran, serta kepemilikan sertifikat dengan akun uji. |
| N3 | 3 | Riwayat kelas, detail classroom dan tugas mahasiswa. Pastikan ID kelas, tugas, status pengumpulan dan lampiran tetap benar. |
| N4 | 2 | Profil dan Notifikasi mahasiswa. Bandingkan perilaku dengan A4 tanpa menyalin kode peran admin. |
| N5 | 4 | Sesi, tambah dan edit tugas, preview. Periksa hak dosen dan asisten secara terpisah dengan dua akun uji. |
| N6 | 6 | Assignment, kuis, pemberian nilai dan penilaian. Uji ID submission, batas nilai dan akses ditolak pada data uji terisolasi. |
| N7 | 2 | Telusuri pemanggil `kelas/tambah` lama dan `pilih-periode`. Laporkan role, jalur masuk dan penggunaan aktual ke PL sebelum mengubah kode. |

**Lintas paket tanpa menambah jumlah file.** Naia memeriksa Dashboard, Kelas, dan Absensi dosen/asisten di route bersama. PL menjaga empat modul acuan admin, mengonfirmasi N7 serta mengoordinasikan perubahan pada navigasi, UI bersama dan helper API. Laporkan konflik kepemilikan sebelum menyentuh file yang sama.

## Tiga tugas pertama untuk dibagikan

| PIC | Branch usulan | Lingkup PR pertama | Reviewer usulan |
| --- | --- | --- | --- |
| Aisha | `refactor/pengguna-dosen` | A1 hanya daftar dan tambah Dosen. Bandingkan alur admin dan superadmin. | Nafi |
| Nafi | `refactor/kategori-learning-path` | F1 daftar, tambah dan edit. Gunakan data kategori asli dari API. | Naia |
| Naia | `refactor/student-dashboard` | N1 audit dashboard mahasiswa. Jika sudah sesuai, laporkan hasil dan lanjut ke N2 tanpa membuat PR kosong. | Aisha |

**Instruksi untuk masing-masing PIC dan AI**

1. Baca `AGENTS.md` dan prompt bagian 2 panduan FE. Lampirkan baris paket, route, dan kriteria penerimaan milikmu. Mulai dari `origin/development` terbaru.
2. Dokumentasikan kondisi awal, akses setiap role, request API dan komponen yang sudah bisa dipakai. Untuk tugas pertama, refactor hanya jika perlu. Pertahankan tampilan, fungsi, sidebar dan navbar.
3. Setelah kesetaraan teruji, gunakan tiket desain terpisah dengan frame atau screenshot dari PL. Pertahankan data API asli dan uji memuat, kosong, gagal, serta terisi. Jangan menulis ke data produksi.
4. Ikuti checklist review di panduan FE. Laporkan paket, halaman selesai, bukti uji, kendala, dan tautan PR. Jika pekerjaan editor atau penilaian melampaui estimasi, pecah paket sebelum mengambil modul berikutnya.

## Lampiran · Daftar route untuk PIC

Setiap baris di bawah menunjuk ke satu file relatif terhadap `app/(dashboard)/dashboard/`. Kode PL menunjukkan acuan dan tanggung jawab regresi. Gunakan daftar ini saat membuat tiket agar satu route tidak ditugaskan dua kali.

| Paket | Berkas halaman |
| --- | --- |
| F1 | `[user]/kategori-learning-path/page.tsx` |
| F1 | `[user]/kategori-learning-path/[id-kategori]/edit/page.tsx` |
| F1 | `[user]/kategori-learning-path/tambah/page.tsx` |
| F2 | `[user]/learning-path/page.tsx` |
| F2 | `[user]/learning-path/[id]/page.tsx` |
| F2 | `[user]/learning-path/[id]/[learningItemId]/edit/page.tsx` |
| F2 | `[user]/learning-path/[id]/edit/page.tsx` |
| F2 | `[user]/learning-path/[id]/tambah/page.tsx` |
| F2 | `[user]/learning-path/tambah/page.tsx` |
| F3 | `[user]/kursus/page.tsx` |
| F3 | `[user]/kursus/[id]/edit/page.tsx` |
| F3 | `[user]/kursus/tambah/page.tsx` |
| F4 | `[user]/kursus/[id]/page.tsx` |
| F4 | `[user]/kursus/[id]/section/page.tsx` |
| F4 | `[user]/kursus/[id]/section/[sectionId]/page.tsx` |
| F4 | `[user]/kursus/[id]/section/[sectionId]/tambah/page.tsx` |
| F5 | `[user]/kursus/[id]/section/[sectionId]/sub/form-builder/page.tsx` |
| F5 | `[user]/kursus/[id]/section/[sectionId]/sub/preview/page.tsx` |
| N1 | `student/page.tsx` |
| N2 | `student/enroll/page.tsx` |
| N2 | `student/enroll/[id-path]/page.tsx` |
| N2 | `student/learning-path/page.tsx` |
| N2 | `student/learning-path/[id]/page.tsx` |
| N2 | `student/sertifikat/page.tsx` |
| N2 | `student/sertifikat/[id]/page.tsx` |
| N3 | `student/classroom/[id-classroom]/page.tsx` |
| N3 | `student/classroom/[id-classroom]/assignment/[id-assignment]/page.tsx` |
| N3 | `student/kelas/page.tsx` |
| N4 | `student/notification/page.tsx` |
| N4 | `student/profile/page.tsx` |
| N5 | `[user]/kelas/[detail]/[sesi]/page.tsx` |
| N5 | `[user]/kelas/[detail]/edit-tugas/page.tsx` |
| N5 | `[user]/kelas/[detail]/tambah-tugas/page.tsx` |
| N5 | `[user]/kelas/[detail]/tugas/preview/page.tsx` |
| N6 | `[user]/kelas/[detail]/assignment/[assignmentId]/page.tsx` |
| N6 | `[user]/kelas/[detail]/assignment/[assignmentId]/grade/[submissionId]/page.tsx` |
| N6 | `[user]/kelas/[detail]/penilaian/page.tsx` |
| N6 | `[user]/kelas/[detail]/penilaian/[submissionId]/page.tsx` |
| N6 | `[user]/kelas/[detail]/quiz/[assignmentId]/page.tsx` |
| N6 | `[user]/kelas/[detail]/quiz/[assignmentId]/grade/[submissionId]/page.tsx` |
| N7 | `[user]/kelas/tambah/page.tsx` |
| N7 | `[user]/pilih-periode/page.tsx` |
| A1 | `[user]/pengguna/admin/page.tsx` |
| A1 | `[user]/pengguna/admin/tambah/page.tsx` |
| A1 | `[user]/pengguna/asisten/page.tsx` |
| A1 | `[user]/pengguna/asisten/tambah/page.tsx` |
| A1 | `[user]/pengguna/dosen/page.tsx` |
| A1 | `[user]/pengguna/dosen/tambah/page.tsx` |
| A1 | `[user]/pengguna/mahasiswa/page.tsx` |
| A1 | `[user]/pengguna/mahasiswa/tambah/page.tsx` |
| A2 | `[user]/event/page.tsx` |
| A2 | `[user]/event/[id-event]/edit/page.tsx` |
| A2 | `[user]/event/tambah/page.tsx` |
| A2 | `[user]/feedback/page.tsx` |
| A2 | `[user]/feedback/[id]/edit/page.tsx` |
| A2 | `[user]/feedback/tambah/page.tsx` |
| A2 | `[user]/pertanyaan/page.tsx` |
| A3 | `[user]/aset-gambar/page.tsx` |
| A3 | `[user]/aset-gambar/tambah/page.tsx` |
| A3 | `[user]/log-aktivitas/page.tsx` |
| A3 | `[user]/token/page.tsx` |
| A4 | `[user]/notification/page.tsx` |
| A4 | `[user]/profile/page.tsx` |
| A5 | `[user]/template/page.tsx` |
| A5 | `[user]/template/builder/page.tsx` |
| A5 | `[user]/template/builder/[id]/page.tsx` |
| A5 | `[user]/template/preview/[id]/page.tsx` |
| PL | `[user]/page.tsx` |
| PL | `[user]/absensi/page.tsx` |
| PL | `[user]/kategori-kelas/page.tsx` |
| PL | `[user]/kategori-kelas/[id-kategori]/edit/page.tsx` |
| PL | `[user]/kategori-kelas/tambah/page.tsx` |
| PL | `[user]/kelas/page.tsx` |
| PL | `[user]/kelas/[detail]/page.tsx` |
| PL | `[user]/kelas/[detail]/edit/free/page.tsx` |
| PL | `[user]/kelas/[detail]/edit/premium/page.tsx` |
| PL | `[user]/kelas/tambah/free/page.tsx` |
| PL | `[user]/kelas/tambah/premium/page.tsx` |
