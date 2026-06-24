export interface AdminData {
  id: number;
  identity_code: string;
  name: string;
  email: string;
  is_active: number;
}
export interface DosenData {
  id: number;
  npp: string;
  name: string;
  email: string;
  is_active: number;
  password: string;
}

export interface AssistantData {
  id: number;
  nim: string;
  // BE list pakai key `nim`; find/create/update pakai `identity_code`.
  // Fallback: baca .nim ?? .identity_code (lihat getAssistantIdentityCode).
  identity_code?: string;
  name: string;
  email: string;
  is_active: number | boolean;
  password?: string;
  // Field baru (2026-06-16): beban mengajar asisten.
  active_classrooms_count?: number;
  active_students_count?: number;
  active_classrooms?: Array<{ id: number; name: string }>;
}

// Helper: BE inconsistent antara `nim` (list) dan `identity_code` (find/create/update).
// Selalu baca via helper ini. Lihat V1-Admin-Assistants-API §7.1.
export const getAssistantIdentityCode = (asst: AssistantData): string =>
  asst.identity_code ?? asst.nim ?? "";

// Helper: BE auto-prefix `AST-` saat create. List return mentah (ber-prefix),
// find return hasil Regex::extractNIM() (tanpa prefix).
// Untuk submit (create/update), FE harus mengirim TANPA prefix agar BE tidak double-prefix.
// Lihat V1-Admin-Assistants-API §7.2.
export const stripAssistantPrefix = (code: string): string =>
  code.replace(/^AST-/, "");

export const ensureAssistantPrefix = (code: string): string =>
  code.startsWith("AST-") ? code : `AST-${code}`;

export interface StudentData {
  id: number;
  nim: string;
  name: string;
  email: string;
  is_active: number;
  password: string;
}

export interface UpAdminData {
  id: number;
  identity_code: string;
  name: string;
  email: string;
  is_active: boolean;
  password: string;
}

export interface UpDosenData {
  id: number;
  identity_code: string;
  name: string;
  email: string;
  signature?: File | null;
  is_active: string;
  password: string;
}

export interface UpAsistenData {
  id: number;
  identity_code: string;
  name: string;
  email: string;
  is_active: boolean;
  password: string;
}

export interface UpStudentData {
  id: number;
  identity_code: string;
  name: string;
  email: string;
  is_active: boolean;
  password: string;
}

interface PaginationLinks {
  next: string | null;
  previous: string | null;
}

interface Pagination {
  total: number;
  count: number;
  per_page: number;
  current_page: number;
  total_pages: number;
  links: PaginationLinks;
}

interface Meta {
  status_code: number;
  success: boolean;
  message: string;
  pagination: Pagination;
}

export interface AdminResponse {
  data: AdminData[];
  meta: Meta;
}

export interface DosenRespon {
  data: DosenData[];
  meta: Meta;
}

export interface AssistantRespon {
  data: AssistantData[];
  meta: Meta;
}

export interface StudentRespon {
  data: StudentData[];
  meta: Meta;
}
