# Engineering Playbook & Design System V3 — `bengkelkoding-web-v2`

> **Status:** Acuan Resmi Tim (Maintenance, Redesign V3, dan Fitur Baru)<br>
> **Pendekatan:** *Freeze Legacy + Incremental Migration* (tanpa rombak total kode lama)<br>
> **Sumber Visual:** `D:\FigCraft\LMS Bengkel Koding.figcraft` (halaman `fondasi-v3` dan `*-v3`)<br>
> **Kontrak Backend:** Lihat `CLAUDE.md` pada repo `bengkel-koding-api`

---

## 1. Peta Kebenaran Dokumen (Mana yang Dipakai vs Diabaikan)

Repo ini merupakan proyek turunan dengan beberapa dokumen lama di `docs/`. Agar tim dan AI tidak salah mengambil referensi, gunakan urutan acuan berikut:

| Topik | Sumber Kebenaran Aktif | Catatan Penting |
|---|---|---|
| **Visual, Warna, Tipografi, Komponen V3** | **Dokumen ini** + FigCraft (`fondasi-v3`) | **Jangan pakai** `docs/development-guide-UI-UX-Standards.md` (masih era V2 biru `#3b82f6`). |
| **Struktur Kode & Modul Fitur FE** | **Dokumen ini** + `docs/FEATURES_BASED_COMPONENTS.md` | Ikuti struktur folder & batas modulnya, tetapi **gunakan library yang terpasang di `package.json`** kecuali ada keputusan upgrade resmi. |
| **Arsitektur & Kondisi Kode Aktual** | Source code (`package.json`, `middleware.ts`, `app/`, `features/`) | **Jangan pakai** `docs/technical-architectures.md` sebagai acuan coding (masih pola `app/api`/`app/component` V2, menyebut Next.js 14 & PostgreSQL/Redis). |
| **Kontrak API & Backend** | `../bengkel-koding-api/CLAUDE.md` + `/docs/api` (Scramble) | Backend berjalan di Laravel 10 + PHP 8.1+ + MySQL + JWT (`{ data, meta }`). |

### Fakta Stack Aktual (`package.json` & Konfigurasi)

- **Framework:** Next.js `^15.3.6` (App Router + `middleware.ts`), React `18.3.1`, TypeScript `^5.8.3` (`strict: false` di `tsconfig.json`).
- **Styling & UI:** Tailwind CSS `^3.4.17` (`@tailwindcss/typography`), `@mantine/core` `8.3.18`.
- **State & HTTP:** `jotai` `^2.12.5`, `axios` `^1.10.0` (helper utama saat ini di `app/api/request.ts`), `js-cookie`, `react-toastify`.
- **Editor & Visualisasi (Legacy Overlap):** `@tiptap/*`, `@blocknote/*`, `@milkdown/*`, `@uiw/react-md-editor`, `apexcharts`, `recharts`.
- **Quality Gate Saat Ini (Perlu Diperbaiki Bertahap):**
  - `next.config.mjs` masih menyetel `typescript.ignoreBuildErrors: true` dan `eslint.ignoreDuringBuilds: true`.
  - Repo masih memiliki dua lockfile (`bun.lockb` dan `package-lock.json`); tim perlu memilih satu standar saat CI/PR check diaktifkan.
  - **Penting untuk AI & Dev:** `@tanstack/react-query`, `@radix-ui/*`, `sonner`, `react-icons`, folder `components/ui/`, dan `lib/api/handlers.ts` yang disebut di `docs/FEATURES_BASED_COMPONENTS.md` **BELUM terpasang/dibuat** di repo ini. Jangan mengimpor paket tersebut sebelum resmi ditambahkan ke `package.json`.

---

## 2. Strategi Kerja Tanpa Rombak Total

Tim bekerja dengan prinsip **Freeze Legacy, Build New Beside It**:

| Jenis Pekerjaan | Aturan Eksekusi |
|---|---|
| **Maintenance / Bugfix Kode Lama** | Perbaiki bug langsung di file terkait (`app/(dashboard)/dashboard/[user]/...`, `app/api/`, dll.). Jangan melakukan refactor massal file lain yang tidak terkait. |
| **Redesign Halaman Lama (V2 → V3)** | Kerjakan **per halaman / per role**. Pindahkan logika dan UI halaman yang di-redesign ke `features/<role>/<fitur>/`, lalu jadikan `page.tsx` tipis di route statis role-nya. |
| **Penambahan Fitur Baru** | Wajib 100% mengikuti standar baru di bawah: route statis per role, modul terisolasi di `features/<role>/<fitur>/`, token & komponen V3, dan batas ukuran file. |

### Aturan Penjaga Kompatibilitas
1. **Jangan hapus atau timpa token lama** (`primary1..5`, `neutral1..6`, `red1..3`, dll.) di `tailwind.config.ts` sebelum seluruh halaman V2 selesai pindah ke V3. Tambahkan token V3 secara **aditif**.
2. **Jangan ubah atau hapus komponen lama** di `features/shared/components/` yang masih dipakai halaman V2. Buat komponen V3 di folder baru (mis. `features/shared/ui/`).
3. **Jangan memindahkan `app/api/` dan `app/interface/` lama secara massal.** Modul baru di `features/<role>/<fitur>/services/` boleh membuat endpoint wrapper baru atau membungkus fungsi dari `app/api/` yang sudah teruji.
4. **Jangan mengubah kontrak response/request backend lama** tanpa persetujuan PL, karena aplikasi web lama dan mobile masih bergantung padanya.

---

## 3. Arsitektur 5+ Role & Keluar Bertahap dari `[user]`

### Pemetaan Role (`app/lib/getRolePath.ts` & `middleware.ts`)

| Role Backend | Path Dashboard (`middleware.ts`) | Folder `app/` Saat Ini | Folder `features/` Target |
|---|---|---|---|
| `student` | `/dashboard/student` | `dashboard/student/` (terpisah) | `features/student/` |
| `alumni` | `/dashboard/alumni` | `dashboard/alumni/` (terpisah) | `features/alumni/` |
| `lecture` | `/dashboard/dosen` | `dashboard/[user]/` (campuran) | `features/dosen/` + `features/shared/` |
| `assistant` | `/dashboard/asisten` | `dashboard/[user]/` (campuran) | `features/asisten/` + `features/shared/` |
| `admin` | `/dashboard/admin` | `dashboard/[user]/` (campuran) | `features/admin/` |
| `superadmin` | `/dashboard/superadmin` | `dashboard/[user]/` (campuran) | `features/admin/` + `features/superadmin/` |

### Cara Keluar dari `dashboard/[user]/` Tanpa Memecah App
Next.js App Router selalu memprioritaskan **folder route statis** di atas dynamic segment `[user]`:
- Saat menambah fitur baru untuk dosen atau meredesign layar dosen, buat route statis di `app/(dashboard)/dashboard/dosen/<fitur>/page.tsx`.
- Layar dosen lain yang belum disentuh otomatis tetap dilayani `app/(dashboard)/dashboard/[user]/`.
- **Dilarang menambah fitur baru di dalam `dashboard/[user]/`.**

### Aturan Berbagi Kode Antar-Role (Hindari Copy-Paste)
- **Jangan duplikasi kode >70% sama:**
  - `admin` dan `superadmin` berbagi mayoritas CRUD akademik/kurikulum → simpan modul intinya di `features/admin/` dan atur perbedaan aksi lewat **capability props** (mis. `canDeleteClass`, `canManageAdmins`), sementara modul eksklusif (log aktivitas, aset gambar, template sertifikat) ditaruh di `features/superadmin/`.
  - `dosen` dan `asisten` berbagi tampilan kelas, sesi pertemuan, dan penilaian → pakai komponen/hook bersama di `features/shared/` (atau `features/teaching/`) dengan flag wewenang (`canEditWeight`, `canManageInfo`), bukan copy-paste antar folder.
- **No Cross-Role Leaks:** `features/student/*` dan `features/alumni/*` dilarang keras mengimpor langsung dari `features/admin/*`, `features/dosen/*`, atau `features/asisten/*`. Jika butuh utilitas bersama, pindahkan ke `features/shared/` atau `app/lib/`.

---

## 4. Design System V3 (`fondasi-v3` FigCraft)

### 4.1 Arah Visual & Prinsip
1. **Satu fokus per layar:** Setiap layar menjawab satu pertanyaan utama pengguna.
2. **Navy untuk struktur, Amber untuk posisi:** Navy membentuk kerangka dan aksi utama; Amber hanya muncul untuk posisi aktif dan satu CTA terpenting agar cepat terlihat mata.
3. **Data dulu, hiasan belakangan:** Warna dipakai untuk status, bukan blok pastel dekoratif. Kartu memakai border `1px` tanpa bayangan.
4. **Setiap daftar/tabel punya 3 keadaan wajib:** *Kosong*, *Memuat*, dan *Galat* (menyebut penyebab dan langkah berikutnya).

### 4.2 Token Warna (`01 · Warna`)

| Kategori | Token | Hex | Pemakaian |
|---|---|---|---|
| **Navy (Primary)** | `navy950` | `#0B1A45` | Latar footer |
| | `navy900` | `#13255E` | Latar sidebar, panel fokus |
| | `navy800` | `#1E3A8A` | Tombol utama, tautan, teks aktif |
| | `navy700` | `#2448B8` | Hover tombol utama |
| | `navy100` | `#DDE6FA` | Avatar, latar ikon (hanya latar/garis) |
| | `navy50` | `#EFF3FD` | Latar info, trek progres |
| **Amber (Accent)** | `amber400` | `#FFC150` | Tombol aksen, penanda menu aktif |
| | `amber100` | `#FFF3D9` | Latar catatan/callout |
| | `amber900` | `#6B4500` | Teks di atas `amber100` |
| **Netral** | `ink` | `#0F1A33` | Judul dan nilai data |
| | `text` | `#2B3448` | Teks isi |
| | `muted` | `#586176` | Teks pendukung, placeholder |
| | `subtle` | `#8A92A3` | Ikon nonaktif saja (bukan teks) |
| | `lineStrong` | `#CBD2DE` | Border input |
| | `line` | `#E2E6EE` | Border kartu dan tabel |
| | `canvas` | `#F4F6FA` | Latar area konten |
| | `surface` | `#FFFFFF` | Latar kartu / modal |
| **Status** | `success` | `#0B7A41` | Aktif, lulus, hadir (wajib dengan teks label) |
| | `warning` | `#A44A00` | Tenggat dekat, penuh (wajib dengan teks label) |
| | `danger` | `#B42318` | Terlambat, galat, hapus (latar galat `#FDECEA`) |

### 4.3 Tipografi (`02 · Tipografi`)

| Role Huruf | Keluarga Huruf | Pemakaian |
|---|---|---|
| **Judul** | `Poppins` | Judul halaman, section, kartu, angka ringkasan |
| **Isi & Tabel** | `Inter` | Teks isi, form, sel tabel (memanfaatkan angka tabular) |
| **Kode & ID** | `JetBrains Mono` | Kode kelas, NIM, token, potongan kode |

| Token Skala | Font & Ukuran (`size/line-height`) | Pemakaian |
|---|---|---|
| `display` | Poppins SemiBold `56/64` | Hero landing |
| `h1` | Poppins SemiBold `32/40` | Judul section landing |
| `h2` | Poppins SemiBold `24/32` | Judul halaman aplikasi |
| `h3` | Poppins SemiBold `18/26` | Judul kartu besar |
| `h4` | Poppins SemiBold `16/24` | Judul kartu |
| `stat` | Poppins SemiBold `28/36` | Angka ringkasan KPI |
| `bodyLg` | Inter Regular `16/24` | Paragraf landing |
| `body` | Inter Regular `14/20` | Teks isi & sel tabel |
| `bodySemi` | Inter SemiBold `14/20` | Judul baris, tombol |
| `small` | Inter Regular `13/18` | Teks pendukung |
| `caption` | Inter Medium `12/16` | Badge, kepala tabel |
| `mono` | JetBrains Mono Medium `13/20` | Kode kelas, NIM, token |

*Aturan tambahan:* Jangan memakai label kecil huruf kapital berjarak lebar (*uppercase wide-tracking eyebrow*) di atas judul; hierarki cukup dibentuk dari ukuran dan berat huruf.

### 4.4 Spasi, Radius, Elevasi & Kerangka Layout (`03 · Spasi, radius, elevasi, kerangka`)
- **Spasi:** kelipatan `4px` (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80`).
- **Radius:** `4px` (chip kode), `6px` (badge status), `8px` (tombol & input), `12px` (kartu), `16px` (foto & panel besar).
- **Elevasi:** kartu/tabel datar dengan border `1px` (`#E2E6EE`); bayangan hanya untuk lapisan melayang (dropdown, modal, popover).
- **Kerangka Aplikasi Login (Semua Role):**
  - Target desktop `1440px` (tabel lebar dibungkus horizontal scroll di layar lebih sempit; mobile apps ditangani Flutter).
  - Sidebar kiri `264px` (`#13255E`), dikelompokkan per kategori.
  - Topbar `64px` (`#FFFFFF`): breadcrumb, pemilih periode, notifikasi.
  - Area konten (`#F4F6FA`): padding `32px`, jarak antarbagian `24px`.
  - Ruang belajar kursus: kerangka tersendiri dengan silabus di kiri + area baca `760px`.

### 4.5 Spesifikasi Komponen Primitif (`04 · Komponen`) & Kekurangan yang Harus Dilengkapi
Komponen V3 baru diletakkan di `features/shared/ui/`:
1. **Button:** varian `primary` (`#1E3A8A` / hover `#2448B8`), `secondary` (`#FFFFFF` + border), `accent` (`#FFC150` + teks `#0F1A33`), `text`, `onNavy`, `disabled`; ukuran `sm`, `md`, `lg`; ikon kiri/kanan. Panah kanan hanya dipakai pada tombol yang membuka halaman detail dari daftar. Tombol ikon **wajib** memiliki `aria-label`.
2. **Input:** tinggi `40px`, border `1px` (`#CBD2DE`), radius `8px`, placeholder `#586176`, nilai `#0F1A33`; mendukung state `empty`, `filled`, `error` (`#B42318`), varian `search`, `password` toggle, `select`, dan `mono`.
3. **Badge:** bentuk kotak membulat `6px` (bukan kapsul penuh), hanya untuk status nyata (`info`, `neutral`, `warning`, `success`, `danger`, `accent`, `codeLight`).
4. **Navigation Item / Tab / Filter:** menu sidebar aktif ditandai 3 hal sekaligus: ikon terisi (`Fill`), teks putih tebal, dan penanda `amber400` di kiri.
5. **Avatar:** ukuran `28`, `32`, `40`, `56`, `96px`; varian warna `navy`, `amber`, `neutral` untuk inisial (otomatis diganti foto profil jika tersedia).
6. **Ikon:** standar desain memakai **Remix Icon** `24px` (pasangan `Line`/`Fill`). *(Catatan kode: paket `react-icons` belum terpasang di `package.json`, jadi gunakan SVG Remix atau pasang paket ikon setelah disetujui PL).*
7. **Komponen Komposit Wajib (Belum Ada di FigCraft `04 · Komponen`, Wajib Dibuat Seragam di Kode):**
   - `Card` (surface `#FFFFFF`, border `1px #E2E6EE`, radius `12px`)
   - `DataTable` (header `#F4F6FA`/caption `12px`, `overflow-x-auto`, state kosong/memuat/galat bawaan)
   - `Modal` & `ConfirmModal` (elevasi melayang, focus trap, tombol batal + aksi utama/bahaya)
   - `StateView` (`empty`, `loading`, `error` dengan tombol aksi ulang)
   - `Pagination` & `Breadcrumb`

---

## 5. Standar Struktur Modul Fitur (`features/<role>/<feature>/`)

Untuk **fitur baru** dan **halaman hasil redesign**, gunakan struktur berikut:

```txt
features/<role>/<feature-name>/
├── components/     # UI privat khusus fitur (<Feature>Table.tsx, <Feature>Modal.tsx)
├── hooks/          # Hook state/fetching & toast feedback
├── services/       # Wrapper HTTP ke API Laravel (memetakan { data, meta })
├── types/          # Tipe domain, payload request, response
├── utils/          # Pure functions (format tanggal, mapper status/predikat)
└── index.ts        # Public API boundary (satu-satunya pintu impor dari app/)
```

### Aturan Penulisan Kode
1. **Thin `app/**/page.tsx`:** `page.tsx` hanya membaca `params`/URL, menyiapkan wrapper layout/suspense, dan memanggil komponen dari `@/features/<role>/<feature-name>`.
2. **Enkapsulasi `index.ts`:** `app/` dilarang mengimpor file internal `features/<role>/<fitur>/components/...` atau `services/...` secara langsung — impor wajib melalui barrel `index.ts`.
3. **Batas Ukuran File (200 Baris):** File baru dan file hasil redesign maksimal ~200 baris. Jika lebih, pecah menjadi sub-komponen (`Header`, `FilterBar`, `Table`, `FormModal`) atau pisahkan `services/` dan `utils/`.
4. **Konsolidasi Library Bertahap:** Untuk fitur/redesign baru, **jangan menambah variasi editor atau chart baru**. Tetapkan 1 editor (prioritaskan TipTap yang sudah dipakai di `form-builder/article-editor`) dan 1 library chart saat meredesign modul terkait.
5. **Sanitasi Konten & Keamanan FE:** Semua HTML/Markdown dari backend wajib melalui sanitasi (`dompurify` sudah terpasang) atau renderer aman. Jangan simpan secret/API key di kode client selain `NEXT_PUBLIC_*` yang disetujui.

---

## 6. Workflow Git, PR, dan Definition of Done (DoD)

1. **Branching:**
   - `production_v3`: branch produksi (hanya menerima merge teruji dari `development`).
   - `development`: branch integrasi staging.
   - Task baru: buat branch pendek dari `development` dengan format `feat/<role>-<fitur>`, `design/<role>-<halaman>`, `fix/<area>-<bug>`, atau `refactor/<area>`.
2. **Sebelum Membuka PR (Self-Check Dev):**
   - Tidak ada error TypeScript pada file yang dibuat/diubah (target jangka pendek: hapus `ignoreBuildErrors` & `ignoreDuringBuilds` di `next.config.mjs`).
   - Lint bersih (`npm run lint` / `bun run lint`).
   - Semua state wajib diuji: **Kosong**, **Memuat**, **Galat**, dan **Data Terisi**; tampilan dicek pada lebar `1440px` dan layar lebih sempit.
   - Tidak ada file `features/` yang mengimpor lintas role secara ilegal.
   - Untuk perubahan kontrak API: pastikan sudah sinkron dengan `bengkel-koding-api` (PR BE sudah jelas payload `{ data, meta }` dan permission/ownership-nya).
