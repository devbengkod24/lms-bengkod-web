import assert from "node:assert/strict";
import test from "node:test";
import { readTableQuery, resolveTableOptions, tableQueryString } from "../features/shared/hooks/tableQuery";

test("tautan pencarian dan halaman bisa dibuka ulang dengan karakter khusus", () => {
  const suffix = tableQueryString(" C++ & UI ", 2);
  assert.equal(suffix, "?search=C%2B%2B+%26+UI&page=2");
  assert.deepEqual(readTableQuery(new URLSearchParams(suffix)), { search: "C++ & UI", page: 2 });
});

test("nomor halaman kosong, tidak valid atau di luar bilangan bulat aman kembali ke 1", () => {
  for (const value of ["", "0", "-1", "2.3", "3abc", "1e2", "9007199254740992"]) {
    assert.equal(readTableQuery(new URLSearchParams({ page: value })).page, 1);
  }
});

test("pencarian baru menghapus halaman lama dan mempertahankan parameter lain", () => {
  assert.equal(tableQueryString("baru", 1, "tab=aktif&search=lama&page=4"), "?tab=aktif&search=baru");
  assert.equal(tableQueryString(" ", 1, "search=lama&page=4"), "");
  assert.equal(tableQueryString("baru", 2, "search=lama&page=3&page=4"), "?search=baru&page=2");
});

test("tautan formulir hanya membawa pencarian dan halaman daftar", () => {
  const { search, page } = readTableQuery(new URLSearchParams("tab=aktif&search=Kelas&page=3"));
  assert.equal(tableQueryString(search, page), "?search=Kelas&page=3");
});

const options = {
  filters: { status: ["active", "archived"], category: (id: string) => /^[1-9]\d*$/.test(id) },
  sortColumns: ["name", "created_at"],
};

test("tanpa konfigurasi, filter dan urutan URL bukan milik tabel", () => {
  const query = "page=3&status=active&sort=name&order=desc";
  assert.deepEqual(resolveTableOptions(query, {}, { type: "resetFilters" }),
    { filters: {}, sort: null, order: null, query, active: "" });
});

test("validasi filter, deduplikasi, dan urutan yang tidak didukung", () => {
  const result = resolveTableOptions("status=active&status=x&category=-2&sort=invalid&order=desc&tab=all", options);
  assert.deepEqual(result.filters, { status: "active" });
  assert.equal(result.query, "status=active&tab=all");
  assert.equal(result.sort, null);
  assert.equal(result.order, null);
  assert.equal(resolveTableOptions("sort=name&order=random", options).order, "asc");
});

test("filter bisa diubah atau dihapus tanpa menghilangkan filter lain", () => {
  const query = "status=active&category=7&tab=all";
  const update = resolveTableOptions(query, options, { type: "filter", key: "status", value: "archived" });
  assert.deepEqual(update.filters, { status: "archived", category: "7" });
  const remove = resolveTableOptions(query, options, { type: "filter", key: "status", value: null });
  assert.equal(remove.query, "category=7&tab=all");
  assert.equal(remove.active, "category=7");
});

test("reset filter mempertahankan pencarian, urutan dan parameter milik halaman", () => {
  const query = "search=web&status=active&category=7&sort=name&order=desc&tab=all";
  const result = resolveTableOptions(query, options, { type: "resetFilters" });
  assert.equal(result.query, "search=web&sort=name&order=desc&tab=all");
  assert.equal(result.active, "sort=name&order=desc");
  assert.deepEqual(result.filters, {});
});

test("sorting dan penghapusan sorting mempertahankan filter", () => {
  const sorted = resolveTableOptions("category=8", options, { type: "sort", column: "created_at", order: "desc" });
  assert.equal(sorted.active, "category=8&sort=created_at&order=desc");
  const cleared = resolveTableOptions(sorted.query, options, { type: "sort", column: null, order: "asc" });
  assert.equal(cleared.active, "category=8");
});
