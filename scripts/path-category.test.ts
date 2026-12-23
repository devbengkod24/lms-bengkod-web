import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import axios from "axios";
import Cookies from "js-cookie";
import {
  createPathCategory,
  deletePathCategory,
  getAllPathCategories,
  getPathCategoryDetail,
  updatePathCategory,
} from "../app/api/pathCategory";
import {
  loadPathCategories,
  loadPathCategory,
  loadPathCategoryForm,
  removePathCategory,
  savePathCategory,
} from "../features/admin/path-category/services/pathCategoryService";
import { readTableQuery, tableQueryString } from "../features/shared/hooks/tableQuery";
import { listRange, rowNumber, toListResult, visiblePages } from "../features/admin/path-category/utils/pathCategoryList";
import { loadErrorKind } from "../features/admin/path-category/utils/loadError";
import { imageFileError } from "../features/admin/path-category/utils/pathCategoryImage";
import { canSubmitPathCategory, toPathCategoryForm } from "../features/admin/path-category/utils/pathCategoryForm";

type Call = { method: string; url: string; body?: unknown };

const BASE = "/api/v3/admin/path-categories";
const apiPath = (url: string) => url.slice(url.indexOf("/api/"));

function recordRequests(t: TestContext, body: unknown = { data: [] }) {
  const calls: Call[] = [];
  t.mock.method(Cookies, "get", () => "test");
  t.mock.method(axios, "get", async (url: string) => {
    calls.push({ method: "GET", url: apiPath(url) });
    return { data: body };
  });
  t.mock.method(axios, "post", async (url: string, data: unknown) => {
    calls.push({ method: "POST", url: apiPath(url), body: data });
    return { data: body };
  });
  t.mock.method(axios, "put", async (url: string, data: unknown) => {
    calls.push({ method: "PUT", url: apiPath(url), body: data });
    return { data: body };
  });
  t.mock.method(axios, "delete", async (url: string) => {
    calls.push({ method: "DELETE", url: apiPath(url) });
    return { data: body };
  });
  return calls;
}

const form = { name: "Web Developer", description: "Baris 1\nBaris 2" };

test("tautan formulir mempertahankan pencarian dan halaman tanpa meneruskan parameter asing ke API", async t => {
  const calls = recordRequests(t);
  const url = new URLSearchParams("search=C%2B%2B+%26+UI&page=3&tab=lain&per_page=99");
  const { search, page } = readTableQuery(url);
  const suffix = tableQueryString(search, page);
  assert.equal(suffix, "?search=C%2B%2B+%26+UI&page=3");
  const restored = readTableQuery(new URLSearchParams(suffix));
  await loadPathCategories(restored.page, restored.search, 10);
  assert.equal(calls[0].url, BASE + "?page=3&search=C%2B%2B+%26+UI&per_page=10");
});

test("daftar kategori mengirim page, search, per_page dan melewati search kosong", async t => {
  const calls = recordRequests(t);
  await getAllPathCategories(2, "C++ & UI", 25);
  await getAllPathCategories(1, "", 10);
  await getAllPathCategories();
  assert.deepEqual(calls, [
    { method: "GET", url: `${BASE}?page=2&search=C%2B%2B+%26+UI&per_page=25` },
    { method: "GET", url: `${BASE}?page=1&per_page=10` },
    { method: "GET", url: `${BASE}?page=1&per_page=10` },
  ]);
});

test("detail, tambah, simpan, dan hapus memakai metode, URL, dan body yang sama", async t => {
  const calls = recordRequests(t);
  await getPathCategoryDetail(7);
  await createPathCategory(form);
  await updatePathCategory(7, form);
  await deletePathCategory(7);
  assert.deepEqual(calls, [
    { method: "GET", url: `${BASE}/7` },
    { method: "POST", url: BASE, body: form },
    { method: "PUT", url: `${BASE}/7`, body: form },
    { method: "DELETE", url: `${BASE}/7` },
  ]);
});

test("service mengirim request yang sama dengan wrapper lama", async t => {
  const calls = recordRequests(t);
  await loadPathCategories(2, "C++ & UI", 25);
  await loadPathCategory(7);
  await savePathCategory(form);
  await savePathCategory(form, 7);
  await removePathCategory(7);
  assert.deepEqual(calls, [
    { method: "GET", url: `${BASE}?page=2&search=C%2B%2B+%26+UI&per_page=25` },
    { method: "GET", url: `${BASE}/7` },
    { method: "POST", url: BASE, body: form },
    { method: "PUT", url: `${BASE}/7`, body: form },
    { method: "DELETE", url: `${BASE}/7` },
  ]);
});

test("pesan sukses memakai meta.message BE, lalu teks bawaan bila kosong", async t => {
  recordRequests(t, { meta: { message: "Pesan dari BE" } });
  assert.equal(await savePathCategory(form), "Pesan dari BE");
  assert.equal(await removePathCategory(7), "Pesan dari BE");
  t.mock.restoreAll();

  recordRequests(t, {});
  assert.equal(await savePathCategory(form), "Berhasil tambah kategori learning path");
  assert.equal(await savePathCategory(form, 7), "Berhasil simpan kategori learning path");
  assert.equal(await removePathCategory(7), "Berhasil menghapus kategori learning path");
});

test("detail mengembalikan data kategori atau undefined bila respons tanpa data", async t => {
  recordRequests(t, { data: { id: 7, name: "Web", description: null } });
  assert.deepEqual(await loadPathCategory(7), { id: 7, name: "Web", description: null });
  t.mock.restoreAll();

  recordRequests(t, {});
  assert.equal(await loadPathCategory(7), undefined);
});

test("hasil daftar: tanpa data diabaikan, tanpa paginasi dianggap 1 halaman", () => {
  assert.equal(toListResult(undefined), undefined);
  assert.equal(toListResult({ meta: {} } as never), undefined);
  const rows = [{ id: 1, name: "Web", description: null }];
  assert.deepEqual(toListResult({ data: rows } as never), { rows, totalPages: 1, total: 1 });
  const meta = { pagination: { total: 25, per_page: 10, current_page: 1, total_pages: 3 } };
  assert.deepEqual(toListResult({ data: rows, meta } as never), { rows, totalPages: 3, total: 25 });
});

test("keterangan footer menghitung rentang baris dari halaman dan total", () => {
  assert.equal(listRange(1, 10, 6, 6), "Menampilkan 1–6 dari 6 kategori");
  assert.equal(listRange(3, 10, 5, 25), "Menampilkan 21–25 dari 25 kategori");
  assert.equal(listRange(1, 10, 0, 0), "Menampilkan 0 dari 0 kategori");
});

test("tombol halaman: semua bila sedikit, dipotong elipsis bila banyak", () => {
  assert.deepEqual(visiblePages(1, 2), [1, 2]);
  assert.deepEqual(visiblePages(1, 8), [1, 2, 3, null, 8]);
  assert.deepEqual(visiblePages(5, 8), [1, null, 4, 5, 6, null, 8]);
  assert.deepEqual(visiblePages(8, 8), [1, null, 6, 7, 8]);
});

test("nomor baris mengikuti halaman dan ukuran halaman", () => {
  assert.equal(rowNumber(1, 10, 0), 1);
  assert.equal(rowNumber(3, 25, 4), 55);
});

test("form tambah kosong; form edit hanya mengambil nama dan deskripsi apa adanya", () => {
  assert.deepEqual(toPathCategoryForm(), { name: "", description: "" });
  assert.deepEqual(toPathCategoryForm({ name: " Web ", description: "Baris 1\nBaris 2" }), {
    name: " Web ",
    description: "Baris 1\nBaris 2",
  });
  assert.deepEqual(toPathCategoryForm({ name: "Mobile", description: null as never }), {
    name: "Mobile",
    description: "",
  });
});

function failGet(t: TestContext, error: unknown) {
  t.mock.method(Cookies, "get", () => "test");
  t.mock.method(axios, "get", async () => {
    throw error;
  });
}

test("edit: detail berhasil dimuat menjadi nilai awal form", async t => {
  recordRequests(t, { data: { id: 7, name: "Web", description: null } });
  assert.deepEqual(await loadPathCategoryForm(7), { status: "ready", form: { name: "Web", description: "" }, imageUrl: null });
  t.mock.restoreAll();

  const image_url = "http://localhost:8000/storage/path_categories/web.png";
  recordRequests(t, { data: { id: 7, name: "Web", description: "Isi", image_url } });
  assert.deepEqual(await loadPathCategoryForm(7), { status: "ready", form: { name: "Web", description: "Isi" }, imageUrl: image_url });
});

test("edit: request detail gagal menandai gagal muat, bukan form kosong", async t => {
  failGet(t, { response: { status: 404, data: { meta: { message: "Kategori tidak ditemukan" } } } });
  assert.deepEqual(await loadPathCategoryForm(7), {
    status: "failed",
    kind: "other",
    message: "Kategori tidak ditemukan",
  });
  t.mock.restoreAll();

  failGet(t, { request: {} });
  assert.deepEqual(await loadPathCategoryForm(7), { status: "failed", kind: "connection" });
});

test("edit: respons tanpa data juga gagal muat, tanpa pesan galat", async t => {
  recordRequests(t, {});
  assert.deepEqual(await loadPathCategoryForm(7), { status: "failed", kind: "other" });
});

test("jenis galat: hanya request tanpa respons yang dianggap koneksi putus", () => {
  assert.equal(loadErrorKind({ message: "No response received", request: {} }), "connection");
  assert.equal(loadErrorKind({ message: "gagal", status: 500, data: {}, body: {} }), "other");
  assert.equal(loadErrorKind({ message: "gagal", status: 404, request: {} }), "other");
  assert.equal(loadErrorKind(new Error("Access token not found")), "other");
  assert.equal(loadErrorKind({ message: "Error setting up API Request" }), "other");
  assert.equal(loadErrorKind(null), "other");
  assert.equal(loadErrorKind(undefined), "other");
});

test("simpan edit ditolak selama memuat atau setelah gagal muat; tambah tidak terpengaruh", () => {
  assert.equal(canSubmitPathCategory(true, false, false), true);
  assert.equal(canSubmitPathCategory(true, true, false), false);
  assert.equal(canSubmitPathCategory(true, false, true), false);
  assert.equal(canSubmitPathCategory(true, true, true), false);
  assert.equal(canSubmitPathCategory(false, false, false), true);
});

const png = new File(["gambar"], "web.png", { type: "image/png" });

test("gambar: edit teks tidak mengirim berkas maupun instruksi hapus", async t => {
  const calls = recordRequests(t);
  await savePathCategory(form, 7, { type: "keep" });
  assert.deepEqual(calls, [{ method: "PUT", url: `${BASE}/7`, body: form }]);
});

test("gambar: hapus memakai PUT kategori dengan nama dan deskripsi, bukan DELETE", async t => {
  const calls = recordRequests(t);
  await savePathCategory(form, 7, { type: "remove" });
  assert.deepEqual(calls, [{ method: "PUT", url: `${BASE}/7`, body: { ...form, remove_image: true } }]);
});

test("gambar: tambah dan ganti memakai FormData tanpa instruksi hapus", async t => {
  const calls = recordRequests(t);
  await savePathCategory(form, undefined, { type: "replace", file: png });
  await savePathCategory(form, 7, { type: "replace", file: png });
  assert.deepEqual(calls.map(({ method, url }) => ({ method, url })), [
    { method: "POST", url: BASE },
    { method: "POST", url: `${BASE}/7` },
  ]);
  const [created, replaced] = calls.map(call => Object.fromEntries(call.body as FormData));
  assert.deepEqual(created, { ...form, image: png });
  assert.deepEqual(replaced, { ...form, image: png, _method: "PUT" });
});

test("gambar: hanya JPG, PNG, WebP sampai 2 MB yang diterima", () => {
  const limit = 2 * 1024 * 1024;
  for (const type of ["image/jpeg", "image/png", "image/webp"]) assert.equal(imageFileError({ type, size: limit }), null);
  assert.match(imageFileError({ type: "image/png", size: limit + 1 }) ?? "", /2 MB/);
  for (const type of ["image/svg+xml", "image/gif", "application/pdf", ""]) {
    assert.match(imageFileError({ type, size: 10 }) ?? "", /Format gambar/);
  }
});
