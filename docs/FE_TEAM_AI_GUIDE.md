# Panduan kerja tim frontend LMS Bengkel Koding

Gunakan panduan ini saat membagi tiket, memberi konteks ke AI, dan meninjau PR. Tujuannya agar halaman yang dikerjakan orang berbeda tetap konsisten dan alur pengguna tetap berfungsi.

**Mulai di sini.** PL mengisi kartu tugas di bagian 1. PIC membuka repo web pada branch kerja, lalu menyalin prompt di bagian 2 beserta kartu yang sudah diisi. Reviewer menggunakan bagian 5. Jika AI tidak dapat membuka repo, lampirkan panduan, kartu tugas, dan berkas acuan yang relevan tanpa data sensitif.

## 1. Bagikan satu alur pengguna ke satu PIC

Usahakan satu PIC memegang halaman terkait, integrasi API, dan pengujiannya. Sebelum mulai, sepakati siapa yang boleh mengubah berkas bersama agar dua PR tidak mengerjakan komponen yang sama.

Lihat [rencana kerja dashboard Naia, Aisha, dan Nafi](./FE_DASHBOARD_TASKS.md) untuk daftar halaman, usulan PIC, dan tugas pertama. Tabel berikut hanya contoh cara mengisi kartu tugas.

### Contoh pembagian untuk tiga anggota

Contoh ini mengikuti menu yang ada di repo. PL dapat mengganti modul, PIC, dan urutan sesuai backlog. Setiap baris memakai route yang sudah ada di `app/(dashboard)/dashboard/[user]/`.

| PIC | Modul dan peran | Lingkup halaman | Uji yang membedakan modul |
| --- | --- | --- | --- |
| FE A | Kategori Learning Path · admin dan superadmin | `kategori-learning-path/` · daftar, tambah, edit | Edit memuat kategori sesuai ID. Kembali ke daftar tetap pada peran yang benar. |
| FE B | Event · admin dan superadmin | `event/` · daftar, tambah, edit | Bandingkan nilai tanggal dan waktu pada form edit dengan respons API dan payload yang dikirim. |
| FE C | Aset Gambar · superadmin | `aset-gambar/` · daftar dan tambah | Periksa pratinjau, unggah memakai berkas uji, dan penanganan unggah gagal. Jangan perluas akses admin. |

Untuk ketiga modul, cek juga siapa saja yang memakai route dinamis tadi. Menu membantu menemukan halaman, sedangkan hak akses harus diperiksa di middleware dan API. Pembagian ini tidak memberikan izin mengubah role lain.

### Kartu tugas yang bisa disalin ke issue

```md
## [ID tiket] Nama tugas
- PIC dan reviewer —
- Tujuan pengguna —
- Tahap — analisis / refactor / redesign / perbaikan bug
- Peran yang berubah dan peran yang harus tetap sama —
- URL dan berkas yang boleh diubah —
- Di luar lingkup —
- Acuan visual — tautan atau nama frame FigCraft dan screenshot bila perlu
- API dan dependensi — endpoint, parameter, akses, tiket BE atau PR terkait
- Branch dan target PR —
- Kriteria penerimaan —
  - [ ] Saat ... pengguna melakukan ... hasilnya ...
  - [ ] Saat data kosong atau request gagal ...
  - [ ] Alur lama ... masih berfungsi untuk peran ...
- Bukti yang diminta — perintah uji, skenario, screenshot, batasan
```

**Contoh kriteria yang bisa diuji** untuk FE A pada tahap refactor

- Saat admin membuka edit dari baris kedua, judul dan nilai awal cocok dengan data kategori yang dipilih. Membatalkan tidak mengirim perubahan.
- Saat superadmin menyimpan perubahan valid dengan data uji, metode, URL, ID, dan nama field sama dengan sebelum refactor. Navigasi kembali tetap di area superadmin.
- Pada ukuran layar dan data yang sama, tampilan daftar, urutan kolom, aksi, dan pesan validasi tetap seperti sebelum refactor.

## 2. Prompt untuk AI setiap anggota

Salin blok ini ke sesi baru dan tempel kartu tugas di bawahnya. Jika menggunakan alat yang tidak otomatis membaca instruksi repo, minta alat itu membuka berkas secara eksplisit.

```text
Kerjakan kartu tugas FE LMS Bengkel Koding di bawah ini. Gunakan Bahasa Indonesia.
Baca AGENTS.md di root repo web, docs/FE_TEAM_AI_GUIDE.md dan
docs/FEATURES_BASED_COMPONENTS.md. Jika tersedia, baca juga
docs/DESIGN_SYSTEM_AND_STANDARDS.md dan docs/GITHUB_BRANCH_POLICY.md.
Jika panduan ini dilampirkan di chat, gunakan salinan tersebut.

1. Periksa branch, status Git, route, peran, komponen, helper API, dan tes yang relevan.
   Ringkas alur saat ini, file yang akan disentuh, dan perilaku yang harus dipertahankan.
   Rencanakan satu PR per alur dengan target maksimal 25 file. Jika perkiraan melebihi
   25 file, usulkan pemecahan mengikuti aturan ukuran dan cakupan PR di bagian 3.
2. Ikuti tahap pada kartu. Untuk analisis, berhenti setelah laporan.
   Untuk implementasi, lanjutkan sesuai lingkup. Pertahankan perubahan lokal orang lain.
   Jika kontrak API, hak akses, atau kepemilikan file bersama belum jelas dan menentukan
   hasil, jelaskan temuan dan tanyakan bagian itu kepada PIC.
3. Pakai data API asli dan komponen yang tersedia. Jangan mengarang field, endpoint,
   data produksi, atau isi frame desain yang tidak dapat diakses.
4. Uji kriteria penerimaan, jalankan lint, TypeScript, dan tes terkait.
   Bedakan hasil tes otomatis, simulasi, dan pengujian langsung dengan API.
5. Laporkan file yang berubah, hasil per kriteria, risiko dan hal yang belum diuji.
   Commit, push, dan buka PR hanya jika diminta. Gunakan identitas Git pemilik
   pekerjaan dan jangan tambahkan atribusi AI atau trailer Co-authored-by otomatis.

Kartu tugas
[Tempel kartu yang sudah diisi di sini]
```

## 3. Sepakati batas perubahan sebelum coding

| Tahap | Hasil yang diharapkan | Batas perubahan |
| --- | --- | --- |
| Analisis | Peta URL → halaman → komponen → hook → layanan → API, risiko dan usulan | Jangan edit berkas atau menulis ke GitHub. |
| Refactor | Struktur fitur lebih mudah dirawat dengan perilaku setara | Pertahankan tampilan, teks, urutan aksi, validasi, payload, izin dan navigasi. |
| Redesign | Konten utama mengikuti frame yang disepakati | Pertahankan fungsi, data, sidebar, navbar dan layout global kecuali disebut di tiket. |
| Perbaikan bug | Langkah reproduksi, perbaikan terarah dan tes regresi | Pisahkan refactor atau desain yang tidak diperlukan untuk memperbaiki bug. |

### Ukuran dan cakupan PR

Ikuti [kebijakan ukuran dan cakupan PR](./GITHUB_BRANCH_POLICY.md#ukuran-dan-cakupan-pr). Satu paket kerja dapat menghasilkan beberapa PR. Pilih satu alur yang dapat diuji dan dikembalikan secara mandiri, lengkap dengan tesnya.

- **1–10 file** ideal. **11–25 file** masih wajar untuk satu tujuan.
- **26–50 file** sebaiknya dipecah. Jika tetap satu PR, koordinasikan dengan PL sebelum meminta review.
- **Lebih dari 50 file** perlu dibahas dengan PL sebelum membuka PR. Siapkan usulan pembagian dan urutan pengerjaan.

Pisahkan refactor, redesign, perbaikan bug, dan fitur baru yang dapat dirilis sendiri. Jika satu tiket mencakup refactor dan redesign, simpan bukti tampilan awal dan periksa kesetaraan fungsi pada PR refactor sebelum melanjutkan ke PR desain. Contohnya, paket N2 dapat dibagi menjadi PR Learning Path mahasiswa, pendaftaran kelas, dan sertifikat.

### Struktur dan batas modul

- Mulai dari [instruksi repo](../AGENTS.md) dan [standar komponen berbasis fitur](./FEATURES_BASED_COMPONENTS.md). Cek `package.json`, `middleware.ts`, `tailwind.config.ts`, dan implementasi aktual sebelum memakai contoh dokumentasi.
- Pada route lama, pertahankan URL dan kompatibilitas `[user]`. Untuk halaman baru gunakan route statis per peran. Jangan memindahkan route lama di luar tiket.
- Buat `page.tsx` tipis. Impor fitur melalui `@/features/<role>/<fitur>` dari `index.ts`. Pecah file baru atau hasil redesign yang melampaui sekitar 200 baris berdasarkan tanggung jawab.
- Dalam fitur, tempatkan tampilan di `components/`, state dan koordinasi data di `hooks/`, request di `services/`, kontrak data di `types/`, serta fungsi murni di `utils/`. Contoh nyata ada di [Kategori Kelas](../features/admin/classroom-category/index.ts).
- Admin dan superadmin berbagi fitur di `features/admin/` dengan kemampuan sesuai izin. Fitur khusus superadmin berada di `features/superadmin/`. Gunakan `features/shared/` untuk kebutuhan bersama, misalnya dosen dan asisten. Hindari impor lintas peran.
- Bila dua tiket perlu mengubah komponen bersama, sepakati satu PIC dan kontrak props. Catat dependensi di kedua tiket. Jika perlu, buat PR komponen bersama lebih dahulu. Jangan menimpa pekerjaan anggota lain.

### API dan data

1. Catat metode, endpoint, parameter, bentuk respons, dan efek sukses atau gagal sebelum mengubah kode. Ikuti helper yang ada di [app/api/request.ts](../app/api/request.ts). Periksa apakah helper sudah membuka respons sebelum membaca `data` dan `meta`.
2. Pertahankan ID, filter, pagination, hak akses, nilai awal form, dan penanganan error. Jangan mengubah filter sisi server menjadi filter halaman aktif tanpa keputusan produk. Laporkan field desain yang belum tersedia kepada PIC.
3. Gunakan fixture sintetis hanya untuk tes atau pratinjau terisolasi. Uji simpan, unggah, persetujuan, dan hapus dengan akun serta data uji yang diizinkan. Jangan mengirim token, isi `.env`, data mahasiswa, atau lampiran pribadi ke AI, log, screenshot, dan PR.

## 4. Samakan tampilan White & Navy

Untuk tiket desain, gunakan frame FigCraft yang disebut PL dan token V3 di repo. Bila frame tidak bisa dibuka, minta screenshot atau gunakan acuan pengganti yang disetujui. Sebutkan acuan yang benar-benar digunakan. Panduan UI lama V2 tidak menjadi acuan visual V3.

| Elemen | Acuan implementasi |
| --- | --- |
| Konten utama | Permukaan putih `surface`, latar `canvas`, judul `ink`, isi `text`, teks pendukung `muted`. |
| Tipografi | Judul halaman Poppins 24/32 px, judul kartu 16/24 px, isi dan sel tabel Inter 14/20 px, pendukung 13/18 px, kepala tabel 12/16 px. |
| Kartu dan tabel | Border `line` 1 px, radius kartu 12 px, spasi kelipatan 4 px. Gunakan bayangan untuk lapisan melayang. |
| Form dan aksi | Tinggi input dan tombol standar 40 px, radius 8 px. Aksi utama `navy800`, hover `navy700`. Gunakan [komponen UI bersama](../features/shared/ui/index.ts) dan ikon Remix yang tersedia. |
| Interaksi | Label status tetap terbaca tanpa mengandalkan warna. Beri tombol ikon nama aksesibel, fokus keyboard terlihat, dan cegah simpan ganda. |

Cek halaman pembanding pada zoom dan ukuran layar yang sama. Periksa judul panjang, tabel lebar, posisi dropdown, dan pesan galat. Jangan mengubah CSS global untuk memperbaiki satu halaman. Penambahan dependency perlu persetujuan PL.

## 5. Pemeriksaan sebelum review

### Git dan pengujian

Mulai dari `origin/development` terbaru dengan satu branch per pekerjaan. Contoh berikut untuk tiket refactor baru saat tidak ada perubahan lokal yang perlu diamankan. Ganti nama branch sesuai tugas.

```sh
git status --short
git fetch origin
git switch -c refactor/kategori-learning-path origin/development
```

Pakai `refactor/<area>`, `design/<role>-<halaman>`, `feat/<role>-<fitur>`, `fix/<area>-<bug>`, atau `docs/<topik>`. Jika sudah punya branch, lanjutkan di branch tersebut. Jika checkout gagal atau muncul file asing, periksa penyebabnya sebelum melanjutkan. Jangan menghapus perubahan lokal.

```sh
npm run lint
npx tsc --noEmit
git diff --check
```

Pilih tes yang sesuai dari `scripts/`. Contoh untuk Kategori Kelas adalah `node --import tsx --test scripts/classroom-category.test.ts`. Bila modul belum punya tes, sertakan langkah uji manual yang dapat diulang. Catat peringatan dan kegagalan secara jujur.

- [ ] Uji peran terdampak dan akses yang harus ditolak, termasuk URL langsung jika menyentuh izin.
- [ ] Periksa kondisi memuat, kosong, galat, dan terisi. Uji pencarian, filter, halaman berikutnya, dan navigasi kembali jika tersedia.
- [ ] Untuk form, periksa nilai awal, validasi, batal, sukses, gagal, dan pengiriman ganda. Pastikan perubahan yang dibatalkan tidak terkirim.
- [ ] Untuk UI, cek desktop 1440 px dan layar sempit, misalnya 390 px. Lampirkan bukti dengan data sintetis atau tersamarkan.
- [ ] Stage hanya file tiket. Periksa `git status --short`, `git diff --staged --stat`, `git diff --staged`, dan `git diff --staged --check`.
- [ ] Setelah commit, cek total file dengan `git diff --shortstat origin/development...HEAD`. Pastikan setiap file mendukung tujuan PR dan ikuti ketentuan bagian 3 jika lebih dari 25 file.
- [ ] Ikuti Conventional Commits, misalnya `refactor(kategori-learning-path): pisahkan daftar dan formulir kategori`. Push ke branch kerja. Pilih base PR `development` secara eksplisit.

### Template PR

```md
## Tiket dan tujuan
[Tautan tiket dan masalah pengguna]

## Perubahan
- [Tujuan tunggal dan jumlah file. Jika lebih dari 25 file, jelaskan alasan, hasil koordinasi dengan PL, urutan review dan bukti uji per alur.]
- [Alur yang berubah, URL, dan peran terdampak]
- [Perilaku yang dipertahankan dan dampak API]

## Bukti uji pada commit [SHA]
| Skenario / perintah | Peran dan lingkungan | Hasil aktual | Bukti |
| --- | --- | --- | --- |
| [Kriteria tiket] | [Peran, ukuran layar, API uji atau simulasi] | [Hasil] | [Screenshot atau log aman] |

## Risiko dan tindak lanjut
[Yang belum diuji, dependensi PR lain, dan cara memulihkan bila perlu]
```

Minta reviewer lain memeriksa commit terakhir dan menyelesaikan komentar yang menghambat merge. Jika kode berubah setelah approval, minta review ulang. Jangan push langsung ke `development` atau `production_v3`.
