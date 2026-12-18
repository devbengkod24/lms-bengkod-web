export function getActionMeta(action: string): { label: string; badgeClass: string } {
  const lower = action.toLowerCase();
  if (lower.includes("login") || lower.includes("logged") || lower.includes("masuk")) {
    return { label: "Login", badgeClass: "bg-emerald-50 text-emerald-700" };
  }
  if (
    lower.includes("hapus") ||
    lower.includes("delete") ||
    lower.includes("destroy") ||
    lower.includes("remove")
  ) {
    return { label: "Hapus", badgeClass: "bg-red-50 text-red-600" };
  }
  if (
    lower.includes("tambah") ||
    lower.includes("create") ||
    lower.includes("insert") ||
    lower.includes("add") ||
    lower.includes("generate") ||
    lower.includes("buat") ||
    lower.includes("store") ||
    lower.includes("post")
  ) {
    return { label: "Tambah", badgeClass: "bg-navy50 text-navy800" };
  }
  return { label: "Update", badgeClass: "bg-amber-100 text-amber-800" };
}

export function formatLogTime(raw?: string): string {
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  const datePart = d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const timePart = d
    .toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
    .replace(":", ".");
  return `${datePart}, ${timePart}`;
}
