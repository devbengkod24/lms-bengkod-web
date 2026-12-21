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
