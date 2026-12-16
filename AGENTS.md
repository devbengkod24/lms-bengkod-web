# AGENTS.md — `bengkelkoding-web-v2` (Frontend LMS Bengkel Koding)

Instruksi permanen untuk AI coding agent saat bekerja di repo frontend ini. Acuan struktur komponen ada di [docs/FEATURES_BASED_COMPONENTS.md](./docs/FEATURES_BASED_COMPONENTS.md). Jika tersedia, panduan tambahan tim dan spesifikasi Design System V3 ada di `docs/DESIGN_SYSTEM_AND_STANDARDS.md`; ringkasan aturan yang berlaku tetap tercantum di bawah.

## Aturan Utama

- **Source code = sumber kebenaran.** Selalu cek `package.json`, `middleware.ts`, `tailwind.config.ts`, dan kode aktual sebelum mengasumsikan library atau struktur folder.
- **Jangan rombak total kode lama.** Repo ini adalah codebase turunan dalam mode *Freeze Legacy + Incremental Migration*. Jangan memindahkan/menulis ulang halaman lama di `app/(dashboard)/dashboard/[user]/`, `app/api/`, atau `app/interface/` secara massal di luar lingkup tugas.
- **Jangan cetak atau salin secret** (`.env.local`, token, secret key). Sebutkan nama variabel env saja.
- **Periksa kontrak backend terlebih dulu** di `../bengkel-koding-api/CLAUDE.md` (atau endpoint aktual) sebelum mengubah payload API, karena backend memakai envelope `{ data, meta }` dan melayani klien web + mobile.

## Peta Dokumen Acuan

| Dokumen | Status | Aturan Pakai |
|---|---|---|
| `docs/DESIGN_SYSTEM_AND_STANDARDS.md` | **Tambahan (jika tersedia)** | Acuan Design System V3 (`fondasi-v3`), migrasi role, struktur fitur, dan workflow PR. Jika file belum tersedia pada checkout, gunakan aturan dalam `AGENTS.md` ini. |
| `docs/FEATURES_BASED_COMPONENTS.md` | **Aktif (Struktur)** | Ikuti pola folder `features/<role>/<fitur>/`, `index.ts` barrel, batas 200 baris, dan *no cross-role leaks*. **Abaikan** bagian paket yang belum terpasang di `package.json`. |
| `dokumentasi.md` | **Aktif (Kontrak Editor)** | Aturan fragment URL gambar `#w=...&a=...` di `app/lib/imageLayout.ts`. |
| `docs/development-guide-UI-UX-Standards.md` | **Usang (V2)** | Jangan dipakai untuk warna, tipografi, atau komponen V3. |
| `docs/technical-architectures.md` | **Usang (V2)** | Jangan dipakai sebagai acuan struktur kode atau stack aktual. |

## Wajib Dibaca Sebelum Mengubah Komponen

Untuk setiap AI agent yang mengerjakan fitur baru, redesign, atau refactor komponen di repo ini:

1. Baca [Standar Feature-Based Components](./docs/FEATURES_BASED_COMPONENTS.md) sampai selesai sebelum mengubah kode. Dokumen tersebut adalah acuan struktur modul, tanggung jawab setiap layer, barrel export, batas impor, dan dekomposisi file.
2. Jika file `docs/DESIGN_SYSTEM_AND_STANDARDS.md` tersedia, baca untuk penyesuaian terhadap codebase aktual, strategi migrasi bertahap, dan aturan visual V3. Jika belum tersedia, gunakan ringkasan di `AGENTS.md` ini dan lanjutkan pekerjaan sesuai lingkupnya.
3. Periksa `package.json` serta file yang benar-benar ada. Contoh TanStack Query, Radix, Sonner, `components/ui/`, dan `lib/api/handlers.ts` dalam dokumen struktur merupakan target arsitektur; jangan menganggap semuanya sudah tersedia atau memasangnya otomatis.

Ringkasan struktur yang wajib diikuti untuk fitur baru dan halaman yang di-redesign:

```text
features/<role>/<feature>/
├── components/  # UI khusus fitur
├── hooks/       # State dan pengambilan data
├── services/    # Request melalui helper API yang tersedia
├── types/       # Kontrak data domain
├── utils/       # Fungsi murni khusus fitur
└── index.ts     # Ekspor publik untuk app/ dan konsumen luar fitur
```

- Jadikan `app/**/page.tsx` tipis; akses fitur dari barrel `index.ts`.
- Batasi file baru/hasil redesign sekitar 200 baris dan hindari impor lintas role ilegal.
- Gunakan helper HTTP eksisting `app/api/request.ts` selama infrastruktur penggantinya belum tersedia.
- Ikuti nama role dan route aktual di repo (`asisten`, `dosen`, `student`, dan seterusnya), bukan menyalin nama folder contoh secara mentah.
- Untuk maintenance, perbaiki hanya lingkup yang diminta; dokumen struktur tidak memerintahkan migrasi massal kode legacy.
- Jika contoh dokumen bertentangan dengan kode aktual, ikuti batasan `AGENTS.md` ini dan penyesuaian dalam standar tim; laporkan perbedaannya.

## Stack Aktual & Peringatan Dependency

- **Terpasang:** Next.js `^15.3.6` (App Router), React `18.3.1`, TypeScript `^5.8.3` (`strict: false`), Tailwind CSS `^3.4.17`, `@mantine/core`, `jotai`, `axios`, `js-cookie`, `react-toastify`, `dompurify`.
- **Terpasang (fondasi shadcn, PR 1):** `class-variance-authority`, `clsx`, `tailwind-merge`, `tailwindcss-animate`, `@remixicon/react`, `@radix-ui/react-slot`, `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-tooltip`, `@radix-ui/react-collapsible`, `@radix-ui/react-avatar`, `@radix-ui/react-separator`. Primitive shadcn hanya diimpor lewat barrel `@/features/shared/ui`; jangan mengimpor `@radix-ui/*` atau paket di atas langsung dari `app/` atau `features/<role>/`.
- **Belum terpasang (JANGAN diimpor kecuali user/PL meminta instalasi):** `@tanstack/react-query`, `sonner`, `react-icons`, `lucide-react`, `components/ui/`, dan `lib/api/handlers.ts`. Ikon Remix (`@remixicon/react`) adalah satu-satunya paket ikon; jangan pasang `lucide-react`.
- **HTTP Client eksisting:** `app/api/request.ts` (`createRequest`, `createPostRequest`, `createRequestDownload`, interceptor 401 + `clearSessionCookies`).
- **Quality gate saat ini:** `next.config.mjs` menyetel `ignoreBuildErrors: true` dan `ignoreDuringBuilds: true`. Kode baru/diubah tetap **wajib** bersih dari error TypeScript dan ESLint (`npx tsc --noEmit` pada scope terkait dan `npm run lint`).
- **Jangan menambah dependency baru** (termasuk editor atau library chart baru) tanpa persetujuan user/PL.

## Aturan Penempatan Kode (Maintenance vs Redesign vs Fitur Baru)

1. **Bugfix / Maintenance Kode Lama:**
   - Perbaiki di tempat asalnya (`dashboard/[user]/...`, `app/api/`, `features/shared/components/`). Jangan melakukan refactor lintas file yang tidak diminta.
2. **Fitur Baru & Redesign UI ke V3:**
   - **Route layer (`app/`):** buat/gunakan route statis per role (`/dashboard/student`, `/dashboard/alumni`, `/dashboard/dosen`, `/dashboard/asisten`, `/dashboard/admin`, `/dashboard/superadmin`). **Dilarang** menambah fitur baru ke dalam `app/(dashboard)/dashboard/[user]/`.
   - **Feature layer (`features/<role>/<fitur>/`):** pisahkan menjadi `types/`, `services/`, `hooks/`, `components/`, `utils/`, dan `index.ts`.
   - **Thin `page.tsx`:** file `page.tsx` di `app/` hanya membaca `params`, merender layout/skeleton, dan mengimpor dari barrel `@/features/<role>/<fitur>`.
   - **No Cross-Role Leaks:** modul `student` dan `alumni` dilarang mengimpor dari `admin`, `dosen`, atau `asisten`.
   - **Hindari Copy-Paste Antar-Role:** `admin` + `superadmin` berbagi modul utama di `features/admin/` via *capability props* (eksklusif superadmin di `features/superadmin/`); modul bersama `dosen` + `asisten` ditaruh di `features/shared/` dengan flag wewenang.
   - **Batas File:** file baru dan file hasil redesign maksimal ~200 baris. Pecah ke sub-komponen jika melebihi batas.

## Token Design System V3 (`fondasi-v3`)

Saat menambah token ke `tailwind.config.ts`, **lakukan secara aditif** — jangan hapus token lama (`primary1..5`, `neutral1..6`) sebelum halaman V2 selesai bermigrasi.

- **Warna:**
  - Navy: `navy950` `#0B1A45`, `navy900` `#13255E` (sidebar/panel fokus), `navy800` `#1E3A8A` (aksi utama/tautan), `navy700` `#2448B8` (hover), `navy100` `#DDE6FA`, `navy50` `#EFF3FD`.
  - Amber (hanya posisi aktif & CTA utama): `amber400` `#FFC150`, `amber100` `#FFF3D9`, `amber900` `#6B4500`.
  - Netral: `ink` `#0F1A33`, `text` `#2B3448`, `muted` `#586176`, `subtle` `#8A92A3` (ikon nonaktif saja), `lineStrong` `#CBD2DE`, `line` `#E2E6EE`, `canvas` `#F4F6FA`, `surface` `#FFFFFF`.
  - Status (wajib bersama label teks): `success` `#0B7A41`, `warning` `#A44A00`, `danger` `#B42318` (`#FDECEA` untuk latar galat).
- **Tipografi:** `Poppins` (judul & angka stat), `Inter` (isi, form, sel tabel), `JetBrains Mono` (kode kelas, NIM, token). Tanpa eyebrow uppercase berjarak lebar di atas judul.
- **Spasi & Radius:** kelipatan `4px`; radius `4px` (chip kode), `6px` (badge kotak membulat, bukan kapsul), `8px` (tombol & input tinggi `40px`), `12px` (kartu border `1px`, tanpa shadow), `16px` (foto/panel besar). Bayangan hanya untuk modal/dropdown/popover.
- **Layout:** desktop `1440px`, sidebar `264px` (`#13255E`), topbar `64px`, konten `#F4F6FA` padding `32px`, gap `24px`. Ruang belajar kursus: silabus kiri + area baca `760px`.
- **3 Keadaan Data Wajib:** setiap daftar/tabel/fetch baru wajib menangani `Kosong`, `Memuat`, dan `Galat` (jelaskan penyebab + langkah lanjutan), bukan hanya happy path.

## Tema Portal Alumni (kerangka dashboard)

Redesain mengikuti Portal Alumni (spesifikasi: `../alumni-bengkod-web/docs/DESIGN.md`). Kerangka `DashboardShell` sudah memakainya: font Inter, primer `#3A5988`, kanvas `#F8FAFC`, sidebar putih melayang 252px, topbar pill 76px, radius 8/12/16/18/20.

- Tema aktif lewat kelas `portal-theme` di pembungkus `DashboardShell`. Di dalamnya token lama `primary1..5` dan `neutral1..6` bernilai palet Alumni (variabel `--legacy-*` di `app/globals.css`). Di luarnya (landing, auth) nilai lama tidak berubah sampai fasenya dikerjakan.
- Token baru berawalan `portal-`: `bg-portal-canvas`, `text-portal-headline`, `border-portal-line`, `shadow-portal`, `font-portal`. Halaman baru atau redesign memakainya, bukan heksa mentah atau `gray-*`.
- Token V3 (`navy*`, `amber*`, `ink`, `line`, dst.) tidak lagi dipakai kerangka. Jangan dihapus sebelum PL memutuskan.
- Konten portal Radix (dropdown, sheet, tooltip) berada di luar pembungkus tema, jadi `font-portal` dipasang di primitive-nya.

## Self-Check Sebelum Menyelesaikan Tugas

- [ ] Tidak mematahkan route lama di `dashboard/[user]/` maupun token/komponen V2 yang masih dipakai.
- [ ] Kode baru/redesign berada di `features/<role>/<fitur>/` dengan barrel `index.ts` dan `page.tsx` tipis.
- [ ] Tidak mengimpor paket yang belum terpasang di `package.json` dan tidak ada impor lintas role ilegal.
- [ ] State `loading`, `empty`, dan `error` tertangani; tombol ikon punya `aria-label`; HTML/Markdown tersanitasi.
- [ ] Tidak ada secret atau URL hardcoded di luar `NEXT_PUBLIC_*`.
