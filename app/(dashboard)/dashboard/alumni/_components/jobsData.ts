// ============================================================
// DATA & STATE LOWONGAN KERJA ALUMNI (JOBS PORTAL)
// Meniru LinkedIn Jobs dengan standar industri dan kemitraan
// resmi Bengkel Koding & Universitas Dian Nuswantoro.
// ============================================================

export interface JobPosting {
  id: string;
  title: string;
  company: string;
  companyLogo: string;
  location: string;
  workModel: "Jarak Jauh (Remote)" | "Hybrid" | "Di Kantor (On-site)";
  employmentType: "Penuh Waktu (Full-time)" | "Magang (Internship)" | "Kontrak (Contract)" | "Paruh Waktu (Part-time)";
  experienceLevel: "Magang" | "Fresh Graduate" | "Junior (0-2 tahun)" | "Mid-Level (2-4 tahun)" | "Senior (5+ tahun)";
  salaryRange: string;
  datePosted: string;
  applicantsCount: number;
  isEasyApply: boolean;
  isPartner: boolean;
  industry: string;
  companySize: string;
  companyWebsite: string;
  aboutCompany: string;
  description: string;
  responsibilities: string[];
  qualifications: string[];
  skillsRequired: string[];
  benefits: string[];
  alumniConnections: {
    name: string;
    avatar: string;
    role: string;
    batch: string;
  }[];
}

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  companyLogo: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  applicantLocation: string;
  resumeFileName: string;
  portfolioUrl?: string;
  linkedinUrl?: string;
  coverNote?: string;
  // Label status yang dipakai badge pada lowongan/page.tsx.
  status:
    | "Lamaran Terkirim"
    | "Ditinjau oleh HR"
    | "Wawancara Teknis"
    | "Diterima / Penawaran"
    | "Diterima"
    | "Ditolak"
    | "Proses Interview";
  appliedAt: string;
}

export const INITIAL_JOBS: JobPosting[] = [
  {
    id: "job-goto-ai-eng",
    title: "Junior AI & Machine Learning Engineer",
    company: "GoTo Group (Gojek & Tokopedia)",
    companyLogo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=80",
    location: "Jakarta Selatan, DKI Jakarta",
    workModel: "Hybrid",
    employmentType: "Penuh Waktu (Full-time)",
    experienceLevel: "Fresh Graduate",
    salaryRange: "Rp 12.000.000 - Rp 18.000.000 / bulan",
    datePosted: "1 hari lalu",
    applicantsCount: 28,
    isEasyApply: true,
    isPartner: true,
    industry: "Internet & Teknologi Finansial",
    companySize: "5.000+ Karyawan",
    companyWebsite: "https://gotocompany.com",
    aboutCompany: "GoTo adalah ekosistem digital terbesar di Indonesia yang menggabungkan layanan on-demand (Gojek), e-commerce (Tokopedia), dan layanan keuangan (GoTo Financial). Kami membangun solusi cerdas untuk jutaan pengguna.",
    description: "Kami mencari talenta alumni berbakat di bidang AI dan Rekayasa Data untuk bergabung dalam tim Applied Machine Learning GoTo. Anda akan bekerja sama dengan Principal Engineers untuk mengembangkan model prediktif, personalization algorithms, dan NLP processing pipelines berkinerja tinggi.",
    responsibilities: [
      "Mengembangkan, mengevaluasi, dan melakukan deployment model machine learning untuk sistem rekomendasi real-time.",
      "Melakukan data wrangling, feature engineering, dan eksplorasi dataset skala besar menggunakan Python, Spark, dan SQL.",
      "Berkolaborasi dengan tim backend engineer untuk mengintegrasikan model ke microservices arsitektur Go/Python.",
      "Memantau performa model di production dan melakukan A/B testing secara berkala.",
    ],
    qualifications: [
      "Lulusan S1 Informatika, Sistem Informasi, Sains Data, atau Matematika Terapan.",
      "Kemampuan kuat dalam bahasa pemrograman Python (Pandas, NumPy, Scikit-learn, PyTorch/TensorFlow).",
      "Memahami konsep dasar MLOps, Docker containerization, dan RESTful API.",
      "Nilai tambah bagi alumni yang pernah mengerjakan capstone sentiment analysis atau computer vision di Bengkel Koding.",
    ],
    skillsRequired: ["Python", "Machine Learning", "Data Science", "SQL", "Docker", "PyTorch", "Git"],
    benefits: [
      "Gaji kompetitif + Bonus Kinerja Tahunan",
      "Asuransi Kesehatan Komprehensif (Rawat Inap + Rawat Jalan + Gigi)",
      "Tunjangan Laptop MacBook Pro M3 & Home-Office Allowance",
      "Subsidi Kursus Pelatihan & Sertifikasi Cloud Profesional",
      "Jam kerja fleksibel dengan budaya kerja inklusif",
    ],
    alumniConnections: [
      {
        name: "Clarista",
        avatar: "https://i.pravatar.cc/150?img=45",
        role: "Associate ML Engineer",
        batch: "2024",
      },
      {
        name: "Gesang Bagas Wicaksono",
        avatar: "https://i.pravatar.cc/150?img=11",
        role: "Data Analyst",
        batch: "2023",
      },
    ],
  },
  {
    id: "job-mandiri-frontend",
    title: "Frontend Web Developer (Next.js & TypeScript)",
    company: "PT Bank Mandiri (Persero) Tbk - Digital Banking",
    companyLogo: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=120&auto=format&fit=crop&q=80",
    location: "Jakarta Pusat / Semarang",
    workModel: "Hybrid",
    employmentType: "Penuh Waktu (Full-time)",
    experienceLevel: "Junior (0-2 tahun)",
    salaryRange: "Rp 10.000.000 - Rp 15.000.000 / bulan",
    datePosted: "3 hari lalu",
    applicantsCount: 45,
    isEasyApply: true,
    isPartner: true,
    industry: "Perbankan & Jasa Keuangan",
    companySize: "10.000+ Karyawan",
    companyWebsite: "https://bankmandiri.co.id",
    aboutCompany: "Bank Mandiri adalah salah satu bank BUMN terbesar di Indonesia yang memimpin transformasi perbankan digital melalui Livin' by Mandiri dan Kopra by Mandiri.",
    description: "Divisi Digital Engineering Bank Mandiri membuka kesempatan bagi talenta alumni software engineering untuk membangun antarmuka web portal perbankan modern yang aman, responsif, dan berkecepatan tinggi.",
    responsibilities: [
      "Mengembangkan komponen UI/UX modern berbasis Next.js App Router, React, dan TypeScript yang scalable.",
      "Mengintegrasikan antarmuka dengan API perbankan terenkripsi sesuai standar keamanan OWASP.",
      "Mengoptimalkan performa web aplikasi, loading speed, dan aksesibilitas lintas peramban.",
      "Berpartisipasi aktif dalam code review dan automated testing (Jest, Cypress).",
    ],
    qualifications: [
      "S1 Teknik Informatika / Ilmu Komputer.",
      "Menguasai Next.js, React, TypeScript, dan TailwindCSS dengan standar kode bersih.",
      "Paham pengelolaan state (Zustand / Redux) dan asynchronous data fetching.",
      "Disiplin, teliti, dan memiliki semangat belajar arsitektur enterprise.",
    ],
    skillsRequired: ["Next.js", "TypeScript", "React", "TailwindCSS", "REST API", "Git", "Jest"],
    benefits: [
      "Paket remunerasi BUMN terkemuka + Tunjangan Hari Raya & Insentif",
      "Asuransi Kesehatan Mandiri Inhealth Platinum",
      "Jalur karier terstruktur menuju Lead Frontend Engineer",
      "Cuti tahunan 15 hari + Program Well-being karyawan",
    ],
    alumniConnections: [
      {
        name: "Aisha Dwi Rahmawati",
        avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuDQkqiGxfpLtkXDEKfHU0tytBlAdYOIRApOBc3Rrfb-wksiGmnXvPWKEbITsZPyx43epH_tQ8k1KIEQklEmpoc09jyf9Yk3NTHeh5I6TzbOe0Q8UIjlb_iAe9dyVNCAj0VzKo2h3OLkXJZKE-Lw5tDfOl5mmRKs03CL47_dpKCK7OKFkd_FBKfKWG0n_tEq3rLVnPyDCp9a9HgYZirkZebLiIeibs6M0W2dYWkzCzoMe7JX3BJMqnc_nQ",
        role: "Data & Systems Specialist",
        batch: "2024",
      },
    ],
  },
  {
    id: "job-traveloka-data-analyst",
    title: "Product Data Analyst",
    company: "Traveloka",
    companyLogo: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=120&auto=format&fit=crop&q=80",
    location: "Tangerang Selatan, Banten",
    workModel: "Hybrid",
    employmentType: "Penuh Waktu (Full-time)",
    experienceLevel: "Junior (0-2 tahun)",
    salaryRange: "Rp 11.000.000 - Rp 16.500.000 / bulan",
    datePosted: "Baru saja",
    applicantsCount: 16,
    isEasyApply: true,
    isPartner: true,
    industry: "Travel & Lifestyle Superapp",
    companySize: "2.000+ Karyawan",
    companyWebsite: "https://traveloka.com",
    aboutCompany: "Traveloka adalah platform perjalanan dan gaya hidup terkemuka di Asia Tenggara yang memberikan akses pemesanan tiket, akomodasi, dan layanan finansial.",
    description: "Kami mencari Product Data Analyst yang berorientasi pada data insights untuk membantu Product Manager memahami tren perilaku pengguna, konversi transaksi, dan peluang monetisasi fitur baru.",
    responsibilities: [
      "Merancang metrik performa produk dan membangun dashboard interaktif (Tableau / Looker / Metabase).",
      "Menjalankan query SQL kompleks di Google BigQuery untuk ekstraksi dan pemodelan data harian.",
      "Menganalisis hasil eksperimen A/B testing dan memberikan rekomendasi strategis ke tim bisnis.",
      "Menyusun laporan data bulanan yang komprehensif bagi pemangku kepentingan.",
    ],
    qualifications: [
      "Keahlian tinggi dalam SQL analitis (Window Functions, Aggregations, Joins).",
      "Mahir Python atau R untuk analisis statistik dan pembersihan data.",
      "Pengalaman menggunakan Tableau, Power BI, atau Google Looker Studio.",
      "Komunikasi yang jelas dalam mempresentasikan data teknis ke audiens non-teknis.",
    ],
    skillsRequired: ["SQL", "Data Analysis", "Python", "Tableau", "Looker", "BigQuery", "A/B Testing"],
    benefits: [
      "Traveloka Employee Travel Credit voucher tahunan",
      "Asuransi Kesehatan Pribadi & Tanggungan Keluarga",
      "Lingkungan kerja hybrid yang fleksibel (2 hari kantor, 3 hari WFH)",
      "Program mentoring langsung bersama Head of Analytics",
    ],
    alumniConnections: [
      {
        name: "Kuswanto, S.E",
        avatar: "https://i.pravatar.cc/150?img=12",
        role: "Advisory Partner",
        batch: "2023",
      },
    ],
  },
  {
    id: "job-dana-backend",
    title: "Backend Engineer (Go & Microservices)",
    company: "DANA Indonesia",
    companyLogo: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=120&auto=format&fit=crop&q=80",
    location: "Jakarta Selatan, DKI Jakarta",
    workModel: "Jarak Jauh (Remote)",
    employmentType: "Penuh Waktu (Full-time)",
    experienceLevel: "Mid-Level (2-4 tahun)",
    salaryRange: "Rp 15.000.000 - Rp 23.000.000 / bulan",
    datePosted: "4 hari lalu",
    applicantsCount: 62,
    isEasyApply: true,
    isPartner: true,
    industry: "Dompet Digital & FinTech",
    companySize: "1.000+ Karyawan",
    companyWebsite: "https://dana.id",
    aboutCompany: "DANA adalah dompet digital berplatform terbuka yang siap dimanfaatkan untuk mendukung setiap aktivitas ekonomi dan gaya hidup digital masyarakat Indonesia.",
    description: "Bergabunglah dengan tim core payment system DANA untuk menangani jutaan transaksi digital berkecepatan tinggi per hari dengan tingkat ketersediaan 99.99%.",
    responsibilities: [
      "Merancang dan mengembangkan REST & gRPC API menggunakan Golang.",
      "Mengelola arsitektur event-driven dengan Apache Kafka dan Redis caching.",
      "Mengoptimalkan performa database relasional (PostgreSQL) dan NoSQL (MongoDB).",
      "Menjamin standar keamanan transaksi finansial tingkat tinggi (PCI-DSS compliance).",
    ],
    qualifications: [
      "Pengalaman kuat pemrograman Golang atau Java/Node.js.",
      "Memahami distributed systems, concurrency pattern, dan message broker (Kafka/RabbitMQ).",
      "Terbiasa dengan arsitektur microservices dan Kubernetes deployment.",
    ],
    skillsRequired: ["Golang", "Microservices", "PostgreSQL", "Kafka", "Redis", "Docker", "Kubernetes"],
    benefits: [
      "100% Full Remote dari mana saja di Indonesia",
      "Tunjangan Internet & Perlengkapan Kerja Bulanan",
      "Bonus Tahunan & ESOP Stock Option",
      "Asuransi Rawat Inap & Rawat Jalan Mandiri Inhealth",
    ],
    alumniConnections: [],
  },
  {
    id: "job-telkom-intern",
    title: "Cloud & DevOps Engineering Intern",
    company: "Telkom Indonesia (Telkom DigitLab)",
    companyLogo: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=120&auto=format&fit=crop&q=80",
    location: "Semarang / Bandung",
    workModel: "Hybrid",
    employmentType: "Magang (Internship)",
    experienceLevel: "Magang",
    salaryRange: "Rp 4.500.000 - Rp 6.000.000 / bulan",
    datePosted: "2 hari lalu",
    applicantsCount: 94,
    isEasyApply: true,
    isPartner: true,
    industry: "Telekomunikasi & Layanan Digital",
    companySize: "20.000+ Karyawan",
    companyWebsite: "https://telkom.co.id",
    aboutCompany: "Telkom Indonesia adalah BUMN telekomunikasi dan penyedia jaringan telekomunikasi serta layanan digital terbesar di Indonesia.",
    description: "Program magang intensif 6 bulan bagi mahasiswa semester akhir dan fresh graduate alumni Bengkel Koding untuk mendalami infrastruktur cloud nasional, CI/CD pipeline, dan monitoring sistem.",
    responsibilities: [
      "Membantu konfigurasi pipeline CI/CD menggunakan GitLab CI dan GitHub Actions.",
      "Mempelajari orkestrasi kontainer Kubernetes dan Terraform Infrastructure-as-Code.",
      "Membangun dashboard monitoring metrik menggunakan Prometheus dan Grafana.",
      "Mendampingi tim senior dalam audit performa infrastruktur server.",
    ],
    qualifications: [
      "Mahasiswa tingkat akhir atau alumni fresh graduate jurusan rumpun informatika.",
      "Fasih dasar sistem operasi Linux dan bash scripting.",
      "Memahami dasar Git, Docker, dan jaringan komputer.",
      "Memiliki motivasi tinggi untuk belajar cloud computing (AWS / GCP / OpenStack).",
    ],
    skillsRequired: ["Linux", "Docker", "Git", "CI/CD", "DevOps", "Kubernetes", "Bash"],
    benefits: [
      "Uang saku magang kompetitif + Sertifikat Resmi Telkom DigitLab",
      "Peluang rekrutmen langsung ke program Management Trainee",
      "Bimbingan 1-on-1 bersama Cloud Architect Telkom",
      "Akses penuh ke server cloud laboratorium untuk riset",
    ],
    alumniConnections: [
      {
        name: "Gesang Bagas Wicaksono",
        avatar: "https://i.pravatar.cc/150?img=11",
        role: "DevOps Engineer",
        batch: "2023",
      },
    ],
  },
  {
    id: "job-blibli-data-science",
    title: "Data Scientist (Recommendation Engine)",
    company: "Blibli (PT Global Digital Niaga Tbk)",
    companyLogo: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=120&auto=format&fit=crop&q=80",
    location: "Jakarta Barat / D.I. Yogyakarta",
    workModel: "Hybrid",
    employmentType: "Penuh Waktu (Full-time)",
    experienceLevel: "Junior (0-2 tahun)",
    salaryRange: "Rp 11.500.000 - Rp 17.000.000 / bulan",
    datePosted: "5 hari lalu",
    applicantsCount: 39,
    isEasyApply: true,
    isPartner: true,
    industry: "E-Commerce & Logistik Digital",
    companySize: "3.000+ Karyawan",
    companyWebsite: "https://blibli.com",
    aboutCompany: "Blibli adalah ekosistem perdagangan dan gaya hidup omnichannel terkemuka di Indonesia yang melayani konsumen B2C dan B2B.",
    description: "Kami mengundang Data Scientist muda berbakat untuk meningkatkan algoritma mesin pencarian produk dan rekomendasi personalisasi Blibli guna mendorong kepuasan jutaan pelanggan belanja daring.",
    responsibilities: [
      "Mengembangkan model Collaborative Filtering, Deep Learning recommendation, dan semantic search.",
      "Mengeksekusi pengolahan big data di ekosistem Apache Spark dan HDFS.",
      "Mengukur uplift transaksi melalui kerangka kerja pengujian A/B.",
    ],
    qualifications: [
      "Lulusan S1 Informatika, Matematika, Statistika, atau Sains Data.",
      "Keahlian mumpuni dalam Python, SQL, Spark, Scikit-learn, dan PyTorch.",
      "Familiar dengan algoritma Information Retrieval dan NLP embedding.",
    ],
    skillsRequired: ["Python", "Data Science", "Machine Learning", "PyTorch", "Spark", "SQL"],
    benefits: [
      "Voucher diskon belanja Blibli khusus karyawan",
      "Asuransi Kesehatan Kelas 1",
      "Kredit pengembangan diri tahunan untuk seminar internasional",
      "Kultur kerja kolaboratif bergaya Silicon Valley",
    ],
    alumniConnections: [],
  },
];

// Helper penyimpanan lokal
export function loadSavedJobs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem("bengkod_saved_jobs");
    return raw ? JSON.parse(raw) : ["job-goto-ai-eng"];
  } catch {
    return [];
  }
}

export function saveSavedJobs(ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("bengkod_saved_jobs", JSON.stringify(ids));
  } catch {}
}

export function loadJobApplications(): JobApplication[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem("bengkod_job_applications");
    if (raw) return JSON.parse(raw);
    // Data bawaan contoh untuk pengalaman awal yang realistis
    return [
      {
        id: "app-default-1",
        jobId: "job-mandiri-frontend",
        jobTitle: "Frontend Web Developer (Next.js & TypeScript)",
        company: "PT Bank Mandiri (Persero) Tbk - Digital Banking",
        companyLogo: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=120&auto=format&fit=crop&q=80",
        applicantName: "Aisha Dwi Rahmawati",
        applicantEmail: "aisha.rahma@alumni.dinus.ac.id",
        applicantPhone: "+62 812-3456-7890",
        applicantLocation: "Jakarta Pusat / Semarang (Di Kantor)",
        resumeFileName: "CV_Aisha_Dwi_Rahmawati_2026.pdf",
        portfolioUrl: "https://github.com/aishaadr",
        linkedinUrl: "https://linkedin.com/in/aisharah",
        coverNote: "Saya sangat tertarik berkontribusi pada pengembangan arsitektur frontend web Livin' by Mandiri dengan pengalaman Next.js & TypeScript saya.",
        status: "Ditinjau oleh HR",
        appliedAt: "2 hari yang lalu",
      },
      {
        id: "app-default-2",
        jobId: "job-goto-ai-eng",
        jobTitle: "Junior AI & Machine Learning Engineer",
        company: "GoTo Group (Gojek & Tokopedia)",
        companyLogo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=80",
        applicantName: "Aisha Dwi Rahmawati",
        applicantEmail: "aisha.rahma@alumni.dinus.ac.id",
        applicantPhone: "+62 812-3456-7890",
        applicantLocation: "Jakarta Selatan, DKI Jakarta (Gabungan)",
        resumeFileName: "CV_Aisha_Dwi_Rahmawati_2026.pdf",
        portfolioUrl: "https://github.com/aishaadr",
        linkedinUrl: "https://linkedin.com/in/aisharah",
        coverNote: "Tertarik dengan inovasi machine learning terapan pada ekosistem GoTo.",
        status: "Lamaran Terkirim",
        appliedAt: "1 minggu yang lalu",
      },
      {
        id: "app-default-3",
        jobId: "job-traveloka-data-analyst",
        jobTitle: "Product Data Analyst",
        company: "Traveloka",
        companyLogo: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=120&auto=format&fit=crop&q=80",
        applicantName: "Aisha Dwi Rahmawati",
        applicantEmail: "aisha.rahma@alumni.dinus.ac.id",
        applicantPhone: "+62 812-3456-7890",
        applicantLocation: "Tangerang Selatan, Banten (Di Kantor)",
        resumeFileName: "CV_Aisha_Dwi_Rahmawati_2026.pdf",
        portfolioUrl: "https://github.com/aishaadr",
        linkedinUrl: "https://linkedin.com/in/aisharah",
        coverNote: "Memiliki keahlian data analytics dan SQL untuk product insights.",
        status: "Wawancara Teknis",
        appliedAt: "2 minggu yang lalu",
      },
    ];
  } catch {
    return [];
  }
}

export function saveJobApplications(apps: JobApplication[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("bengkod_job_applications", JSON.stringify(apps));
  } catch {}
}
