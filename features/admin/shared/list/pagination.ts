type Page<T> = {
  items: T[];
  pagination: { current_page: number; total_pages: number };
};

// Beberapa endpoint lama hanya mendukung pagination tanpa filter yang dibutuhkan UI.
export async function collectPages<T>(
  load: (page: number) => Promise<Page<T>>,
  signal: AbortSignal,
) {
  const items: T[] = [];
  let last = 1;
  for (let page = 1; page <= last; page++) {
    signal.throwIfAborted();
    const result = await load(page);
    signal.throwIfAborted();
    if (Number(result.pagination.current_page) !== page) {
      throw new Error("Halaman data tidak sesuai");
    }
    last = Number(result.pagination.total_pages);
    items.push(...result.items);
  }
  return items;
}

export function pageOf<T>(items: T[], requested: number, size = 10) {
  const pages = Math.ceil(items.length / size);
  const current = Math.max(1, Math.min(requested, pages));
  const start = (current - 1) * size;
  const rows = items.slice(start, start + size);
  return {
    items: rows,
    pagination: {
      total: items.length, count: rows.length, per_page: size,
      current_page: current, total_pages: pages,
    },
  };
}
