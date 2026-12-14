import { getAsistenActiveClasses } from "@/app/api/kelas";

import type { NavChild } from "../types/nav";
import { toAsistenNavChildren } from "../utils/asisten-classes";

/**
 * Submenu "Kelas" asisten bersifat non-kritis untuk navigasi: kalau fetch
 * gagal, kembalikan array kosong supaya sidebar tetap render (lihat perlakuan
 * legacy di features/admin/components/Aside.tsx:830-848).
 */
export async function fetchAsistenClasses(): Promise<NavChild[]> {
  try {
    const response = await getAsistenActiveClasses();
    return toAsistenNavChildren(response);
  } catch {
    return [];
  }
}
