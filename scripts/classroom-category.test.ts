import assert from "node:assert/strict";
import test from "node:test";
import axios from "axios";
import Cookies from "js-cookie";
import { getAllClassroomCategory } from "../app/api/clasroomCategory";
import { loadCategories } from "../features/admin/classroom-category/services/classroomCategoryService";
import { toCategoryForm } from "../features/admin/classroom-category/utils/categoryForm";
import { categoryRange, visiblePages } from "../features/admin/classroom-category/utils/categoryPagination";

test("pencarian dan halaman dikirim ke API tanpa mengubah permintaan dropdown kelas", async t => {
  const urls: string[] = [];
  const pagination = { current_page: 2, total_pages: 3, total: 25, per_page: 10 };
  t.mock.method(Cookies, "get", () => "test");
  t.mock.method(axios, "get", async (url: string) => {
    urls.push(url.slice(url.indexOf("/api/v2/")));
    return { data: { data: [], meta: { pagination } } };
  });
  assert.deepEqual(await loadCategories(" C++ & UI ", 2), { rows: [], pagination });
  await loadCategories(" ", 1);
  await getAllClassroomCategory();
  assert.deepEqual(urls, [
    "/api/v2/classroom-category?search=C%2B%2B+%26+UI&page=2",
    "/api/v2/classroom-category?page=1",
    "/api/v2/classroom-category",
  ]);
});

test("rentang mengikuti halaman yang dikembalikan API dan jumlah baris aktual", () => {
  const page = { total_pages: 2, total: 13, per_page: 10, current_page: 2 };
  assert.equal(categoryRange(page, 3, 1), "Menampilkan 11–13 dari 13 data");
  assert.equal(categoryRange({ ...page, total: 0 }, 0, 1), "Menampilkan 0 dari 0 data");
  assert.equal(categoryRange({ total_pages: 4 }, 3, 2), "Menampilkan halaman 2 dari 4");
});

test("navigasi mempertahankan tiga nomor halaman dan pintasan awal serta akhir", () => {
  assert.deepEqual(visiblePages(1, 2), [1, 2]);
  assert.deepEqual(visiblePages(1, 8), [1, 2, 3, null, 8]);
  assert.deepEqual(visiblePages(4, 8), [1, null, 3, 4, 5, null, 8]);
  assert.deepEqual(visiblePages(8, 8), [1, null, 6, 7, 8]);
});

test("form tambah kategori dimulai dengan nama dan deskripsi kosong", () => {
  assert.deepEqual(toCategoryForm(), { name: "", description: "" });
});

test("form edit hanya mengambil nama dan deskripsi tanpa mengubah teks API", () => {
  const category = { id: 7, name: " Web ", description: "Baris 1\nBaris 2", created_at: "2026-12-16" };
  assert.deepEqual(toCategoryForm(category), { name: " Web ", description: "Baris 1\nBaris 2" });
});

test("kategori tanpa deskripsi tetap bisa diedit", () => {
  assert.deepEqual(toCategoryForm({ name: "Mobile" }), { name: "Mobile", description: "" });
});
