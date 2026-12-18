import { getApiErrorMessage } from "@/app/lib/apiErrors";
import type { LearningItem } from "../types";

export type OrderOutcome = { ok: boolean; items: LearningItem[]; saved: LearningItem[]; message: string };

// Gagal simpan mengembalikan urutan terakhir yang tersimpan; berhasil menjadikan urutan baru sebagai yang tersimpan.
export async function commitItemOrder(
  items: LearningItem[],
  saved: LearningItem[],
  save: (items: LearningItem[]) => Promise<string>
): Promise<OrderOutcome> {
  try {
    const message = await save(items);
    return { ok: true, items, saved: items, message };
  } catch (error) {
    return { ok: false, items: saved, saved, message: getApiErrorMessage(error, "Gagal memperbarui urutan") };
  }
}
