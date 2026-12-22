import type { HistoryClassroom, HistoryOrder, HistoryPage } from "../types/classroomHistory";

export async function loadHistory(
  fetchPage: (page: number) => Promise<HistoryPage>,
  signal?: AbortSignal,
) {
  const classes = new Map<number, HistoryClassroom>();
  let lastPage = 1;
  let total = 0;
  for (let page = 1; page <= lastPage; page++) {
    const { data, pagination } = await fetchPage(page);
    signal?.throwIfAborted();
    if (!Array.isArray(data) || pagination?.current_page !== page) {
      throw new Error("Respons riwayat kelas tidak valid.");
    }
    if (page === 1) {
      lastPage = pagination.last_page;
      total = pagination.total;
    }
    for (const item of data) classes.set(item.id, item);
  }
  if (classes.size !== total) throw new Error("Riwayat kelas belum lengkap.");
  return Array.from(classes.values());
}

export function historySubtitle(classroom: HistoryClassroom) {
  const normalize = (value: string) => value.trim().replace(/\s+/g, " ").toLocaleLowerCase("id-ID");
  const seen = new Set([normalize(classroom.name)]);
  const labels: string[] = [];
  for (const value of [classroom.classroom_category_name, classroom.path?.name]) {
    const label = value?.trim();
    if (!label) continue;
    const key = normalize(label);
    if (seen.has(key)) continue;
    seen.add(key);
    labels.push(label);
  }
  return labels.join(" · ");
}

export function historyResults(
  classes: HistoryClassroom[], query: string, order: HistoryOrder, page: number,
) {
  const search = query.trim().toLocaleLowerCase("id-ID");
  const matches = classes.filter(item =>
    item.name.toLocaleLowerCase("id-ID").includes(search),
  );
  matches.sort((a, b) => {
    if (order === "name") return a.name.localeCompare(b.name, "id-ID");
    // Tanggal akhir API berformat YYYY-MM-DD. Kelas tanpa tanggal selalu di belakang.
    if (!a.end_class || !b.end_class) return Number(!!b.end_class) - Number(!!a.end_class);
    return order === "latest" ? b.end_class.localeCompare(a.end_class) : a.end_class.localeCompare(b.end_class);
  });

  const size = 10;
  const start = (page - 1) * size;
  return {
    items: matches.slice(start, start + size),
    count: matches.length,
    pages: Math.ceil(matches.length / size),
    start: start + 1,
  };
}
