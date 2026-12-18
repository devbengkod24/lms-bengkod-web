import type { NotificationItem } from "../types";

export function getNotificationsForRole(role: string): NotificationItem[] {
  const base = `/dashboard/${role}`;

  if (role === "superadmin" || role === "admin") {
    return [
      {
        id: 1,
        title: "Pengajuan izin baru: Budi Santoso",
        body: "Budi Santoso mengajukan izin sakit untuk Pertemuan 7 kelas Pemrograman Web A11.4501.",
        time: "10 menit yang lalu",
        read: false,
        category: "absence",
        targetPath: `${base}/absensi`,
      },
      {
        id: 2,
        title: "Feedback baru untuk kursus Dasar HTML & CSS",
        body: "Rina Aprilia memberi rating 5 bintang.",
        time: "2 jam yang lalu",
        read: false,
        category: "feedback",
        targetPath: `${base}/feedback`,
      },
      {
        id: 3,
        title: "Pengumuman: Perubahan jadwal praktikum",
        body: "Praktikum minggu depan dipindah ke hari Kamis pukul 13.00 di Lab D.2.J.",
        time: "Kemarin, 15.20",
        read: false,
        category: "announcement",
        targetPath: `${base}/kelas`,
      },
      {
        id: 4,
        title: "Pengingat UTS Basis Data",
        body: "UTS Basis Data akan dimulai 20 Oktober 2026 pukul 10.00. Persiapkan dirimu!",
        time: "08 Okt 2026, 09.00",
        read: true,
        category: "schedule",
        targetPath: `${base}/kelas`,
      },
      {
        id: 5,
        title: "Token periode Ganjil akan kedaluwarsa",
        body: "12 token belum digunakan akan kedaluwarsa pada 31 Desember 2026.",
        time: "28 Agu 2026, 14.11",
        read: true,
        category: "token",
        targetPath: `${base}/token`,
      },
    ];
  }

  return [
    {
      id: 1,
      title: "Pengajuan izin baru pada kelas Anda",
      body: "Ada pengajuan izin mahasiswa yang menunggu persetujuan pada daftar absensi.",
      time: "10 menit yang lalu",
      read: false,
      category: "absence",
      targetPath: `${base}/absensi`,
    },
    {
      id: 2,
      title: "Pengumpulan tugas baru masuk",
      body: "Mahasiswa telah mengumpulkan tugas terbaru di kelas yang Anda ampu.",
      time: "1 jam yang lalu",
      read: false,
      category: "announcement",
      targetPath: `${base}/kelas`,
    },
    {
      id: 3,
      title: "Jadwal pertemuan praktikum berikutnya",
      body: "Periksa materi dan daftar hadir sebelum sesi kelas dimulai.",
      time: "Kemarin, 15.20",
      read: true,
      category: "schedule",
      targetPath: `${base}/kelas`,
    },
  ];
}
