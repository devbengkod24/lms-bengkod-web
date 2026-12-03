"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import EditProfileModal, { type AlumniProfile, EditAboutModal } from "../_components/ProfileModals";
import AddSkillsModal, { type Skill, EditSkillModal, DeleteSkillsModal, FolderIcon, type SkillLinkGroup } from "../_components/SkillModals";
import AddHonorModal, { EditHonorsModal, type Honor } from "../_components/HonorModals";
import AddOrganizationModal, { EditOrganizationModal } from "../_components/OrganizationModals";
import AddEducationModal, { EditEducationModal } from "../_components/EducationModals";
import EducationLogo from "../_components/EducationLogo";
import AddProjectModal, { EditProjectModal } from "../_components/ProjectModals";
import AddCertificationModal, { EditCertificationModal } from "../_components/CertificationModals";
import PostModal, { type PostModalData, EditPostModal } from "../_components/PostModals";
import { type ActivityPost, loadPosts, savePosts, INITIAL_POSTS } from "../_components/postsData";
import { faviconFor as faviconUrl, normalizeUrl, itemsFromValue } from "../_components/mediaUtils";
import { HonorMediaThumb } from "../_components/MediaThumbs";
import { alumniProfileHref, findAlumni, findAlumniByName, ALUMNI_DIRECTORY, type DirectoryAlumni } from "../_components/alumniDirectory";

// Halaman profil alumni yang sudah terdaftar (tujuan klik kontributor).
// Mengutamakan contributorId; jatuh ke pencocokan nama untuk data lama.
const contributorHref = (p: ProjectItem): string => {
  const byId = findAlumni(p.contributorId);
  if (byId) return alumniProfileHref(byId.id);
  const byName = findAlumniByName(p.contributor);
  if (byName) return alumniProfileHref(byName.id);
  return "";
};

const getProjectMediaItems = (proj: ProjectItem) => {
  if (!proj) return [];
  if (Array.isArray(proj.media)) {
    return proj.media;
  }
  if (proj.media && Array.isArray((proj.media as any).items)) {
    return (proj.media as any).items;
  }
  return itemsFromValue({
    linkUrl: proj.linkUrl || "",
    imageUrl: proj.imageUrl || "",
  });
};

// Pilih media yang menghasilkan thumbnail kartu proyek (konsisten dengan
// valueFromItems): gambar pertama, atau link pertama yang punya thumbnail.
const getPrimaryProjectMedia = (proj: ProjectItem) => {
  const items = getProjectMediaItems(proj);
  if (items.length === 0) return null;
  if (proj.imageUrl) {
    const matched = items.find(
      (i) =>
        (i.kind === "image" && i.url === proj.imageUrl) ||
        (i.kind === "link" && i.thumbnail === proj.imageUrl)
    );
    if (matched) return matched;
  }
  return items[0];
};

// ============================================================
// UKURAN & GAYA SERAGAM (SATU SUMBER KEBENARAN)
// Semua icon section, logo organisasi/sekolah/sertifikat,
// foto proyek, dan foto penulis postingan memakai ukuran ini.
// Foto profil utama dibuat lebih besar (hero) di header.
// ============================================================
const ICON_CIRCLE =
  "w-[60px] h-[60px] rounded-full bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200/80 flex items-center justify-center text-[#1E3A8A] flex-shrink-0 shadow-sm";

const LOGO_BUTTON = `${ICON_CIRCLE} relative group cursor-pointer overflow-hidden hover:border-[#1E3A8A] transition-colors`;

// Jumlah maksimal keahlian yang langsung tampil; sisanya lewat "Tampilkan semua keahlian".
const SKILLS_PREVIEW = 3;
const PROJECTS_PREVIEW = 3;

// Thumbnail proyek: jika belum ada gambar yang diunggah, ikuti favicon dari tautan proyek.
// (Helper faviconUrl & normalizeUrl diimpor dari _components/mediaUtils — satu sumber kebenaran.)

// ============================================================
// TYPES
// (AlumniProfile sekarang diimpor dari EditProfileModal.tsx)
// ============================================================
export type { ActivityPost };

// ============================================================
// INITIAL DATA DARI STITCH MOCKUP (Aisha Dwi Rahmawati)
// ============================================================
const DEFAULT_AVATAR =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDQkqiGxfpLtkXDEKfHU0tytBlAdYOIRApOBc3Rrfb-wksiGmnXvPWKEbITsZPyx43epH_tQ8k1KIEQklEmpoc09jyf9Yk3NTHeh5I6TzbOe0Q8UIjlb_iAe9dyVNCAj0VzKo2h3OLkXJZKE-Lw5tDfOl5mmRKs03CL47_dpKCK7OKFkd_FBKfKWG0n_tEq3rLVnPyDCp9a9HgYZirkZebLiIeibs6M0W2dYWkzCzoMe7JX3BJMqnc_nQ";

const INITIAL_PROFILE: AlumniProfile = {
  name: "Aisha Dwi Rahmawati",
  firstName: "Aisha Dwi",
  lastName: "Rahmawati",
  headline: "Data Scientist & Data Analyst | Undergraduate Student at Dian Nuswantoro University",
  batch: "2024",
  isVerified: true,
  location: "Kota Kudus, Jawa Tengah, Indonesia",
  countryCode: "ID",
  city: "Kota Kudus, Jawa Tengah",
  industry: "Teknologi, Informasi, dan Internet",
  university: "Universitas Dian Nuswantoro",
  connections: 75,
  followers: 77,
  linkedin: "https://www.linkedin.com/in/aisharah",
  github: "https://github.com/aishaadr",
  website: "",
  email: "aisha.rahma@alumni.dinus.ac.id",
  about: `Motivated Informatics Engineering student at Universitas Dian Nuswantoro Semarang with a strong passion for data science and business analysis. Focused on extracting meaningful insights from data through statistical analysis, data visualization, and predictive modeling to solve real-world problems and support data-driven decision-making.

Selama masa studi, aktif memegang peranan krusial sebagai Koordinator Asisten Praktikum di laboratorium Bengkel Koding, memimpin sesi bimbingan teknis serta mentoring bagi lebih dari 150 mahasiswa dalam mata kuliah Pemrograman Berorientasi Objek dan Rekayasa Web. Berpengalaman mendalami arsitektur sistem Next.js, TypeScript, Python, dan Laravel.`,
  avatarUrl: DEFAULT_AVATAR,
  coverImageUrl: "",
  coverGradient: "from-[#1E3A8A] via-[#2563EB] to-[#3B82F6]",
};



// ------------------------------------------------------------
// INTERFACES & INITIAL DATA FOR CONTINUATION ENTITIES
// ------------------------------------------------------------
export interface ProjectItem {
  id: number;
  title: string;
  period: string;
  desc: string;
  tags: string[];
  contributor?: string;
  contributorId?: string;
  contributorAvatar?: string;
  /** Multi-kontributor (baru) */
  contributors?: { id: string; name: string; avatarUrl: string }[];
  linkUrl: string;
  imageUrl?: string;
  /** Media items dari MediaPicker */
  media?: import("../_components/mediaUtils").MediaItem[];
}

export interface OrganizationItem {
  id: number;
  abbr: string;
  name: string;
  role: string;
  period: string;
  affiliated: string;
  tags: string[];
  desc: string;
  logoUrl?: string;
}

export interface EducationItem {
  id: number;
  name: string;
  major: string;
  degree?: string;
  period: string;
  tags: string[];
  logoUrl?: string;
  isCurrent?: boolean;
  startMonth?: string;
  startYear?: string;
  endMonth?: string;
  endYear?: string;
}

export interface CertificationItem {
  id: number;
  logoBg: string;
  logoText: string;
  logoLabel: string;
  name: string;
  issuer: string;
  date: string;
  credId: string;
  tags: string[];
  url: string;
  logoUrl?: string;
}

const INITIAL_PROJECTS: ProjectItem[] = [
  {
    id: 1,
    title: "UMKM Success Probability Prediction",
    period: "Jun 2026 – Jun 2026",
    desc: "Memprediksi probabilitas keberhasilan bisnis UMKM dari 250 data historis menggunakan pendekatan regresi ensemble dan interpretasi model SHAP values...",
    tags: ["Deep Learning & Data Analysis"],
    contributor: "Clarista",
    contributorId: "clarista",
    contributorAvatar: "https://i.pravatar.cc/150?img=45",
    linkUrl: "https://github.com/aishaadr",
    imageUrl: "/img/kursus/kursus-1.png",
  },
  {
    id: 2,
    title: "Automatic Proofreading System for Indonesian Academic Documents",
    period: "Mar 2026 – Mei 2026",
    desc: "Mengembangkan sistem koreksi otomatis tata bahasa dan tipografi dokumen akademik Bahasa Indonesia menggunakan arsitektur hybrid transformer NLP...",
    tags: ["Deep Learning & Natural Language Processing"],
    linkUrl: "https://github.com/aishaadr",
    imageUrl: "/img/kursus/kursus-2.png",
  },
];

const INITIAL_ORGANIZATIONS: OrganizationItem[] = [
  {
    id: 1,
    abbr: "CC",
    name: "Chemistry Club",
    role: "Ketua Umum (Leader)",
    period: "Jul 2023 – Jan 2024",
    affiliated: "SMAN 2 Kudus",
    tags: ["Manajemen Tim", "Kepemimpinan", "Riset"],
    desc: "Memimpin 35 anggota dalam program riset dan pembinaan olimpiade sains, menyelenggarakan kompetisi antarsekolah tingkat kabupaten dengan peningkatan partisipasi 40%.",
    logoUrl: "",
  },
  {
    id: 2,
    abbr: "HMTI",
    name: "Himpunan Mahasiswa Informatika (HMTI)",
    role: "Staff Divisi Riset & Teknologi",
    period: "Okt 2024 – Sekarang",
    affiliated: "Universitas Dian Nuswantoro",
    tags: ["AI Workshop", "Koordinasi Event"],
    desc: "Mengelola workshop kecerdasan buatan dan kurikulum pendampingan coding untuk mahasiswa baru.",
    logoUrl: "",
  },
];

const INITIAL_EDUCATIONS: EducationItem[] = [
  {
    id: 1,
    name: "Universitas Dian Nuswantoro",
    major: "S1 Teknik Informatika (Informatics Engineering)",
    period: "Sep 2024 – Sekarang",
    tags: ["Machine Learning", "Struktur Data & Algoritma", "Rekayasa Perangkat Lunak", "Basis Data"],
    logoUrl: "",
  },
  {
    id: 2,
    name: "SMAN 2 Kudus",
    major: "Jurusan Matematika dan Ilmu Pengetahuan Alam (MIPA)",
    period: "Jul 2021 – Mar 2024",
    tags: ["Matematika Lanjut", "Olimpiade Sains Kimia", "Dasar Algoritma"],
    logoUrl: "",
  },
];

const INITIAL_CERTIFICATIONS: CertificationItem[] = [
  {
    id: 1,
    logoBg: "bg-[#1a1a2e]",
    logoText: "text-cyan-400",
    logoLabel: "☁",
    name: "DevOps Foundation (Linux & Systems) – Hands-On",
    issuer: "KodeKloud",
    date: "Diterbitkan Sep 2026",
    credId: "RYGYG6DS1R1G",
    tags: ["Linux Administration", "Bash Scripting", "Docker Basics"],
    url: "https://kodekloud.com",
    logoUrl: "",
  },
  {
    id: 2,
    logoBg: "bg-[#1F5EFF]",
    logoText: "text-white",
    logoLabel: "IBM",
    name: "Generative AI: Introduction and Applications",
    issuer: "IBM SkillsBuild",
    date: "Diterbitkan Sep 2026",
    credId: "UKIM7338H99L",
    tags: ["LLM Architecture", "Prompt Engineering", "Ethical AI"],
    url: "https://skillsbuild.org",
    logoUrl: "",
  },
  {
    id: 3,
    logoBg: "bg-white border-2 border-gray-200",
    logoText: "text-[#4285F4]",
    logoLabel: "G",
    name: "Google Data Analytics Professional Certificate",
    issuer: "Google Career Certificates",
    date: "Diterbitkan Mei 2025",
    credId: "GGL-DA-882190",
    tags: ["SQL", "Tableau", "R Programming", "Data Wrangling"],
    url: "https://grow.google",
    logoUrl: "",
  },
];

// ============================================================
// HELPER MODAL COMPONENT (WITH CIRCULAR CLOSE BUTTON)
// ============================================================
function Modal({
  id,
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = "w-[90vw] max-w-5xl",
}: {
  id: string;
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div
      id={id}
      className="fixed inset-0 z-50 bg-gray-900/60 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`bg-white rounded-2xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden`}
        style={{ width: "90vw", maxWidth: "1024px" }}
      >
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="text-[18px] font-bold text-gray-900">{title}</h3>
            {subtitle && <p className="text-[14px] text-gray-500 mt-0.5">{subtitle}</p>}
          </div>
          <button
            id={`btn-close-${id}`}
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 w-9 h-9 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
            aria-label="Tutup modal"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}

// ============================================================
// MAIN PAGE COMPONENT
// ============================================================
export default function AlumniProfilPage() {
  const [profile, setProfile] = useState<AlumniProfile>(INITIAL_PROFILE);
  const [posts, setPosts] = useState<ActivityPost[]>(INITIAL_POSTS);

  // State Entitas Lanjutan (Bisa diganti fotonya dan dinamis)
  const [projects, setProjects] = useState<ProjectItem[]>(INITIAL_PROJECTS);
  const [organizations, setOrganizations] = useState<OrganizationItem[]>(INITIAL_ORGANIZATIONS);
  const [addOrgOpen, setAddOrgOpen] = useState(false);
  const [editOrgOpen, setEditOrgOpen] = useState(false);
  const [educations, setEducations] = useState<EducationItem[]>(INITIAL_EDUCATIONS);
  const [addEducationOpen, setAddEducationOpen] = useState(false);
  const [editEducationOpen, setEditEducationOpen] = useState(false);
  const [certifications, setCertifications] = useState<CertificationItem[]>(INITIAL_CERTIFICATIONS);
  const [addCertificationOpen, setAddCertificationOpen] = useState(false);
  const [editCertificationOpen, setEditCertificationOpen] = useState(false);

  // File Input Refs
  const coverFileInputRef = useRef<HTMLInputElement | null>(null);
  const avatarFileInputRef = useRef<HTMLInputElement | null>(null);
  const entityFileInputRef = useRef<HTMLInputElement | null>(null);

  // State Modals
  const [editCoverOpen, setEditCoverOpen] = useState(false);
  const [coverUrlDraft, setCoverUrlDraft] = useState(profile.coverImageUrl);
  const [selectedGradient, setSelectedGradient] = useState(profile.coverGradient);

  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [avatarUrlDraft, setAvatarUrlDraft] = useState(profile.avatarUrl);

  // Fallback jika gambar avatar gagal dimuat (link kedaluwarsa / rusak)
  const [avatarBroken, setAvatarBroken] = useState(false);
  useEffect(() => {
    setAvatarBroken(false);
  }, [profile.avatarUrl]);

  const [editProfileOpen, setEditProfileOpen] = useState(false);

  const [editAboutOpen, setEditAboutOpen] = useState(false);
  const [aboutDraft, setAboutDraft] = useState(profile.about);

  // State Keahlian (Tambah, Edit, Hapus) — komponen terpisah
  const [addSkillsOpen, setAddSkillsOpen] = useState(false);
  const [editSkillOpen, setEditSkillOpen] = useState(false);
  const [deleteSkillsOpen, setDeleteSkillsOpen] = useState(false);
  const [showAllSkills, setShowAllSkills] = useState(false);
  const [skills, setSkills] = useState<Skill[]>([
    { id: "1", name: "Data Analysis & Visualization", level: "Tingkat Mahir", links: [{ type: "project", id: "1" }] },
    { id: "2", name: "Internet of Things (IoT)", level: "Tingkat Menengah", links: [] },
  ]);

  const [editHonorsOpen, setEditHonorsOpen] = useState(false);
  const [addHonorOpen, setAddHonorOpen] = useState(false);
  const [honors, setHonors] = useState<Honor[]>([]);

  // State modal Proyek (Tambah & Edit) — komponen terpisah
  const [addProjectOpen, setAddProjectOpen] = useState(false);
  const [editProjectOpen, setEditProjectOpen] = useState(false);
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [expandedProjIds, setExpandedProjIds] = useState<Set<number>>(new Set());

  const [publicPreviewOpen, setPublicPreviewOpen] = useState(false);

  // State Lightbox Foto Proyek (klik gambar → preview besar + tautan)
  const [projectLightbox, setProjectLightbox] = useState<{
    imageUrl: string;
    title: string;
    description?: string;
    linkUrl?: string;
  } | null>(null);

  // State Ganti Logo / Foto Entitas (Sekolah, Sertifikat, Organisasi, Proyek)
  const [logoModalOpen, setLogoModalOpen] = useState(false);
  const [logoModalTarget, setLogoModalTarget] = useState<{
    type: "school" | "cert" | "org" | "project";
    id: number;
    title: string;
    currentUrl?: string;
  } | null>(null);
  const [logoModalDraft, setLogoModalDraft] = useState("");

  const handleOpenLogoModal = (
    type: "school" | "cert" | "org" | "project",
    id: number,
    title: string,
    currentUrl?: string
  ) => {
    setLogoModalTarget({ type, id, title, currentUrl });
    setLogoModalDraft(currentUrl || "");
    setLogoModalOpen(true);
  };

  const handleEntityFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const resultStr = event.target.result as string;
          setLogoModalDraft(resultStr);
        }
      };
      reader.readAsDataURL(file);
    }
    // Reset agar file yang sama bisa dipilih ulang
    e.target.value = "";
  };

  const handleSaveEntityLogo = () => {
    if (!logoModalTarget) return;
    const { type, id } = logoModalTarget;
    if (type === "school") {
      setEducations((prev) =>
        prev.map((item) => (item.id === id ? { ...item, logoUrl: logoModalDraft } : item))
      );
    } else if (type === "cert") {
      setCertifications((prev) =>
        prev.map((item) => (item.id === id ? { ...item, logoUrl: logoModalDraft } : item))
      );
    } else if (type === "org") {
      setOrganizations((prev) =>
        prev.map((item) => (item.id === id ? { ...item, logoUrl: logoModalDraft } : item))
      );
    } else if (type === "project") {
      setProjects((prev) =>
        prev.map((item) => (item.id === id ? { ...item, imageUrl: logoModalDraft } : item))
      );
    }
    setLogoModalOpen(false);
  };

  // State Aktivitas / Postingan
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<ActivityPost | null>(null);
  const [editPostModalOpen, setEditPostModalOpen] = useState(false);

  useEffect(() => {
    setPosts(loadPosts());
    const handleSync = () => {
      setPosts(loadPosts());
    };
    window.addEventListener("bengkod_posts_updated", handleSync);
    return () => window.removeEventListener("bengkod_posts_updated", handleSync);
  }, []);
  const [activeTab, setActiveTab] = useState<"posts" | "comments">("posts");

  // State About Expand
  const [aboutExpanded, setAboutExpanded] = useState(false);

  // Notifikasi singkat setelah menyimpan
  const [toast, setToast] = useState("");
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  // State Hapus Postingan
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  // ── Interaksi Postingan ──────────────────────────────────────
  // Komentar: id post yang komentar-nya sedang dibuka
  const [activeCommentId, setActiveCommentId] = useState<number | null>(null);
  // Input komentar per post
  const [commentInputs, setCommentInputs] = useState<Record<number, string>>({});
  // Daftar komentar per post dengan balasan bertingkat (threaded replies)
  const [comments, setComments] = useState<Record<number, {
    id: number;
    author: string;
    headline?: string;
    avatar: string;
    text: string;
    time: string;
    likes: number;
    replies?: { id: number; author: string; avatar: string; text: string; time: string; likes: number }[];
  }[]>>({
    1: [
      {
        id: 101,
        author: "Grace Liu",
        headline: "Analyst at Zepto",
        avatar: "https://i.pravatar.cc/150?img=47",
        text: "Interesting approach to simplifying the AI stack. Having infrastructure, platforms, and model services working together could make scaling AI much more efficient.",
        time: "1w",
        likes: 2,
        replies: [],
      },
      {
        id: 102,
        author: "Kuswanto, S.E",
        headline: "Founder & CEO at APMGN Holding Nusantara | Building Indonesia'...",
        avatar: "https://i.pravatar.cc/150?img=12",
        text: "Perspective Valuable",
        time: "2w",
        likes: 3,
        replies: [],
      },
    ],
  });
  // ID komentar yang sedang dibalas secara inline (Gambar 1)
  const [activeReplyCommentId, setActiveReplyCommentId] = useState<number | null>(null);
  // Input teks balasan per komentar
  const [replyInputs, setReplyInputs] = useState<Record<number, string>>({});
  // Dropdown bagikan (id post yang dropdown-nya terbuka)
  const [shareDropdownId, setShareDropdownId] = useState<number | null>(null);
  // Modal bagikan disertai pendapat
  const [shareOpinionPost, setShareOpinionPost] = useState<ActivityPost | null>(null);
  const [shareOpinionText, setShareOpinionText] = useState("");
  // Modal kirim ke alumni
  const [sendModalPost, setSendModalPost] = useState<ActivityPost | null>(null);
  const [sendSearch, setSendSearch] = useState("");
  const [sentTo, setSentTo] = useState<string[]>([]);
  const [selectedRecipient, setSelectedRecipient] = useState<DirectoryAlumni | null>(null);
  const [sendDirectMessage, setSendDirectMessage] = useState("");
  const [justSentRecipientId, setJustSentRecipientId] = useState<string | null>(null);

  // Tutup dropdown share saat klik di luar
  useEffect(() => {
    if (shareDropdownId === null) return;
    const handleClick = () => setShareDropdownId(null);
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, [shareDropdownId]);

  // Tutup lightbox foto proyek dengan tombol Escape
  useEffect(() => {
    if (!projectLightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProjectLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [projectLightbox]);

  // ------------------------------------------------------------
  // LINK GROUPS UNTUK SKILL MODAL (Education, Certification, Organization, Project, Honor)
  // ------------------------------------------------------------
  const linkGroups = React.useMemo<SkillLinkGroup[]>(() => {
    return [
      {
        type: "education",
        label: "Pendidikan",
        items: educations.map((edu) => ({ id: String(edu.id), label: edu.name })),
      },
      {
        type: "certification",
        label: "Lisensi & sertifikasi",
        items: certifications.map((cert) => ({ id: String(cert.id), label: cert.name })),
      },
      {
        type: "organization",
        label: "Organisasi",
        items: organizations.map((org) => ({ id: String(org.id), label: org.name })),
      },
      {
        type: "project",
        label: "Proyek & portofolio",
        items: projects.map((proj) => ({ id: String(proj.id), label: proj.title })),
      },
      {
        type: "honor",
        label: "Penghargaan",
        items: honors.map((hon) => ({ id: String(hon.id), label: hon.title })),
      },
    ];
  }, [educations, certifications, organizations, projects, honors]);

  // ------------------------------------------------------------
  // HANDLER: UPLOAD FOTO COVER DARI KOMPUTER
  // ------------------------------------------------------------
  const handleCoverFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const resultStr = event.target.result as string;
          setCoverUrlDraft(resultStr);
          setProfile((prev) => ({ ...prev, coverImageUrl: resultStr }));
          setEditCoverOpen(false);
        }
      };
      reader.readAsDataURL(file);
    }
    e.target.value = "";
  };

  // ------------------------------------------------------------
  // HANDLER: UPLOAD FOTO AVATAR DARI KOMPUTER
  // ------------------------------------------------------------
  const handleAvatarFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const resultStr = event.target.result as string;
          setAvatarUrlDraft(resultStr);
          setProfile((prev) => ({ ...prev, avatarUrl: resultStr }));
          setAvatarModalOpen(false);
        }
      };
      reader.readAsDataURL(file);
    }
    e.target.value = "";
  };

  // ------------------------------------------------------------
  // HANDLERS: SIMPAN PERUBAHAN
  // ------------------------------------------------------------
  const handleSaveCover = () => {
    setProfile((prev) => ({
      ...prev,
      coverImageUrl: coverUrlDraft,
      coverGradient: selectedGradient,
    }));
    setEditCoverOpen(false);
  };

  const handleResetCoverToDefault = () => {
    setCoverUrlDraft("");
    setProfile((prev) => ({
      ...prev,
      coverImageUrl: "",
      coverGradient: "from-[#1E3A8A] via-[#2563EB] to-[#3B82F6]",
    }));
    setEditCoverOpen(false);
  };

  const handleSaveAvatar = () => {
    setProfile((prev) => ({ ...prev, avatarUrl: avatarUrlDraft }));
    setAvatarModalOpen(false);
  };

  const handleSaveProfile = (next: AlumniProfile) => {
    // Postingan milik pemilik profil ikut diperbarui agar nama & headline konsisten
    const oldName = profile.name;
    const shortHeadline =
      next.headline.length > 55 ? next.headline.slice(0, 52).trimEnd() + "..." : next.headline;
    setPosts((prev) =>
      prev.map((p) => ({
        ...p,
        authorName: p.authorName === oldName ? next.name : p.authorName,
        authorHeadline: p.authorName === oldName ? shortHeadline : p.authorHeadline,
        repostedBy: p.repostedBy === oldName ? next.name : p.repostedBy,
      }))
    );
    setProfile(next);
    setEditProfileOpen(false);
    setToast("Profil berhasil diperbarui");
  };

  const handleSaveAbout = () => {
    setProfile((prev) => ({ ...prev, about: aboutDraft }));
    setEditAboutOpen(false);
  };

  const handleOpenAddPost = () => {
    setEditingPost(null);
    setPostModalOpen(true);
  };

  const handleOpenEditPost = (post: ActivityPost) => {
    setEditingPost(post);
    setPostModalOpen(true);
  };

  const handleSavePostModal = (data: PostModalData) => {
    if (editingPost) {
      const updated = posts.map((p) =>
        p.id === editingPost.id
          ? {
              ...p,
              content: data.content,
              imageUrl: data.imageUrl,
              visibility: data.visibility,
            }
          : p
      );
      setPosts(updated);
      savePosts(updated);
      setToast("Postingan berhasil diperbarui");
    } else {
      const newPost: ActivityPost = {
        id: Date.now(),
        authorName: profile.name,
        authorAvatar: profile.avatarUrl,
        authorHeadline: profile.headline,
        date: "Baru saja",
        content: data.content,
        visibility: data.visibility,
        imageUrl: data.imageUrl,
        likes: 0,
        isLiked: false,
        commentsCount: 0,
        repostsCount: 0,
        impressions: 1,
      };
      const updated = [newPost, ...posts];
      setPosts(updated);
      savePosts(updated);
      setToast("Postingan berhasil diterbitkan");
    }
    setPostModalOpen(false);
    setEditingPost(null);
  };

  const handleToggleLike = (id: number) => {
    setPosts((prev) => {
      const updated = prev.map((p) => {
        if (p.id === id) {
          const isLiked = !p.isLiked;
          return {
            ...p,
            isLiked,
            likes: isLiked ? p.likes + 1 : Math.max(0, p.likes - 1),
          };
        }
        return p;
      });
      savePosts(updated);
      return updated;
    });
  };

  const handleConfirmDelete = () => {
    if (deleteTargetId !== null) {
      const updated = posts.filter((p) => p.id !== deleteTargetId);
      setPosts(updated);
      savePosts(updated);
      setDeleteTargetId(null);
      setToast("Postingan berhasil dihapus");
    }
  };

  // ------------------------------------------------------------
  // KEAHLIAN: maksimal 3 tampil, proyek terkait mengikuti data proyek terbaru
  // ------------------------------------------------------------
  const visibleSkills = showAllSkills ? skills : skills.slice(0, SKILLS_PREVIEW);
  const visibleProjects = showAllProjects ? projects : projects.slice(0, PROJECTS_PREVIEW);
  const relatedProjectsOf = (skill: Skill): ProjectItem[] => {
    const projectLinks = (skill.links ?? []).filter((l) => l.type === "project");
    // backward compat: juga baca projectIds lama
    const legacyIds = (skill.projectIds ?? []).map(String);
    const allIds = [...new Set([...projectLinks.map((l) => l.id), ...legacyIds])];
    return allIds
      .map((id) => projects.find((p) => String(p.id) === id))
      .filter((p): p is ProjectItem => Boolean(p));
  };

  return (
    <div className="w-full space-y-6 pb-12 antialiased">
      {/* Hidden File Input untuk Upload Cover */}
      <input
        type="file"
        ref={coverFileInputRef}
        accept="image/*"
        className="hidden"
        onChange={handleCoverFileUpload}
      />

      {/* Hidden File Input untuk Upload Avatar */}
      <input
        type="file"
        ref={avatarFileInputRef}
        accept="image/*"
        className="hidden"
        onChange={handleAvatarFileUpload}
      />

      {/* ======================================================
          SECTION 1: HEADER PROFIL (CARD UTAMA)
      ====================================================== */}
      <div
        id="section-header-profil"
        className="bg-white rounded-xl border border-gray-200/90 shadow-sm overflow-hidden"
      >
        {/* Banner Cover (Foto Upload atau Gradient Resmi) */}
        <div
          className={`h-48 sm:h-56 relative p-6 flex flex-col justify-between overflow-hidden ${
            profile.coverImageUrl ? "bg-gray-900" : `bg-gradient-to-r ${profile.coverGradient}`
          }`}
        >
          {/* Tampilkan Foto Cover jika diupload */}
          {profile.coverImageUrl && (
            <img
              src={profile.coverImageUrl}
              alt="Cover Banner"
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}

          {/* Overlay dekorasi ambient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20 pointer-events-none" />
          <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-white/10 pointer-events-none" />

          {/* Baris Atas Cover */}
          <div className="flex items-center justify-end z-10">
            <button
              id="btn-ubah-cover"
              onClick={() => {
                setCoverUrlDraft(profile.coverImageUrl);
                setEditCoverOpen(true);
              }}
              className="bg-white/95 hover:bg-white text-[#1E3A8A] text-[15px] font-semibold px-5 py-2.5 rounded-full shadow-sm flex items-center gap-2 transition-colors cursor-pointer"
              title="Ganti foto atau tema cover"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Ubah Cover</span>
            </button>
          </div>
        </div>

        {/* Body Card Profil */}
        <div className="px-6 sm:px-8 pb-7">
          {/* Baris Avatar + Tombol Aksi.
              Avatar naik menimpa cover (margin negatif), sedangkan tombol
              berada di bawah cover dengan jarak (pt-4) agar tidak menempel. */}
          <div className="flex items-start">
            {/* Avatar Besar dengan Tombol Kamera */}
            <div className="relative z-10 -mt-[60px] sm:-mt-20 w-[120px] h-[120px] sm:w-40 sm:h-40 flex-shrink-0">
              <div className="w-full h-full rounded-full border-4 border-white shadow-xl bg-gray-100 overflow-hidden ring-2 ring-blue-100">
                {profile.avatarUrl && !avatarBroken ? (
                  <img
                    alt={profile.name}
                    className="w-full h-full object-cover"
                    src={profile.avatarUrl}
                    onError={() => setAvatarBroken(true)}
                  />
                ) : (
                  <div className="w-full h-full bg-[#1E3A8A] flex items-center justify-center text-white text-3xl sm:text-4xl font-bold">
                    {profile.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
              <button
                id="btn-ganti-foto-profil"
                aria-label="Ganti Foto Profil"
                onClick={() => {
                  setAvatarUrlDraft(profile.avatarUrl);
                  setAvatarModalOpen(true);
                }}
                className="absolute bottom-1 right-1 z-20 w-9 h-9 rounded-full bg-[#1E3A8A] text-white flex items-center justify-center shadow-md border-2 border-white hover:bg-[#1D4ED8] transition-all cursor-pointer hover:scale-110"
                title="Ganti Foto Profil"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="12" cy="13" r="4" stroke="currentColor" strokeWidth="2" />
                </svg>
              </button>
            </div>
          </div>

          {/* Data Diri Alumni */}
          <div className="mt-4 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <h2 className="text-[28px] sm:text-[32px] font-bold text-gray-900 tracking-tight leading-tight">
                  {profile.name}
                </h2>
                <span className="inline-flex items-center px-6 py-1.5 rounded-full text-[14px] font-semibold tracking-wide bg-[#1E3A8A] text-white shadow-sm">
                  Alumni Batch {profile.batch}
                </span>
              </div>
              {/* Tombol Aksi: sejajar dengan nama & badge alumni */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 flex-shrink-0">
                <button
                  id="btn-edit-profil"
                  onClick={() => setEditProfileOpen(true)}
                  className="bg-[#1E3A8A] hover:bg-[#152A66] text-white px-6 py-2.5 rounded-full text-[15px] font-semibold flex items-center gap-2 transition-colors shadow-sm cursor-pointer"
                  title="Edit Profil"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>Edit Profil</span>
                </button>

                <button
                  id="btn-pratinjau-publik"
                  onClick={() => setPublicPreviewOpen(true)}
                  className="bg-[#1E3A8A] hover:bg-[#152A66] text-white px-5 py-2.5 rounded-full text-[15px] font-semibold flex items-center gap-2 transition-colors shadow-sm cursor-pointer"
                  title="Lihat Pratinjau Publik"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>Pratinjau</span>
                </button>
              </div>
            </div>

            <p className="text-[15px] text-gray-700 font-normal leading-relaxed max-w-3xl">
              {profile.headline}
            </p>

            {/* Lokasi & Koneksi */}
            <div className="flex flex-col gap-3 text-[15px] text-gray-600">
              <div className="flex items-center gap-1.5">
                <span>{profile.location}</span>
              </div>
              <div>
                <span className="text-[#1E3A8A] font-semibold text-[15px] hover:underline cursor-pointer">
                  {profile.connections} koneksi
                </span>
              </div>
            </div>

            {/* Tautan Profesional */}
            {(profile.linkedin || profile.github || profile.website || profile.email) && (
              <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center gap-2.5 text-[15px]">
                <span className="text-gray-500 font-medium text-[15px] mr-1">Tautan:</span>
                {profile.linkedin && (
                  <a
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gray-50 hover:bg-blue-50/80 text-gray-700 hover:text-[#1E3A8A] border border-gray-200/80 hover:border-blue-200 text-[15px] font-medium transition-colors shadow-2xs"
                    href={profile.linkedin}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <div className="w-5 h-5 rounded-full bg-[#0A66C2] text-white flex items-center justify-center flex-shrink-0">
                      <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M4.98 3.5c0 1.381-1.11 2.5-2.48 2.5s-2.48-1.119-2.48-2.5c0-1.38 1.11-2.5 2.48-2.5s2.48 1.12 2.48 2.5zm.02 4.5h-5v16h5v-16zm7.982 0h-4.968v16h4.969v-8.399c0-4.67 6.029-5.052 6.029 0v8.399h4.988v-10.131c0-7.88-8.922-7.593-11.018-3.714v-2.155z" />
                      </svg>
                    </div>
                    <span>{profile.linkedin.replace(/^https?:\/\/(www\.)?/, "")}</span>
                  </a>
                )}
                {profile.github && (
                  <a
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gray-50 hover:bg-blue-50/80 text-gray-700 hover:text-[#1E3A8A] border border-gray-200/80 hover:border-blue-200 text-[15px] font-medium transition-colors shadow-2xs"
                    href={profile.github}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <div className="w-5 h-5 rounded-full bg-gray-900 text-white flex items-center justify-center">
                      <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"
                        />
                      </svg>
                    </div>
                    <span>{profile.github.replace(/^https?:\/\/(www\.)?/, "")}</span>
                  </a>
                )}
                {profile.website && (
                  <a
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gray-50 hover:bg-blue-50/80 text-gray-700 hover:text-[#1E3A8A] border border-gray-200/80 hover:border-blue-200 text-[15px] font-medium transition-colors shadow-2xs"
                    href={profile.website}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <div className="w-5 h-5 rounded-full bg-gray-700 text-white flex items-center justify-center">
                      <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                        <circle cx="12" cy="12" r="10" />
                        <line x1="2" y1="12" x2="22" y2="12" />
                        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                      </svg>
                    </div>
                    <span>{profile.website.replace(/^https?:\/\/(www\.)?/, "")}</span>
                  </a>
                )}
                {profile.email && (
                  <a
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gray-50 hover:bg-blue-50/80 text-gray-700 hover:text-[#1E3A8A] border border-gray-200/80 hover:border-blue-200 text-[15px] font-medium transition-colors shadow-2xs"
                    href={`mailto:${profile.email}`}
                  >
                    <div className="w-5 h-5 rounded-full bg-[#1E3A8A] text-white flex items-center justify-center">
                      <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                        <polyline points="22,6 12,13 2,6" />
                      </svg>
                    </div>
                    <span>{profile.email}</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ======================================================
          SECTION 2: ABOUT / TENTANG ALUMNI (CARD KEDUA)
      ====================================================== */}
      <div id="section-about" className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-6 sm:p-7">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <h3 className="text-[20px] font-bold text-gray-900 tracking-tight">Tentang Saya</h3>
          </div>
          <button
            id="btn-edit-about"
            aria-label="Edit Tentang Saya"
            onClick={() => {
              setAboutDraft(profile.about);
              setEditAboutOpen(true);
            }}
            className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <p className="text-[15px] text-gray-700 leading-relaxed whitespace-pre-line">
          {aboutExpanded
            ? profile.about
            : profile.about.length > 280
            ? profile.about.slice(0, 280) + "... "
            : profile.about}
          {profile.about.length > 280 && (
            <button
              id="btn-toggle-about"
              onClick={() => setAboutExpanded(!aboutExpanded)}
              className="text-[#1E3A8A] hover:underline font-semibold text-[15px] cursor-pointer ml-1 inline-block"
            >
              {aboutExpanded ? "Tutup ringkasan" : "Baca selengkapnya"}
            </button>
          )}
        </p>
      </div>

      {/* ======================================================
          SECTION 3: ACTIVITY / POSTINGAN (CARD KETIGA)
      ====================================================== */}
      <div id="section-activity" className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div>
              <h3 className="text-[20px] font-bold text-gray-900 tracking-tight">Aktivitas & Berbagi</h3>
              <p className="text-[14px] text-gray-500 font-medium">
                {profile.followers} pengikut terhubung
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Tombol Edit Postingan */}
            <button
              id="btn-edit-posts"
              onClick={() => setEditPostModalOpen(true)}
              className="px-5 py-2.5 rounded-full text-[15px] font-semibold text-white bg-[#1E3A8A] hover:bg-[#1D4ED8] transition-colors flex items-center gap-2 shadow-sm cursor-pointer"
              title="Edit Postingan"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Edit</span>
            </button>

            <button
              id="btn-create-post"
              onClick={handleOpenAddPost}
              className="px-5 py-2.5 rounded-full text-[15px] font-semibold text-white bg-[#1E3A8A] hover:bg-[#1D4ED8] transition-colors flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none">
                  <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
              </div>
              <span>Buat Post</span>
            </button>
          </div>
        </div>

        <div className="space-y-5">
            {posts.map((post) => (
              <div
                key={post.id}
                id={`activity-card-${post.id}`}
                className="border border-gray-200/90 rounded-xl relative shadow-xs hover:border-gray-300 transition-colors bg-white"
              >
                {/* Repost Header jika ada */}
                {post.isRepost && post.repostedBy && (
                  <div className="px-5 pt-3.5 pb-2 border-b border-gray-100 flex items-center gap-2 text-[14px] text-gray-600 bg-gray-50/50">
                    <img
                      alt={post.repostedBy}
                      className="w-7 h-7 rounded-full object-cover"
                      src={DEFAULT_AVATAR}
                    />
                    <span>
                      <span className="font-semibold text-gray-900">{post.repostedBy}</span> membagikan ulang ini
                    </span>
                  </div>
                )}

                {/* Konten Post Header */}
                <div className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3.5">
                      {post.authorAvatar ? (
                        <img
                          alt={post.authorName}
                          className="w-16 h-16 rounded-full object-cover border border-blue-200/80 shadow-sm flex-shrink-0"
                          src={post.authorAvatar}
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200/80 flex items-center justify-center flex-shrink-0 shadow-sm text-[#1E3A8A] font-bold text-base">
                          {post.authorName
                            .split(" ")
                            .map((w) => w[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>
                      )}
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <h4 className="text-[17px] font-semibold text-gray-900 leading-tight hover:text-[#1E3A8A] cursor-pointer transition-colors">
                            {post.authorName}
                          </h4>
                        </div>
                        <p className="text-[14px] text-gray-500 leading-snug mt-1">
                          {post.authorHeadline}
                        </p>
                        <div className="flex items-center gap-1.5 text-[13px] text-gray-500 mt-1">
                          <span>{post.date}</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1 text-[12px] font-medium text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">
                            {post.visibility === "Pengikut" ? (
                              <>
                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none">
                                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" />
                                  <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2" />
                                </svg>
                                <span>Pengikut</span>
                              </>
                            ) : (
                              <>
                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none">
                                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                                  <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" stroke="currentColor" strokeWidth="2" />
                                </svg>
                                <span>Semua orang</span>
                              </>
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Tidak ada aksi inline — gunakan tombol Edit di header section */}
                  </div>

                  {/* Isi Postingan */}
                  {post.isRepost && (
                    <div className="mt-3.5">
                      <h5 className="text-[17px] font-semibold text-gray-900">Machine Learning Algorithms Cheatsheet</h5>
                    </div>
                  )}
                  <p className="text-[15px] text-gray-800 leading-relaxed mt-2.5 whitespace-pre-line">
                    {post.content.includes("https://") ? (
                      <>
                        {post.content.split("https://")[0]}
                        <a
                          className="text-[#1E3A8A] font-semibold hover:underline"
                          href={"https://" + post.content.split("https://")[1]}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {"https://" + post.content.split("https://")[1]}
                        </a>
                      </>
                    ) : (
                      post.content
                    )}
                  </p>
                </div>

                {/* GAMBAR POSTINGAN */}
                {post.imageUrl && (
                  <div className="px-5 pb-5">
                    <img
                      src={post.imageUrl}
                      alt="Gambar postingan"
                      className="w-full max-h-[420px] object-cover rounded-xl border border-gray-200/80"
                    />
                  </div>
                )}

                {/* TABLE PREVIEW EMBED - Didesain human & clean */}
                {post.tablePreview && (
                  <div className="border-y border-gray-200/80 bg-gray-50/50 p-4 sm:p-5 overflow-x-auto">
                    <div className="w-full bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
                      <div className="bg-[#1E3A8A] text-white px-4 py-2.5 flex items-center justify-between text-[14px] font-semibold">
                        <span>Cheatsheet Machine Learning Algorithms</span>
                        <span className="text-[13px] font-normal bg-white/20 px-2 py-0.5 rounded">Ringkasan Materi</span>
                      </div>
                      <table className="w-full border-collapse text-[14px]">
                        <thead className="bg-gray-50 border-b border-gray-200 text-gray-700 font-semibold">
                          <tr>
                            <th className="p-2.5 text-left">Algoritma</th>
                            <th className="p-2.5 text-left">Tipe</th>
                            <th className="p-2.5 text-left">Formula Utama</th>
                            <th className="p-2.5 text-left">Kelebihan</th>
                            <th className="p-2.5 text-left">Contoh Nyata</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-gray-700">
                          {post.tablePreview.rows.map((r, idx) => (
                            <tr key={idx} className="hover:bg-blue-50/20 transition-colors">
                              <td className="p-2.5 font-semibold text-[#1E3A8A]">{r.col1}</td>
                              <td className="p-2.5">{r.col2}</td>
                              <td className="p-2.5 text-[14px] text-gray-600">{r.col3}</td>
                              <td className="p-2.5">{r.col4}</td>
                              <td className="p-2.5 text-gray-600">{r.col5}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Baris Ringkasan Reaksi */}
                <div className="px-5 py-2.5 border-b border-gray-100 flex items-center justify-between text-[14px] text-gray-500">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-600 text-white text-[13px]">
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M14 9V5a3 3 0 00-3-3l-4 9v11h11.28a2 2 0 002-1.7l1.38-9a2 2 0 00-2-2.3zM7 22H4a2 2 0 01-2-2v-7a2 2 0 012-2h3" />
                      </svg>
                    </span>
                    <span className="font-semibold text-gray-700 ml-1">{post.likes} menyukai</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <button className="hover:underline hover:text-[#1E3A8A] cursor-pointer">{post.commentsCount} komentar</button>
                    <button className="hover:underline hover:text-[#1E3A8A] cursor-pointer">{post.repostsCount} dibagikan</button>
                  </div>
                </div>

                {/* Tombol Interaksi (Like, Comment, Repost, Send) */}
                <div className="px-5 py-1.5 flex items-center justify-around border-b border-gray-100 text-[15px] font-semibold text-gray-600">
                  <button
                    id={`btn-like-${post.id}`}
                    onClick={() => handleToggleLike(post.id)}
                    className={`flex items-center gap-2 py-2 px-4 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer ${
                      post.isLiked ? "text-[#1E3A8A] font-bold bg-blue-50" : ""
                    }`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill={post.isLiked ? "#1E3A8A" : "none"}>
                      <path
                        d="M14 9V5a3 3 0 00-3-3l-4 9v11h11.28a2 2 0 002-1.7l1.38-9a2 2 0 00-2-2.3zM7 22H4a2 2 0 01-2-2v-7a2 2 0 012-2h3"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>Suka</span>
                  </button>

                  {/* KOMENTAR — toggle dropdown */}
                  <button
                    id={`btn-comment-${post.id}`}
                    onClick={() => setActiveCommentId(activeCommentId === post.id ? null : post.id)}
                    className={`flex items-center gap-2 py-2 px-4 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer ${activeCommentId === post.id ? "text-[#1E3A8A]" : ""}`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>Komentar</span>
                  </button>

                  {/* BAGIKAN — dropdown menu */}
                  <div className="relative">
                    <button
                      id={`btn-share-${post.id}`}
                      onClick={(e) => { e.stopPropagation(); setShareDropdownId(shareDropdownId === post.id ? null : post.id); }}
                      className={`flex items-center gap-2 py-2 px-4 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer ${post.repostsCount > 0 && post.isRepost ? "text-emerald-600" : ""}`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path d="M17 1l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M3 11V9a4 4 0 014-4h14M7 23l-4-4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M21 13v2a4 4 0 01-4 4H3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span>Bagikan</span>
                    </button>

                    {/* Dropdown menu Bagikan — Muncul rapi di bawah tombol (Gambar 2) */}
                    {shareDropdownId === post.id && (
                      <div
                        className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-[260px] bg-white rounded-xl shadow-2xl border border-gray-200/90 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => {
                            setShareOpinionPost(post);
                            setShareOpinionText("");
                            setShareDropdownId(null);
                          }}
                          className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors cursor-pointer text-left"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none">
                            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                          <span className="text-[15px] font-semibold text-gray-900">Bagikan disertai pendapat</span>
                        </button>
                        <div className="border-t border-gray-100" />
                        <button
                          onClick={() => {
                            // Repost instan
                            const reposted: ActivityPost = {
                              ...post,
                              id: Date.now(),
                              isRepost: true,
                              repostedBy: profile.name,
                              date: "Baru saja",
                              likes: 0,
                              isLiked: false,
                              commentsCount: 0,
                              repostsCount: 0,
                              impressions: 1,
                            };
                            const updated = [reposted, ...posts];
                            setPosts(updated);
                            savePosts(updated);
                            setToast("Postingan berhasil dibagikan ulang");
                            setShareDropdownId(null);
                          }}
                          className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors cursor-pointer text-left"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none">
                            <path d="M17 1l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M3 11V9a4 4 0 014-4h14M7 23l-4-4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M21 13v2a4 4 0 01-4 4H3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                          <span className="text-[15px] font-semibold text-gray-900">Bagikan secara instan</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* KIRIM */}
                  <button
                    id={`btn-send-${post.id}`}
                    onClick={() => {
                      setSendModalPost(post);
                      setSendSearch("");
                      setSelectedRecipient(null);
                      setSendDirectMessage("");
                      setJustSentRecipientId(null);
                    }}
                    className="flex items-center gap-2 py-2 px-4 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>Kirim</span>
                  </button>
                </div>

                {/* Footer Analytics */}
                <div className="px-5 py-2.5 flex items-center justify-between text-[14px] text-gray-500 bg-gray-50/70 border-t border-gray-100">
                  <div className="flex items-center gap-2 font-medium text-gray-700">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M18 20V10M12 20V4M6 20v-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>{post.impressions} impresi dilihat</span>
                  </div>
                  <button className="font-semibold text-[#1E3A8A] hover:underline flex items-center gap-1 cursor-pointer">
                    <span>Lihat analitik</span>
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>

                {/* ── DROPDOWN KOMENTAR ── */}
                {activeCommentId === post.id && (
                  <div className="border-t border-gray-100 bg-white px-5 py-4">
                    {/* Input komentar baru */}
                    <div className="flex items-start gap-3 mb-4">
                      <img
                        src={profile.avatarUrl || "/img/user.png"}
                        alt="Avatar"
                        className="w-9 h-9 rounded-full object-cover flex-shrink-0 border border-gray-200"
                      />
                      <div className="flex-1 relative">
                        <input
                          type="text"
                          placeholder="Tulis komentar..."
                          value={commentInputs[post.id] || ""}
                          onChange={(e) => setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && (commentInputs[post.id] || "").trim()) {
                              const newComment = {
                                id: Date.now(),
                                author: profile.name,
                                avatar: profile.avatarUrl || "/img/user.png",
                                text: (commentInputs[post.id] || "").trim(),
                                time: "Baru saja",
                                likes: 0,
                              };
                              setComments((prev) => ({
                                ...prev,
                                [post.id]: [...(prev[post.id] || []), newComment],
                              }));
                              setCommentInputs((prev) => ({ ...prev, [post.id]: "" }));
                            }
                          }}
                          className="w-full px-4 py-2.5 pr-20 rounded-full border border-gray-200 bg-gray-50 text-[14px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10"
                        />
                        <button
                          type="button"
                          id={`btn-send-comment-${post.id}`}
                          onClick={() => {
                            const val = (commentInputs[post.id] || "").trim();
                            if (!val) return;
                            const newComment = {
                              id: Date.now(),
                              author: profile.name,
                              avatar: profile.avatarUrl || "/img/user.png",
                              text: val,
                              time: "Baru saja",
                              likes: 0,
                            };
                            setComments((prev) => ({
                              ...prev,
                              [post.id]: [...(prev[post.id] || []), newComment],
                            }));
                            setCommentInputs((prev) => ({ ...prev, [post.id]: "" }));
                          }}
                          className={`absolute right-4 top-1/2 -translate-y-1/2 text-[14px] font-semibold transition-colors cursor-pointer ${
                            (commentInputs[post.id] || "").trim()
                              ? "text-[#1E3A8A] hover:text-[#1D4ED8]"
                              : "text-gray-400 hover:text-gray-500"
                          }`}
                        >
                          Send
                        </button>
                      </div>
                    </div>

                    {/* Sortir & daftar komentar */}
                    {(comments[post.id] || []).length > 0 && (
                      <>
                        <div className="flex items-center gap-1 mb-3 text-[14px] font-semibold text-gray-700">
                          <span>Paling relevan</span>
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </div>
                        <div className="space-y-4">
                          {(comments[post.id] || []).map((c) => (
                            <div key={c.id} className="flex items-start gap-3">
                              <img src={c.avatar} alt={c.author} className="w-9 h-9 rounded-full object-cover flex-shrink-0 border border-gray-200" />
                              <div className="flex-1 min-w-0">
                                <div className="bg-gray-50 rounded-xl px-4 py-3 border border-gray-100">
                                  <p className="text-[14px] font-semibold text-gray-900">{c.author}</p>
                                  <p className="text-[14px] text-gray-700 mt-0.5 leading-relaxed">{c.text}</p>
                                </div>
                                <div className="flex items-center gap-4 mt-2 px-1 text-gray-700">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setComments((prev) => ({
                                        ...prev,
                                        [post.id]: (prev[post.id] || []).map((item) =>
                                          item.id === c.id
                                            ? { ...item, likes: (item.likes || 0) + 1 }
                                            : item
                                        ),
                                      }));
                                    }}
                                    className="flex items-center gap-1.5 text-[14px] font-bold text-gray-800 hover:text-[#1E3A8A] transition-colors cursor-pointer"
                                    title="Suka komentar"
                                  >
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      width="16"
                                      height="16"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2.2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    >
                                      <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
                                    </svg>
                                    <span>{c.likes > 0 ? c.likes : ""}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveReplyCommentId(activeReplyCommentId === c.id ? null : c.id);
                                    }}
                                    className={`flex items-center text-gray-800 hover:text-[#1E3A8A] transition-colors cursor-pointer ${
                                      activeReplyCommentId === c.id ? "text-[#1E3A8A]" : ""
                                    }`}
                                    title="Balas komentar ini"
                                  >
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      width="17"
                                      height="17"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2.2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    >
                                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                                      <line x1="8" y1="10" x2="16" y2="10" />
                                    </svg>
                                  </button>
                                  <span className="text-[13px] text-gray-400 font-normal">{c.time}</span>
                                </div>

                                {/* Daftar Balasan Komentar jika ada */}
                                {c.replies && c.replies.length > 0 && (
                                  <div className="space-y-3 mt-3 pl-2 sm:pl-3 relative">
                                    <div className="absolute -left-2 top-0 bottom-3 w-0.5 bg-gray-200" />
                                    {c.replies.map((reply) => (
                                      <div key={reply.id} className="flex items-start gap-2.5 relative">
                                        <div className="absolute -left-2 top-3 w-2.5 border-b-2 border-gray-200" />
                                        <img
                                          src={reply.avatar}
                                          alt={reply.author}
                                          className="w-8 h-8 rounded-full object-cover flex-shrink-0 border border-gray-200"
                                        />
                                        <div className="flex-1 min-w-0">
                                          <div className="bg-gray-50 rounded-xl px-3.5 py-2.5 border border-gray-100">
                                            <p className="text-[13px] font-bold text-gray-900">{reply.author}</p>
                                            <p className="text-[13px] text-gray-700 mt-0.5 leading-relaxed">
                                              <span className="font-semibold text-[#1E3A8A] mr-1">@{c.author}</span>
                                              {reply.text}
                                            </p>
                                          </div>
                                          <div className="flex items-center gap-3 mt-1 px-1 text-gray-600">
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setComments((prev) => ({
                                                  ...prev,
                                                  [post.id]: (prev[post.id] || []).map((item) =>
                                                    item.id === c.id
                                                      ? {
                                                          ...item,
                                                          replies: item.replies?.map((r) =>
                                                            r.id === reply.id ? { ...r, likes: (r.likes || 0) + 1 } : r
                                                          ),
                                                        }
                                                      : item
                                                  ),
                                                }));
                                              }}
                                              className="flex items-center gap-1 text-[12px] font-bold text-gray-700 hover:text-[#1E3A8A] transition-colors cursor-pointer"
                                            >
                                              <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                                <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
                                              </svg>
                                              <span>{reply.likes > 0 ? reply.likes : ""}</span>
                                            </button>
                                            <span className="text-[12px] text-gray-400">{reply.time}</span>
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {/* Kolom Balas Inline Langsung di Bawah Komentar Ini (Gambar 1) */}
                                {activeReplyCommentId === c.id && (
                                  <div className="flex items-start gap-2.5 mt-3 pl-2 sm:pl-3 relative animate-in fade-in slide-in-from-top-1 duration-150">
                                    {/* Garis konektor cabang ke avatar balasan */}
                                    <div className="absolute -left-2.5 top-0 h-4 w-3 border-l-2 border-b-2 border-gray-200 rounded-bl-xl pointer-events-none" />

                                    <img
                                      src={profile.avatarUrl || "/img/user.png"}
                                      alt={profile.name}
                                      className="w-8 h-8 rounded-full object-cover flex-shrink-0 border border-gray-200 mt-1 z-10"
                                    />
                                    <div className="flex-1 min-w-0">
                                      <div className="relative flex items-center bg-white rounded-full border border-gray-300 focus-within:border-[#1E3A8A] focus-within:ring-2 focus-within:ring-[#1E3A8A]/10 px-3.5 py-1.5 transition-all shadow-2xs">
                                        <span className="font-bold text-[13px] text-gray-900 mr-1.5 flex-shrink-0 select-none">
                                          {c.author}
                                        </span>
                                        <input
                                          type="text"
                                          autoFocus
                                          placeholder="Tulis balasan..."
                                          value={replyInputs[c.id] || ""}
                                          onChange={(e) => setReplyInputs((prev) => ({ ...prev, [c.id]: e.target.value }))}
                                          onKeyDown={(e) => {
                                            if (e.key === "Enter" && (replyInputs[c.id] || "").trim()) {
                                              const newReply = {
                                                id: Date.now(),
                                                author: profile.name,
                                                avatar: profile.avatarUrl || "/img/user.png",
                                                text: (replyInputs[c.id] || "").trim(),
                                                time: "Baru saja",
                                                likes: 0,
                                              };
                                              setComments((prev) => ({
                                                ...prev,
                                                [post.id]: (prev[post.id] || []).map((item) =>
                                                  item.id === c.id
                                                    ? { ...item, replies: [...(item.replies || []), newReply] }
                                                    : item
                                                ),
                                              }));
                                              setReplyInputs((prev) => ({ ...prev, [c.id]: "" }));
                                              setActiveReplyCommentId(null);
                                            }
                                          }}
                                          className="flex-1 bg-transparent text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none min-w-0"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const val = (replyInputs[c.id] || "").trim();
                                            if (!val) return;
                                            const newReply = {
                                              id: Date.now(),
                                              author: profile.name,
                                              avatar: profile.avatarUrl || "/img/user.png",
                                              text: val,
                                              time: "Baru saja",
                                              likes: 0,
                                            };
                                            setComments((prev) => ({
                                              ...prev,
                                              [post.id]: (prev[post.id] || []).map((item) =>
                                                item.id === c.id
                                                  ? { ...item, replies: [...(item.replies || []), newReply] }
                                                  : item
                                              ),
                                            }));
                                            setReplyInputs((prev) => ({ ...prev, [c.id]: "" }));
                                            setActiveReplyCommentId(null);
                                          }}
                                          disabled={!(replyInputs[c.id] || "").trim()}
                                          className={`ml-2 text-[13px] font-semibold transition-colors cursor-pointer flex-shrink-0 ${
                                            (replyInputs[c.id] || "").trim()
                                              ? "text-[#1E3A8A] hover:text-[#1D4ED8]"
                                              : "text-gray-400 hover:text-gray-500"
                                          }`}
                                        >
                                          Send
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}

              </div>
            ))}
          </div>
      </div>

      {/* ======================================================
          MODAL: UBAH COVER (UPLOAD FOTO DARI KOMPUTER)
      ====================================================== */}
      <Modal
        id="modal-ubah-cover"
        open={editCoverOpen}
        onClose={() => setEditCoverOpen(false)}
        title="Ubah Foto Cover Banner"
        subtitle="Pilih foto dari komputer Anda, masukkan URL gambar, atau pilih tema gradien resmi."
      >
        <div className="space-y-5 text-[15px]">
          {/* OPSI 1: UPLOAD DARI KOMPUTER */}
          <div className="p-4 border-2 border-dashed border-blue-200 rounded-xl bg-blue-50/40 text-center">
            <div className="w-12 h-12 bg-blue-100 text-[#1E3A8A] rounded-full flex items-center justify-center mx-auto mb-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p className="font-semibold text-gray-800 text-[15px]">Upload Foto dari Komputer</p>
            <p className="text-[13px] text-gray-500 mt-1 mb-3">Format PNG, JPG, WEBP disarankan (Rasio 3:1 atau minimal 1200x400 px)</p>
            <button
              type="button"
              id="btn-pilih-file-cover"
              onClick={() => coverFileInputRef.current?.click()}
              className="bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white px-5 py-2.5 rounded-lg text-[15px] font-semibold shadow-sm transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" stroke="currentColor" strokeWidth="2" />
                <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
                <polyline points="21 15 16 10 5 21" stroke="currentColor" strokeWidth="2" />
              </svg>
              <span>Pilih Berkas Foto</span>
            </button>
          </div>

          {/* OPSI 2: ATAU MASUKKAN URL GAMBAR */}
          <div>
            <label className="block font-semibold text-gray-700 mb-1">Atau Gunakan Link / URL Gambar</label>
            <input
              type="url"
              value={coverUrlDraft}
              onChange={(e) => setCoverUrlDraft(e.target.value)}
              placeholder="https://images.unsplash.com/... atau URL foto lainnya"
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-gray-900 text-[15px] focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/20 font-medium"
            />
          </div>

          {/* Preview Banner jika ada foto */}
          {coverUrlDraft && (
            <div>
              <p className="text-[13px] font-semibold text-gray-600 mb-1">Pratinjau Foto Cover:</p>
              <div className="h-28 rounded-lg overflow-hidden border border-gray-200 relative">
                <img src={coverUrlDraft} alt="Preview Cover" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setCoverUrlDraft("")}
                  className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white text-[13px] px-2.5 py-1 rounded shadow cursor-pointer"
                >
                  Hapus Foto
                </button>
              </div>
            </div>
          )}

          {/* OPSI 3: PILIH TEMA GRADIEN RESMI BENGKOD */}
          <div>
            <label className="block font-semibold text-gray-700 mb-2">Atau Pilih Tema Gradien Bengkel Koding:</label>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { name: "Bengkel Koding Blue (Default)", val: "from-[#1E3A8A] via-[#2563EB] to-[#3B82F6]" },
                { name: "Deep Ocean Navy", val: "from-[#0f172a] via-[#1e3a8a] to-[#2563eb]" },
                { name: "Emerald Tech", val: "from-[#064e3b] via-[#047857] to-[#10b981]" },
                { name: "Indigo Horizon", val: "from-[#312e81] via-[#4338ca] to-[#6366f1]" },
              ].map((theme, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setSelectedGradient(theme.val);
                    setCoverUrlDraft(""); // Gunakan tema gradien
                  }}
                  className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                    !coverUrlDraft && selectedGradient === theme.val
                      ? "border-[#1E3A8A] bg-blue-50/70 ring-2 ring-blue-500/20"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className={`h-8 w-full rounded bg-gradient-to-r ${theme.val} mb-1.5`} />
                  <p className="text-[13px] font-semibold text-gray-800 truncate">{theme.name}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={handleResetCoverToDefault}
            className="text-[15px] text-red-600 hover:underline font-semibold cursor-pointer"
          >
            Reset ke Default
          </button>
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setEditCoverOpen(false)}
              className="px-5 py-2.5 border border-gray-300 rounded-lg text-[15px] font-semibold text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              onClick={handleSaveCover}
              className="px-6 py-2.5 bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white rounded-lg text-[15px] font-semibold transition-colors shadow-sm cursor-pointer"
            >
              Terapkan Cover
            </button>
          </div>
        </div>
      </Modal>

      {/* Hidden File Input untuk Upload Logo / Foto Entitas */}
      <input
        type="file"
        ref={entityFileInputRef}
        accept="image/*"
        className="hidden"
        onChange={handleEntityFileUpload}
      />

      {/* ======================================================
          MODAL: GANTI FOTO PROFIL (LEBIH BESAR & LINGKARAN)
      ====================================================== */}
      <Modal
        id="modal-ganti-avatar"
        open={avatarModalOpen}
        onClose={() => setAvatarModalOpen(false)}
        title="Ganti Foto Profil Alumni"
        subtitle="Pilih foto langsung dari komputer Anda atau masukkan link gambar."
      >
        <div className="space-y-4 text-[15px] text-center">
          <div className="flex justify-center py-2">
            <img
              src={avatarUrlDraft || DEFAULT_AVATAR}
              alt="Preview Avatar"
              className="w-44 h-44 sm:w-48 sm:h-48 rounded-full border-4 border-white shadow-xl object-cover ring-2 ring-blue-100"
            />
          </div>

          <button
            type="button"
            id="btn-pilih-avatar-file"
            onClick={() => avatarFileInputRef.current?.click()}
            className="bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white px-5 py-2.5 rounded-full text-[15px] font-semibold shadow-sm transition-colors cursor-pointer inline-flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Pilih Berkas Foto Komputer</span>
          </button>

          <div className="text-left pt-2">
            <label className="block text-[15px] font-semibold text-gray-700 mb-1">Atau Gunakan Link URL Foto:</label>
            <input
              type="url"
              value={avatarUrlDraft}
              onChange={(e) => setAvatarUrlDraft(e.target.value)}
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-gray-900 text-[15px] focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/20 font-medium"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 mt-6 pt-4 border-t border-gray-100">
          <button
            onClick={() => setAvatarModalOpen(false)}
            className="px-5 py-2.5 border border-gray-300 rounded-lg text-[15px] font-semibold text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            onClick={handleSaveAvatar}
            className="px-6 py-2.5 bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white rounded-lg text-[15px] font-semibold transition-colors shadow-sm cursor-pointer"
          >
            Simpan Foto
          </button>
        </div>
      </Modal>

      {/* ======================================================
          MODAL: GANTI LOGO / FOTO ENTITAS (SEKOLAH, SERTIFIKAT, ORGANISASI, PROYEK)
      ====================================================== */}
      <Modal
        id="modal-ganti-logo-entitas"
        open={logoModalOpen}
        onClose={() => setLogoModalOpen(false)}
        title={
          logoModalTarget?.type === "school"
            ? "Ubah Logo Sekolah / Universitas"
            : logoModalTarget?.type === "cert"
            ? "Ubah Logo Sertifikat / Lisensi"
            : logoModalTarget?.type === "org"
            ? "Ubah Logo Organisasi"
            : "Ubah Foto Proyek / Portofolio"
        }
        subtitle={`Kustomisasi foto lingkaran untuk: ${logoModalTarget?.title || ""}`}
      >
        <div className="space-y-4 text-[15px] text-center">
          <div className="flex justify-center py-2">
            <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-full border-4 border-white shadow-xl bg-blue-50/80 overflow-hidden ring-2 ring-blue-100 flex items-center justify-center">
              {logoModalDraft ? (
                <img
                  src={logoModalDraft}
                  alt="Preview Logo"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-[#1E3A8A] flex flex-col items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                    <path d="M12 8v8M8 12h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  <span className="text-[13px] font-semibold mt-1">Belum Ada Foto</span>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => entityFileInputRef.current?.click()}
            className="bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white px-5 py-2.5 rounded-full text-[15px] font-semibold shadow-sm transition-colors cursor-pointer inline-flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Pilih Berkas Foto Komputer</span>
          </button>

          <div className="text-left pt-2">
            <label className="block text-[15px] font-semibold text-gray-700 mb-1">Atau Gunakan Tautan / Link URL Foto:</label>
            <input
              type="url"
              value={logoModalDraft}
              onChange={(e) => setLogoModalDraft(e.target.value)}
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-gray-900 text-[15px] focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/20 font-medium"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 mt-6 pt-4 border-t border-gray-100">
          <button
            onClick={() => setLogoModalOpen(false)}
            className="px-5 py-2.5 border border-gray-300 rounded-lg text-[15px] font-semibold text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            onClick={handleSaveEntityLogo}
            className="px-6 py-2.5 bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white rounded-lg text-[15px] font-semibold transition-colors shadow-sm cursor-pointer"
          >
            Simpan Foto Logo
          </button>
        </div>
      </Modal>

      {/* ======================================================
          MODAL: EDIT PROFIL ALUMNI (KOMPONEN TERPISAH)
      ====================================================== */}
      <EditProfileModal
        open={editProfileOpen}
        profile={profile}
        onClose={() => setEditProfileOpen(false)}
        onSave={handleSaveProfile}
      />

      {/* ======================================================
          MODAL: EDIT TENTANG ALUMNI (KOMPONEN TERPISAH)
      ====================================================== */}
      <EditAboutModal
        open={editAboutOpen}
        initialAbout={profile.about}
        onClose={() => setEditAboutOpen(false)}
        onSave={(newAbout) => {
          setProfile((prev) => ({ ...prev, about: newAbout }));
          setEditAboutOpen(false);
        }}
      />

      {/* ======================================================
          MODAL: HAPUS KEAHLIAN (KOMPONEN TERPISAH)
      ====================================================== */}
      <DeleteSkillsModal
        open={deleteSkillsOpen}
        skills={skills}
        onClose={() => setDeleteSkillsOpen(false)}
        onSave={(newSkills) => {
          setSkills(newSkills);
          setDeleteSkillsOpen(false);
        }}
      />

      {/* ======================================================
          MODAL: TAMBAH KEAHLIAN (KOMPONEN TERPISAH)
      ====================================================== */}
      <AddSkillsModal
        open={addSkillsOpen}
        skills={skills}
        projects={projects}
        linkGroups={linkGroups}
        onClose={() => setAddSkillsOpen(false)}
        onSave={(newSkills) => {
          setSkills(newSkills);
          setAddSkillsOpen(false);
        }}
      />

      {/* ======================================================
          MODAL: EDIT KEAHLIAN (KOMPONEN TERPISAH)
      ====================================================== */}
      <EditSkillModal
        open={editSkillOpen}
        skills={skills}
        projects={projects}
        linkGroups={linkGroups}
        onClose={() => setEditSkillOpen(false)}
        onSave={(newSkills) => {
          setSkills(newSkills);
          setEditSkillOpen(false);
        }}
        onDelete={(skillId) => {
          setSkills((prev) => prev.filter((s) => s.id !== skillId));
          setEditSkillOpen(false);
        }}
      />

      {/* ======================================================
          MODAL: EDIT PENGHARGAAN (KOMPONEN TERPISAH)
      ====================================================== */}
      <EditHonorsModal
        open={editHonorsOpen}
        honors={honors}
        educations={educations.map((e) => ({ id: String(e.id), name: e.name }))}
        onClose={() => setEditHonorsOpen(false)}
        onSave={(newHonors) => {
          setHonors(newHonors);
          setEditHonorsOpen(false);
        }}
      />

      {/* ======================================================
          MODAL: TAMBAH PENGHARGAAN (KOMPONEN TERPISAH)
      ====================================================== */}
      <AddHonorModal
        open={addHonorOpen}
        educations={educations.map((e) => ({ id: String(e.id), name: e.name }))}
        onClose={() => setAddHonorOpen(false)}
        onSave={(newHonor) => {
          setHonors((prev) => [...prev, newHonor]);
          setAddHonorOpen(false);
        }}
      />

      {/* ======================================================
          MODAL: TAMBAH ORGANISASI (KOMPONEN TERPISAH)
      ====================================================== */}
      <AddOrganizationModal
        open={addOrgOpen}
        nextId={organizations.length > 0 ? Math.max(...organizations.map((o) => o.id)) + 1 : 1}
        educations={educations.map((e) => ({ id: String(e.id), name: e.name }))}
        onClose={() => setAddOrgOpen(false)}
        onSave={(newOrg) => {
          setOrganizations((prev) => [...prev, newOrg]);
          setAddOrgOpen(false);
        }}
      />

      {/* ======================================================
          MODAL: EDIT ORGANISASI (KOMPONEN TERPISAH)
      ====================================================== */}
      <EditOrganizationModal
        open={editOrgOpen}
        organizations={organizations}
        educations={educations.map((e) => ({ id: String(e.id), name: e.name }))}
        onClose={() => setEditOrgOpen(false)}
        onSave={(next) => {
          setOrganizations(next);
          setEditOrgOpen(false);
        }}
      />

      {/* ======================================================
          MODAL: TAMBAH PENDIDIKAN (KOMPONEN TERPISAH)
      ====================================================== */}
      <AddEducationModal
        open={addEducationOpen}
        nextId={educations.length > 0 ? Math.max(...educations.map((e) => e.id)) + 1 : 1}
        onClose={() => setAddEducationOpen(false)}
        onSave={(newEdu) => {
          setEducations((prev) => [...prev, newEdu]);
          setAddEducationOpen(false);
        }}
      />

      {/* ======================================================
          MODAL: EDIT PENDIDIKAN (KOMPONEN TERPISAH)
      ====================================================== */}
      <EditEducationModal
        open={editEducationOpen}
        educations={educations}
        onClose={() => setEditEducationOpen(false)}
        onSave={(next) => {
          setEducations(next);
          setEditEducationOpen(false);
        }}
      />

      {/* ======================================================
          MODAL: TAMBAH PROYEK (KOMPONEN TERPISAH)
      ====================================================== */}
      <AddProjectModal
        open={addProjectOpen}
        onClose={() => setAddProjectOpen(false)}
        onSave={(newProject) => {
          setProjects((prev) => [newProject, ...prev]);
          setAddProjectOpen(false);
        }}
      />

      {/* ======================================================
          MODAL: EDIT PROYEK (KOMPONEN TERPISAH)
      ====================================================== */}
      <EditProjectModal
        open={editProjectOpen}
        projects={projects}
        onClose={() => setEditProjectOpen(false)}
        onSave={(newProjects) => {
          setProjects(newProjects);
          setEditProjectOpen(false);
        }}
      />

      {/* ======================================================
          MODAL: TAMBAH LISENSI & SERTIFIKASI (KOMPONEN TERPISAH)
      ====================================================== */}
      <AddCertificationModal
        open={addCertificationOpen}
        nextId={certifications.length > 0 ? Math.max(...certifications.map((c) => c.id)) + 1 : 1}
        onClose={() => setAddCertificationOpen(false)}
        onSave={(newCert) => {
          setCertifications((prev) => [newCert, ...prev]);
          setAddCertificationOpen(false);
          setToast("Lisensi & sertifikasi berhasil ditambahkan");
        }}
      />

      {/* ======================================================
          MODAL: EDIT LISENSI & SERTIFIKASI (KOMPONEN TERPISAH)
      ====================================================== */}
      <EditCertificationModal
        open={editCertificationOpen}
        certifications={certifications}
        onClose={() => setEditCertificationOpen(false)}
        onSave={(nextList) => {
          setCertifications(nextList);
          setEditCertificationOpen(false);
          setToast("Daftar lisensi & sertifikasi berhasil diperbarui");
        }}
      />

      {/* ======================================================
          MODAL: BUAT / EDIT POSTINGAN
      ====================================================== */}
      <PostModal
        open={postModalOpen}
        onClose={() => {
          setPostModalOpen(false);
          setEditingPost(null);
        }}
        onSave={handleSavePostModal}
        authorName={profile.name}
        authorAvatar={profile.avatarUrl}
        authorHeadline={profile.headline}
        initialData={
          editingPost
            ? {
                content: editingPost.content,
                imageUrl: editingPost.imageUrl,
                visibility: editingPost.visibility || "Semua orang",
              }
            : null
        }
      />

      {/* ======================================================
          MODAL: EDIT / HAPUS POSTINGAN
      ====================================================== */}
      <EditPostModal
        open={editPostModalOpen}
        onClose={() => setEditPostModalOpen(false)}
        posts={posts}
        onSave={(updated) => {
          setPosts(updated);
          savePosts(updated);
          setEditPostModalOpen(false);
          setToast("Postingan berhasil diperbarui");
        }}
      />

      {/* ======================================================
          MODAL: BAGIKAN DISERTAI PENDAPAT (GAMBAR 4)
      ====================================================== */}
      {shareOpinionPost && (
        <div
          id="modal-share-opinion"
          className="fixed inset-0 z-[80] bg-gray-900/60 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-150"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShareOpinionPost(null);
          }}
        >
          <div
            style={{ width: "95vw", maxWidth: "620px" }}
            className="bg-white rounded-2xl border border-gray-200/90 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
          >
            {/* Header Modal */}
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={profile.avatarUrl || "/img/user.png"}
                  alt={profile.name}
                  className="w-12 h-12 rounded-full object-cover border border-gray-200 ring-2 ring-blue-50"
                />
                <div>
                  <h4 className="font-bold text-gray-900 text-[15px]">{profile.name}</h4>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded-full border border-gray-200 transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                        <line x1="2" y1="12" x2="22" y2="12" stroke="currentColor" strokeWidth="2" />
                        <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" stroke="currentColor" strokeWidth="2" />
                      </svg>
                      <span>Posting ke Semua orang</span>
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none">
                        <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShareOpinionPost(null)}
                className="text-gray-400 hover:text-gray-700 w-9 h-9 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors cursor-pointer"
                aria-label="Tutup"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            {/* Input Pemikiran & Preview Post */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              <textarea
                autoFocus
                rows={3}
                value={shareOpinionText}
                onChange={(e) => setShareOpinionText(e.target.value)}
                placeholder="Tambahkan pemikiran Anda (Opsional)"
                className="w-full resize-none text-[15px] text-gray-900 placeholder:text-gray-400 focus:outline-none leading-relaxed"
              />

              {/* Preview Box dari Post Asli (Sesuai Gambar 4) */}
              <div className="border border-gray-200 rounded-xl p-4 bg-gray-50/60 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={shareOpinionPost.avatarUrl || "/img/user.png"}
                      alt={shareOpinionPost.author}
                      className="w-10 h-10 rounded-full object-cover border border-gray-200"
                    />
                    <div>
                      <p className="font-bold text-[14px] text-gray-900">{shareOpinionPost.author}</p>
                      <p className="text-[12px] text-gray-500 truncate max-w-[320px]">
                        {shareOpinionPost.headline || "Alumni Bengkel Koding"}
                      </p>
                    </div>
                  </div>
                  <span className="text-[13px] font-semibold text-[#1E3A8A] flex items-center gap-1 cursor-pointer hover:underline">
                    + Ikuti
                  </span>
                </div>
                <p className="text-[13px] text-gray-800 leading-relaxed line-clamp-3">
                  {shareOpinionPost.content}
                </p>
                {(shareOpinionPost.imageUrl || (shareOpinionPost.media && shareOpinionPost.media.length > 0)) && (
                  <div className="rounded-lg overflow-hidden border border-gray-200 max-h-48 bg-gray-100 flex items-center justify-center">
                    <img
                      src={shareOpinionPost.imageUrl || (shareOpinionPost.media && shareOpinionPost.media[0]?.url) || ""}
                      alt="Pratinjau Media"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Footer Modal */}
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-white">
              <div className="flex items-center gap-3 text-gray-500">
                <button
                  type="button"
                  title="Tambahkan emoji"
                  className="p-2 hover:bg-gray-100 hover:text-gray-700 rounded-full transition-colors cursor-pointer"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                    <path d="M8 14s1.5 2 4 2 4-2 4-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <line x1="9" y1="9" x2="9.01" y2="9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <line x1="15" y1="9" x2="15.01" y2="9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </button>
                <button
                  type="button"
                  title="Jadwalkan postingan"
                  className="p-2 hover:bg-gray-100 hover:text-gray-700 rounded-full transition-colors cursor-pointer"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                    <polyline points="12 6 12 12 16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShareOpinionPost(null)}
                  className="px-4 py-2 text-[14px] font-semibold text-gray-600 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  id="btn-submit-share-opinion"
                  onClick={() => {
                    const newRepost: ActivityPost = {
                      id: Date.now(),
                      author: profile.name,
                      headline: profile.headline,
                      avatarUrl: profile.avatarUrl || "/img/user.png",
                      date: "Baru saja",
                      content: shareOpinionText.trim()
                        ? `${shareOpinionText.trim()}\n\n---\nRepost dari @${shareOpinionPost.author}:\n${shareOpinionPost.content}`
                        : shareOpinionPost.content,
                      media: shareOpinionPost.media,
                      imageUrl: shareOpinionPost.imageUrl,
                      likes: 0,
                      isLiked: false,
                      commentsCount: 0,
                      repostsCount: 0,
                      impressions: 1,
                      isRepost: true,
                      repostedBy: profile.name,
                    } as ActivityPost;
                    const updated = [newRepost, ...posts];
                    setPosts(updated);
                    savePosts(updated);
                    setShareOpinionPost(null);
                    setShareOpinionText("");
                    setToast("Postingan berhasil dibagikan dengan pemikiran Anda");
                  }}
                  className="px-6 py-2 bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white text-[14px] font-semibold rounded-full shadow-sm cursor-pointer transition-colors"
                >
                  Bagikan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================
          MODAL: KIRIM KE ALUMNI LAIN (GAMBAR 5 & GAMBAR 6)
      ====================================================== */}
      {sendModalPost && (
        <div
          id="modal-send-post"
          className="fixed inset-0 z-[80] bg-gray-900/60 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-150"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSendModalPost(null);
          }}
        >
          <div
            style={{ width: "95vw", maxWidth: "600px" }}
            className="bg-white rounded-2xl border border-gray-200/90 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
          >
            {/* TAMPILAN 1: PILIH ALUMNI (GAMBAR 5) */}
            {!selectedRecipient ? (
              <>
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                  <div>
                    <h3 className="text-[17px] font-bold text-gray-900">Kirim dalam Pesan Pribadi</h3>
                    <p className="text-[13px] text-gray-500 mt-0.5">Pilih alumni yang ingin Anda bagikan postingan ini</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSendModalPost(null)}
                    className="text-gray-400 hover:text-gray-700 w-9 h-9 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors cursor-pointer"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>

                {/* Pencarian Alumni */}
                <div className="p-4 border-b border-gray-100 bg-gray-50/50">
                  <div className="relative">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    >
                      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" stroke="currentColor" strokeWidth="2" />
                    </svg>
                    <input
                      type="text"
                      autoFocus
                      value={sendSearch}
                      onChange={(e) => setSendSearch(e.target.value)}
                      placeholder="Ketik satu atau beberapa nama alumni..."
                      className="w-full pl-10 pr-4 py-2 bg-white rounded-xl border border-gray-200 text-[14px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10 shadow-sm"
                    />
                  </div>
                </div>

                {/* Daftar Alumni (Gambar 5) */}
                <div className="p-4 overflow-y-auto space-y-2 flex-1 max-h-[380px]">
                  {ALUMNI_DIRECTORY.filter((a) => {
                    if (!sendSearch.trim()) return true;
                    const q = sendSearch.toLowerCase();
                    return (
                      a.name.toLowerCase().includes(q) ||
                      a.headline.toLowerCase().includes(q) ||
                      a.batch.toLowerCase().includes(q)
                    );
                  }).map((alumni) => {
                    const isSent = sentTo.includes(alumni.id);
                    return (
                      <div
                        key={alumni.id}
                        onClick={() => {
                          setSelectedRecipient(alumni);
                          setSendDirectMessage("");
                        }}
                        className="flex items-center justify-between p-3 rounded-xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50/30 transition-all cursor-pointer group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={alumni.avatarUrl || "/img/user.png"}
                            alt={alumni.name}
                            className="w-11 h-11 rounded-full object-cover border border-gray-200 flex-shrink-0"
                            onError={(e) => { (e.target as HTMLImageElement).src = "/img/user.png"; }}
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="font-bold text-[14px] text-gray-900 group-hover:text-[#1E3A8A] truncate">
                                {alumni.name}
                              </p>
                              {alumni.isVerified && (
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="#1E3A8A" className="flex-shrink-0">
                                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="#1E3A8A" />
                                </svg>
                              )}
                            </div>
                            <p className="text-[12px] text-gray-500 truncate max-w-[280px]">
                              {alumni.headline}
                            </p>
                            <span className="text-[11px] font-medium text-gray-400">
                              Angkatan {alumni.batch}
                            </span>
                          </div>
                        </div>

                        {/* Tombol Status / Kirim */}
                        <div className="flex-shrink-0 ml-3">
                          {isSent ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-[12px] font-semibold border border-emerald-200">
                              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none">
                                <polyline points="20 6 9 17 4 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                              Terkirim
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedRecipient(alumni);
                                setSendDirectMessage("");
                              }}
                              className="px-4 py-1.5 rounded-full border border-[#1E3A8A] text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-white text-[13px] font-semibold transition-colors cursor-pointer"
                            >
                              Kirim
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Footer Daftar */}
                <div className="px-6 py-3.5 border-t border-gray-100 flex items-center justify-between bg-gray-50/70">
                  <span className="text-[13px] text-gray-500">
                    Klik nama alumni untuk membuka kolom percakapan
                  </span>
                  <button
                    type="button"
                    onClick={() => setSendModalPost(null)}
                    className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 text-[13px] font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              </>
            ) : (
              /* TAMPILAN 2: PERCAKAPAN DENGAN USER (GAMBAR 6) */
              <>
                {/* Header Chat */}
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedRecipient(null)}
                      className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-900 transition-colors cursor-pointer mr-1"
                      title="Kembali ke daftar alumni"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                    <img
                      src={selectedRecipient.avatarUrl || "/img/user.png"}
                      alt={selectedRecipient.name}
                      className="w-11 h-11 rounded-full object-cover border border-gray-200"
                    />
                    <div>
                      <h4 className="font-bold text-gray-900 text-[15px]">{selectedRecipient.name}</h4>
                      <p className="text-[12px] text-gray-500 truncate max-w-[300px]">
                        {selectedRecipient.headline}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSendModalPost(null)}
                    className="text-gray-400 hover:text-gray-700 w-9 h-9 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors cursor-pointer"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>

                {/* Body Pesan / Obrolan */}
                <div className="p-6 overflow-y-auto space-y-4 flex-1 bg-gray-50/50 max-h-[420px]">
                  {/* Status Notifikasi Terkirim jika baru saja dikirim */}
                  {justSentRecipientId === selectedRecipient.id && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-[13px] flex items-center gap-2 animate-in fade-in">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <polyline points="20 6 9 17 4 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span>Postingan berhasil dikirim ke <strong>{selectedRecipient.name}</strong></span>
                    </div>
                  )}

                  {/* Bubble Lampiran Postingan yang dibagikan */}
                  <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm space-y-2.5">
                    <div className="flex items-center gap-2 text-[12px] font-semibold text-gray-500">
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span>Melampirkan Postingan:</span>
                    </div>
                    <div className="flex items-center gap-2.5 pt-1">
                      <img
                        src={sendModalPost.avatarUrl || "/img/user.png"}
                        alt={sendModalPost.author}
                        className="w-8 h-8 rounded-full object-cover border border-gray-200"
                      />
                      <div>
                        <p className="font-bold text-[13px] text-gray-900">{sendModalPost.author}</p>
                        <p className="text-[11px] text-gray-400">{sendModalPost.date}</p>
                      </div>
                    </div>
                    <p className="text-[13px] text-gray-700 leading-relaxed line-clamp-3 bg-gray-50/70 p-2.5 rounded-lg border border-gray-100">
                      {sendModalPost.content}
                    </p>
                    {(sendModalPost.imageUrl || (sendModalPost.media && sendModalPost.media.length > 0)) && (
                      <div className="rounded-lg overflow-hidden border border-gray-200 max-h-36 bg-gray-100">
                        <img
                          src={sendModalPost.imageUrl || (sendModalPost.media && sendModalPost.media[0]?.url) || ""}
                          alt="Media Preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>

                  {/* Rekomendasi Pesan Singkat (Chips) */}
                  <div>
                    <p className="text-[12px] font-semibold text-gray-500 mb-2">Pesan Cepat:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "Coba lihat postingan ini! 👀",
                        "Keren banget materinya! 🚀",
                        "Bisa bermanfaat untuk proyek kita",
                        "Diskusi bareng tentang ini yuk!",
                      ].map((chip, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSendDirectMessage(chip)}
                          className="text-[12px] px-3 py-1 rounded-full bg-white border border-gray-200 hover:border-[#1E3A8A] hover:text-[#1E3A8A] transition-colors cursor-pointer text-gray-700 shadow-2xs"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Input Pesan Pribadi */}
                  <div>
                    <label className="block text-[13px] font-semibold text-gray-700 mb-1.5">
                      Tulis pesan pengantar (Opsional):
                    </label>
                    <textarea
                      rows={3}
                      value={sendDirectMessage}
                      onChange={(e) => setSendDirectMessage(e.target.value)}
                      placeholder={`Halo ${selectedRecipient.name.split(" ")[0]}, ini postingan yang menurutku menarik...`}
                      className="w-full p-3 rounded-xl border border-gray-200 bg-white text-[14px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10 shadow-sm resize-none leading-relaxed"
                    />
                  </div>
                </div>

                {/* Footer Chat */}
                <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-white">
                  <button
                    type="button"
                    onClick={() => setSelectedRecipient(null)}
                    className="px-4 py-2 text-[14px] font-semibold text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                  >
                    Kembali
                  </button>
                  <button
                    type="button"
                    id="btn-confirm-send-message"
                    onClick={() => {
                      if (!sentTo.includes(selectedRecipient.id)) {
                        setSentTo((prev) => [...prev, selectedRecipient.id]);
                      }
                      setJustSentRecipientId(selectedRecipient.id);
                      setToast(`Postingan berhasil dikirim ke ${selectedRecipient.name}`);
                      setTimeout(() => {
                        setSelectedRecipient(null);
                        setSendModalPost(null);
                      }, 1200);
                    }}
                    className="flex items-center gap-2 px-6 py-2.5 bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white text-[14px] font-semibold rounded-full shadow-sm cursor-pointer transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>Kirim Pesan</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ======================================================
          MODAL: PRATINJAU PUBLIK (SAMA PERSIS DENGAN STITCH)
      ====================================================== */}
      <Modal
        id="modalPreview"
        open={publicPreviewOpen}
        onClose={() => setPublicPreviewOpen(false)}
        title="Pratinjau Halaman Terbuka Publik"
        subtitle="Ini adalah tampilan kartu publik yang dapat diakses oleh recruiter mitra dan publik."
      >
        <div className="space-y-4">
          <div className="px-6 py-3.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between -mx-6 -mt-6 mb-2">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-400" />
              <span className="w-3 h-3 rounded-full bg-amber-400" />
              <span className="w-3 h-3 rounded-full bg-emerald-400" />
              <span className="text-[13px] text-gray-500 ml-2">
                bengkelkoding.dinus.ac.id/alumni/{profile.name.toLowerCase().replace(/\s+/g, "-")}
              </span>
            </div>
          </div>

          <div className="p-4 bg-blue-50/80 border border-blue-200/80 rounded-xl text-center">
            <span className="text-3xl">🎓</span>
            <h4 className="text-[18px] font-bold text-[#1E3A8A] mt-1.5">Kartu Profil Publik Bengkel Koding</h4>
            <p className="text-[15px] text-gray-600 mt-1 max-w-md mx-auto leading-relaxed">
              Tampilan resmi ini dapat diakses oleh mitra industri, rekruter perusahaan rekanan, dan mahasiswa umum.
            </p>
          </div>

          <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-xs flex items-center gap-4">
            <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-white ring-2 ring-blue-100 flex-shrink-0 shadow-md bg-gray-100">
              {profile.avatarUrl && !avatarBroken ? (
                <img
                  alt={profile.name}
                  className="w-full h-full object-cover"
                  src={profile.avatarUrl}
                  onError={() => setAvatarBroken(true)}
                />
              ) : (
                <div className="w-full h-full bg-[#1E3A8A] flex items-center justify-center text-white text-2xl font-bold">
                  {profile.name.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>
            <div>
              <h5 className="text-[18px] font-bold text-gray-900">{profile.name}</h5>
              <p className="text-[15px] font-medium text-gray-600 mt-0.5">{profile.headline}</p>
              <p className="text-[14px] text-gray-600 font-medium mt-1">Lulusan Batch {profile.batch}</p>
              <p className="text-[14px] text-emerald-700 font-semibold mt-0.5">Terverifikasi Resmi</p>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end -mx-6 -mb-6 mt-6">
          <button
            onClick={() => setPublicPreviewOpen(false)}
            className="px-5 py-2.5 bg-[#1E3A8A] text-white rounded-full text-[15px] font-semibold hover:bg-[#1D4ED8] transition-colors cursor-pointer"
          >
            Tutup Pratinjau
          </button>
        </div>
      </Modal>

      {/* ======================================================
          MODAL: KONFIRMASI HAPUS POSTINGAN
      ====================================================== */}
      {deleteTargetId !== null && (
        <div className="fixed inset-0 z-50 bg-gray-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-xl max-w-sm w-full p-6">
            <div className="flex flex-col items-center text-center gap-3">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-red-600">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M3 6h18M8 6V4h8v2M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <h3 className="text-[17px] font-bold text-gray-900">Hapus Postingan Ini?</h3>
              <p className="text-[15px] text-gray-500 leading-relaxed">
                Postingan aktivitas ini akan dihapus secara permanen dari linimasa portofolio Anda.
              </p>
            </div>
            <div className="flex items-center gap-3 mt-6">
              <button
                onClick={() => setDeleteTargetId(null)}
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-full text-[15px] font-semibold text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmDelete}
                className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-full text-[15px] font-semibold transition-colors shadow-sm cursor-pointer"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================
          LIGHTBOX: PREVIEW FOTO PROYEK + TAUTAN (KLIK GAMBAR)
      ====================================================== */}
      {projectLightbox && (
        <div
          className="fixed inset-0 z-[70] bg-gray-900/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setProjectLightbox(null);
          }}
        >
          <div className="relative w-full max-w-4xl max-h-[92vh] flex flex-col items-center">
            {/* Tombol tutup */}
            <button
              type="button"
              onClick={() => setProjectLightbox(null)}
              className="absolute -top-1 right-0 sm:-top-2 sm:-right-2 z-10 w-10 h-10 rounded-full bg-white/95 text-gray-700 hover:bg-white hover:text-gray-900 flex items-center justify-center shadow-lg transition-colors cursor-pointer"
              aria-label="Tutup pratinjau"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>

            {/* Gambar */}
            <div className="relative w-full flex items-center justify-center rounded-2xl overflow-hidden bg-black/20 shadow-2xl">
              {projectLightbox.imageUrl ? (
                <img
                  src={projectLightbox.imageUrl}
                  alt={projectLightbox.title}
                  className="max-w-full max-h-[74vh] object-contain"
                />
              ) : projectLightbox.linkUrl ? (
                <div className="w-full h-64 sm:h-96 flex flex-col items-center justify-center gap-4">
                  <img
                    src={faviconUrl(projectLightbox.linkUrl)}
                    alt="Ikon tautan proyek"
                    className="w-20 h-20 object-contain rounded-2xl bg-white p-3 shadow-lg"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = "/img/default-kursus/gambar-kosong.png";
                    }}
                  />
                  <p className="text-[15px] font-medium text-white/80">Pratinjau tautan proyek</p>
                </div>
              ) : (
                <div className="w-full h-64 sm:h-96 flex flex-col items-center justify-center text-white/70 gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none">
                    <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" strokeWidth="1.5" />
                    <circle cx="9" cy="9" r="1.6" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M3.5 16l5-5 4 4 3-3 5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <p className="text-[15px] font-medium">Gambar proyek belum tersedia</p>
                </div>
              )}

              {/* Badge panah tautan — klik langsung menuju GitHub / URL proyek */}
              {projectLightbox.linkUrl && (
                <a
                  href={normalizeUrl(projectLightbox.linkUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute bottom-3 right-3 w-11 h-11 rounded-full bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white flex items-center justify-center shadow-lg ring-2 ring-white/90 transition-colors cursor-pointer"
                  title="Buka tautan proyek"
                  aria-label="Buka tautan proyek"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M7 17L17 7M9 7h8v8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              )}
            </div>

            {/* Baris bawah: judul + tombol tautan */}
            <div className="w-full mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl shadow-lg px-5 py-4">
              <div className="min-w-0">
                <h4 className="text-[17px] font-bold text-gray-900 leading-snug truncate">
                  {projectLightbox.title}
                </h4>
                <p className="text-[13px] text-gray-500 mt-0.5">
                  {projectLightbox.description || "Pratinjau gambar proyek"}
                </p>
              </div>

              {projectLightbox.linkUrl && (
                <a
                  href={normalizeUrl(projectLightbox.linkUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-shrink-0 inline-flex items-center gap-2 px-6 h-12 rounded-full bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white text-[15px] font-semibold transition-colors shadow-sm cursor-pointer"
                >
                  <span>Buka Tautan Proyek</span>
                  <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M7 17L17 7M9 7h8v8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================
          SECTION 4: PROJECTS — Referensi: stitch_webpage_ui_continuation_sections
      ====================================================== */}
      <div id="section-projects" className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-6 sm:p-7">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <h3 className="text-[20px] font-bold text-gray-900 tracking-tight">Proyek & Portofolio</h3>
              <span className="w-8 h-8 rounded-full bg-blue-50 text-[#1E3A8A] text-[15px] font-bold border border-blue-200/80 flex items-center justify-center shadow-xs flex-shrink-0">
                {projects.length}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button id="btn-add-project" onClick={() => setAddProjectOpen(true)} className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer" aria-label="Tambah proyek">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            </button>
            <button id="btn-edit-project" onClick={() => setEditProjectOpen(true)} className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer" aria-label="Edit proyek">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>
        </div>

        <div className="space-y-4 pt-4">
          {projects.length === 0 && (
            <p className="text-center text-[15px] text-gray-500 py-8">
              Belum ada proyek. Klik tanda + untuk menambahkan.
            </p>
          )}
          {visibleProjects.map((proj) => (
            <article key={proj.id} className="p-5 rounded-xl bg-gray-50/70 border border-gray-100 hover:border-blue-200/80 hover:bg-blue-50/20 transition-colors duration-200">
              <div className="flex flex-col sm:flex-row items-start gap-5">
                {/* Thumbnail proyek: klik gambar → buka lightbox preview */}
                <div className="relative group w-full h-40 sm:w-36 sm:h-28 flex-shrink-0 rounded-xl overflow-hidden border border-blue-200/80 shadow-sm bg-gradient-to-br from-blue-50 to-indigo-100">
                  <button
                    type="button"
                    onClick={() => {
                      const primaryMedia = getPrimaryProjectMedia(proj);
                      if (primaryMedia) {
                        setProjectLightbox({
                          imageUrl: primaryMedia.kind === "image" ? primaryMedia.url : (primaryMedia.thumbnail || ""),
                          title: primaryMedia.title,
                          description: primaryMedia.description,
                          linkUrl: primaryMedia.kind === "link" ? primaryMedia.url : undefined,
                        });
                      } else {
                        setProjectLightbox({
                          imageUrl: proj.imageUrl || "",
                          title: proj.title,
                          description: "Pratinjau gambar proyek",
                          linkUrl: proj.linkUrl,
                        });
                      }
                    }}
                    className="flex w-full h-full items-center justify-center text-[#1E3A8A] cursor-pointer"
                    title={proj.imageUrl ? "Lihat gambar proyek" : proj.title}
                    aria-label={`Lihat proyek ${proj.title}`}
                  >
                    {proj.imageUrl ? (
                      <img src={proj.imageUrl} alt={proj.title} className="w-full h-full object-cover" />
                    ) : proj.linkUrl ? (
                      <img
                        src={faviconUrl(proj.linkUrl)}
                        alt="Ikon tautan proyek"
                        className="w-12 h-12 object-contain"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = "/img/default-kursus/gambar-kosong.png";
                        }}
                      />
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="none">
                        <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" strokeWidth="1.6" />
                        <circle cx="9" cy="9" r="1.6" stroke="currentColor" strokeWidth="1.6" />
                        <path d="M3.5 16l5-5 4 4 3-3 5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                    <span className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-gray-900/45 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
                        <path d="M20 20l-3.5-3.5M11 8v6M8 11h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                      </svg>
                      <span className="text-[12px] font-semibold">Lihat</span>
                    </span>
                  </button>

                  {proj.linkUrl && (
                    <a
                      href={normalizeUrl(proj.linkUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white flex items-center justify-center shadow-md ring-2 ring-white transition-colors cursor-pointer z-10"
                      title="Buka tautan proyek"
                      aria-label={`Buka tautan proyek ${proj.title}`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none">
                        <path d="M7 17L17 7M9 7h8v8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => handleOpenLogoModal("project", proj.id, proj.title, proj.imageUrl)}
                    className="absolute top-2 left-2 w-7 h-7 rounded-full bg-white/95 text-[#1E3A8A] flex items-center justify-center shadow-sm border border-blue-100 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-white transition-opacity cursor-pointer"
                    title="Ubah foto proyek"
                    aria-label="Ubah foto proyek"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none">
                      <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <circle cx="12" cy="13" r="4" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </button>
                </div>

                <div className="flex-1 min-w-0 text-left">
                  <h4 className="text-[17px] font-semibold text-gray-900 leading-snug">
                    {proj.linkUrl ? (
                      <a href={normalizeUrl(proj.linkUrl)} target="_blank" rel="noopener noreferrer" className="hover:text-[#1E3A8A] transition-colors">
                        {proj.title}
                      </a>
                    ) : (
                      proj.title
                    )}
                  </h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[14px] text-gray-500 font-medium">{proj.period}</span>
                  </div>
                  <p className="text-[15px] text-gray-600 mt-2.5 leading-relaxed">
                    {expandedProjIds.has(proj.id)
                      ? proj.desc
                      : proj.desc.length > 200
                        ? proj.desc.slice(0, 200) + "…"
                        : proj.desc}
                    {proj.desc.length > 200 && (
                      <>
                        {" "}
                        <button
                          type="button"
                          onClick={() => setExpandedProjIds((prev) => {
                            const next = new Set(prev);
                            if (next.has(proj.id)) next.delete(proj.id);
                            else next.add(proj.id);
                            return next;
                          })}
                          className="text-[#1E3A8A] font-semibold text-[15px] hover:underline cursor-pointer"
                        >
                          {expandedProjIds.has(proj.id) ? "lebih sedikit" : "selengkapnya"}
                        </button>
                      </>
                    )}
                  </p>

                  {/* Kontributor & bidang: chip sama tinggi, dipisah garis tipis */}
                  <div className="mt-4 pt-4 border-t border-gray-200/70 flex flex-wrap items-center gap-2.5">
                    {/* Multi-kontributor: baca dari contributors[] (baru) atau contributor (lama) */}
                    {(proj.contributors && proj.contributors.length > 0
                      ? proj.contributors
                      : proj.contributor
                        ? [{ id: "", name: proj.contributor, avatarUrl: proj.contributorAvatar || "" }]
                        : []
                    ).map((c) => {
                      const href = c.id ? (() => {
                        const byId = findAlumni(c.id);
                        if (byId) return alumniProfileHref(byId.id);
                        return "";
                      })() : contributorHref(proj);
                      return (
                        <span key={c.id || c.name} className="inline-flex items-center gap-3 h-12 pl-1.5 pr-6 rounded-full bg-blue-50 border border-blue-100 text-[14px] text-[#1E3A8A]">
                          <span className="w-9 h-9 rounded-full bg-blue-100 overflow-hidden flex-shrink-0 border border-blue-200">
                            {c.avatarUrl ? (
                              <img src={c.avatarUrl} alt={c.name} className="w-full h-full object-cover" />
                            ) : (
                              <svg viewBox="0 0 32 32" className="w-full h-full block" xmlns="http://www.w3.org/2000/svg">
                                <rect width="32" height="32" fill="#DBEAFE" />
                                <circle cx="16" cy="13" r="5.5" fill="#6F8FC9" />
                                <path d="M4 32c0-7.5 5.4-12 12-12s12 4.5 12 12z" fill="#9DB5E3" />
                              </svg>
                            )}
                          </span>
                          {href ? (
                            <Link href={href} className="font-semibold text-[#1E3A8A] hover:underline" title={`Buka halaman ${c.name}`}>
                              Kontributor: {c.name}
                            </Link>
                          ) : (
                            <span className="font-semibold text-[#1E3A8A]">Kontributor: {c.name}</span>
                          )}
                        </span>
                      );
                    })}
                    {proj.tags.map((tag) => (
                      <span key={tag} className="inline-flex items-center justify-center h-12 px-6 rounded-full bg-blue-50 border border-blue-100 text-[#1E3A8A] text-[14px] font-semibold">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        {projects.length > PROJECTS_PREVIEW && (
          <div className="mt-4 pt-2">
            <button
              id="btn-toggle-projects"
              onClick={() => setShowAllProjects((v) => !v)}
              aria-expanded={showAllProjects}
              className="w-full px-5 py-2.5 rounded-full border border-gray-200/90 hover:border-blue-300 hover:bg-blue-50/40 text-[15px] font-semibold text-[#1E3A8A] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>
                {showAllProjects
                  ? "Tampilkan lebih sedikit"
                  : `Tampilkan semua ${projects.length} proyek`}
              </span>
              <svg
                xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
                className={showAllProjects ? "-rotate-90 transition-transform" : "transition-transform"}
              >
                <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* ======================================================
          SECTION 5: KEAHLIAN & KOMPETENSI
          Maksimal 3 keahlian tampil; proyek terkait ditampilkan
          di bawah nama keahlian dengan ikon folder.
      ====================================================== */}
      <div id="section-skills" className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-6 sm:p-7">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <h3 className="text-[20px] font-bold text-gray-900 tracking-tight">Keahlian & Kompetensi</h3>
              <span className="w-8 h-8 rounded-full bg-blue-50 text-[#1E3A8A] text-[15px] font-bold border border-blue-200/80 flex items-center justify-center shadow-xs flex-shrink-0">
                {skills.length}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button id="btn-add-skill" onClick={() => setAddSkillsOpen(true)} className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer" aria-label="Tambah keahlian">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            </button>
            <button id="btn-edit-skill" onClick={() => setEditSkillOpen(true)} className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer" aria-label="Edit keahlian">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>
        </div>

        <div className="space-y-3.5 pt-4">
          {skills.length === 0 && (
            <p className="text-center text-[15px] text-gray-500 py-8">
              Belum ada keahlian. Klik tanda + untuk menambahkan.
            </p>
          )}

          {visibleSkills.map((skill) => {
            const related = relatedProjectsOf(skill);
            // Semua item terkait dari links (education, certification, org, project, honor)
            const allLinkedItems: { label: string; key: string }[] = [];
            for (const link of (skill.links ?? [])) {
              const group = linkGroups.find((g) => g.type === link.type);
              const item = group?.items.find((it) => it.id === link.id);
              if (item) allLinkedItems.push({ label: item.label, key: `${link.type}-${link.id}` });
            }
            // Fallback: jika tidak ada links tapi ada projectIds lama
            if (allLinkedItems.length === 0 && related.length > 0) {
              related.forEach((p) => allLinkedItems.push({ label: p.title, key: `project-${p.id}` }));
            }
            return (
              <div
                key={skill.id}
                className="p-4 sm:p-5 rounded-xl bg-gray-50/70 border border-gray-100 hover:border-blue-200/80 hover:bg-blue-50/20 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
              >
                <div className="min-w-0">
                  <h4 className="text-[17px] font-semibold text-gray-900 leading-snug">{skill.name}</h4>

                  {/* Item terkait: semua jenis (project, education, org, honor, dll) */}
                  {allLinkedItems.length > 0 && (
                    <ul className="mt-3 space-y-2.5">
                      {allLinkedItems.map((item) => (
                        <li key={item.key} className="flex items-center gap-3 min-w-0">
                          <FolderIcon className="w-6 h-6 text-gray-700 flex-shrink-0" />
                          <span className="text-[15px] text-gray-700 truncate">{item.label}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="flex-shrink-0 self-start sm:self-center">
                  <span className="inline-flex items-center justify-center gap-2 w-[200px] h-12 rounded-full bg-blue-50 border border-blue-100 text-[#1E3A8A] text-[14px] font-semibold">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M22 11.08V12a10 10 0 11-5.93-9.14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><polyline points="22 4 12 14.01 9 11.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    {skill.level || "Tingkat Menengah"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {skills.length > SKILLS_PREVIEW && (
          <div className="mt-4 pt-2">
            <button
              id="btn-toggle-skills"
              onClick={() => setShowAllSkills((v) => !v)}
              aria-expanded={showAllSkills}
              className="w-full px-5 py-2.5 rounded-full border border-gray-200/90 hover:border-blue-300 hover:bg-blue-50/40 text-[15px] font-semibold text-[#1E3A8A] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>
                {showAllSkills ? "Tampilkan lebih sedikit" : `Tampilkan semua ${skills.length} keahlian`}
              </span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                className={showAllSkills ? "-rotate-90 transition-transform" : "transition-transform"}
              >
                <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* ======================================================
          SECTION 6: HONORS & AWARDS — Referensi: stitch_webpage_ui_continuation_sections
      ====================================================== */}
      <div id="section-honors" className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-6 sm:p-7">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <h3 className="text-[20px] font-bold text-gray-900 tracking-tight">Penghargaan &amp; Prestasi</h3>
              <span className="w-8 h-8 rounded-full bg-blue-50 text-[#1E3A8A] text-[15px] font-bold border border-blue-200/80 flex items-center justify-center shadow-xs flex-shrink-0">
                {honors.length}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button id="btn-add-honor" onClick={() => setAddHonorOpen(true)} className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer" aria-label="Tambah penghargaan">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            </button>
            <button id="btn-edit-honor" onClick={() => setEditHonorsOpen(true)} className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer" aria-label="Edit penghargaan">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>
        </div>

        <div className="pt-4">
          {honors.length === 0 ? (
            <p className="text-center text-[15px] text-gray-500 py-8">
              Belum ada penghargaan. Klik tanda + untuk menambahkan.
            </p>
          ) : (
            <div className="space-y-4">
              {honors.map((honor) => {
                const relatedEdu = honor.relatedEducationId
                  ? educations.find((e) => String(e.id) === honor.relatedEducationId)
                  : null;
                return (
                  <div key={honor.id} className="p-5 sm:p-6 rounded-xl bg-gray-50/70 border border-gray-100 hover:border-blue-200/80 hover:bg-blue-50/20 transition-colors duration-200">
                    <div className="flex items-start gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-[17px] font-semibold text-gray-900 leading-snug">{honor.title}</h4>
                          {honor.date && (
                            <span className="inline-flex items-center justify-center h-12 px-6 rounded-full bg-blue-50 border border-blue-100 text-[#1E3A8A] text-[14px] font-semibold flex-shrink-0">
                              {honor.date}
                            </span>
                          )}
                        </div>
                        <p className="text-[15px] text-gray-600 font-medium mt-1">Diberikan oleh {honor.issuer}</p>
                        {relatedEdu && (
                          <div className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-blue-50 border border-blue-100 text-[14px] text-[#1E3A8A] font-semibold mt-3">
                            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M3 21h18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><path d="M12 3L3.5 8h17L12 3z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><path d="M6 11v7M10 11v7M14 11v7M18 11v7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
                            <span>Terafiliasi dengan {relatedEdu.name}</span>
                          </div>
                        )}
                        {honor.description && (
                          <p className="text-[15px] text-gray-600 mt-3 leading-relaxed">{honor.description}</p>
                        )}
                        {/* Media honor — thumbnail klik → lightbox judul+deskripsi media */}
                        {honor.media && (honor.media.imageUrl || honor.media.linkUrl || (honor.media.items?.length ?? 0) > 0) && (
                          <HonorMediaThumb media={honor.media} />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ======================================================
          SECTION 7: ORGANIZATIONS — Referensi: stitch_webpage_ui_continuation_sections (2)
      ====================================================== */}
      <div id="section-organizations" className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-6 sm:p-7">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <h3 className="text-[20px] font-bold text-gray-900 tracking-tight">Organisasi &amp; Kepemimpinan</h3>
              <span className="w-8 h-8 rounded-full bg-blue-50 text-[#1E3A8A] text-[15px] font-bold border border-blue-200/80 flex items-center justify-center shadow-xs flex-shrink-0">
                {organizations.length}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button id="btn-add-organization" onClick={() => setAddOrgOpen(true)} className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer" aria-label="Tambah organisasi">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            </button>
            <button id="btn-edit-organization" onClick={() => setEditOrgOpen(true)} className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer" aria-label="Edit organisasi">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>
        </div>

        <div className="divide-y divide-gray-100 pt-2">
          {organizations.length === 0 && (
            <p className="text-center text-[15px] text-gray-500 py-8">
              Belum ada organisasi. Klik tanda + untuk menambahkan.
            </p>
          )}
          {organizations.map((org) => (
            <div key={org.id} className="py-5 first:pt-2">
              <div className="flex-1 min-w-0">
                <h4 className="text-[17px] font-semibold text-gray-900 leading-snug">{org.name}</h4>
                <p className="text-[15px] text-gray-700 font-medium mt-1">{org.role}</p>
                <p className="text-[14px] text-gray-500 mt-0.5">{org.period}</p>
                {org.affiliated && (
                  <div className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-blue-50 border border-blue-100 text-[14px] text-[#1E3A8A] font-semibold mt-3">
                    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M3 21h18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><path d="M12 3L3.5 8h17L12 3z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><path d="M6 11v7M10 11v7M14 11v7M18 11v7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
                    <span>Terafiliasi dengan {org.affiliated}</span>
                  </div>
                )}
                {org.desc && <p className="text-[15px] text-gray-600 mt-2.5 leading-relaxed">{org.desc}</p>}
                {org.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 mt-3">
                    {org.tags.map((tag) => (
                      <span key={tag} className="inline-flex items-center justify-center h-12 px-6 rounded-full bg-blue-50 border border-blue-100 text-[#1E3A8A] text-[14px] font-semibold">{tag}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ======================================================
          SECTION 8: EDUCATION — Referensi: stitch_webpage_ui_continuation_sections (2)
      ====================================================== */}
      <div id="section-education" className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-6 sm:p-7">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <h3 className="text-[20px] font-bold text-gray-900 tracking-tight">Riwayat Pendidikan</h3>
          </div>
          <div className="flex items-center gap-1">
            <button id="btn-add-education" onClick={() => setAddEducationOpen(true)} className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer" aria-label="Tambah pendidikan">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            </button>
            <button id="btn-edit-education" onClick={() => setEditEducationOpen(true)} className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer" aria-label="Edit pendidikan">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>
        </div>

        <div className="divide-y divide-gray-100 pt-2">
          {educations.map((edu) => (
            <div key={edu.id} className="py-5 first:pt-2 last:pb-0 flex items-start gap-4">
              {/* Logo Sekolah / Kampus (ukuran seragam) */}
              <div
                onClick={() => handleOpenLogoModal("school", edu.id, edu.name, edu.logoUrl)}
                className={LOGO_BUTTON}
                title="Klik untuk mengubah logo sekolah / universitas"
              >
                <EducationLogo name={edu.name} logoUrl={edu.logoUrl} textClassName="text-[22px]" />
                <div className="absolute inset-0 bg-[#1E3A8A]/80 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="12" cy="13" r="4" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  <span className="text-[10px] font-semibold mt-0.5">Ubah</span>
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <h4 className="text-[17px] font-semibold text-gray-900 leading-snug">{edu.name}</h4>
                <p className="text-[15px] text-gray-700 font-medium mt-1">{edu.degree ? `${edu.degree} ${edu.major}` : edu.major}</p>
                <p className="text-[14px] text-gray-500 mt-1">{edu.period}</p>
                <p className="text-[14px] text-gray-500 mt-2.5 font-medium">Mata Kuliah Relevan:</p>
                <div className="flex flex-wrap gap-2.5 mt-3">
                  {edu.tags.map((tag) => (
                    <span key={tag} className="inline-flex items-center justify-center h-12 px-6 rounded-full bg-blue-50 border border-blue-100 text-[#1E3A8A] text-[14px] font-semibold">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ======================================================
          SECTION 9: LISENSI & SERTIFIKASI — Referensi: stitch_webpage_ui_continuation_sections (2)
      ====================================================== */}
      <div id="section-certifications" className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-6 sm:p-7">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <h3 className="text-[20px] font-bold text-gray-900 tracking-tight">Lisensi &amp; Sertifikasi</h3>
              <span className="w-8 h-8 rounded-full bg-blue-50 text-[#1E3A8A] text-[15px] font-bold border border-blue-200/80 flex items-center justify-center shadow-xs flex-shrink-0">
                {certifications.length}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              id="btn-add-certification"
              onClick={() => setAddCertificationOpen(true)}
              className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer"
              aria-label="Tambah sertifikasi"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            </button>
            <button
              id="btn-edit-certification"
              onClick={() => setEditCertificationOpen(true)}
              className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer"
              aria-label="Edit sertifikasi"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>
        </div>

        <div className="space-y-4 pt-4">
          {certifications.map((cert) => (
            <div key={cert.id} className="p-5 sm:p-6 rounded-xl bg-gray-50/70 border border-gray-100 hover:border-blue-200/80 hover:bg-blue-50/20 transition-colors duration-200">
              <div className="flex items-start gap-4">
              {/* Logo Sertifikat (ukuran & gaya seragam) */}
              <div
                onClick={() => handleOpenLogoModal("cert", cert.id, cert.name, cert.logoUrl)}
                className={`${LOGO_BUTTON} font-bold text-[13px]`}
                title="Klik untuk mengubah logo sertifikat"
              >
                {cert.logoUrl ? (
                  <img src={cert.logoUrl} alt={cert.name} className="w-full h-full object-cover" />
                ) : (
                  <span>{cert.logoLabel}</span>
                )}
                <div className="absolute inset-0 bg-[#1E3A8A]/80 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="12" cy="13" r="4" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  <span className="text-[10px] font-semibold mt-0.5">Ubah</span>
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <h4 className="text-[17px] font-semibold text-gray-900 leading-snug">{cert.name}</h4>
                <p className="text-[15px] text-gray-700 font-medium mt-1">{cert.issuer}</p>
                <p className="text-[14px] text-gray-500 mt-1">{cert.date}</p>
                <p className="text-[14px] font-medium text-gray-600 mt-0.5">ID Kredensial: {cert.credId}</p>
                <div className="flex flex-wrap gap-2.5 mt-3">
                  {cert.tags.map((tag) => (
                    <span key={tag} className="inline-flex items-center justify-center h-12 px-6 rounded-full bg-blue-50 border border-blue-100 text-[#1E3A8A] text-[14px] font-semibold">{tag}</span>
                  ))}
                </div>
                <div className="mt-3.5">
                  <a
                    href={cert.url ? (cert.url.startsWith("http") ? cert.url : `https://${cert.url}`) : "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1E3A8A] text-white text-[15px] font-semibold hover:bg-[#1D4ED8] transition-colors shadow-xs cursor-pointer"
                  >
                    <span>Lihat Kredensial Resmi</span>
                    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </a>
                </div>
              </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-2">
          <button className="w-full px-5 py-2.5 rounded-full border border-gray-200/90 hover:border-blue-300 hover:bg-blue-50/40 text-[15px] font-semibold text-[#1E3A8A] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer">
            <span>Tampilkan semua 23 sertifikasi</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
        </div>
      </div>


      {/* Notifikasi sukses */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] inline-flex items-center gap-2.5 h-12 px-6 rounded-full bg-gray-900 text-white text-[15px] font-semibold shadow-xl"
        >
          <span className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M20 6L9 17l-5-5" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          {toast}
        </div>
      )}

    </div>
  );
}