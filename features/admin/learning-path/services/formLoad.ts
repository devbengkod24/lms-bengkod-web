import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { loadErrorKind } from "../utils/loadError";
import type { FormLoad } from "../types";

// Respons tanpa data dianggap gagal muat, bukan form kosong. Koneksi putus tanpa pesan (teks axios berbahasa Inggris).
export async function toFormLoad<T>(load: () => Promise<T | undefined>, fallbackMessage: string): Promise<FormLoad<T>> {
  try {
    const value = await load();
    return value ? { status: "ready", value } : { status: "failed", kind: "other" };
  } catch (error) {
    const kind = loadErrorKind(error);
    if (kind === "connection") return { status: "failed", kind };
    return { status: "failed", kind, message: getApiErrorMessage(error, fallbackMessage, "inline") };
  }
}
