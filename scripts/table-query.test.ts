import assert from "node:assert/strict";
import test from "node:test";
import { readTableQuery, tableQueryString } from "../features/shared/hooks/tableQuery";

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
