# Spesifikasi Halaman: Profil Saya (Portofolio Komprehensif)

- **URL:** `/dashboard/alumni/profil`
- **File Utama:** `app/(dashboard)/dashboard/alumni/profil/page.tsx`
- **Tipe Halaman:** Portofolio Profesional & Rekam Jejak Akademik/Industri (Mirip LinkedIn Profile Page)

---

## 1. Ikhtisar & Tujuan Halaman
Halaman ini adalah resume digital komprehensif bagi alumni. Dirancang untuk menampilkan identitas profesional, pencapaian proyek laboratorium Bengkel Koding, riwayat kepengurusan/asisten, riwayat akademik, lisensi & sertifikasi industri, serta daftar keahlian terverifikasi.

---

## 2. Struktur Data & Entitas

### A. Informasi Profil Utama (`AlumniProfile`)
Tersimpan di `localStorage` dengan kunci `bengkod_alumni_profile`:
```typescript
export interface AlumniProfile {
  name: string;                    // Nama lengkap dengan gelar
  firstName: string;               // Nama depan
  lastName: string;                // Nama belakang
  headline: string;                // Tagline profesional (posisi & fokus minat)
  batch: string;                   // Angkatan alumni (misal: "2024")
  isVerified: boolean;             // Centang biru verifikasi resmi Bengkel Koding
  location: string;                // Lokasi domisili lengkap
  countryCode: string;             // Kode negara (misal: "ID")
  city: string;                    // Kota domisili
  industry: string;                // Sektor industri (misal: "Teknologi & Informasi")
  university: string;              // Perguruan tinggi ("Universitas Dian Nuswantoro")
  connections: number;             // Jumlah relasi jejaring alumni
  followers: number;               // Jumlah pengikut
  linkedin?: string;               // Tautan akun LinkedIn
  github?: string;                 // Tautan profil GitHub
  website?: string;                // Tautan website personal / portofolio
  email: string;                   // Email resmi alumni
  about: string;                   // Ringkasan bio, latar belakang, dan riwayat asisten lab
  avatarUrl: string;               // URL foto profil alumni
  coverImageUrl?: string;          // URL gambar sampul kustom
  coverGradient?: string;          // Class warna gradient sampul default
}
```

### B. Portofolio Proyek (`ProjectItem`)
Daftar karya nyata, aplikasi, atau riset yang dikerjakan alumni:
```typescript
export interface ProjectItem {
  id: number;
  title: string;                   // Judul proyek (misal: "UMKM Success Probability Prediction")
  period: string;                  // Rentang waktu pengerjaan (misal: "Jun 2026 – Jun 2026")
  desc: string;                    // Deskripsi detail teknis & metodologi proyek
  tags: string[];                  // Tag teknologi/topik (misal: ["Deep Learning", "SHAP Values"])
  contributor?: string;            // Nama kontributor utama (nama teks)
  contributorId?: string;          // ID alumni di ALUMNI_DIRECTORY untuk tautan langsung
  contributorAvatar?: string;      // Avatar kontributor
  contributors?: {                 // Dukungan multi-kontributor kolaboratif
    id: string;
    name: string;
    avatarUrl: string;
  }[];
  linkUrl: string;                 // Tautan repositori GitHub atau Live Demo
  imageUrl?: string;               // Thumbnail cover proyek
  media?: MediaItem[];             // Lampiran berkas atau galeri tangkapan layar
}
```

### C. Pengalaman Organisasi (`OrganizationItem`)
Riwayat keikutsertaan organisasi kemahasiswaan atau kepanitiaan:
```typescript
export interface OrganizationItem {
  id: number;
  abbr: string;                    // Singkatan nama organisasi (misal: "HMTI", "CC")
  name: string;                    // Nama lengkap organisasi
  role: string;                    // Jabatan/posisi (misal: "Staff Riset & Teknologi")
  period: string;                  // Masa bakti (misal: "Okt 2024 – Sekarang")
  affiliated: string;              // Lembaga penaung (misal: "Universitas Dian Nuswantoro")
  tags: string[];                  // Tag lingkup kegiatan
  desc: string;                    // Uraian tugas, tanggung jawab, dan dampak
  logoUrl?: string;                // Logo organisasi
}
```

### D. Riwayat Pendidikan (`EducationItem`)
Jejak formal pendidikan alumni:
```typescript
export interface EducationItem {
  id: number;
  name: string;                    // Nama institusi pendidikan
  major: string;                   // Program studi / jurusan (misal: "S1 Teknik Informatika")
  degree?: string;                 // Jenjang gelar (misal: "Sarjana Komputer")
  period: string;                  // Rentang tahun studi
  tags: string[];                  // Fokus keilmuan yang dipelajari
  logoUrl?: string;                // Lambang institusi
  isCurrent?: boolean;             // Status apakah masih menempuh studi
}
```

### E. Lisensi & Sertifikasi (`CertificationItem`)
Sertifikat kompetensi profesional berskala nasional atau global:
```typescript
export interface CertificationItem {
  id: number;
  name: string;                    // Nama sertifikat (misal: "Google Data Analytics")
  issuer: string;                  // Lembaga penerbit (misal: "Google Career Certificates")
  date: string;                    // Bulan & tahun terbit
  credId: string;                  // ID Kredensial resmi untuk pembuktian keaslian
  tags: string[];                  // Tag kompetensi yang diuji (SQL, Tableau, R, dsb.)
  url: string;                     // URL halaman verifikasi kredensial
  logoUrl?: string;                // Logo penerbit
  logoBg?: string;                 // Warna latar badge logo
  logoLabel?: string;              // Teks/ikon inisial logo
}
```

### F. Keahlian & Keterampilan (`Skill`)
Pemetaan kompetensi yang dimiliki alumni:
```typescript
export interface Skill {
  id: string;
  name: string;                    // Nama keahlian (Python, React, Machine Learning, dsb.)
  category?: string;               // Kategori (Bahasa Pemrograman, Framework, Tools, Soft Skill)
  endorsements?: number;           // Jumlah dukungan keahlian
  associatedProjects?: number[];   // Relasi ID proyek yang membuktikan keahlian ini
}
```

---

## 3. Komponen & Fitur Interaktif pada Halaman

1. **Header Hero Section:**
   - Visual banner sampul gradient / foto kustom.
   - Foto profil besar (hero avatar) dengan indikator badge verifikasi resmi.
   - Tombol **Edit Profil** (`EditProfileModal`): Mengubah nama, headline, angkatan, domisili, email, tautan LinkedIn, GitHub, dan website.
   - Tombol shortcut tautan sosial media langsung.

2. **Bagian "Tentang" (About Section):**
   - Paparan narasi profil profesional dan dedikasi mengajar saat menjadi Asisten Praktikum Bengkel Koding.
   - Modal edit ringkasan profil (`EditAboutModal`).

3. **Bagian Portofolio Proyek:**
   - Kartu proyek bergaya showcase dengan thumbnail otomatis (mendukung deteksi favicon dari link GitHub).
   - Label kontributor kolaboratif yang dapat diklik langsung untuk membuka profil rekan alumni terkait.
   - Modal tambah & kelola proyek (`AddProjectModal` dan `EditProjectModal`) yang dilengkapi dengan `ContributorPicker`.

4. **Bagian Lisensi & Sertifikasi:**
   - Kartu sertifikasi lengkap dengan ID Kredensial dan tombol tautan langsung ke URL verifikasi sertifikat.

5. **Bagian Pendidikan & Pengalaman Organisasi:**
   - Daftar institusi pendidikan dan peran organisasi dengan logo dan deskripsi tanggung jawab.

6. **Bagian Keahlian (Skills):**
   - Menampilkan preview keahlian teratas dengan tombol *"Tampilkan semua keahlian"*.
   - Modal kelola keahlian (`AddSkillsModal`, `EditSkillModal`, `DeleteSkillsModal`).
