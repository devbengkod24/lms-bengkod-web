# Spesifikasi Halaman: Dashboard (Linimasa Komunitas)

- **URL:** `/dashboard/alumni`
- **File Utama:** `app/(dashboard)/dashboard/alumni/page.tsx`
- **Tipe Halaman:** Feed Linimasa Sosial / Community Feed (Mirip LinkedIn Post Feed)

---

## 1. Ikhtisar & Tujuan Halaman
Halaman ini adalah beranda utama role Alumni yang menyajikan linimasa interaktif antar-alumni Bengkel Koding. Pengguna dapat membaca postingan kabar karir, riset, pencapaian proyek, membagikan postingan baru, memberikan reaksi (like), berkomentar secara berbalas (threaded comments), serta membagikan atau mengirim postingan ke rekan alumni lain.

---

## 2. Struktur Data & Entitas

### A. Postingan Linimasa (`ActivityPost`)
Tersimpan di `localStorage` dengan kunci `bengkod_alumni_posts`:
```typescript
export interface ActivityPost {
  id: number;
  author: string;                  // Nama pembuat postingan (misal: "Aisha Dwi Rahmawati")
  headline: string;                // Headline singkat profesi / peran
  avatar: string;                  // URL foto profil pembuat postingan
  time: string;                    // Format waktu relatif (misal: "2j yang lalu", "3 hari yang lalu")
  isVerified?: boolean;            // Status lencana terverifikasi (centang biru)
  text: string;                    // Isi konten teks postingan
  likes: number;                   // Jumlah like / apresiasi
  comments: number;                // Total jumlah komentar
  isLiked?: boolean;               // Status apakah user aktif sudah memberi like
  tags?: string[];                 // Topik / tagar postingan
  media?: MediaItem[];             // Lampiran media (gambar, dokumen, atau tautan luar)
  // Kompatibilitas media langsung:
  imageUrl?: string;               // URL gambar utama postingan (opsional)
  linkUrl?: string;                // URL tautan luar (opsional)
  linkTitle?: string;              // Judul tautan preview
  linkDesc?: string;               // Deskripsi ringkas tautan
}
```

### B. Komentar & Balasan Bertingkat (`CommentItem` & `CommentReply`)
Mendukung interaksi diskusi bertingkat (threaded replies):
```typescript
export interface CommentReply {
  id: number;
  author: string;
  avatar: string;
  text: string;
  time: string;
  likes: number;
}

export interface CommentItem {
  id: number;
  author: string;
  headline?: string;
  avatar: string;
  text: string;
  time: string;
  likes: number;
  replies?: CommentReply[];        // Daftar balasan spesifik untuk komentar ini
}
```

---

## 3. Komponen & Fitur Interaktif

### 1. Kotak Pembuat Postingan (Create Post Widget)
- Menampilkan avatar dan tombol trigger `"Mulai buat postingan..."`.
- Shortcut aksi cepat:
  - **Foto / Gambar:** Membuka modal unggah media gambar.
  - **Tautan Artikel / Proyek:** Membuka modal penautan URL portofolio/artikel.

### 2. Modal Buat & Edit Postingan (`PostModals.tsx`)
- Form pengisian teks postingan dengan textarea responsif.
- Pemilih media (`MediaPicker`): Mendukung unggah gambar lokal (base64 preview) atau tautan URL dengan penarikan favicon/metadata otomatis.
- Pengaturan privasi postingan: Publik, Alumni Bengkel Koding, atau Hanya Saya.
- Simpan draft dan sinkronisasi otomatis ke linimasa melalui event `bengkod_posts_updated`.

### 3. Interaksi Tiap Postingan (Post Card)
- **Header Postingan:** Menampilkan foto profil, nama pembuat (dapat diklik menuju `/dashboard/alumni/[id]`), headline, lencana verifikasi, dan tombol menu tindakan (Edit / Hapus jika pemilik post).
- **Konten & Media:** Render paragraf teks, badge tagar topik, dan kartu media/gambar thumbnail yang rapi.
- **Bar Aksi Bawah:**
  - **Suka (Like):** Reaksi instan dengan perubahan warna ikon dan counter like.
  - **Komentar:** Toggle accordion untuk membuka/menutup kolom komentar.
  - **Bagikan (Share):** Dropdown menu dengan 3 opsi:
    1. *Salin Tautan Postingan* (disalin ke clipboard).
    2. *Bagikan dengan Pendapat* (membuka modal kutip/repost dengan komentar pengguna).
    3. *Kirim ke Alumni Lain* (membuka modal pemilih rekan dari direktori alumni dengan input pesan personal).

### 4. Sistem Komentar Threaded
- Input penambahan komentar baru di bawah postingan.
- Tiap komentar memiliki tombol suka komentar dan tombol *"Balas"*.
- Tombol *"Balas"* membuka input inline untuk membalas spesifik ke komentar terkait, menghasilkan struktur bertingkat.
