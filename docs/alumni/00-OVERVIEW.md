# Ringkasan Ekosistem & Data Role Alumni

Dokumen ini memetakan seluruh arsitektur data, model entitas, dan state management yang digunakan pada fitur **Role Alumni** di aplikasi `lms-bengkod-web` (branch `alumni-role-alumni`).

---

## 1. Latar Belakang & Ruang Lingkup
Fitur Role Alumni dirancang sebagai wadah jejaring profesional, linimasa komunitas, portofolio rekam jejak, dan bursa karir bagi purna-tugas Asisten Lab Bengkel Koding dan mahasiswa berprestasi UDINUS.

Saat ini antarmuka Role Alumni dibangun dengan arsitektur **Client-Side Simulation (Local State & LocalStorage)** yang kaya fitur, siap dihubungkan ke API backend (REST API Laravel).

---

## 2. Navigasi Sidebar (Role Alumni)
Sesuai konfigurasi di `features/admin/components/Aside.tsx`, sidebar untuk role `alumni` memiliki 3 menu utama:

| No | Label Menu | Path URL | Deskripsi Singkat |
|---|---|---|---|
| 1 | **Dashboard** | `/dashboard/alumni` | Linimasa feed aktivitas, postingan komunitas, komentar bertingkat, dan berbagi postingan. |
| 2 | **Profil Saya** | `/dashboard/alumni/profil` | Portofolio komprehensif alumni (Header, Bio, Proyek, Organisasi, Pendidikan, Sertifikasi, Penghargaan, dan Keahlian). |
| 3 | **Lowongan Kerja** | `/dashboard/alumni/lowongan` | Portal bursa kerja & magang mitra (Pencarian, Filter, Detail Loker, Simpan Loker, dan Formulir Lamaran). |

*(Catatan: Rute `/dashboard/alumni/karir` secara otomatis me-redirect pengguna ke `/dashboard/alumni/lowongan`, dan rute dinamis `/dashboard/alumni/[id]` menampilkan profil publik alumni lain)*.

---

## 3. Sumber Data & State Management
Seluruh data pada branch ini dikelola secara terstruktur melalui modul-modul berikut:

- `app/(dashboard)/dashboard/alumni/_components/alumniDirectory.ts`:
  Master data direktori alumni (`ALUMNI_DIRECTORY`), koneksi jaringan, verifikasi, dan profil dasar.
- `app/(dashboard)/dashboard/alumni/_components/postsData.ts`:
  Manajemen data postingan linimasa (`bengkod_alumni_posts`), komentar, balasan, dan like.
- `app/(dashboard)/dashboard/alumni/_components/jobsData.ts`:
  Master data lowongan pekerjaan (`INITIAL_JOBS`), lowongan tersimpan (`bengkod_saved_jobs`), dan riwayat lamaran (`bengkod_job_applications`).
- `app/(dashboard)/dashboard/alumni/_components/mediaUtils.ts`:
  Manajemen media unggahan, thumbnail, favicon loader otomatis, dan URL parser.

---

## 4. Daftar Dokumen Detail Per Halaman
Dokumentasi teknis rinci per halaman telah dibagi ke dalam berkas-berkas berikut:
1. [[01-DASHBOARD-FEED.md|01. Halaman Dashboard (Linimasa & Postingan)]]
2. [[02-PROFIL-SAYA.md|02. Halaman Profil Saya (Portofolio Komprehensif)]]
3. [[03-LOWONGAN-KERJA.md|03. Halaman Lowongan Kerja (Jobs & Lamaran)]]
