type QueryReader = Pick<URLSearchParams, "get">;

export function readTableQuery(params: QueryReader) {
  const search = params.get("search")?.trim() ?? "";
  const value = params.get("page") ?? "";
  const page = /^[1-9]\d*$/.test(value) ? Number(value) : 1;
  return { search, page: Number.isSafeInteger(page) ? page : 1 };
}

// Pertahankan parameter lain di daftar. Tautan formulir cukup membawa search dan page.
export function tableQueryString(search: string, page: number, current = "") {
  const params = new URLSearchParams(current);
  if (search.trim()) params.set("search", search.trim());
  else params.delete("search");
  if (Number.isSafeInteger(page) && page > 1) params.set("page", String(page));
  else params.delete("page");
  const value = params.toString();
  return value ? "?" + value : "";
}

export type SortOrder = "asc" | "desc";
export type TableQueryOptions = {
  debounceMs?: number;
  filters?: Record<string, readonly string[] | ((value: string) => boolean)>;
  sortColumns?: readonly string[];
};

export type TableChange =
  | { type: "filter"; key: string; value: string | null }
  | { type: "resetFilters" }
  | { type: "sort"; column: string | null; order: SortOrder };

// Hanya kelola parameter yang didaftarkan halaman. Parameter lain tetap di URL daftar.
export function resolveTableOptions(query: string, options: TableQueryOptions, change?: TableChange) {
  const params = new URLSearchParams(query);
  const active = new URLSearchParams();
  const filters: Record<string, string> = {};

  function write(key: string, value: string | null) {
    if (!value) {
      params.delete(key);
      return;
    }
    params.set(key, value);
    active.set(key, value);
  }

  for (const [key, rule] of Object.entries(options.filters ?? {})) {
    if (["search", "page", "sort", "order", "__proto__"].includes(key)) continue;
    let value = params.get(key);
    if (change?.type === "resetFilters") value = null;
    if (change?.type === "filter" && change.key === key) value = change.value;
    const valid = value && (typeof rule === "function" ? rule(value) : rule.includes(value));
    if (value && valid) filters[key] = value;
    write(key, valid ? value : null);
  }

  let sort: string | null = null;
  let order: SortOrder | null = null;
  if (options.sortColumns?.length) {
    const column = change?.type === "sort" ? change.column : params.get("sort");
    const direction = change?.type === "sort" ? change.order : params.get("order");
    if (column && options.sortColumns.includes(column)) {
      sort = column;
      order = direction === "desc" ? "desc" : "asc";
    }
    write("sort", sort);
    write("order", order);
  }

  return { filters, sort, order, query: params.toString(), active: active.toString() };
}
