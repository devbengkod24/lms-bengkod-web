import type { NavChild } from "../types/nav";

interface AsistenClassItem {
  id: number | string;
  name: string;
}

function isAsistenClassItem(value: unknown): value is AsistenClassItem {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    "name" in value &&
    typeof (value as { name: unknown }).name === "string"
  );
}

function extractList(response: unknown): unknown[] {
  const data = (response as { data?: unknown } | null | undefined)?.data;
  if (Array.isArray(data)) return data;

  const nested = (data as { data?: unknown } | null | undefined)?.data;
  if (Array.isArray(nested)) return nested;

  return [];
}

/**
 * Mengubah response mentah `getAsistenActiveClasses()` (bisa `{ data: [...] }`
 * atau `{ data: { data: [...] } }` tergantung envelope BE) menjadi NavChild
 * submenu "Kelas" asisten. Bentuk yang tidak dikenali menghasilkan array kosong
 * (lihat Review Focus 2 pada task-4-brief.md).
 */
export function toAsistenNavChildren(response: unknown): NavChild[] {
  return extractList(response)
    .filter(isAsistenClassItem)
    .map((item) => ({
      title: item.name,
      href: `/dashboard/asisten/kelas/${item.id}`,
    }));
}
