// ============================================================
// DATA & STATE SHARED POSTINGAN ALUMNI
// Digunakan oleh:
// - /dashboard/alumni (halaman dashboard utama)
// - /dashboard/alumni/profil (halaman profil)
// ============================================================

import type { MediaItem } from "./mediaUtils";

export interface ActivityPost {
  id: number;
  authorName: string;
  authorAvatar: string;
  authorHeadline: string;
  // Alias ringkas — dipakai sebagian dialog (share/forward) di halaman profil.
  author?: string;
  avatarUrl?: string;
  headline?: string;
  media?: MediaItem[];
  date: string;
  content: string;
  category?: string;
  visibility?: "Semua orang" | "Pengikut";
  imageUrl?: string;
  isRepost?: boolean;
  repostedBy?: string;
  projectCard?: {
    repoPath: string;
    description?: string;
    contributors: number;
    issues: number;
    stars: number;
    forks: number;
    badgeText?: string;
    imageUrl?: string;
    repoUrl?: string;
  };
  tablePreview?: {
    title: string;
    rows: { col1: string; col2: string; col3: string; col4: string; col5: string }[];
  };
  likes: number;
  isLiked?: boolean;
  commentsCount: number;
  repostsCount: number;
  impressions: number;
}

export const DEFAULT_AVATAR =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDQkqiGxfpLtkXDEKfHU0tytBlAdYOIRApOBc3Rrfb-wksiGmnXvPWKEbITsZPyx43epH_tQ8k1KIEQklEmpoc09jyf9Yk3NTHeh5I6TzbOe0Q8UIjlb_iAe9dyVNCAj0VzKo2h3OLkXJZKE-Lw5tDfOl5mmRKs03CL47_dpKCK7OKFkd_FBKfKWG0n_tEq3rLVnPyDCp9a9HgYZirkZebLiIeibs6M0W2dYWkzCzoMe7JX3BJMqnc_nQ";

export const INITIAL_POSTS: ActivityPost[] = [
  {
    id: 1,
    authorName: "Aisha Dwi Rahmawati",
    authorAvatar: DEFAULT_AVATAR,
    authorHeadline: "Data Scientist & Data Analyst | Undergraduate Student at Dian Nuswantoro University",
    date: "Feb 12, 2026",
    content:
      "Dengan gembira, saya membagikan proyek Sentiment Analysis System for OVO App yang saya kerjakan. Lihat di sini: https://lnkd.in/eVbna2d3",
    category: "Pencapaian Proyek / Capstone",
    visibility: "Semua orang",
    imageUrl: DEFAULT_AVATAR,
    likes: 3,
    isLiked: false,
    commentsCount: 36,
    repostsCount: 541,
    impressions: 502,
  },
  {
    id: 2,
    authorName: "Arif Alam",
    authorAvatar: "",
    authorHeadline: "Making AI Accessible to All | Building @Data ...",
    date: "Apr 12, 2025",
    isRepost: true,
    repostedBy: "Aisha Dwi Rahmawati",
    content: "Machine Learning Algorithms Cheatsheet\n➔ Linear Regression...",
    category: "Knowledge Sharing",
    visibility: "Semua orang",
    tablePreview: {
      title: "Cheatsheet Machine Learning Algorithms",
      rows: [
        {
          col1: "Linear Regression",
          col2: "Supervised",
          col3: "y = b0 + b1x",
          col4: "Simple, interpretable",
          col5: "House price prediction",
        },
        {
          col1: "Logistic Regression",
          col2: "Supervised",
          col3: "P = 1 / (1+e^-z)",
          col4: "Probabilistic output",
          col5: "Spam detection",
        },
        {
          col1: "Decision Tree",
          col2: "Supervised",
          col3: "Gini / Entropy",
          col4: "Easy to understand",
          col5: "Loan default prediction",
        },
        {
          col1: "Random Forest",
          col2: "Ensemble",
          col3: "Bagging + trees",
          col4: "High accuracy",
          col5: "Credit scoring",
        },
        {
          col1: "K-Means",
          col2: "Unsupervised",
          col3: "Min Euclidean dist",
          col4: "Fast, scalable",
          col5: "Customer segmentation",
        },
      ],
    },
    likes: 3,
    isLiked: false,
    commentsCount: 36,
    repostsCount: 541,
    impressions: 502,
  },
];

const STORAGE_KEY = "bengkod_alumni_posts_v1";

export function loadPosts(): ActivityPost[] {
  if (typeof window === "undefined") return INITIAL_POSTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_POSTS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return INITIAL_POSTS;
  } catch {
    return INITIAL_POSTS;
  }
}

export function savePosts(posts: ActivityPost[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    window.dispatchEvent(new Event("bengkod_posts_updated"));
  } catch (err) {
    console.error("Gagal menyimpan postingan:", err);
  }
}
