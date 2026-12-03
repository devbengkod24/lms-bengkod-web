# Spesifikasi Halaman: Lowongan Kerja (Portal Karir Mitra)

- **URL:** `/dashboard/alumni/lowongan` (juga menerima redirect dari `/dashboard/alumni/karir`)
- **File Utama:** `app/(dashboard)/dashboard/alumni/lowongan/page.tsx`
- **Tipe Halaman:** Portal Bursa Karir & Magang (Mirip LinkedIn Jobs)

---

## 1. Ikhtisar & Tujuan Halaman
Halaman ini memfasilitasi alumni Bengkel Koding dalam menemukan peluang karir, pekerjaan penuh waktu (full-time), magang (internship), atau proyek kontrak dari perusahaan mitra industri terpercaya. Dilengkapi fitur pencarian multi-kriteria, panel tinjau detail lowongan, penanda bookmark tersimpan, serta alur pelamaran langsung (Easy Apply).

---

## 2. Struktur Data & Entitas

### A. Data Lowongan Pekerjaan (`JobPosting`)
Dikelola di `app/(dashboard)/dashboard/alumni/_components/jobsData.ts`:
```typescript
export interface JobPosting {
  id: string;                      // ID unik lowongan (misal: "job-1")
  title: string;                   // Judul posisi (misal: "Junior Machine Learning Engineer")
  company: string;                 // Nama perusahaan (misal: "PT Telkom Indonesia")
  companyLogo: string;             // Logo perusahaan
  location: string;                // Lokasi kantor (misal: "Jakarta Selatan, DKI Jakarta")
  workModel:                       // Model kehadiran kerja
    | "Jarak Jauh (Remote)"
    | "Hybrid"
    | "Di Kantor (On-site)";
  employmentType:                  // Tipe ikatan kerja
    | "Penuh Waktu (Full-time)"
    | "Magang (Internship)"
    | "Kontrak (Contract)"
    | "Paruh Waktu (Part-time)";
  experienceLevel:                 // Tingkat pengalaman yang dicari
    | "Magang"
    | "Fresh Graduate"
    | "Junior (0-2 tahun)"
    | "Mid-Level (2-4 tahun)"
    | "Senior (5+ tahun)";
  salaryRange: string;             // Estimasi gaji (misal: "Rp 8.000.000 - Rp 13.000.000 / bulan")
  datePosted: string;              // Waktu penayangan lowongan
  applicantsCount: number;         // Jumlah pelamar yang sudah masuk
  isEasyApply: boolean;            // Dukungan lamar langsung via portal Bengkod
  isPartner: boolean;              // Badge mitra resmi Bengkel Koding / UDINUS
  industry: string;                // Sektor industri perusahaan
  companySize: string;             // Skala jumlah karyawan perusahaan
  companyWebsite: string;          // Tautan website resmi perusahaan
  aboutCompany: string;            // Profil singkat perusahaan
  description: string;             // Deskripsi ringkas peran pekerjaan
  responsibilities: string[];      // Daftar tanggung jawab utama
  qualifications: string[];        // Daftar persyaratan kualifikasi
  skillsRequired: string[];        // Keahlian teknis yang dibutuhkan (tag skill)
  benefits: string[];              // Tunjangan & fasilitas (BPJS, asuransi, dsb.)
  alumniConnections: {             // Jejak alumni Bengkod yang sudah bekerja di perusahaan tsb
    name: string;
    avatar: string;
    role: string;
    batch: string;
  }[];
}
```

### B. Riwayat Lamaran Pekerjaan (`JobApplication`)
Tersimpan di `localStorage` dengan kunci `bengkod_job_applications`:
```typescript
export interface JobApplication {
  id: string;                      // ID unik pengiriman lamaran
  jobId: string;                   // ID lowongan yang dilamar
  jobTitle: string;                // Posisi lowongan saat dilamar
  company: string;                 // Nama perusahaan
  appliedAt: string;               // Tanggal & jam pengiriman lamaran
  status:                          // Tahapan seleksi lamaran
    | "Terkirim"
    | "Ditinjau"
    | "Wawancara"
    | "Diterima"
    | "Ditolak";
  // Data Pelamar yang Terkirim:
  fullName: string;
  email: string;
  phone: string;
  location: string;
  resumeFileName?: string;
  portfolioUrl?: string;
  notes?: string;
}
```

---

## 3. Komponen & Fitur Interaktif pada Halaman

### 1. Sistem Filter & Pencarian Cepat
- **Kotak Input:**
  - Pencarian kata kunci (posisi jabatan, perusahaan, keahlian teknis).
  - Pencarian filter kota/lokasi penempatan.
- **Dropdown Filter Lanjutan:**
  - Model Kerja: *Semua*, *Remote*, *Hybrid*, *On-site*.
  - Jenis Pekerjaan: *Semua*, *Full-time*, *Internship*, *Contract*, *Part-time*.
  - Pengalaman: *Semua*, *Fresh Graduate*, *Junior*, *Mid-Level*, *Senior*.

### 2. Tab Navigasi Karir
- **Jelajahi (`explore`):** Menampilkan seluruh lowongan yang lolos filter pencarian.
- **Tersimpan (`saved`):** Menyaring hanya lowongan yang ditandai bookmark oleh alumni (tersimpan di `bengkod_saved_jobs`).
- **Lamaran Saya (`applied`):** Daftar seluruh posisi yang sudah pernah dilamar oleh alumni beserta badge status tahapan seleksi (*Terkirim*, *Ditinjau*, dsb.).

### 3. Layout Split Dua Kolom (Master-Detail)
- **Kolom Kiri (Daftar Kartu):**
  - Kartu ringkas lowongan menampilkan logo perusahaan, judul posisi, nama kantor, model kerja, estimasi gaji, dan tag status mitra.
  - Menandai kartu yang sedang aktif dipilih.
  - Tombol aksi cepat bookmark/simpan lowongan.
- **Kolom Kanan (Detail Lowongan Terpilih):**
  - Header detail dengan tombol utama **"Lamar Sekarang"** (`ApplyJobModal`).
  - Badge koneksi alumni: Menampilkan foto dan nama rekan sesama alumni Bengkod yang sudah berkarir di perusahaan tersebut untuk mempermudah jejaring/referral.
  - Rincian deskripsi lengkap, poin-poin tanggung jawab, kualifikasi minimum, daftar keahlian yang dicocokkan dengan profil pelamar, serta daftar benefit.

### 4. Modal Pelamaran Kerja (`ApplyJobModal`)
- Mengambil profil alumni secara otomatis (nama, email, nomor HP, domisili, tautan LinkedIn & GitHub).
- Unggah berkas Curriculum Vitae (CV / Resume) berformat PDF.
- Input catatan pengantar (surat motivasi ringkas) untuk recruiter.
- Simpan lamaran ke state lokal dan langsung memunculkan feedback notifikasi sukses.
