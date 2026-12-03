# Dokumentasi Perubahan FE

## Setup lokal

1. **BE (`lms-bengkod-api`)**: jalankan `php artisan storage:link`. Tanpa symlink ini, file di Aset Gambar (disk `public`) tidak bisa diakses lewat URL, sehingga gambar di materi tampil rusak.
2. **FE (`lms-bengkod-web`)**: isi `.env.local` dengan:

   ```env
   NEXT_PUBLIC_IMAGE_DOMAINS=localhost,127.0.0.1
   ```

   Variabel ini dipakai oleh `validateDomain` di form kursus, event, dan learning path, serta oleh `images.remotePatterns` di `next.config.mjs`.
   Variabel ini juga menentukan gambar materi mana yang dikirim lewat optimizer `/_next/image` (lihat "Kualitas gambar" di bawah).
   Domain dari env dipetakan ke protokol `https`, sedangkan `http://localhost` dan `http://127.0.0.1` terdaftar statis untuk BE lokal (`php artisan serve`).
3. **FE**: pastikan paket `sharp` terpasang dengan menjalankan `npm install`. `sharp` adalah optional dependency `next` dan sudah tercatat di `package-lock.json`.
   Tanpa `sharp`, `/_next/image` tetap merespons 200 tetapi mengirim gambar asli tanpa diperkecil, sehingga gambar yang dikecilkan kembali terlihat buram/bergerigi.
   Cara cek: `node -e "require('sharp')"` tidak boleh error.

## Ukuran & perataan gambar di materi artikel

### Fitur

- Di editor blok, klik gambar. Toolbar mengambang (yang biasanya berisi bold/italic) berganti menjadi kontrol gambar:
  - Lebar: `25%` Kecil, `50%` Sedang, `75%` Besar, `100%` Penuh.
  - Perataan: kiri, tengah, kanan.
- Resize manual: arahkan kursor ke gambar, lalu tarik handle di sisi kiri atau kanan.
  - Lebar bebas 10–100% dan dibulatkan per 1%. Selama ditarik, persentasenya tampil di pojok kiri atas gambar.
  - Pada gambar rata tengah, kedua sisi bergerak simetris.
  - Hasil tarik di luar preset tidak menandai tombol preset mana pun.
- Pengaturan yang sama tampil di halaman materi mahasiswa dan di preview pengajar.
- Tombol "Ganti" dan "URL" saat hover tetap ada. Mengganti gambar tidak mengubah ukuran dan perataannya.

### Format penyimpanan

BE tidak diubah. BE hanya menyimpan kolom tertentu dari tiap `builder_fields`, jadi atribut JSON tambahan akan dibuang (lihat `SubSectionService::syncBuilderFields` dan `$request->validated()`). Sementara itu `content` disimpan dan dikembalikan apa adanya. Karena itu, ukuran disimpan sebagai fragment di akhir URL gambar:

```
<url>#w=<auto|1-100>&a=<left|center|right>
```

- Komponen gambar: `{ "type": "image", "content": "https://.../x.png#w=50&a=left" }`
- Gambar di Markdown (`richtext`): `![Diagram](https://.../x.png#w=50&a=left)`
- Suffix hanya ditulis kalau berbeda dari default (`auto` + `center`). Data lama tidak berubah saat dibuka lalu disimpan.
- Fragment tidak dikirim browser ke server, jadi URL tetap valid di renderer yang belum memahami suffix.
- Helper satu-satunya ada di `app/lib/imageLayout.ts`:
  - `parseImageUrl(raw)`: memisahkan URL bersih dari ukuran.
  - `formatImageUrl(layout)`: menggabungkan kembali URL dan ukuran.
  - `imageLayoutStyle(layout)`: menghasilkan gaya untuk React.
  - `imageSources(layout)`: menghasilkan `src`/`srcSet`/`sizes`.
  - `layoutImageProps(content)`: semua props `<img>` sekaligus.
  - `renderLayoutImage(token)`: renderer `marked` untuk gambar.
- Kalau ada kode baru yang membandingkan, memvalidasi, atau mengirim URL gambar dari `content` ke `next/image`, ambil dulu URL bersihnya dengan `parseImageUrl(content).url`.

### Aturan tampilan

- Lebar preset = `min(P%, P% × 720px)`. Patokannya bingkai 720px yang juga dipakai video. Akibatnya:
  - "50%" tampil 360px di editor maupun di halaman mahasiswa;
  - di layar sempit gambar ikut menyusut (P% dari lebar kolom).
- Selalu berlaku `max-width: min(100%, 720px)` dan `height: auto`, jadi gambar tidak pernah melebihi kontainer.
- Gambar tanpa ukuran (termasuk semua data lama) tampil dengan ukuran asli, dibatasi 720px, dan rata tengah.
  - Gambar kecil tidak lagi dipaksa melebar ke 720px seperti sebelumnya. CSS `.markdown-preview img` yang lama memakai `width: 100% !important`.

### Kualitas gambar yang dikecilkan

Browser mengecilkan gambar besar dengan filter sederhana. Akibatnya screenshot 1000–2000px yang ditampilkan di 360px atau kurang terlihat buram/bergerigi. Karena itu, gambar dengan lebar selain `auto` diberi `srcset` ke `/_next/image` (`w` = 256…1920, `q=90`) dan `sizes` = lebar maksimum tampilannya. Dengan begitu browser mengunduh versi yang sudah diperkecil `sharp` di server.

- Hanya berlaku untuk host yang tercantum di `NEXT_PUBLIC_IMAGE_DOMAINS`, aturan yang sama dengan `validateDomain`. Host itu juga harus cocok dengan `images.remotePatterns`.
- Gambar dari host lain, SVG, dan gambar tanpa ukuran (`auto`) tetap memakai URL asli.
  - Gambar `auto` sengaja dikecualikan: `srcset` dengan deskriptor `w` akan mengubah ukuran intrinsik gambar.
- Risiko deployment: optimizer harus aktif (tidak `unoptimized`, `sharp` terpasang, atau Image Optimization Vercel). Kalau kuota optimizer habis, gambar yang dikecilkan gagal dimuat. Hal yang sama sudah berlaku untuk `next/image` di halaman lain.

### File yang diubah / ditambah

| File | Perubahan |
|---|---|
| `app/lib/imageLayout.ts` (baru) | parse/format suffix, gaya layout, `srcset` optimizer, renderer `marked` |
| `app/component/kursus/form-builder/article-editor/blocks.tsx` | prop `width`/`align` di blok gambar; `ImageBlockView` menerapkan layout dan `srcset`; handle resize kiri/kanan; URL yang ditempel dibersihkan dari suffix |
| `app/component/kursus/form-builder/article-editor/ArticleBlockEditor.tsx` | toolbar khusus gambar (lebar + perataan) |
| `app/component/kursus/form-builder/article-editor/conversion.ts` | komponen `image`: suffix ↔ props saat load/simpan |
| `app/component/kursus/form-builder/article-editor/markdown.ts` | `![alt](url)`: suffix ↔ props saat parse/serialize |
| `app/(landing)/kursus/[id-kursus]/[type]/[id]/page.tsx` | `renderer.image`, komponen gambar memakai layout, CSS gambar tanpa `!important` |
| `app/(dashboard)/dashboard/[user]/kursus/[id]/section/[sectionId]/sub/preview/page.tsx` | preview artikel memakai layout yang sama (preview quiz/tugas tidak berubah) |
| `next.config.mjs` | `remotePatterns` ditambah `http://127.0.0.1` untuk BE lokal |
| `scripts/article-roundtrip/feature-fixture.ts` | fixture gambar berukuran (Markdown preset + komponen lebar bebas 37%) |
| `scripts/article-roundtrip/run.ts` | renderer salinan memakai `renderLayoutImage`; cek payload memuat suffix setelah ukuran diubah |

### Pengecualian (sengaja tidak didukung)

- Gambar di dalam sel tabel, gambar inline di tengah teks, dan gambar Markdown yang punya title (`![a](url "judul")`) tetap menjadi teks/blok Markdown. Bentuk-bentuk ini tidak punya kontrol ukuran.
- Renderer berikut tidak diubah. Gambar tetap tampil karena URL dengan fragment tetap valid, hanya ukurannya diabaikan:
  - `app/(landing)/kursus/[id-kursus]/artikel/[id-artikel]/page.tsx` (artikel exam)
  - aplikasi mobile (`routes/api/mobile/v3student.php` di BE)
  - preview template, quiz, dan tugas

### Hasil pengecekan dampak

- **FE**: tidak ada kode yang membandingkan atau memvalidasi URL gambar dari `content` materi.
  - `validateDomain` hanya dipakai untuk thumbnail kursus, event, dan learning path (`formData.image`).
  - Aset Gambar dan `ImagePickerModal` hanya menampilkan dan memilih `full_url`.
  - Isi materi tidak memakai komponen `next/image`. Optimizer `/_next/image` hanya diberi URL yang sudah dibersihkan dari suffix (`parseImageUrl`).
  - Satu-satunya titik masuk URL di editor (`setUrl` di `blocks.tsx`) sudah membuang suffix.
- **BE** (hanya dibaca): tidak ada logika yang mencocokkan `builder_fields.content` dengan aset gambar.
  - `ImageAssetService::deleteImage` menghapus aset berdasarkan id tanpa memeriksa apakah aset masih dipakai materi. Perilaku ini sudah ada sebelumnya dan tidak terkait suffix.

### Verifikasi

- `npx tsc --noEmit`: 0 error.
- `npm run test:article`: semua pemeriksaan lolos, termasuk:
  - round-trip byte-identik untuk gambar berukuran;
  - payload API memuat `#w=75&a=right` setelah ukuran gambar diubah di editor.
- Tampilan di browser dicek manual oleh pengembang.

## Perbaikan hasil verifikasi FE+BE (branch `fix/verifikasi-fe`, 2026-10-09)

Acuan: `lms-bengkod-api/VERIFIKASI-BUG.md` (K5/K-2, K-5, K-9, K-1, K-8) dan BARU-7 sisi FE. Pasangan BE-nya ada di `lms-bengkod-api/docs/hasil-fix-be-3.md` (branch `fix/verifikasi-be`).

### Perubahan

- **K5 / K-2: esai yang belum dinilai.** BE mengirim `answers[].score` sebagai string (`"10.00"`) atau `null` kalau soal manual (esai/file) belum dinilai asisten. Dulu `null` ditampilkan sebagai `0 / X poin`. Sekarang badge per soal menampilkan **"Menunggu penilaian"**, dan badge Benar/Salah tidak muncul untuk soal itu. Soal yang tidak punya baris jawaban tetap `0 / X poin`. Skor total (`score` di `AssignmentView`, = `best_score`) tetap `number` karena BE mengirimnya sebagai angka.
- **K-5: detail validasi 422.** `getApiErrorMessage` kini juga membaca `meta.errors` (format validasi dari Handler BE, dipakai submit, penilaian, dan reorder), dengan urutan field yang sama seperti `meta.error`. Jadi FE menampilkan pesan per field, bukan hanya "Data yang dikirim tidak valid". File ini tidak lagi memakai `any`: input bertipe `unknown` dan dibaca lewat type guard `isObject` + helper `pick`.
- **K-9: layout kursus.** `[type]/layout.tsx` hanya memanggil `sections?include_progress=true` sekali. Judul kursus diambil dari respons yang sama, dan `getCourseInfo` dihapus. Request BE per render layout turun dari 3 ke 2 (`sections` + `/progress`). Setelah fix BE BARU-4, angka `/progress` dan `include_progress` identik.
- **K-8:** helper mati `getAdminSectionCourseBaru` (path tanpa `/api`) dihapus dari `app/api/admin/course.ts`.
- **BARU-7 (FE):** BE kini membatasi `POST …/start` ke mahasiswa. Di halaman `quiz/[id]`, staf (admin/dosen/asisten/superadmin) yang membuka Final Quiz bertimer tidak lagi memanggil `/start`; tombol Mulai langsung membuka soal tanpa sesi dan timer. Ini sama dengan `QuizForm`, yang sejak dulu mematikan timer dan autosave untuk staf.
  - Catatan, tidak diubah: `isAdminOrAsisten` tidak mencakup `superadmin`. Akibatnya `QuizForm` tetap mengirim autosave tiap 30 detik untuk superadmin; BE membalas 404 (tanpa sesi) dan error itu diabaikan diam-diam (`silent fail`). Tidak ada efek di tampilan.
- **K-1: hasil cek, tanpa perubahan kode.**
  - `verifikasi-sertifikat/page.tsx` sudah punya cabang 429; setelah fix Handler BE (BARU-2), BE mengirim 429 (terbukti lewat request asli: request ke-61 → 429 + `Retry-After`).
  - Tidak ada kode FE yang memperlakukan 403 sebagai logout/redirect. Interceptor di `app/api/request.ts` hanya bereaksi pada 401.
  - Fallback v3 → v2 saat 500 (`app/api/student/path.ts`, `getClassroomDetail3`, `getGradesByClassroom3`) tetap benar: route v3 itu memakai `role:student` dan try/catch, jadi 500 asli tetap 500. Bedanya hanya 429 yang kini dilempar langsung, tidak lagi memicu fallback.

### File yang diubah

| File | Perubahan |
|---|---|
| `app/component/kursus/quiz/QuizResult.tsx` | `SubmittedAnswer.score: string \| null`; `getScoreForQuestion` mengembalikan `null` untuk soal yang belum dinilai; badge "Menunggu penilaian"; Benar/Salah hanya kalau sudah dinilai |
| `app/component/kursus/assignment/AssignmentView.tsx` | `getSubmittedScore: (blockId) => string \| null`; helper `pointsLabel` untuk badge esai dan upload file |
| `app/(landing)/kursus/[id-kursus]/[type]/[id]/page.tsx` | state jawaban tugas bertipe `SubmissionAnswer[]`; skor per jawaban tanpa `?? 0` |
| `app/(landing)/kursus/[id-kursus]/assignment/[id]/page.tsx` | sama seperti di atas (pemanggil `AssignmentView` yang lain) |
| `app/lib/apiErrors.ts` | baca `meta.errors`; `any` diganti `unknown` + type guard; `getApiSuccessMessage` hanya mengembalikan string |
| `app/(landing)/kursus/[id-kursus]/[type]/layout.tsx` | satu request `sections`, `getCourseInfo` dihapus |
| `app/(landing)/kursus/[id-kursus]/quiz/[id]/page.tsx` | `/start` hanya dipanggil kalau `isTimedQuiz && isStudent` |
| `app/api/admin/course.ts` | hapus `getAdminSectionCourseBaru` |
| `_verifikasi/bukti-logika.test.ts` (di-ignore git) | regex REGRESI B3 → `loadState`; asersi B3e disesuaikan dengan key judul artikel `title_${itemId}` (keputusan merge `revisi/ui-kursus`); jumlah titik D1 → 5; 5 check REGRESI baru (K5, K-5, K-9, K-8, BARU-7) |
| `_verifikasi/cek-silang/quizresult-kunci.test.ts`, `_verifikasi/ui-dom.test.ts` (di-ignore git) | fixture skor per jawaban memakai string, sesuai respons BE (dibutuhkan `tsc` setelah tipe dikoreksi) |

### Verifikasi

- `npx tsc --noEmit`: 0 error.
- `npx next lint`: 0 error, 70 warning (45 `react-hooks/exhaustive-deps`, 25 `@next/next/no-img-element`), sama dengan baseline.
- `npx tsx _verifikasi/bukti-logika.test.ts`: 45 lolos (40 lama + 5 baru).
- `npx tsx _verifikasi/cek-silang/quizresult-kunci.test.ts`: 4/4 OK.
- Uji mutasi: 6 fix FE dibalik satu per satu (QuizResult, AssignmentView, `?? 0`, `meta.errors`, dua request layout, `isStudent`), dan `bukti-logika` gagal di keenamnya.
- `ui-dom.test.ts` dan `sanitize-dom.test.ts` tidak dijalankan (butuh jsdom). `npm run build` tidak dijalankan karena dev server sedang berjalan.
- Tampilan dicek manual oleh pengembang:
  - Kuis/tugas berisi esai yang belum dinilai → badge "Menunggu penilaian".
  - Penilaian/reorder yang ditolak validasi → pesan per field.
  - Staf membuka Final Quiz → bisa melihat soal tanpa timer.
