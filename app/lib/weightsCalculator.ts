import {
  ClassroomWeights,
  ClassroomWeightsPayload,
} from "@/app/api/weights";

/**
 * Hitung nilai akhir mahasiswa berdasarkan bobot.
 * Rumus: course_score * course_pct/100 + task_score * assignment_pct/100
 * task/uts/uas weights digunakan untuk sub-pembobotan nilai tugas (tidak dipakai di kalkulasi FE ini).
 */
export function calculateFinalScore(
  courseScore: number | null | undefined,
  taskScore: number | null | undefined,
  weights: ClassroomWeights | null | undefined
): number | null {
  if (!weights) return null;
  const c = typeof courseScore === "number" ? courseScore : null;
  const t = typeof taskScore === "number" ? taskScore : null;
  if (c === null && t === null) return null;
  const coursePart = (c ?? 0) * (weights.course_percent / 100);
  const taskPart = (t ?? 0) * (weights.assignment_percent / 100);
  return Math.round((coursePart + taskPart) * 100) / 100;
}

/**
 * Format nilai akhir untuk ditampilkan.
 */
export function formatScore(value: number | null | undefined): string {
  if (value === null || value === undefined) return "-";
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

/**
 * Hitung total dari sebuah group weights untuk validasi.
 */
export function sumWeights(
  weights: Partial<ClassroomWeightsPayload>,
  fields: (keyof ClassroomWeightsPayload)[]
): number {
  return fields.reduce((sum, key) => sum + (Number(weights[key]) || 0), 0);
}