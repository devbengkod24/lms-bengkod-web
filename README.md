This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.


## Landing page: koneksi backend alumni

Landing LMS mengambil karya spotlight dan jejaring melalui proxy Next.js:
`GET /api/public/alumni-landing`. Proxy memanggil backend **alumni**, bukan backend LMS.
Browser tidak memerlukan token alumni untuk endpoint publik ini.

1. Jika belum ada `.env.local`, salin `.env.example` ke `.env.local`.
   PowerShell: `Copy-Item .env.example .env.local`. Jika sudah ada, edit field terkait;
   jangan menimpa konfigurasi lokal yang lain. File lokal ini tidak ikut Git, sehingga
   setiap laptop harus dikonfigurasi sendiri setelah clone/pull.
2. Pilih satu alamat backend alumni:

   | Skenario | `ALUMNI_API_URL` |
   | --- | --- |
   | Backend online | `https://apialumni.bengkelkoding.tech` |
   | Backend lokal port terpisah | `http://127.0.0.1:8001` |
   | Laravel Herd lokal | Domain Herd milik backend alumni pada laptop tersebut |

   Isi origin saja, tanpa `/api/v1`, query, kredensial, atau trailing path.
   `localhost` selalu menunjuk mesin yang menjalankan Next.js, bukan laptop rekan.
   Untuk Docker, pastikan alamat dapat dijangkau dari container Next.js.
3. Untuk backend alumni lokal, jalankan `php artisan serve --host=127.0.0.1 --port=8001`
   dari folder `alumni-bengkod-api` yang sudah selesai setup database dan storage.
   Backend LMS dapat tetap menggunakan port 8000. Jangan memakai satu port untuk dua backend.
4. Isi `NEXT_PUBLIC_ALUMNI_PORTAL_URL` dengan alamat frontend Portal Alumni yang ingin
   dibuka pengunjung. Ini berbeda dari `ALUMNI_API_URL` dan tidak menentukan sumber data.
   Biarkan `ALUMNI_DEV_MOCK=0` saat mengecek integrasi nyata.
5. Restart `npm run dev`. Untuk production, set konfigurasi pada server/container;
   perubahan `NEXT_PUBLIC_*` membutuhkan build ulang.

### Memeriksa data dan error

Buka `http://localhost:3000/api/public/alumni-landing` (sesuaikan port LMS).
Respons proxy tetap HTTP 200 agar data dari endpoint yang sehat tetap bisa ditampilkan.
Periksa `sections.spotlight` dan `sections.alumni`, bukan HTTP status saja:

| Nilai | Arti / tindakan |
| --- | --- |
| `status: ready` | Data berhasil diambil dan berisi item. |
| `status: empty` | Backend merespons dengan daftar kosong; bukan error koneksi. |
| `status: error`, `error: configuration` | Alamat backend belum diisi atau format origin salah. |
| `error: connection` | Server Next.js tidak dapat menjangkau backend; periksa proses, DNS, jaringan, atau sertifikat. |
| `error: timeout` | Backend melewati batas waktu 5 detik. |
| `error: upstream` | Backend merespons HTTP non-2xx; cek endpoint langsung dan log backend. |
| `error: invalid_response` | Respons bukan JSON dengan kontrak `data.items` yang sesuai. |

`degraded: true` berarti minimal satu endpoint gagal. Bagian yang sehat tetap tampil;
bagian yang gagal/masih kosong menampilkan pesan dan tombol **Coba lagi**.
Proxy tidak menyimpan respons di cache Next.js; backend alumni tetap mengelola cache datanya.

Cek langsung `<ALUMNI_API_URL>/api/v1/public/showcase-spotlight?limit=3` dan
`<ALUMNI_API_URL>/api/v1/public/alumni?limit=6` untuk membedakan masalah proxy dan data.
Spotlight membutuhkan karya dengan masa `spotlight_sampai` yang masih aktif serta pemilik aktif.
Alumni publik membutuhkan akun aktif, `izin_bagikan=true`, dan `status_karir` terisi.
Jangan mengaktifkan izin berbagi profil pengguna hanya untuk mengisi landing page tanpa persetujuan.

### Banner karya dan foto profil

Backend publik mengirim gambar dalam `banner` (karya) dan `foto` (alumni).
Proxy memetakannya menjadi `banner_url` dan `foto_url` untuk komponen LMS;
path relatif diselesaikan terhadap origin backend, termasuk `/api/v1/media/...`.
URL gambar HTTP/HTTPS absolut (misalnya storage/CDN) tetap dipakai.
Field lama `banner_url`/`foto_url` juga diterima untuk kompatibilitas.

Browser harus dapat menjangkau alamat gambar itu. Jika kartu tampil tetapi gambar gagal,
cek request gambar: status HTTP, DNS, sertifikat, storage, dan mixed content
(halaman HTTPS tidak boleh memakai gambar HTTP). Saat gambar tidak tersedia,
kartu karya tetap menampilkan judul dan profil memakai inisial, tanpa gambar rusak.
Jangan memasukkan token atau URL storage privat ke endpoint publik.

Jalankan regresi fetching dengan `npm run test:alumni-landing`.
