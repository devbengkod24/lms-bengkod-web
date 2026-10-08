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
