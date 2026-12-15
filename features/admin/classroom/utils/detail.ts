export function displayDate(value?: string, time = false) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("id-ID", {
    day: "2-digit", month: "short", year: "numeric",
    ...(time ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

export function visibleRows<T>(items: T[], requested: number, size = 4) {
  const page = Math.min(requested, Math.max(1, Math.ceil(items.length / size)));
  return { page, rows: items.slice((page - 1) * size, page * size) };
}
