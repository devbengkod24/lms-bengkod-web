// ============================================================
// DIREKTORI ALUMNI — satu sumber kebenaran untuk data alumni
// yang sudah terdaftar. Dipakai oleh ContributorPicker (memilih
// kontributor proyek) dan halaman tujuan /dashboard/alumni/[id].
//
// Foto profil memakai URL publik; bila gagal dimuat, komponen
// akan jatuh ke placeholder lokal /img/user.png.
// ============================================================

export interface DirectoryAlumni {
  id: string;
  name: string;
  headline: string;
  batch: string;
  location: string;
  university: string;
  avatarUrl: string;
  about?: string;
  industry?: string;
  email?: string;
  linkedin?: string;
  github?: string;
  connections?: number;
  followers?: number;
  isVerified?: boolean;
}

export const ALUMNI_DIRECTORY: DirectoryAlumni[] = [
  {
    id: "aisha-dwi-rahmawati",
    name: "Aisha Dwi Rahmawati",
    headline:
      "Data Scientist & Data Analyst | Undergraduate Student at Dian Nuswantoro University",
    batch: "2024",
    location: "Kota Kudus, Jawa Tengah, Indonesia",
    university: "Universitas Dian Nuswantoro",
    avatarUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDQkqiGxfpLtkXDEKfHU0tytBlAdYOIRApOBc3Rrfb-wksiGmnXvPWKEbITsZPyx43epH_tQ8k1KIEQklEmpoc09jyf9Yk3NTHeh5I6TzbOe0Q8UIjlb_iAe9dyVNCAj0VzKo2h3OLkXJZKE-Lw5tDfOl5mmRKs03CL47_dpKCK7OKFkd_FBKfKWG0n_tEq3rLVnPyDCp9a9HgYZirkZebLiIeibs6M0W2dYWkzCzoMe7JX3BJMqnc_nQ",
    industry: "Teknologi, Informasi, dan Internet",
    email: "aisha.rahma@alumni.dinus.ac.id",
    linkedin: "https://www.linkedin.com/in/aisharah",
    github: "https://github.com/aishaadr",
    connections: 75,
    followers: 77,
    isVerified: true,
    about:
      "Motivated Informatics Engineering student at Universitas Dian Nuswantoro Semarang with a strong passion for data science and business analysis. Berpengalaman mendalami arsitektur sistem Next.js, TypeScript, Python, dan Laravel.",
  },
  {
    id: "clarista",
    name: "Clarista",
    headline: "Machine Learning Engineer | Deep Learning & Data Analysis Enthusiast",
    batch: "2024",
    location: "Semarang, Jawa Tengah, Indonesia",
    university: "Universitas Dian Nuswantoro",
    avatarUrl: "https://i.pravatar.cc/150?img=45",
    industry: "Teknologi, Informasi, dan Internet",
    email: "clarista@alumni.dinus.ac.id",
    github: "https://github.com/clarista",
    connections: 128,
    followers: 143,
    isVerified: true,
    about:
      "Fokus pada pengembangan model prediktif dan interpretasi model (SHAP) untuk menyelesaikan permasalahan nyata di industri UMKM dan kesehatan.",
  },
  {
    id: "rafi-pratama",
    name: "Rafi Pratama",
    headline: "Fullstack Web Developer | Next.js, TypeScript & Laravel",
    batch: "2023",
    location: "Kota Semarang, Jawa Tengah, Indonesia",
    university: "Universitas Dian Nuswantoro",
    avatarUrl: "https://i.pravatar.cc/150?img=12",
    industry: "Teknologi, Informasi, dan Internet",
    email: "rafi.pratama@alumni.dinus.ac.id",
    github: "https://github.com/rafipratama",
    connections: 96,
    followers: 88,
    isVerified: true,
    about:
      "Membangun aplikasi web berskala produksi dengan fokus pada performa, aksesibilitas, dan pengalaman pengguna.",
  },
  {
    id: "nadia-safira",
    name: "Nadia Safira",
    headline: "UI/UX Designer | Product Design & Design System",
    batch: "2024",
    location: "Kota Kudus, Jawa Tengah, Indonesia",
    university: "Universitas Dian Nuswantoro",
    avatarUrl: "https://i.pravatar.cc/150?img=32",
    industry: "Desain",
    email: "nadia.safira@alumni.dinus.ac.id",
    linkedin: "https://www.linkedin.com/in/nadiasafira",
    connections: 152,
    followers: 201,
    isVerified: true,
    about:
      "Merancang antarmuka yang bersih dan berpusat pada pengguna, mulai dari riset, wireframe, hingga design system yang konsisten.",
  },
  {
    id: "bagas-wicaksono",
    name: "Bagas Wicaksono",
    headline: "IoT Engineer | Embedded Systems & Sensor Networks",
    batch: "2022",
    location: "Kota Surakarta, Jawa Tengah, Indonesia",
    university: "Universitas Dian Nuswantoro",
    avatarUrl: "https://i.pravatar.cc/150?img=13",
    industry: "Perangkat Keras & IoT",
    email: "bagas.wicaksono@alumni.dinus.ac.id",
    github: "https://github.com/bagaswic",
    connections: 64,
    followers: 71,
    about:
      "Mengembangkan sistem monitoring berbasis IoT dengan integrasi sensor, mikrokontroler, dan dashboard real-time.",
  },
  {
    id: "salsabila-putri",
    name: "Salsabila Putri",
    headline: "Mobile Developer | Flutter & Android",
    batch: "2024",
    location: "Kabupaten Jepara, Jawa Tengah, Indonesia",
    university: "Universitas Dian Nuswantoro",
    avatarUrl: "https://i.pravatar.cc/150?img=47",
    industry: "Teknologi, Informasi, dan Internet",
    email: "salsabila.putri@alumni.dinus.ac.id",
    connections: 87,
    followers: 95,
    isVerified: true,
    about:
      "Membangun aplikasi mobile lintas platform dengan pengalaman pengguna yang halus dan arsitektur yang mudah dirawat.",
  },
  {
    id: "dimas-aryo",
    name: "Dimas Aryo",
    headline: "Backend Engineer | Golang, Node.js & Cloud Infrastructure",
    batch: "2023",
    location: "Kota Semarang, Jawa Tengah, Indonesia",
    university: "Universitas Dian Nuswantoro",
    avatarUrl: "https://i.pravatar.cc/150?img=15",
    industry: "Teknologi, Informasi, dan Internet",
    email: "dimas.aryo@alumni.dinus.ac.id",
    github: "https://github.com/dimasaryo",
    connections: 110,
    followers: 102,
    about:
      "Merancang API berperforma tinggi dan infrastruktur cloud yang andal untuk aplikasi berskala besar.",
  },
  {
    id: "kirana-maheswari",
    name: "Kirana Maheswari",
    headline: "Data Analyst | Business Intelligence & Visualization",
    batch: "2024",
    location: "Kota Magelang, Jawa Tengah, Indonesia",
    university: "Universitas Dian Nuswantoro",
    avatarUrl: "https://i.pravatar.cc/150?img=44",
    industry: "Teknologi, Informasi, dan Internet",
    email: "kirana.maheswari@alumni.dinus.ac.id",
    connections: 73,
    followers: 80,
    about:
      "Mengubah data mentah menjadi wawasan bisnis melalui dashboard interaktif dan analisis statistik.",
  },
  {
    id: "fajar-nugroho",
    name: "Fajar Nugroho",
    headline: "Cybersecurity Analyst | Network Security & Pentest",
    batch: "2022",
    location: "Kota Semarang, Jawa Tengah, Indonesia",
    university: "Universitas Dian Nuswantoro",
    avatarUrl: "https://i.pravatar.cc/150?img=33",
    industry: "Keamanan Siber",
    email: "fajar.nugroho@alumni.dinus.ac.id",
    github: "https://github.com/fajarn",
    connections: 58,
    followers: 66,
    about:
      "Berfokus pada pengujian penetrasi, hardening sistem, dan peningkatan kesadaran keamanan informasi.",
  },
  {
    id: "intan-permata",
    name: "Intan Permata",
    headline: "Frontend Engineer | React, Vue & Design Systems",
    batch: "2024",
    location: "Kota Salatiga, Jawa Tengah, Indonesia",
    university: "Universitas Dian Nuswantoro",
    avatarUrl: "https://i.pravatar.cc/150?img=48",
    industry: "Teknologi, Informasi, dan Internet",
    email: "intan.permata@alumni.dinus.ac.id",
    linkedin: "https://www.linkedin.com/in/intanpermata",
    connections: 91,
    followers: 104,
    isVerified: true,
    about:
      "Menerjemahkan desain menjadi antarmuka yang responsif dan aksesibel dengan komponen yang dapat digunakan ulang.",
  },
];

// ------------------------------------------------------------
// HELPER
// ------------------------------------------------------------

/** Rute halaman profil alumni yang sudah terdaftar. */
export function alumniProfileHref(id: string): string {
  return `/dashboard/alumni/${id}`;
}

/** Cari alumni berdasarkan id. */
export function findAlumni(id: string | undefined | null): DirectoryAlumni | undefined {
  if (!id) return undefined;
  return ALUMNI_DIRECTORY.find((a) => a.id === id);
}

/** Cari alumni berdasarkan nama (untuk kompatibilitas data lama). */
export function findAlumniByName(name: string | undefined | null): DirectoryAlumni | undefined {
  if (!name) return undefined;
  const key = name.trim().toLowerCase();
  return ALUMNI_DIRECTORY.find((a) => a.name.trim().toLowerCase() === key);
}

/**
 * Pencarian alumni untuk dropdown pemilih kontributor.
 * Mencocokkan nama, headline, batch, kampus, dan lokasi.
 */
export function searchAlumni(query: string): DirectoryAlumni[] {
  const q = (query || "").trim().toLowerCase();
  if (!q) return ALUMNI_DIRECTORY;
  return ALUMNI_DIRECTORY.filter((a) =>
    [a.name, a.headline, a.batch, a.university, a.location, a.industry || ""]
      .join(" ")
      .toLowerCase()
      .includes(q),
  );
}

/** Inisial nama (maks. 2 huruf) untuk placeholder tanpa foto. */
export function initialsOf(name: string): string {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
