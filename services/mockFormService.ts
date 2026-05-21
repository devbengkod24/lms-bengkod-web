/**
 * Mock Form Service
 *
 * This service simulates backend API responses using localStorage.
 * It mirrors the real API service structure so switching to real API later is easy.
 *
 * TODO: Replace with real API calls when backend is ready:
 * - getMockFormData(sectionId) → api.get(`/sections/${sectionId}`)
 * - saveMockFormData(sectionId, data) → api.put(`/sections/${sectionId}`, data)
 *
 * Usage:
 *   import { getMockFormData, saveMockFormData, initMockData } from '@/services/mockFormService';
 */

import { CategoryType } from "@/app/(dashboard)/dashboard/[user]/kursus/[id]/section/page";

// ==================== TYPES ====================

export interface QuestionOption {
  id: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  type: "single_choice" | "multiple_choice" | "short_text" | "long_text" | "number";
  question: string;
  options?: QuestionOption[];
  correctAnswer?: string | string[];
  points: number;
}

export interface QuizFormData {
  id: string;
  title: string;
  description?: string;
  type: "QUIZ";
  questions: QuizQuestion[];
}

export interface ArticleBlock {
  id: string;
  type: "rich_text" | "image" | "video" | "file_upload";
  content?: string;
  uploadInstruction?: string;
}

export interface ArticleFormData {
  id: string;
  title: string;
  description?: string;
  type: "ARTIKEL";
  blocks: ArticleBlock[];
}

export interface TugasFormData {
  id: string;
  title: string;
  description?: string;
  type: "TUGAS";
  deadline?: string;
  blocks: ArticleBlock[];
}

export type AnyFormData = QuizFormData | ArticleFormData | TugasFormData;

// ==================== DUMMY DATA ====================

const DUMMY_QUIZ: QuizFormData = {
  id: "quiz-1",
  title: "Quiz Pengenalan Data Science",
  description: "Test pemahaman dasar Data Science",
  type: "QUIZ",
  questions: [
    {
      id: "q1",
      type: "single_choice",
      question: "Apa kepanjangan dari AI?",
      options: [
        { id: "opt1", text: "Artificial Intelligence" },
        { id: "opt2", text: "Auto Input" },
        { id: "opt3", text: "Automated Interface" },
        { id: "opt4", text: "None of the above" },
      ],
      points: 10,
    },
    {
      id: "q2",
      type: "multiple_choice",
      question: "Mana saja yang termasuk bahasa pemrograman?",
      options: [
        { id: "opt1", text: "Python" },
        { id: "opt2", text: "HTML" },
        { id: "opt3", text: "JavaScript" },
        { id: "opt4", text: "Photoshop" },
      ],
      points: 10,
    },
    {
      id: "q3",
      type: "long_text",
      question: "Jelaskan pengertian Machine Learning menurut Anda!",
      points: 20,
    },
    {
      id: "q4",
      type: "short_text",
      question: "Siapa penemu Python?",
      points: 5,
    },
    {
      id: "q5",
      type: "number",
      question: "Berapa tahun Python pertama kali dirilis?",
      points: 5,
    },
  ],
};

const DUMMY_TUGAS: TugasFormData = {
  id: "tugas-1",
  title: "Tugas Analisis Dataset",
  description: "Upload hasil analisis dataset yang sudah dikerjakan",
  type: "TUGAS",
  deadline: "2025-06-30",
  blocks: [
    {
      id: "block1",
      type: "long_text",
      content: "Deskripsikan dataset yang Anda gunakan termasuk jumlah record, fitur, dan tipe data yang ada.",
    },
    {
      id: "block2",
      type: "file_upload",
      uploadInstruction: "Upload file hasil analisis (.csv / .xlsx)",
    },
    {
      id: "block3",
      type: "rich_text",
      content: "<h3>Format Laporan</h3><p>Laporan harus mencakup:</p><ul><li>Pendahuluan</li><li>Metodologi</li><li>Hasil Analisis</li><li>Kesimpulan</li></ul>",
    },
  ],
};

const DUMMY_ARTICLE: ArticleFormData = {
  id: "artikel-1",
  title: "Pengenalan Data Science",
  description: "Artikel pengantar mengenai dunia Data Science",
  type: "ARTIKEL",
  blocks: [
    {
      id: "block1",
      type: "rich_text",
      content: "<h2>Apa itu Data Science?</h2><p>Data Science adalah bidang ilmu yang menggabungkan statistik, matematika, dan pemrograman untuk menganalisis data dan extracting insights yang bermakna. Di era digital ini, data adalah aset paling berharga bagi perusahaan.</p><h2>Mengapa Data Science Penting?</h2><p>Dengan Data Science, perusahaan dapat:</p><ul><li>Mengambil keputusan berbasis data</li><li>Memprediksi tren di masa depan</li><li>Mengotomatisasi proses bisnis</li></ul>",
    },
    {
      id: "block2",
      type: "image",
      content: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800",
    },
    {
      id: "block3",
      type: "rich_text",
      content: "<h2>Tools yang Digunakan</h2><p>Beberapa tools populer dalam Data Science:</p><ol><li><strong>Python</strong> - Bahasa pemrograman paling populer untuk Data Science</li><li><strong>R</strong> - Bahasa pemrograman untuk analisis statistik</li><li><strong>Jupyter Notebook</strong> - Environment untuk eksperimen data</li></ol>",
    },
  ],
};

// ==================== STORAGE KEYS ====================

const STORAGE_KEY_FORM_DATA = "mock_form_data";
const STORAGE_KEY_INITIALIZED = "mock_form_initialized";

// ==================== HELPER FUNCTIONS ====================

const getStoredForms = (): Record<string, AnyFormData> => {
  if (typeof window === "undefined") return {};
  try {
    const stored = localStorage.getItem(STORAGE_KEY_FORM_DATA);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
};

const setStoredForms = (forms: Record<string, AnyFormData>): void => {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY_FORM_DATA, JSON.stringify(forms));
};

// ==================== PUBLIC API ====================

/**
 * Get form data by section/item ID
 * Returns the form object or null if not found
 */
export const getMockFormData = (itemId: string): AnyFormData | null => {
  const forms = getStoredForms();
  return forms[itemId] || null;
};

/**
 * Get quiz data specifically
 */
export const getMockQuizData = (itemId: string): QuizFormData | null => {
  const data = getMockFormData(itemId);
  if (data?.type === "QUIZ") return data as QuizFormData;

  // Fallback to stored quiz builder data
  if (typeof window !== "undefined") {
    const quizBuilder = localStorage.getItem(`quiz_builder_${itemId}`);
    if (quizBuilder) {
      try {
        return { id: itemId, title: "Quiz", type: "QUIZ", questions: JSON.parse(quizBuilder) };
      } catch {
        return null;
      }
    }
  }
  return null;
};

/**
 * Get article data specifically
 */
export const getMockArticleData = (itemId: string): ArticleFormData | null => {
  const data = getMockFormData(itemId);
  if (data?.type === "ARTIKEL") return data as ArticleFormData;

  // Fallback to stored article builder data
  if (typeof window !== "undefined") {
    const articleBuilder = localStorage.getItem(`article_builder_${itemId}`);
    if (articleBuilder) {
      try {
        return { id: itemId, title: "Artikel", type: "ARTIKEL", blocks: JSON.parse(articleBuilder) };
      } catch {
        return null;
      }
    }
  }
  return null;
};

/**
 * Get tugas data specifically
 */
export const getMockTugasData = (itemId: string): TugasFormData | null => {
  const data = getMockFormData(itemId);
  if (data?.type === "TUGAS") return data as TugasFormData;

  // Fallback to stored tugas builder data
  if (typeof window !== "undefined") {
    const tugasBuilder = localStorage.getItem(`tugas_builder_${itemId}`);
    if (tugasBuilder) {
      try {
        return { id: itemId, title: "Tugas", type: "TUGAS", blocks: JSON.parse(tugasBuilder) };
      } catch {
        return null;
      }
    }
  }
  return null;
};

/**
 * Save form data (called when form builder saves)
 */
export const saveMockFormData = (itemId: string, formData: AnyFormData): void => {
  const forms = getStoredForms();
  forms[itemId] = formData;
  setStoredForms(forms);
};

/**
 * Save quiz data from quiz builder
 */
export const saveMockQuizData = (itemId: string, title: string, questions: QuizQuestion[]): void => {
  saveMockFormData(itemId, { id: itemId, title, type: "QUIZ", questions });
};

/**
 * Save article data from article builder
 */
export const saveMockArticleData = (itemId: string, title: string, blocks: ArticleBlock[]): void => {
  saveMockFormData(itemId, { id: itemId, title, type: "ARTIKEL", blocks });
};

/**
 * Save tugas data from tugas builder
 */
export const saveMockTugasData = (itemId: string, title: string, blocks: ArticleBlock[], deadline?: string): void => {
  saveMockFormData(itemId, { id: itemId, title, type: "TUGAS", blocks, deadline });
};

/**
 * Initialize mock data on first load
 * Only seeds if localStorage is empty
 */
export const initMockData = (): void => {
  if (typeof window === "undefined") return;

  const initialized = localStorage.getItem(STORAGE_KEY_INITIALIZED);
  if (initialized) return;

  const forms: Record<string, AnyFormData> = {};

  // Add dummy data with specific item IDs that match the form builder
  // These IDs should match what the section/sub-section items use
  const courseId = "demo-course";

  // Create mock entries for demo
  forms[`quiz_${courseId}`] = DUMMY_QUIZ;
  forms[`tugas_${courseId}`] = DUMMY_TUGAS;
  forms[`artikel_${courseId}`] = DUMMY_ARTICLE;

  // Also seed the individual item types
  forms["quiz-1"] = DUMMY_QUIZ;
  forms["tugas-1"] = DUMMY_TUGAS;
  forms["artikel-1"] = DUMMY_ARTICLE;

  setStoredForms(forms);
  localStorage.setItem(STORAGE_KEY_INITIALIZED, "true");

  console.log("[MockFormService] Dummy data initialized");
};

/**
 * Clear all mock data (for testing)
 */
export const clearMockData = (): void => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY_FORM_DATA);
  localStorage.removeItem(STORAGE_KEY_INITIALIZED);
  console.log("[MockFormService] Mock data cleared");
};

/**
 * Get all mock forms (for debugging)
 */
export const getAllMockForms = (): Record<string, AnyFormData> => {
  return getStoredForms();
};