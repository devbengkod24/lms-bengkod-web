# Standar Arsitektur Frontend: Role & Feature-Based Components

> **Target Repositori:** `lms-bengkod-web` (Frontend LMS Bengkel Koding)  
> **Referensi Arsitektur:** `D:\Project\face-skin-detection`  
> **Status Dokumen:** Standar Resmi Pedoman Penulisan Kode Frontend Baru  
> **Tech Stack:** Next.js (App Router), React, TypeScript, TanStack Query v5, Axios, Tailwind CSS, Radix UI Primitives, Sonner Toast

---

## 1. Filosofi & Prinsip Utama

Arsitektur ini menggabungkan pola **Feature-Driven Development (FDD)** dengan **Pemisahan Berbasis Role** (*Role-Scoped Feature Architecture*). Tujuannya adalah menjaga kode tetap bersih, modular, mudah diuji, scalable, dan memiliki batasan akses (*encapsulation*) yang jelas antar domain pengguna.

### Prinsip Pokok:
1. **Thin App Router (`app/`):** Direktori `app/` hanya berfungsi sebagai orkestrator rute URL, penyedia metadata, penanganan parameter query, serta pembungkus `<Suspense>` dan *Skeleton loading*. Tidak boleh ada logika bisnis (*business logic*) atau tabel/form kompleks langsung di dalam `page.tsx`.
2. **Role & Feature Isolation (`features/(role)/<feature-name>/`):** Semua logika bisnis, panggilan API, tipe data, hook, dan antarmuka pengguna dikelompokkan ke dalam modul fitur mandiri di bawah role yang bersangkutan.
3. **Public API Boundary (`index.ts`):** Setiap modul fitur memiliki berkas `index.ts` (*barrel export*) yang secara ketat menentukan komponen, hook, atau tipe apa saja yang boleh diakses oleh modul lain atau oleh `app/`. File internal fitur yang tidak diekspor bersifat privat.
4. **Single Source of Truth API Client (`lib/api/`):** Semua komunikasi HTTP Axios wajib melalui helper terpusat yang memetakan kontrak *envelope* backend Laravel (`{ data, meta }`), mencegah parsing manual yang berulang dan inkonsisten.
5. **Batas Maksimal 200 Baris per Berkas (Strict 200-Line Limit):** **Tidak boleh ada file kode yang melebihi 200 baris.** File yang mendekati batas ini wajib segera didekomposisi (*Single Responsibility Principle*). Hal ini menjamin keterbacaan kode (*readability*), memudahkan review kode, mempermudah pengujian, dan mencegah lahirnya *god component*.

---

## 2. Struktur Direktori Proyek

```txt
lms-bengkod-web/
├── app/                                    # Next.js App Router (Thin Orchestrator)
│   ├── (auth)/                             # Rute publik (login, register, reset-password)
│   │   ├── masuk/page.tsx
│   │   └── daftar/page.tsx
│   ├── (dashboard)/                        # Rute dashboard terproteksi
│   │   ├── admin/                          # URL /admin/*
│   │   │   └── kelas/page.tsx
│   │   ├── asisten/                        # URL /asisten/*
│   │   │   └── kelas/[id]/mahasiswa/page.tsx
│   │   └── mahasiswa/                      # URL /mahasiswa/*
│   │       └── kursus/[id]/page.tsx
│   ├── layout.tsx                          # Root layout
│   └── globals.css
│
├── features/                               # Inti Logika Bisnis & Komponen Fitur
│   ├── auth/                               # Fitur bersama: autentikasi
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   ├── utils/
│   │   └── index.ts
│   │
│   ├── admin/                              # Khusus Role Admin / Superadmin
│   │   ├── classroom/                      # CRUD Kelas, Plotting Dosen & Asisten
│   │   ├── course/                         # Silabus Kursus, Modul, Kategori
│   │   ├── users/                          # Manajemen Mahasiswa, Asisten, Dosen
│   │   └── ...
│   │
│   ├── assistant/                          # Khusus Role Asisten Dosen
│   │   ├── classroom/                      # Detail Kelas Binaan, Sesi Pertemuan
│   │   ├── grading/                        # Batch Grading Essay/Tugas, Rekap Nilai SSOT
│   │   ├── presence/                       # Buka Presensi, Rekap Pertemuan
│   │   └── ...
│   │
│   ├── student/                            # Khusus Role Mahasiswa
│   │   ├── course/                         # Belajar Silabus, Baca Materi, Progress
│   │   ├── quiz/                           # Pengerjaan Kuis, Timer Locking, Attempt
│   │   ├── assignment/                     # Upload Tugas Kelas, Riwayat Pengumpulan
│   │   ├── presence/                       # Presensi Kehadiran Kelas
│   │   ├── certificate/                    # Klaim & Download Sertifikat
│   │   └── ...
│   │
│   └── shared/                             # Komponen fitur lintas role (opsional)
│       ├── notification/                   # Notifikasi sistem real-time
│       └── activity-log/                   # Log aktivitas pengguna
│
├── components/                             # Komponen Primitif & Shared Shell
│   ├── ui/                                 # Primitif UI (Button, Card, Table, Modal, Input)
│   ├── sidebar/                            # Navigasi & AppShell
│   ├── skeletons/                          # Skeleton loading placeholders
│   └── providers/                          # Global Providers (QueryClient, Toaster)
│       └── AppProviders.tsx
│
├── lib/                                    # Utilitas & Infrastruktur Global
│   ├── api/                                # Klien Axios & Handler Response
│   │   ├── envelope.ts                     # Tipe response envelope { data, meta }
│   │   └── handlers.ts                     # fetchEnvelope, fetchPaginated, mutate
│   ├── api.ts                              # Instance Axios, Interceptor Token & 401
│   ├── api-errors.ts                       # Formatter error ramah pengguna
│   ├── custom-toast.tsx                    # Abstraksi notifikasi Sonner
│   └── utils.ts                            # Helper umum (cn, formatDate, formatCurrency)
│
└── types/                                  # Tipe global aplikasi (User, Session, Pagination)
```

---

## 3. Standar Struktur Internal Modul Fitur (`features/<role>/<feature>/`)

Setiap subfolder fitur wajib memiliki 5 subdirektori dan 1 berkas `index.ts`:

```txt
features/<role>/<feature-name>/
├── components/     # UI privat khusus fitur tersebut (tabel, kartu, form modal, dialog)
├── hooks/          # Custom hooks & TanStack Query (useQuery, useMutation, cache invalidation)
├── services/       # Komunikasi HTTP Axios terpusat (<feature>Service.ts)
├── types/          # Definisi antarmuka & tipe data domain (index.ts)
├── utils/          # Transformer data, normalisasi string/angka, dan helper lokal
└── index.ts        # Barrel export: batas publik (public API) modul
```

### Penjelasan Sub-Lapisan:

| Sub-Lapisan | Tanggung Jawab | Aturan Ketat |
|---|---|---|
| `types/` | Mendefinisikan kontrak data domain (tipe entitas, parameter filter, payload request). | Dilarang mengimpor komponen React atau hook di layer ini. |
| `services/` | Melakukan komunikasi HTTP Axios murni via helper `lib/api/handlers`. | Tidak boleh ada hook React (`useState`, `useEffect`). Wajib mengembalikan Promise data bersih. |
| `hooks/` | Mengelola *server-state* menggunakan TanStack Query (`useQuery`, `useMutation`), menangani cache invalidation, dan menampilkan toast sukses/gagal. | Merupakan satu-satunya jembatan antara Service dengan Komponen UI. |
| `components/` | Menampilkan antarmuka pengguna (tampilan data, aksi tombol, interaksi modal). | Pisahkan komponen menjadi container utama (`<Feature>Content.tsx`) dan sub-komponen kecil modular. |
| `utils/` | Fungsi manipulasi murni (misal: normalisasi nilai float, pemetaan warna predikat, formatting status). | Wajib berupa *pure function* tanpa side-effect. |
| `index.ts` | Mendefinisikan *public surface*. | Hanya mengekspor apa yang dibutuhkan oleh luar fitur atau rute halaman (`app/`). |

---

## 4. Panduan Implementasi Lengkap (Pola Kode Nyata)

Sebagai contoh kasus nyata, berikut implementasi modul **Rekap Nilai Mahasiswa oleh Asisten** (`features/assistant/grading`):

### A. Layer Types (`features/assistant/grading/types/index.ts`)
```typescript
export type GradeComponentBreakdown = {
  regular_quiz: number | null;
  final_quiz: number | null;
  task: number | null;
  uts: number | null;
  uas: number | null;
};

export type AttendanceSummary = {
  total_meetings: number;
  attended: number;
  percentage: number;
};

export type GradePredicate = 'A' | 'AB' | 'B' | 'BC' | 'C' | 'D' | 'E' | null;

export type StudentGradeItem = {
  student_id: number;
  student_name: string;
  identity_code: string | null;
  enrolled_at: string | null;
  score: number | null;
  predicate: GradePredicate;
  summary: {
    course_score: number | null;
    assignment_score: number | null;
    final_score: number | null;
  } | null;
  components: GradeComponentBreakdown;
  attendance: AttendanceSummary;
  status: {
    is_graded: boolean;
    passed?: boolean;
  };
};

export type ClassroomGradeResponse = {
  classroom_id: number;
  classroom_name: string;
  students: StudentGradeItem[];
};

export type BatchGradePayload = {
  scores: Array<{
    builder_field_id: number;
    score: number;
  }>;
};
```

---

### B. Layer Service (`features/assistant/grading/services/assistantGradingService.ts`)
```typescript
import { fetchEnvelope, mutate } from "@/lib/api/handlers";
import type { ClassroomGradeResponse, BatchGradePayload } from "../types";

export const assistantGradingService = {
  /**
   * Mengambil rekapitulasi nilai seluruh mahasiswa di kelas binaan asisten (SSOT)
   * GET /api/v3/assistant/classrooms/{classroomId}/grades
   */
  getClassroomGrades: async (classroomId: number): Promise<ClassroomGradeResponse> => {
    const response = await fetchEnvelope<ClassroomGradeResponse>(
      `/api/v3/assistant/classrooms/${classroomId}/grades`
    );
    return response.data;
  },

  /**
   * Batch grading multi-field tugas/essay mahasiswa secara atomik
   * PUT /api/v3/assistant/assistant-submissions/{submissionId}/grade
   */
  gradeBatchSubmission: async (
    submissionId: number,
    payload: BatchGradePayload
  ) => {
    return mutate("put", `/api/v3/assistant/assistant-submissions/${submissionId}/grade`, payload);
  },
};
```

---

### C. Layer Hooks (`features/assistant/grading/hooks/useAssistantGrading.ts`)
```typescript
"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { assistantGradingService } from "../services/assistantGradingService";
import type { BatchGradePayload } from "../types";
import { customToast } from "@/lib/custom-toast";
import { getUserFriendlyErrorMessage } from "@/lib/api-errors";

export function useClassroomGrades(classroomId: number) {
  return useQuery({
    queryKey: ["assistant-grades", classroomId],
    queryFn: () => assistantGradingService.getClassroomGrades(classroomId),
    enabled: Number.isFinite(classroomId) && classroomId > 0,
    staleTime: 60 * 1000,
  });
}

export function useGradeBatchSubmission(classroomId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      submissionId,
      payload,
    }: {
      submissionId: number;
      payload: BatchGradePayload;
    }) => assistantGradingService.gradeBatchSubmission(submissionId, payload),
    onSuccess: () => {
      customToast.success("Nilai Berhasil Disimpan", {
        description: "Seluruh skor komponen telah diperbarui.",
      });
      // Invalidate cache nilai kelas agar UI terupdate otomatis
      queryClient.invalidateQueries({ queryKey: ["assistant-grades", classroomId] });
    },
    onError: (error) => {
      customToast.error("Gagal Menyimpan Nilai", {
        description: getUserFriendlyErrorMessage(error),
      });
    },
  });
}
```

---

### D. Layer Utils (`features/assistant/grading/utils/gradeFormatting.ts`)
```typescript
import type { GradePredicate } from "../types";

export function getPredicateBadgeColor(predicate: GradePredicate): string {
  switch (predicate) {
    case "A":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "AB":
      return "bg-teal-50 text-teal-700 border-teal-200";
    case "B":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "BC":
      return "bg-sky-50 text-sky-700 border-sky-200";
    case "C":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "D":
      return "bg-orange-50 text-orange-700 border-orange-200";
    case "E":
      return "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return "bg-slate-50 text-slate-500 border-slate-200";
  }
}
```

---

### E. Layer Components (`features/assistant/grading/components/StudentGradeTable.tsx` & `GradingContent.tsx`)

#### `components/StudentGradeTable.tsx` (Sub-komponen Tabel)
```typescript
import * as React from "react";
import type { StudentGradeItem } from "../types";
import { getPredicateBadgeColor } from "../utils/gradeFormatting";

interface StudentGradeTableProps {
  students: StudentGradeItem[];
}

export function StudentGradeTable({ students }: StudentGradeTableProps) {
  if (students.length === 0) {
    return (
      <div className="p-8 text-center text-sm text-slate-500 bg-white rounded-xl border border-slate-200">
        Belum ada mahasiswa yang terdaftar pada kelas ini.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm text-slate-700">
        <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase border-b border-slate-200">
          <tr>
            <th className="px-4 py-3">NIM / Nama Mahasiswa</th>
            <th className="px-4 py-3 text-center">Presensi</th>
            <th className="px-4 py-3 text-center">Kuis Reguler</th>
            <th className="px-4 py-3 text-center">Tugas</th>
            <th className="px-4 py-3 text-center">Final Quiz</th>
            <th className="px-4 py-3 text-center">Nilai Akhir</th>
            <th className="px-4 py-3 text-center">Predikat</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {students.map((student) => (
            <tr key={student.student_id} className="hover:bg-slate-50/80 transition-colors">
              <td className="px-4 py-3.5">
                <div className="font-medium text-slate-900">{student.student_name}</div>
                <div className="text-xs text-slate-500">{student.identity_code ?? "NIM -"}</div>
              </td>
              <td className="px-4 py-3.5 text-center font-medium">
                {student.attendance.percentage}%
                <span className="block text-[11px] text-slate-400 font-normal">
                  ({student.attendance.attended}/{student.attendance.total_meetings})
                </span>
              </td>
              <td className="px-4 py-3.5 text-center font-mono">
                {student.components.regular_quiz?.toFixed(1) ?? "-"}
              </td>
              <td className="px-4 py-3.5 text-center font-mono">
                {student.components.task?.toFixed(1) ?? "-"}
              </td>
              <td className="px-4 py-3.5 text-center font-mono">
                {student.components.final_quiz?.toFixed(1) ?? "-"}
              </td>
              <td className="px-4 py-3.5 text-center font-bold text-slate-900">
                {student.score?.toFixed(2) ?? "-"}
              </td>
              <td className="px-4 py-3.5 text-center">
                <span
                  className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold border ${getPredicateBadgeColor(
                    student.predicate
                  )}`}
                >
                  {student.predicate ?? "-"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

#### `components/GradingContent.tsx` (Container Komponen Utama)
```typescript
import * as React from "react";
import type { ClassroomGradeResponse } from "../types";
import { StudentGradeTable } from "./StudentGradeTable";

interface GradingContentProps {
  data: ClassroomGradeResponse;
}

export function GradingContent({ data }: GradingContentProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">{data.classroom_name}</h1>
          <p className="text-sm text-slate-500">
            Rekapitulasi nilai dan presensi mahasiswa (Single Source of Truth).
          </p>
        </div>
      </div>

      <StudentGradeTable students={data.students} />
    </div>
  );
}
```

---

### F. Layer Barrel Export (`features/assistant/grading/index.ts`)
```typescript
/**
 * Public Surface Modul features/assistant/grading
 * Hanya mengekspor apa yang boleh dikonsumsi oleh app/ atau modul lain.
 */

export { GradingContent } from "./components/GradingContent";
export { StudentGradeTable } from "./components/StudentGradeTable";
export { useClassroomGrades, useGradeBatchSubmission } from "./hooks/useAssistantGrading";
export type {
  StudentGradeItem,
  ClassroomGradeResponse,
  GradePredicate,
  BatchGradePayload,
} from "./types";
```

---

### G. Layer Thin App Router (`app/(dashboard)/asisten/kelas/[id]/mahasiswa/page.tsx`)
```typescript
"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { useClassroomGrades, GradingContent } from "@/features/assistant/grading";
import { Skeleton } from "@/components/ui/skeleton";

export default function AssistantClassroomStudentsPage() {
  const params = useParams();
  const classroomId = Number(params?.id);

  const { data, isLoading, isError, refetch } = useClassroomGrades(classroomId);

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-64 rounded-lg" />
        <Skeleton className="h-4 w-96 rounded-lg" />
        <div className="space-y-2 pt-4">
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="p-8 text-center bg-rose-50 border border-rose-200 rounded-xl m-6">
        <p className="text-sm font-semibold text-rose-700">Gagal memuat data nilai kelas.</p>
        <button
          onClick={() => refetch()}
          className="mt-3 px-4 py-2 text-xs font-semibold text-white bg-rose-600 rounded-lg hover:bg-rose-700 transition"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <main className="p-6">
      <GradingContent data={data} />
    </main>
  );
}
```

---

## 5. Pondasi Infrastruktur Bersama (`lib/api/`)

Untuk memastikan seluruh request API seragam, lapisan `lib/api/` wajib memiliki struktur berikut:

### `lib/api/envelope.ts`
```typescript
export type ApiMeta = {
  status_code?: number;
  success?: boolean;
  message?: string;
  error?: string;
  pagination?: PaginationMeta;
  [key: string]: unknown;
} | null;

export type PaginationMeta = {
  current_page: number;
  from: number | null;
  last_page: number;
  per_page: number;
  to: number | null;
  total: number;
};

export type ApiEnvelope<T> = {
  data: T;
  meta?: ApiMeta;
};

export type PaginatedEnvelope<T> = {
  data: T[];
  meta: ApiMeta & { pagination: PaginationMeta };
};
```

### `lib/api/handlers.ts`
```typescript
import { api } from "@/lib/api";
import type { ApiEnvelope, PaginatedEnvelope } from "./envelope";
import type { AxiosRequestConfig } from "axios";

/** Mengambil respon objek tunggal { data: T, meta } */
export async function fetchEnvelope<T>(
  url: string,
  config?: AxiosRequestConfig
): Promise<ApiEnvelope<T>> {
  const response = await api.get<ApiEnvelope<T>>(url, config);
  return response.data;
}

/** Mengambil respon list paginasi */
export async function fetchPaginated<T>(
  url: string,
  params?: Record<string, unknown>
): Promise<PaginatedEnvelope<T>> {
  const response = await api.get<PaginatedEnvelope<T>>(url, { params });
  return response.data;
}

/** Melakukan mutasi POST/PUT/PATCH/DELETE */
export async function mutate<T>(
  method: "post" | "put" | "patch" | "delete",
  url: string,
  payload?: unknown,
  config?: AxiosRequestConfig
): Promise<ApiEnvelope<T>> {
  const response = await api[method]<ApiEnvelope<T>>(url, payload, config);
  return response.data;
}
```

---

## 6. Aturan Akses & Enkapsulasi (Lint & Architecture Rules)

1. **Aturan Impor Batas Publik:**
   - Direktori `app/` **HANYA BOLEH** mengimpor dari root modul `features/<role>/<feature>`, contoh:
     ```typescript
     // BENAR:
     import { GradingContent, useClassroomGrades } from "@/features/assistant/grading";

     // SALAH (Melanggar Enkapsulasi):
     import { StudentGradeTable } from "@/features/assistant/grading/components/StudentGradeTable";
     import { assistantGradingService } from "@/features/assistant/grading/services/assistantGradingService";
     ```
2. **Larangan Impor Lintas Role Ilegal (*No Cross-Role Leaks*):**
   - Modul `features/student/*` **DILARANG KERAS** mengimpor dari `features/assistant/*` atau `features/admin/*`.
   - Jika ada logika/utilitas yang dibutuhkan lebih dari satu role, pindahkan ke `features/shared/*` atau `lib/utils.ts`.
3. **Pemisahan Server & Client Components:**
   - Semua hooks dan komponen interaktif yang menggunakan state wajib memiliki direktif `"use client";` di baris pertama.
   - Halaman `app/.../page.tsx` dapat bertindak sebagai Server Component jika hanya melakukan metadata rendering dan mendelegasikan render interaktif ke Client Container.
4. **Aturan Batas Maksimal 200 Baris & Strategi Dekomposisi:**
   - **Batas Keras (Hard Limit):** Setiap berkas kode (`.ts`, `.tsx`) **maksimal 200 baris kode**.
   - **Penegakan Otomatis (ESLint):** Direkomendasikan menambahkan rule pada `.eslintrc.json`:
     ```json
     {
       "rules": {
         "max-lines": [
           "error",
           { "max": 200, "skipBlankLines": true, "skipComments": true }
         ]
       }
     }
     ```
   - Bila sebuah file mulai mendekati $\ge 150 - 180$ baris, terapkan strategi dekomposisi berikut:
     | Tipe Berkas | Masalah | Solusi Dekomposisi Terstandarisasi |
     |---|---|---|
     | **Komponen UI** (`.tsx`) | Komponen container terlalu panjang karena mencakup tabel, filter, dan dialog modal. | Pecah menjadi sub-komponen terpisah di `components/`, misal: `<Feature>Header.tsx`, `<Feature>Table.tsx`, `<Feature>FilterBar.tsx`, `<Feature>ActionModal.tsx`. |
     | **Custom Hooks** (`.ts`) | Hook memuat terlalu banyak `useQuery` dan `useMutation` sekaligus. | Pisahkan menjadi `hooks/use<Feature>Queries.ts` dan `hooks/use<Feature>Mutations.ts`. |
     | **Service API** (`.ts`) | Satu service menangani puluhan endpoint. | Kelompokkan berdasarkan domain resource, misal: `classroomService.ts` dan `classroomMemberService.ts`. |
     | **Type Definitions** (`.ts`) | `types/index.ts` menumpuk ratusan baris tipe. | Pecah menjadi `types/models.ts`, `types/requests.ts`, dan ekspor ulang melalui `types/index.ts`. |
     | **Utils / Helpers** (`.ts`) | Helper memuat format tanggal, kalkulator, dan transformer sekaligus. | Pisahkan menjadi file kecil fokus, misal: `dateUtils.ts`, `gradeCalculator.ts`. |

---

## 7. Pemetaan Modul Fitur Resmi LMS Bengkel Koding

| Role Folder | Modul Fitur (`feature-name`) | Deskripsi Domain & Tanggung Jawab |
|---|---|---|
| **`auth/`** | `auth` | Form Login JWT, Registrasi akun, Lupa Password, Reset Password. |
| **`admin/`** | `classroom` | Pengelolaan data master kelas, alokasi dosen & asisten, jadwal. |
| | `course` | Manajemen silabus kursus, modul, reorder materi, kategori. |
| | `users` | Manajemen pengguna (mahasiswa, asisten, dosen, admin). |
| | `event` & `feedback` | Manajemen webinar/event dan kuesioner evaluasi. |
| **`assistant/`** | `classroom` | Daftar kelas binaan, sesi pertemuan mingguan, materi ajar. |
| | `grading` | Batch grading submission tugas/essay, rekapitulasi nilai SSOT. |
| | `presence` | Buka sesi presensi QR/kode token pertemuan, rekap kehadiran. |
| **`student/`** | `course` | Eksplorasi silabus, navigasi materi, status progress kelulusan. |
| | `quiz` | Pengerjaan kuis reguler & final quiz, locking materi bertimer. |
| | `assignment` | Form penyerahan tugas (upload file/link), cek status penilaian. |
| | `presence` | Perekaman kehadiran mahasiswa saat pertemuan berlangsung. |
| | `certificate` | Verifikasi syarat kelulusan, klaim & unduh sertifikat PDF. |
| **`shared/`** | `editor` | Wrapper editor teks kaya (Rich Text Editor Tiptap / Milkdown). |
| | `notification` | Notifikasi lonceng sistem, pengumuman kelas. |

---

## 8. Panduan Langkah Refactoring Kode Eksisting

Saat memindahkan kode lama di `lms-bengkod-web` ke standar baru:

1. **Langkah 1: Identifikasi Domain & Role**
   Tentukan apakah halaman tersebut milik `admin`, `assistant`, atau `student`.
2. **Langkah 2: Buat Folder Fitur di `features/<role>/<feature>/`**
   Buat folder `types`, `services`, `hooks`, `components`, `utils`, dan `index.ts`.
3. **Langkah 3: Ekstraksi Tipe & Service**
   Pindahkan interface data ke `types/index.ts`. Pindahkan panggilan Axios langsung ke `services/<feature>Service.ts` menggunakan `fetchEnvelope` atau `fetchPaginated`.
4. **Langkah 4: Bungkus dengan TanStack Query Hook**
   Buat query hook di `hooks/use<Feature>.ts` untuk memfasilitasi caching dan status loading otomatis.
5. **Langkah 5: Bersihkan Komponen UI**
   Keluarkan markup tabel/form dari subfolder rute URL ke `features/<role>/<feature>/components/`. Hilangkan dependensi terhadap `useEffect` manual untuk fetching data.
6. **Langkah 6: Ubah `page.tsx` Menjadi Thin Orchestrator**
   Ganti isi `page.tsx` lama agar hanya memanggil hook fitur dari `@/features/<role>/<feature>` dan mengoper data ke komponen utama.
7. **Langkah 7: Uji & Verifikasi**
   Pastikan tidak ada breaking change pada perilaku UI dan aliran data respons backend tetap utuh.
