# Kerangka Dashboard V3 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mengganti Aside/Nav/Footer dashboard keenam role dengan satu `DashboardShell` V3 feature-based di `features/shared/dashboard-navigation/` tanpa mengubah flow legacy.

**Architecture:** Primitive shadcn/ui (Radix, disalin ke `features/shared/ui/`) dipakai oleh modul fitur `dashboard-navigation` yang berisi config menu per role, util murni, hook, service pembungkus `app/api/*`, dan komponen shell. Layout `alumni`, `student`, `[user]`, dan halaman diskusi beralih satu per satu (satu PR masing-masing); komponen lama dihapus terakhir.

**Tech Stack:** Next.js 15 App Router, React 18.3, TypeScript 5.8 (`strict: false`), Tailwind 3.4, shadcn CLI `shadcn@2.3.0`, Radix, `@remixicon/react`, test `node --import tsx --test`.

**Spec:** `docs/superpowers/specs/2026-12-13-dashboard-shell-design.md`

## Global Constraints

- Base setiap PR: `origin/development`. Satu PR per task bertanda **[PR n]**. Commit tanpa trailer `Co-Authored-By` AI (KEPUTUSAN.md).
- Package manager npm; hanya `package-lock.json` yang berubah. `bun.lockb` tidak disentuh. Tidak memasang `lucide-react`.
- Tailwind tetap `^3.4.17`, React tetap 18. Token V3 ditambahkan aditif; token lama tidak dihapus.
- File baru di `features/shared/ui/` dan `features/shared/dashboard-navigation/` ≤ 200 baris.
- Aturan impor spec §3: `ui/` ⟂ `dashboard-navigation/`, `app/`, `features/<role>/`; `dashboard-navigation/` ⟂ `features/<role>/`.
- Tidak mengubah `middleware.ts`, `app/api/*`, `next.config.mjs`, atau kode BE.
- Teks legacy dipertahankan persis: `"Loading..."`, `"Tidak ada kelas aktif"`, `"Keluar"`, `"Pengaturan"`, `"Logout failed"`, footer `© 2023-{tahun} bengkelkoding.dinus.ac.id All rights reserved.` dan `© 2026 Bengkel Koding` + `Terms` `/terms` + `Privacy` `/privacy`.
- `localStorage` key `"sidebar_open"`, breakpoint mobile `< 1024px`.
- Warna V3: `navy950 #0B1A45`, `navy900 #13255E`, `navy800 #1E3A8A`, `navy700 #2448B8`, `navy100 #DDE6FA`, `navy50 #EFF3FD`, `amber400 #FFC150`, `amber100 #FFF3D9`, `amber900 #6B4500`, `ink #0F1A33`, `text #2B3448`, `muted #586176`, `subtle #8A92A3`, `lineStrong #CBD2DE`, `line #E2E6EE`, `canvas #F4F6FA`, `surface #FFFFFF`, `success #0B7A41`, `warning #A44A00`, `danger #B42318`, `dangerBg #FDECEA`. Sidebar 264px, topbar 64px.
- Bukti cek per PR di deskripsi PR: `npm run lint`, `npx tsc --noEmit` (tanpa error baru di file yang diubah), `npm run test:dashboard-nav` (mulai Task 2), `npm run build`.
- Test runner: Node 20 di Docker tidak mendukung glob pada `--test`; script mendaftar file test satu per satu.

## Review Focus

1. **Path dengan trailing slash atau query** (`/dashboard/admin/kelas/`, `?tab=1`): menu tetap aktif dengan benar → test di Task 3.
2. **Respons `getAsistenActiveClasses` berbentuk `{data: [...]}` atau `{data: {data: [...]}}` atau error**: submenu tetap tampil "Tidak ada kelas aktif", tidak crash → test di Task 4.
3. **Cookie `user_role` kosong/tidak dikenal** (halaman diskusi): tautan Pengaturan tetap terbentuk seperti legacy, tidak crash → test di Task 3.
4. **Hydration: `localStorage` tidak tersedia / akses melempar** (mode privat): sidebar tetap terbuka di desktop → test di Task 4.
5. **Student tanpa kelas aktif atau riwayat**: submenu kosong tidak membuat menu hilang; ID tur tetap ada → test di Task 4 dan uji manual Task 7.

---

### Task 0: Commit dokumen standar tim **[PR 0]**

**Files:**
- Add: `docs/DESIGN_SYSTEM_AND_STANDARDS.md`, `docs/GITHUB_BRANCH_POLICY.md` (sudah ada, untracked)

- [ ] **Step 1:** `git switch -c docs/design-system-branch-policy origin/development`
- [ ] **Step 2:** Pastikan kedua file tidak berisi secret atau data mahasiswa: `grep -inE "password|secret|api[_-]?key|bearer" docs/DESIGN_SYSTEM_AND_STANDARDS.md docs/GITHUB_BRANCH_POLICY.md` → tidak ada nilai rahasia (sebutan nama variabel saja boleh).
- [ ] **Step 3: Commit**

```bash
git add docs/DESIGN_SYSTEM_AND_STANDARDS.md docs/GITHUB_BRANCH_POLICY.md
git commit -m "docs: tambahkan standar design system V3 dan aturan branch"
```

---

### Task 1: Fondasi shadcn, token V3, util dasar **[PR 1]**

**Files:**
- Modify: `package.json`, `package-lock.json`, `tailwind.config.ts`, `app/globals.css`, `AGENTS.md`, `CLAUDE.md`
- Create: `components.json`, `features/shared/lib/utils.ts`, `features/shared/hooks/use-mobile.ts`

**Interfaces:**
- Produces: `cn(...inputs: ClassValue[]): string` dari `@/features/shared/lib/utils`; `useIsMobile(): boolean` (true bila `window.innerWidth < 1024`, false saat SSR) dari `@/features/shared/hooks/use-mobile`.

- [ ] **Step 1:** Branch `chore/ui-shadcn-foundation` dari `origin/development`.
- [ ] **Step 2:** Pasang paket: `npm install class-variance-authority clsx tailwind-merge tailwindcss-animate @remixicon/react @radix-ui/react-slot @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-tooltip @radix-ui/react-collapsible @radix-ui/react-avatar @radix-ui/react-separator`. Expected: hanya `package.json` dan `package-lock.json` berubah (`git status`).
- [ ] **Step 3:** Buat `components.json` persis seperti blok di `orca/laporan/2026-12-12-tech-lead-putuskan-struktur-shadcn-feature-based.md` (style `new-york`, alias `components: @/features/shared`, `ui: @/features/shared/ui`, `utils: @/features/shared/lib/utils`, `lib: @/features/shared/lib`, `hooks: @/features/shared/hooks`, `tailwind.config: tailwind.config.ts`, `css: app/globals.css`, `cssVariables: true`).
- [ ] **Step 4:** `tailwind.config.ts`: tambahkan warna V3 (Global Constraints) di `theme.extend.colors`, variabel shadcn (`border`, `input`, `ring`, `background`, `foreground`, `primary`, `secondary`, `muted`, `accent`, `popover`, `card`, `destructive`, `sidebar.*`) memakai `hsl(var(--…))`, `borderRadius` `lg/md/sm` dari `--radius`, dan `require("tailwindcss-animate")` di `plugins` setelah typography. Nama V3 `muted` bentrok dengan variabel shadcn `muted` → pakai `muted: { DEFAULT: "hsl(var(--muted))", foreground: "#586176" }` dan token teks V3 sebagai `text-muted-foreground`; catat pemetaan ini di komentar satu baris.
- [ ] **Step 5:** `app/globals.css`: tambahkan blok `@layer base { :root { --background … --sidebar-* … --radius: 0.5rem } }` dengan nilai yang memetakan ke V3 (`--sidebar-background` = navy900, `--sidebar-foreground` = putih, `--sidebar-accent` = amber400, `--sidebar-accent-foreground` = amber900, `--ring` = navy800). Jangan ubah aturan h1–h6 yang sudah ada.
- [ ] **Step 6:** Buat `cn()` (clsx + twMerge) dan `useIsMobile()` (resize listener, 1024px).
- [ ] **Step 7:** Update bagian "Stack Aktual & Peringatan Dependency" di `AGENTS.md` dan `CLAUDE.md`: paket di Step 2 kini terpasang; primitive hanya diimpor lewat `@/features/shared/ui`.
- [ ] **Step 8: Verifikasi**

Run: `npm run lint && npx tsc --noEmit 2>&1 | grep -E "features/shared|tailwind.config|components.json" ; npm run build`
Expected: lint bersih, tidak ada error tsc pada file baru, build sukses. Buka halaman editor artikel dan landing di `npm run dev`: tampilan tidak berubah.

- [ ] **Step 9: Commit**

```bash
git add package.json package-lock.json components.json tailwind.config.ts app/globals.css features/shared/lib features/shared/hooks AGENTS.md CLAUDE.md
git commit -m "chore(ui): pasang fondasi shadcn, ikon Remix, dan token V3"
```

---

### Task 2: Primitive UI + test batas impor dan ukuran file **[PR 2]**

**Files:**
- Create: `features/shared/ui/{sheet,dropdown-menu,tooltip,collapsible,breadcrumb,avatar,separator,skeleton,button}.tsx`, `features/shared/ui/sidebar/{context.tsx,sidebar.tsx,menu.tsx,group.tsx,index.ts}`, `features/shared/ui/index.ts`
- Create: `scripts/dashboard-nav/boundaries.test.ts`
- Modify: `package.json` (script `test:dashboard-nav`)

**Interfaces:**
- Consumes: `cn`, `useIsMobile` (Task 1).
- Produces: dari `@/features/shared/ui`: `Sidebar, SidebarProvider, SidebarContent, SidebarHeader, SidebarFooter, SidebarGroup, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarMenuSub, SidebarMenuSubItem, SidebarMenuSubButton, SidebarTrigger, SidebarInset, useSidebar, Sheet*, DropdownMenu*, Tooltip*, Collapsible*, Breadcrumb*, Avatar*, Separator, Skeleton, Button` (nama sama dengan shadcn v2.3.0).

- [ ] **Step 1: Tulis test gagal** `scripts/dashboard-nav/boundaries.test.ts`:
  - `test("ui tidak mengimpor dashboard-navigation, app, atau modul role")`: baca rekursif semua `.ts/.tsx` di `features/shared/ui`, assert tidak ada `from "@/features/shared/dashboard-navigation`, `from "@/app/`, `from "@/features/(admin|student|alumni|dosen|asisten|superadmin)`.
  - `test("dashboard-navigation tidak mengimpor modul role")`: sama untuk `features/shared/dashboard-navigation` (lewati jika folder belum ada).
  - `test("file baru ≤ 200 baris")`: semua file di kedua folder, `lines.length <= 200`, pesan gagal menyebut path dan jumlah baris.
  - `test("folder ui berisi primitive yang dibutuhkan")`: assert ada `sheet.tsx`, `dropdown-menu.tsx`, `tooltip.tsx`, `collapsible.tsx`, `breadcrumb.tsx`, `avatar.tsx`, `separator.tsx`, `skeleton.tsx`, `button.tsx`, `sidebar/index.ts`.
- [ ] **Step 2:** Tambah script `"test:dashboard-nav": "node --import tsx --test scripts/dashboard-nav/boundaries.test.ts"`. Run → FAIL pada test primitive.
- [ ] **Step 3:** `npx shadcn@2.3.0 add sheet dropdown-menu tooltip collapsible breadcrumb avatar separator skeleton button sidebar`. Jika CLI menulis `components/ui`, pindahkan ke `features/shared/ui`. Ganti semua impor `lucide-react` dengan padanan `@remixicon/react` (`ChevronRight→RiArrowRightSLine`, `Check→RiCheckLine`, `Circle→RiCheckboxBlankCircleFill`, `X→RiCloseLine`, `MoreHorizontal→RiMoreLine`, `PanelLeft→RiSideBarLine`). Hapus `lucide-react` dari `package.json` bila CLI menambahkannya.
- [ ] **Step 4:** Pecah `sidebar.tsx` hasil CLI ke `sidebar/{context,sidebar,menu,group}.tsx` (≤200 baris masing-masing) dengan `sidebar/index.ts` sebagai barrel. Ganti konstanta `SIDEBAR_WIDTH` menjadi `"16.5rem"` (264px) dan `SIDEBAR_COOKIE_NAME` diabaikan (persistensi ditangani Task 4); breakpoint mobile memakai `useIsMobile`.
- [ ] **Step 5:** `features/shared/ui/index.ts` mengekspor semua primitive.
- [ ] **Step 6:** Run `npm run test:dashboard-nav` → PASS. Run `npm run lint` dan `npx tsc --noEmit 2>&1 | grep features/shared/ui` → kosong.
- [ ] **Step 7: Commit** `feat(ui): tambahkan primitive shadcn di features/shared/ui`

---

### Task 3: Tipe, config menu, util murni, dan test kesamaan menu **[PR 3]**

**Files:**
- Create: `scripts/dashboard-nav/extract-legacy-menu.ts`, `scripts/dashboard-nav/legacy-menu.fixture.json`
- Create: `features/shared/dashboard-navigation/types/nav.ts`, `config/{superadmin,admin,dosen,asisten,student,alumni}.ts`, `config/index.ts`, `utils/match-path.ts`, `utils/normalize-role.ts`, `utils/menu-snapshot.ts`
- Create: `scripts/dashboard-nav/menu.test.ts`, `scripts/dashboard-nav/utils.test.ts`
- Modify: `package.json` (tambahkan file test ke script)

**Interfaces:**
- Produces (dari `types/nav.ts`, persis spec §3): `DashboardRole`, `NavChild`, `NavItem`, `NavChildrenState`, `BreadcrumbItem`, `DashboardShellProps`.
- Produces: `getNavigation(role: DashboardRole): NavItem[]` (config/index.ts); `matchPath(pathname: string, href: string, exact?: boolean): boolean`; `normalizeRole(raw: string | undefined): string`; `toMenuSnapshot(items: NavItem[]): MenuSnapshotItem[]` dengan `MenuSnapshotItem = { title: string; href?: string; tourId?: string; children?: NavChild[] }`.
- `NavItem.id` yang dipakai task lain: `"kelas"` (asisten dan student), `"riwayat-kelas"` (student).

- [ ] **Step 1:** Tulis `extract-legacy-menu.ts`: baca teks `features/admin/components/Aside.tsx` (blok `superadmin`, `admin`, `dosen`, `asisten`, `alumni` dalam objek `navigations`) dan `features/student/components/Aside.tsx` (`rawNavigations`) sebagai string; ambil berurutan `title`, `link`, dan `children` statis per item dengan regex; tambahkan `tourId` student dari pemetaan di `student/components/Aside.tsx:250-330` (`Dashboard→tour-dashboard`, `Kelas→tour-kelas`, `Riwayat Kelas→tour-riwayat-kelas`, `Learning Path→tour-learning-path`, `Sertifikat→tour-sertifikat`). Tulis hasil ke `legacy-menu.fixture.json` dengan bentuk `Record<DashboardRole, MenuSnapshotItem[]>`. Item legacy dengan `child: true` dan `link` (mis. student "Kelas" `/dashboard/student/pengguna`) tetap menyimpan `href`.
- [ ] **Step 2:** Jalankan `npx tsx scripts/dashboard-nav/extract-legacy-menu.ts`; periksa manual jumlah item per role cocok dengan Aside lama (total 45 `title:` di Aside admin termasuk anak statis). Commit fixture sendiri: `test(dashboard-nav): simpan snapshot menu legacy`.
- [ ] **Step 3: Tulis test gagal** `menu.test.ts`: untuk tiap role di fixture, `assert.deepEqual(toMenuSnapshot(getNavigation(role)), fixture[role])`. Item `dynamicChildren: true` di-snapshot tanpa `children` dinamis, sama seperti fixture (asisten "Kelas" legacy `children: []`).
- [ ] **Step 4: Tulis test gagal** `utils.test.ts`:
  - `matchPath("/dashboard/admin", "/dashboard/admin", true) === true`; `matchPath("/dashboard/admin/kelas", "/dashboard/admin", true) === false`
  - `matchPath("/dashboard/admin/kelas/12", "/dashboard/admin/kelas") === true`; `matchPath("/dashboard/admin/kelasx", "/dashboard/admin/kelas") === false`
  - `matchPath("/dashboard/admin/kelas/", "/dashboard/admin/kelas") === true`; `matchPath("/dashboard/admin/kelas?tab=1", "/dashboard/admin/kelas") === true` (Review Focus 1)
  - `normalizeRole("lecture") === "dosen"`; `normalizeRole("assistant") === "asisten"`; `normalizeRole("student") === "student"`; `normalizeRole(undefined) === ""`; `normalizeRole("tamu") === "tamu"` (Review Focus 3, legacy meneruskan nilai mentah)
- [ ] **Step 5:** Daftarkan kedua file di script `test:dashboard-nav`; run → FAIL.
- [ ] **Step 6:** Implementasi tipe, util (`matchPath` membuang query dan trailing slash sebelum membandingkan), `normalizeRole`, `toMenuSnapshot`, dan config 6 role. Ikon: pilih ikon Remix Line yang paling dekat maknanya (`RiDashboardLine`, `RiBookOpenLine`, `RiCalendarCheckLine`, `RiGroupLine`, dst.); root dashboard tiap role `exact: true`; asisten `kelas` dan student `kelas`, `riwayat-kelas` memakai `dynamicChildren: true`.
- [ ] **Step 7:** Run `npm run test:dashboard-nav` → PASS (boundaries, menu, utils).
- [ ] **Step 8: Commit** `refactor(dashboard): pindahkan data menu enam role ke dashboard-navigation/config`

---

### Task 4: Hook, service, dan helper data **[PR 4, bagian 1]**

**Files:**
- Create: `features/shared/dashboard-navigation/utils/sidebar-preference.ts`, `utils/asisten-classes.ts`, `hooks/use-sidebar-preference.ts`, `hooks/use-asisten-classes.ts`, `hooks/use-active-nav.ts`, `services/session.ts`, `services/classes.ts`
- Create: `features/student/dashboard-navigation/to-nav-children.ts`
- Create: `scripts/dashboard-nav/data.test.ts`

**Interfaces:**
- Consumes: `NavChild`, `NavChildrenState`, `NavItem`, `matchPath` (Task 3).
- Produces:
  - `readSidebarOpen(stored: string | null, isMobile: boolean): boolean`
  - `useSidebarPreference(): { open: boolean; setOpen(v: boolean): void; isMobile: boolean }` — baca/tulis `localStorage["sidebar_open"]` hanya di desktop, setelah hydration; akses storage dibungkus try/catch.
  - `toAsistenNavChildren(response: unknown): NavChild[]` — terima `response.data` array atau `response.data.data` array; selain itu `[]`; link `/dashboard/asisten/kelas/${id}`, title `name`.
  - `useAsistenClasses(enabled: boolean): NavChildrenState`
  - `useActiveNav(items: NavItem[]): (item: NavItem | NavChild) => boolean`
  - `logoutAndRedirect(): Promise<void>` — `await logout(); window.location.href = "/"`; error tak terduga → `toast.error(getApiErrorMessage(error, "Logout failed"))`.
  - `fetchProfile(): Promise<{ name: string; image: string; role: string }>` membungkus `getProfile()`.
  - `fetchAsistenClasses(): Promise<NavChild[]>` membungkus `getAsistenActiveClasses()` + `toAsistenNavChildren`; error → `[]`.
  - `toStudentNavChildren(classrooms: SidebarCategoryClassroom[], history: SidebarCategoryClassroom[], isLoading: boolean): Record<"kelas" | "riwayat-kelas", NavChildrenState>` — link `/dashboard/student/classroom/${id}`.

- [ ] **Step 1: Tulis test gagal** `data.test.ts`:
  - `readSidebarOpen(null, false) === true`; `readSidebarOpen("false", false) === false`; `readSidebarOpen("true", true) === false` (mobile selalu tertutup)
  - `toAsistenNavChildren({ data: [{ id: 3, name: "PBO A" }] })` → `[{ title: "PBO A", href: "/dashboard/asisten/kelas/3" }]`; `toAsistenNavChildren({ data: { data: [{ id: 4, name: "X" }] } })` → satu item; `toAsistenNavChildren(undefined)` → `[]`; `toAsistenNavChildren({ data: "error" })` → `[]` (Review Focus 2)
  - `toStudentNavChildren([], [], false)` → kedua key `{ status: "ready", items: [] }`; `toStudentNavChildren([], [], true)` → kedua key `status: "loading"`; satu kategori dengan dua kelas → dua item urut (Review Focus 5)
- [ ] **Step 2:** Daftarkan di script; run → FAIL.
- [ ] **Step 3:** Implementasi semua fungsi di atas. `useSidebarPreference`: state awal `true`, efek pertama membaca `readSidebarOpen(safeGet("sidebar_open"), isMobile)`; `safeGet` mengembalikan `null` bila `localStorage` melempar (Review Focus 4).
- [ ] **Step 4:** Run `npm run test:dashboard-nav` → PASS.
- [ ] **Step 5: Commit** `feat(dashboard): tambahkan hook, service, dan helper data kerangka dashboard`

---

### Task 5: Komponen shell **[PR 4, bagian 2]**

**Files:**
- Create: `features/shared/dashboard-navigation/components/{DashboardShell,AppSidebar,NavMenu,NavMenuItem,LogoutButton,Topbar,TopbarBreadcrumb,ProfileMenu,NotificationSlot,DashboardFooter}.tsx`, `features/shared/dashboard-navigation/index.ts`

**Interfaces:**
- Consumes: primitive (Task 2), tipe/config/util (Task 3), hook/service (Task 4).
- Produces (barrel `@/features/shared/dashboard-navigation`): `DashboardShell(props: DashboardShellProps)`, `Topbar(props: TopbarProps)`, `getNavigation`, semua tipe Task 3.
  - `TopbarProps = { breadcrumbItems?: BreadcrumbItem[]; role?: string; onToggleSidebar?: () => void }` — `role` kosong → `normalizeRole(Cookies.get("user_role"))`; tombol sidebar hanya dirender bila `onToggleSidebar` ada.
  - `DashboardFooter({ variant }: { variant: "default" | "with-links" })` dengan teks persis Global Constraints.

- [ ] **Step 1:** `DashboardShell`: `SidebarProvider` dikendalikan `useSidebarPreference` (`open`/`onOpenChange`), `AppSidebar`, `SidebarInset` berisi `Topbar` (dengan `onToggleSidebar`), `<div className={contentClassName}>{children}</div>`, `DashboardFooter variant={footerVariant ?? "default"}`. Role `asisten` → `navChildren.kelas` diisi `useAsistenClasses(true)` bila prop tidak memberi.
- [ ] **Step 2:** `AppSidebar`: logo `/logo/bengkelkoding-text.png` (120×120, tautan `/`), `NavMenu` dari `getNavigation(role)`, `Separator`, `LogoutButton` (`id="tour-keluar"` untuk student, teks "Keluar"). Latar navy900, lebar 264px. Di mobile, klik tautan memanggil `setOpenMobile(false)`.
- [ ] **Step 3:** `NavMenuItem`: item dengan `href` tanpa anak → `SidebarMenuButton asChild` + `Link`, `isActive` dari `useActiveNav`, `id={tourId}`; item dengan anak → `Collapsible`, anak dari `children` atau `navChildren[id]`; status `loading` → teks "Loading...", kosong → "Tidak ada kelas aktif". Item aktif: aksen amber400, ikon versi Fill bila ada.
- [ ] **Step 4:** `Topbar` 64px: tombol `SidebarTrigger` dengan `aria-label="Buka atau tutup sidebar"`, `TopbarBreadcrumb` (item terakhir `aria-current="page"`; di < 768px hanya item `alwaysShow` dan terakhir yang tampil, sisanya di `DropdownMenu` "…"; item `loading` → `Skeleton`), `NotificationSlot` (mengembalikan `null`), `ProfileMenu`.
- [ ] **Step 5:** `ProfileMenu`: `fetchProfile()` dengan `Skeleton` saat memuat; `Avatar` gambar profil + fallback inisial; `DropdownMenu` dengan item "Pengaturan" → `/dashboard/${role}/profile` dan "Keluar" → `logoutAndRedirect`.
- [ ] **Step 6:** `index.ts` mengekspor hanya `DashboardShell`, `Topbar`, `getNavigation`, dan tipe.
- [ ] **Step 7: Verifikasi** `npm run test:dashboard-nav` (boundaries + ukuran file) → PASS; `npm run lint`; `npx tsc --noEmit 2>&1 | grep dashboard-navigation` → kosong; `npm run build` sukses. Shell belum dipakai layout mana pun.
- [ ] **Step 8: Commit** `feat(dashboard): tambahkan DashboardShell V3`

---

### Task 6: Pasang shell di alumni **[PR 5]**

**Files:**
- Modify: `app/(dashboard)/dashboard/alumni/layout.tsx`

- [ ] **Step 1:** Ganti seluruh JSX dan state sidebar dengan `DashboardShell role="alumni" breadcrumbItems={breadcrumbItems} footerVariant="with-links" contentClassName="flex-1 px-6 lg:px-10 py-6"`; `Suspense` dengan fallback "Memuat..." tetap membungkus `children`. Fungsi `modifyBreadcrumb` dan `ALWAYS_SHOW_MOBILE` tidak diubah. Hapus impor `Aside`, `Nav`, `StudentFooter`, `useState`, `useEffect` yang tidak terpakai.
- [ ] **Step 2: Verifikasi statis** lint, tsc file ini, build.
- [ ] **Step 3: Uji manual** akun alumni di 375/1024/1440px: checklist spec §7 butir 1–4, 6. Catat hasil per butir di deskripsi PR.
- [ ] **Step 4: Commit** `design(alumni): pakai DashboardShell V3`

---

### Task 7: Pasang shell di student **[PR 6]**

**Files:**
- Modify: `app/(dashboard)/dashboard/student/layout.tsx`
- Create: `features/student/dashboard-navigation/StudentDashboardShell.tsx` (komponen klien kecil yang memanggil `useClassroom()` dan `toStudentNavChildren`, lalu merender `DashboardShell`)

**Interfaces:**
- Consumes: `toStudentNavChildren` (Task 4), `DashboardShell` (Task 5).
- Produces: `StudentDashboardShell({ breadcrumbItems, children })`, diekspor dari `features/student/dashboard-navigation/index.ts`.

- [ ] **Step 1:** `StudentDashboardShell` harus dirender di dalam `ClassroomProvider`. Layout: `ClassroomProvider` → `StudentTour` → `StudentDashboardShell breadcrumbItems={modifiedData}` → `NotificationPopup` + `Suspense` (fallback "Loading...") + `children`; `footerVariant="with-links"`, `contentClassName="flex-1 px-6 py-6"`. `modifyBreadcrumb` tidak diubah.
- [ ] **Step 2: Verifikasi statis** lint, tsc, build, `npm run test:dashboard-nav`.
- [ ] **Step 3: Uji manual** akun student dengan kelas aktif dan riwayat, lalu akun tanpa kelas: checklist spec §7 butir 1–6, termasuk tur sampai `tour-keluar` dan `NotificationPopup`.
- [ ] **Step 4: Commit** `design(student): pakai DashboardShell V3`

---

### Task 8: Pasang shell di `[user]` **[PR 7]**

**Files:**
- Modify: `app/(dashboard)/dashboard/[user]/layout.tsx`

- [ ] **Step 1:** Dalam `LayoutInner`: role valid → `DashboardShell role={userRole as DashboardRole} breadcrumbItems={breadcrumbItems} footerVariant="default" contentClassName="flex-1 px-6 py-6"`; role tidak valid → `PageNotFound` (tidak berubah). `BreadcrumbLabelProvider` dan `useBreadcrumbItems` tetap. Hapus state sidebar, impor `Aside`, `Nav`, `Footer`, dan impor `NotificationPopup` yang tidak dipakai.
- [ ] **Step 2: Verifikasi statis** lint, tsc, build.
- [ ] **Step 3: Uji manual** superadmin, admin, dosen, asisten (asisten dengan kelas aktif dan tanpa kelas), plus URL `/dashboard/tamu` → `PageNotFound`; checklist spec §7.
- [ ] **Step 4: Commit** `design(dashboard): pakai DashboardShell V3 untuk superadmin, admin, dosen, asisten`

---

### Task 9: Topbar di halaman diskusi **[PR 8]**

**Files:**
- Modify: `app/(landing)/kursus/[id-kursus]/diskusi/page.tsx:18,237-243`

- [ ] **Step 1:** Ganti impor `Nav` dengan `import { Topbar } from "@/features/shared/dashboard-navigation"`; render `<Topbar />` di dalam `<div className="mb-10">` (tanpa `onToggleSidebar`, tanpa breadcrumb). Cabang `StudentHeader` tidak diubah.
- [ ] **Step 2: Verifikasi** lint, tsc, build; uji manual sebagai dosen/asisten/admin: topbar tampil tanpa tombol sidebar, Pengaturan dan Keluar berfungsi, tombol kembali dan konten diskusi tidak berubah.
- [ ] **Step 3: Commit** `design(diskusi): pakai Topbar V3`

---

### Task 10: Hapus komponen legacy **[PR 9]**

**Files:**
- Delete: `features/admin/components/{Aside,Nav,Footer}.tsx`, `features/student/components/{Aside,Footer}.tsx`, `app/component/dashboard/alumni/Aside.tsx`

- [ ] **Step 1:** Pastikan tidak ada pemakai: `grep -rnE "admin/components/(Aside|Nav|Footer)|student/components/(Aside|Footer)|component/dashboard/alumni/Aside" app features` → kosong.
- [ ] **Step 2:** Hapus file. `legacy-menu.fixture.json` tetap disimpan (test kesamaan menu tetap berjalan terhadap config).
- [ ] **Step 3: Verifikasi** lint, tsc, build, `npm run test:dashboard-nav` → PASS; smoke test satu akun per layout (alumni, student, admin) dan halaman diskusi.
- [ ] **Step 4: Commit** `chore(dashboard): hapus Aside, Nav, dan Footer lama`
