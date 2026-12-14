# Spec: Kerangka Dashboard V3 (Aside, Navbar, Footer) berbasis feature-based component

- Tanggal: 2026-12-13
- Repo: `bengkelkoding-web-v2` (base `development` @ `be3e288`)
- Status: disetujui per bagian oleh PL (@RadityaRevanto) dalam sesi desain 2026-12-13; menunggu review spec tertulis
- Dasar: `orca/laporan/2026-12-12-tech-lead-putuskan-struktur-shadcn-feature-based.md`, `AGENTS.md`, `docs/FEATURES_BASED_COMPONENTS.md`, `docs/DESIGN_SYSTEM_AND_STANDARDS.md`

## 1. Tujuan

Aside, Navbar, dan Footer dashboard menjadi satu kerangka reusable (`DashboardShell`) di `features/shared/dashboard-navigation/` yang dipakai keenam role (superadmin, admin, dosen, asisten, student, alumni) dan dipakai seterusnya. Tampilan kerangka langsung mengikuti Design System V3. **Flow legacy tidak boleh rusak**: menu, URL, tur, logout, profil, breadcrumb, dan perilaku sidebar tetap sama kecuali dua perubahan yang disetujui di §5.

### Kriteria berhasil
1. Ketiga layout (`[user]`, `student`, `alumni`) dan halaman diskusi kursus memakai komponen dari `@/features/shared/dashboard-navigation`.
2. Menambah role atau menu cukup lewat satu file `config/<role>.ts` dan registrasi di `getNavigation`.
3. Aside/Nav/Footer lama dan logika sidebar duplikat di tiga layout terhapus.
4. `npm run lint` dan `npx tsc --noEmit` tanpa error baru pada file yang diubah; `npm run test:dashboard-nav` lulus.

### Di luar cakupan
- Redesign isi halaman per role dan migrasi route `[user]` ke route statis.
- Integrasi notifikasi ke API (topbar hanya menyediakan slot, disembunyikan).
- `middleware.ts`, auth, sesi, dan semua kode BE.
- Upgrade Tailwind ke v4 atau React ke 19.

## 2. Keputusan

| # | Keputusan |
|---|---|
| D1 | Pendekatan A: shadcn/ui (kode disalin ke repo) + Radix, ikon `@remixicon/react`. Tidak memasang `lucide-react`; impor lucide hasil CLI diganti Remix. |
| D2 | Tailwind tetap 3.4, React 18. CLI shadcn versi yang mendukung Tailwind 3 (`shadcn@2.3.0`) atau salin dari dokumentasi v3. |
| D3 | Package manager npm; `package-lock.json` acuan (Dockerfile memakai `npm ci`). `bun.lockb` tidak diubah. |
| D4 | Tampilan kerangka langsung V3. Padding area konten tetap seperti layout lama sampai isi halaman di-redesign. |
| D5 | Notifikasi: `NotificationSlot` tersedia tetapi tidak dirender (data dummy di `Nav.tsx:57` tidak dipindah). |
| D6 | Menu aktif per awalan segmen URL; menu root dashboard tetap exact match. |
| D7 | Logout mempertahankan perilaku lama (lihat B6). Tidak ada perubahan pada `app/api/auth.ts`. |

## 3. Struktur modul

```
features/shared/
├── ui/                          # primitive shadcn, tanpa logika domain
│   ├── sidebar/                 # context.tsx, sidebar.tsx, menu.tsx, group.tsx, index.ts (≤200 baris/file)
│   ├── sheet.tsx  dropdown-menu.tsx  tooltip.tsx  collapsible.tsx
│   ├── breadcrumb.tsx  avatar.tsx  separator.tsx  skeleton.tsx  button.tsx
│   └── index.ts
├── lib/utils.ts                 # cn()
├── hooks/use-mobile.ts          # breakpoint 1024px
└── dashboard-navigation/
    ├── types/nav.ts
    ├── config/{superadmin,admin,dosen,asisten,student,alumni}.ts
    ├── config/index.ts          # getNavigation(role)
    ├── utils/match-path.ts
    ├── utils/normalize-role.ts  # lecture→dosen, assistant→asisten
    ├── hooks/use-active-nav.ts
    ├── hooks/use-asisten-classes.ts
    ├── hooks/use-sidebar-preference.ts   # localStorage "sidebar_open"
    ├── services/session.ts      # logout, getProfile (membungkus app/api/*)
    ├── services/classes.ts      # getAsistenActiveClasses
    ├── components/
    │   ├── DashboardShell.tsx
    │   ├── AppSidebar.tsx  NavMenu.tsx  NavMenuItem.tsx  LogoutButton.tsx
    │   ├── Topbar.tsx  TopbarBreadcrumb.tsx  ProfileMenu.tsx  NotificationSlot.tsx
    │   └── DashboardFooter.tsx
    └── index.ts                 # ekspor publik: DashboardShell, Topbar, getNavigation, tipe
```

### Aturan impor
- `features/shared/ui/` tidak mengimpor `dashboard-navigation/`, `app/`, atau `features/<role>/`.
- `dashboard-navigation/` boleh mengimpor `ui/`, `lib/`, `hooks/`, dan helper `app/api/*` (sesuai AGENTS.md). Tidak mengimpor `features/<role>/`.
- Data khusus role (kelas student) dikirim sebagai prop dari layout. Arah dependensi: `app → features/<role> → features/shared`.
- Konsumen luar hanya mengimpor dari `@/features/shared/dashboard-navigation` (barrel).

### Tipe utama

```ts
export type DashboardRole = "superadmin" | "admin" | "dosen" | "asisten" | "student" | "alumni";

export interface NavChild { title: string; href: string }

export interface NavItem {
  id: string;                 // stabil, mis. "kelas", "riwayat-kelas"
  title: string;
  href?: string;              // tidak ada jika item hanya induk submenu
  icon: RemixiconComponentType;
  exact?: boolean;            // true untuk root dashboard
  tourId?: string;            // mis. "tour-kelas" (student)
  children?: NavChild[];      // submenu statis
  dynamicChildren?: boolean;  // submenu diisi saat runtime (lihat navChildren)
}

export interface NavChildrenState { status: "loading" | "ready"; items: NavChild[] }

export interface BreadcrumbItem { text: string; href?: string; alwaysShow?: boolean; loading?: boolean }

export interface DashboardShellProps {
  role: DashboardRole;
  breadcrumbItems: BreadcrumbItem[];
  navChildren?: Record<string, NavChildrenState>; // key = NavItem.id
  footerVariant?: "default" | "with-links";
  contentClassName?: string;                       // padding konten lama per layout
  children: React.ReactNode;
}
```

`BreadcrumbItem` sama bentuknya dengan `features/admin/breadcrumb/use-breadcrumb-items.ts:16`, sehingga hasil `useBreadcrumbItems()` bisa langsung dikirim tanpa shared mengimpor modul admin.

Untuk asisten, `DashboardShell` mengisi `navChildren.kelas` sendiri lewat `useAsistenClasses`. Untuk student, layout mengisi `navChildren` dari `useClassroom()` (kelas aktif dan riwayat).

### Contoh pemakaian

```tsx
// app/(dashboard)/dashboard/alumni/layout.tsx
<DashboardShell role="alumni" breadcrumbItems={items} footerVariant="with-links" contentClassName="px-6 lg:px-10 py-6">
  <Suspense fallback={<div className="text-center py-10 text-gray-500">Memuat...</div>}>{children}</Suspense>
</DashboardShell>
```

## 4. Tampilan V3 dan kontrak perilaku legacy

### Tampilan
- Sidebar 264px, latar `navy900` `#13255E`, teks putih, ikon Remix Line (Fill untuk item aktif), item aktif beraksen `amber400` `#FFC150`. Logo dan tombol Keluar dipertahankan.
- Topbar 64px, latar `surface`, border bawah `line`; berisi tombol sidebar (`aria-label`), breadcrumb, slot notifikasi (tidak dirender), menu profil.
- Footer memakai token V3 (`muted`, `line`).
- Token V3 ditambahkan secara aditif ke `tailwind.config.ts`; token lama (`primary1..5`, `neutral1..6`, dll.) tidak dihapus.

### Kontrak perilaku (wajib sama dengan legacy)

| # | Perilaku legacy (sumber) | Implementasi baru |
|---|---|---|
| B1 | Sidebar desktop menyimpan status di `localStorage["sidebar_open"]`; `< 1024px` default tertutup; overlay menutup sidebar (`[user]/layout.tsx:28-55`, sama di student/alumni) | `use-sidebar-preference` dengan key dan breakpoint sama; mobile memakai Sheet yang juga menutup saat tautan dipilih, overlay diklik, atau Escape |
| B2 | Menu per role: urutan, judul, URL (`features/admin/components/Aside.tsx:17-808`, `features/student/components/Aside.tsx`) | `config/<role>.ts`; dibuktikan dengan test kesamaan menu (§7) |
| B3 | Submenu Kelas asisten dari `getAsistenActiveClasses`, teks "Loading..." dan "Tidak ada kelas aktif" (`Aside.tsx:830-848`, `:935-956`) | `use-asisten-classes`, teks sama |
| B4 | Submenu kelas dan riwayat kelas student dari `useClassroom()` (`student/components/Aside.tsx:155-185`) | `navChildren` dari `student/layout.tsx`; `ClassroomProvider` tetap di layout |
| B5 | ID tur student `tour-dashboard`, `tour-kelas`, `tour-riwayat-kelas`, `tour-learning-path`, `tour-sertifikat`, `tour-keluar` (`student/components/Aside.tsx:250-385`) | `tourId` di config dan pada tombol Keluar; `StudentTour` tidak diubah |
| B6 | Logout: `logout()` di `app/api/auth.ts:33-51` tidak pernah melempar; di `finally` ia memanggil `clearSessionCookies()` dan mengarahkan ke `/masuk`, lalu pemanggil mengarahkan ke `/` (`Aside.tsx:817-827`, `Nav.tsx:179-186`). Aside student menampilkan `toast.error(getApiErrorMessage(error, "Logout failed"))` jika terjadi error tak terduga (`student/components/Aside.tsx:203-210`) | `services/session.ts` `logoutAndRedirect()` = `await logout(); window.location.href = "/"`, dengan `toast.error(getApiErrorMessage(error, "Logout failed"))` pada error tak terduga. Dipakai Sidebar dan ProfileMenu. Catatan: Aside admin lama hanya memanggil logout bila cookie `access_token` ada; versi baru mengikuti Nav (selalu memanggil), hasil akhirnya sama karena sesi tanpa token sudah kosong |
| B7 | Profil dari `getProfile()` dengan skeleton; `user_role` cookie dipetakan `lecture→dosen`, `assistant→asisten`; satu item menu "Pengaturan" menuju `/dashboard/<role>/profile`, lalu Keluar (`Nav.tsx:19-48`, `:624-653`) | `ProfileMenu` + `normalize-role` |
| B8 | Breadcrumb: `[user]` memakai `useBreadcrumbItems` + `BreadcrumbLabelProvider`; student/alumni menghitung sendiri; mobile menyingkat dengan `alwaysShow` + dropdown (`Nav.tsx:265-320`) | Shell hanya menerima `breadcrumbItems`; logika layout tidak diubah; perilaku mobile dipertahankan di `TopbarBreadcrumb` |
| B9 | Footer admin "© 2023-{tahun} bengkelkoding.dinus.ac.id All rights reserved."; footer student/alumni "© 2026 Bengkel Koding" + Terms/Privacy | `footerVariant` `default` / `with-links`, teks sama |
| B10 | `[user]` role tidak valid → `PageNotFound`; `NotificationPopup` dan `StudentTour` dirender di layout student; `Suspense` di student/alumni | Tetap di layout, tidak masuk shell |
| B11 | Halaman diskusi kursus memakai `Nav` lama untuk role selain student, tanpa breadcrumb, dengan `setOpen` yang melempar error bila tombol sidebar diklik (`app/(landing)/kursus/[id-kursus]/diskusi/page.tsx:18,237-243`) | `Topbar` diekspor terpisah; prop `onToggleSidebar` opsional, tombol sidebar tidak dirender bila tidak ada. Diskusi dimigrasi di PR 8 |

## 5. Perubahan perilaku yang disetujui

1. **Menu aktif (D6).** Legacy hanya exact match (`nav.link == pathname`), sehingga halaman detail tidak menyalakan menu induk. Baru: aktif jika pathname sama dengan `href` atau diawali `href + "/"`. Item dengan `exact: true` (root dashboard tiap role) hanya aktif bila sama persis.
2. **Notifikasi dummy tidak tampil (D5).** Sebelumnya topbar menampilkan daftar notifikasi hardcoded.
3. **Tombol sidebar di halaman diskusi tidak dirender** (B11), karena halaman itu tidak punya sidebar dan tombol lamanya melempar error.

## 6. Rencana PR

Semua PR ke `development`, satu langkah per PR, bisa di-merge tanpa merusak halaman lain.

| PR | Branch | Isi | Perubahan bagi user |
|---|---|---|---|
| 0 | `docs/design-system-branch-policy` | Commit `docs/DESIGN_SYSTEM_AND_STANDARDS.md` dan `docs/GITHUB_BRANCH_POLICY.md` yang masih untracked | Tidak |
| 1 | `chore/ui-shadcn-foundation` | Paket (Radix sesuai primitive, `class-variance-authority`, `clsx`, `tailwind-merge`, `tailwindcss-animate`, `@remixicon/react`), `components.json` (alias ke `features/shared/*`), token V3 aditif, `cn()`, `use-mobile`; update bagian dependency di `AGENTS.md`/`CLAUDE.md` | Tidak |
| 2 | `feat/shared-ui-primitives` | Primitive di `features/shared/ui/` | Tidak |
| 3 | `refactor/dashboard-nav-config` | Fixture menu legacy (diekstrak otomatis dari Aside lama), `config/<role>.ts`, `getNavigation`, test kesamaan menu. Aside lama tidak diubah | Tidak |
| 4 | `feat/dashboard-shell` | Komponen, hook, service, util; belum dipasang | Tidak |
| 5 | `design/alumni-dashboard-shell` | `alumni/layout.tsx` memakai shell | Ya (alumni) |
| 6 | `design/student-dashboard-shell` | `student/layout.tsx` memakai shell | Ya (student) |
| 7 | `design/user-dashboard-shell` | `[user]/layout.tsx` memakai shell | Ya (superadmin, admin, dosen, asisten) |
| 8 | `design/diskusi-topbar` | Halaman diskusi memakai `Topbar` | Ya (diskusi) |
| 9 | `chore/remove-legacy-dashboard-shell` | Hapus `features/admin/components/{Aside,Nav,Footer}.tsx`, `features/student/components/{Aside,Footer}.tsx`, `app/component/dashboard/alumni/Aside.tsx` (tidak diimpor), sisa logika sidebar di layout | Tidak |

Rollback: PR 5–8 masing-masing hanya mengganti satu layout/halaman, cukup revert satu PR. Sampai PR 9, komponen lama masih tersedia.

## 7. Pengujian

### Otomatis (`npm run test:dashboard-nav`, pola `node --import tsx --test` seperti `test:alumni-landing`)

| Test | Isi | PR |
|---|---|---|
| Kesamaan menu | Fixture JSON (judul, URL, urutan, `tourId`) diekstrak dari Aside legacy sebelum pemindahan; `getNavigation(role)` harus identik untuk 6 role | 3 |
| `matchPath` | exact untuk root; prefix per segmen (`/dashboard/admin/kelas/12` → Kelas); `/kelasx` tidak cocok dengan `/kelas` | 4 |
| `normalizeRole` | `lecture→dosen`, `assistant→asisten`, nilai tidak dikenal | 4 |
| Batas impor | skrip grep aturan impor §3; `features/student` dan alumni tidak mengimpor `features/admin` | 2, 4 |
| Batas file | file baru di `features/shared/ui` dan `dashboard-navigation` ≤ 200 baris | 2, 4 |

### Statis (bukti ditulis di deskripsi PR)
- `npm run lint`
- `npx tsc --noEmit`: tidak ada error baru pada file yang diubah (repo masih punya error lama)
- `npm run build` (catatan: `ignoreBuildErrors: true`, build bukan bukti tipe)

### Manual (PR 5–8), per role di 375px, ±1024px, 1440px
1. Menu sesuai role, tautan benar, menu aktif menyala di halaman detail.
2. Status sidebar desktop bertahan setelah reload; drawer mobile tertutup saat pilih tautan, klik overlay, Escape; fokus kembali ke tombol pembuka.
3. Tab menelusuri menu dan submenu; tombol ikon punya `aria-label`.
4. Profil: nama/avatar dengan skeleton; Pengaturan → `/dashboard/<role>/profile`; Keluar → `/`.
5. Asisten: submenu kelas loading/kosong/terisi. Student: tur sampai `tour-keluar`, kelas dan riwayat, `NotificationPopup`. `[user]`: role tidak valid → `PageNotFound`, label breadcrumb dinamis.
6. Halaman editor (BlockNote/Mantine) dan landing tidak berubah.
7. Diskusi: topbar baru, profil berfungsi.

Audit per PR oleh `reviewer-lms`; PR 5–8 diperiksa `qa-bug-lms` dengan checklist ini.

## 8. Risiko dan mitigasi

| Risiko | Mitigasi |
|---|---|
| Menu hilang/berubah saat dipindah dari JSX ke config | PR 3 dengan fixture dan test kesamaan sebelum shell dipasang |
| Konflik CSS shadcn dengan Mantine (editor) | Variabel shadcn tidak memakai prefix `--mantine-*`; cek halaman editor di PR 1 |
| Primitive shadcn melebihi 200 baris | Pecah `sidebar` di PR 2 |
| Tur student patah karena ID berpindah | `tourId` di config + uji manual B5 |
| Prefix match menyalakan dua menu | `exact` untuk root, test `matchPath` |
| Status error `tsc` repo sudah ada | Penilaian hanya pada file yang diubah |

## 9. Hal terbuka (tidak memblokir PR 0–4)
- Siapa yang meng-approve PR yang ditulis PL (KEPUTUSAN.md: penulis tidak menyetujui PR sendiri).
- Akun uji enam role di lokal/staging (asisten dengan kelas aktif, student dengan kelas dan riwayat) untuk uji manual PR 5–8.
- Pencatatan keputusan D1–D7 di `orca/KEPUTUSAN.md`.
