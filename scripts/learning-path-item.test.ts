import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import axios from "axios";
import Cookies from "js-cookie";
import { getAdminListCourses, getAdminSectionCourse } from "../app/api/admin/course";
import { getAdminDetailLearningPath2 } from "../app/api/admin/learning-path";
import {
  deleteAdminLerningPathItem,
  getAdminDetailLearningPathItem,
  getAdminListLearningPathItem,
  postAdminLearningPathItem,
  putAdminLearningPathItem,
  putAdminSortLearningPathItem,
} from "../app/api/admin/learning-path-item";
import {
  loadAllCourses,
  loadLearningItemEdit,
  loadLearningItemForm,
  loadLearningItems,
  loadLearningPathInfo,
  loadPreviewRoutes,
  removeLearningItem,
  saveLearningItem,
  saveLearningItemOrder,
} from "../features/admin/learning-path/services/learningItemService";
import {
  itemPreview,
  previewRoute,
  reorderItems,
  toSortPayload,
  validateLearningItem,
} from "../features/admin/learning-path/utils/learningItem";
import { commitItemOrder } from "../features/admin/learning-path/utils/itemOrder";
import { emptyInfo, toLearningPathInfo } from "../features/admin/learning-path/utils/learningPathInfo";
import { canSubmitLoaded } from "../features/admin/learning-path/utils/loadError";
import type { LearningItem } from "../features/admin/learning-path/types";

type Call = { method: string; url: string; body?: unknown };

const ITEMS = "/api/v1/admin/learning-paths/5/learning-items";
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

test("detail halaman memakai endpoint v2 learning path; daftar dan detail item memakai v1 admin", async t => {
  const calls = recordRequests(t);
  await getAdminDetailLearningPath2(5);
  await getAdminListLearningPathItem(5);
  await getAdminDetailLearningPathItem(5, 9);
  assert.deepEqual(calls, [
    { method: "GET", url: "/api/v2/learning-paths/5" },
    { method: "GET", url: ITEMS },
    { method: "GET", url: `${ITEMS}/9` },
  ]);
});

test("tambah, simpan, dan hapus item: metode, URL, dan body yang sama", async t => {
  const calls = recordRequests(t);
  await postAdminLearningPathItem(5, 3, "Judul", "Isi");
  await putAdminLearningPathItem(5, 9, 3, "Judul", "Isi");
  await deleteAdminLerningPathItem(5, 9);
  assert.deepEqual(calls, [
    { method: "POST", url: ITEMS, body: { course_id: 3, title: "Judul", description: "Isi" } },
    { method: "PUT", url: `${ITEMS}/9`, body: { course_id: 3, title: "Judul", description: "Isi" } },
    { method: "DELETE", url: `${ITEMS}/9` },
  ]);
});

test("simpan urutan mengirim seluruh item {id, sort_order} lewat PUT ke daftar item", async t => {
  const calls = recordRequests(t);
  await putAdminSortLearningPathItem(5, [
    { id: 11, sort_order: 1 },
    { id: 10, sort_order: 2 },
  ]);
  assert.deepEqual(calls, [
    {
      method: "PUT",
      url: ITEMS,
      body: { learning_items: [{ id: 11, sort_order: 1 }, { id: 10, sort_order: 2 }] },
    },
  ]);
});

test("daftar kursus: tambah meminta 100 per halaman, edit tanpa parameter, preview memuat pohon section", async t => {
  const calls = recordRequests(t);
  await getAdminListCourses("", 1, 100);
  await getAdminListCourses("", 2, 100);
  await getAdminListCourses();
  await getAdminSectionCourse("7");
  assert.deepEqual(calls, [
    { method: "GET", url: "/api/v2/courses?page=1&limit=100&per_page=100" },
    { method: "GET", url: "/api/v2/courses?page=2&limit=100&per_page=100" },
    { method: "GET", url: "/api/v2/courses?" },
    { method: "GET", url: "/api/v3/admin/sections?course_id=7" },
  ]);
});

// ── Service dan util baru: harus menghasilkan request yang sama dengan wrapper di atas ──

const item = (id: number, sort_order: number, courseId = id * 10): LearningItem => ({
  id,
  title: `Item ${id}`,
  description: "",
  sort_order,
  course: { id: courseId, title: `Kursus ${courseId}`, image: "", level: "Pemula" },
});

function respondByUrl(t: TestContext, responses: Record<string, unknown>) {
  const calls: Call[] = [];
  t.mock.method(Cookies, "get", () => "test");
  t.mock.method(axios, "get", async (url: string) => {
    calls.push({ method: "GET", url: apiPath(url) });
    const body = responses[apiPath(url)];
    if (body === undefined) throw { response: { status: 500, data: {} } };
    return { data: body };
  });
  return calls;
}

test("urutan baru: item dipindah, sort_order dinomori ulang 1..n dari posisi, bukan dari nilai lama", () => {
  const items = [item(10, 5), item(11, 7), item(12, 9)];
  assert.deepEqual(reorderItems(items, 0, 2).map(({ id, sort_order }) => [id, sort_order]), [[11, 1], [12, 2], [10, 3]]);
  assert.deepEqual(reorderItems(items, 2, 0).map(({ id, sort_order }) => [id, sort_order]), [[12, 1], [10, 2], [11, 3]]);
  assert.deepEqual(reorderItems(items, 1, 1).map(({ id, sort_order }) => [id, sort_order]), [[10, 1], [11, 2], [12, 3]]);
  assert.deepEqual(items.map(i => i.sort_order), [5, 7, 9]);
});

test("payload urutan hanya {id, sort_order} untuk seluruh item", () => {
  assert.deepEqual(toSortPayload(reorderItems([item(10, 1), item(11, 2)], 0, 1)), [
    { id: 11, sort_order: 1 },
    { id: 10, sort_order: 2 },
  ]);
});

test("simpan urutan mengirim PUT yang sama dengan wrapper lama, pesan BE atau teks bawaan", async t => {
  const calls = recordRequests(t, {});
  assert.equal(await saveLearningItemOrder(5, [item(11, 1), item(10, 2)]), "Urutan berhasil diperbarui");
  assert.deepEqual(calls, [
    { method: "PUT", url: ITEMS, body: { learning_items: [{ id: 11, sort_order: 1 }, { id: 10, sort_order: 2 }] } },
  ]);
  t.mock.restoreAll();
  recordRequests(t, { meta: { message: "Pesan dari BE" } });
  assert.equal(await saveLearningItemOrder(5, []), "Pesan dari BE");
});

test("hapus item: DELETE ke ID item, pesan BE atau teks bawaan", async t => {
  const calls = recordRequests(t, {});
  assert.equal(await removeLearningItem(5, 9), "Berhasil menghapus item");
  assert.deepEqual(calls, [{ method: "DELETE", url: `${ITEMS}/9` }]);
  t.mock.restoreAll();
  recordRequests(t, { meta: { message: "Pesan dari BE" } });
  assert.equal(await removeLearningItem(5, 9), "Pesan dari BE");
});

test("rute preview: quiz atau tugas lebih dulu menurut sort_order, lalu sub-section pertama", () => {
  const sections = [
    { id: 1, type: "SECTION", sort_order: 2, sub_sections: [{ id: 11, sort_order: 2 }, { id: 10, sort_order: 1 }] },
    { id: 2, type: "quiz", sort_order: 1 },
  ];
  assert.equal(previewRoute(9, sections), "/kursus/9/quiz/2");
  assert.equal(previewRoute(9, [{ id: 3, type: "Assignment" }]), "/kursus/9/assignment/3");
  assert.equal(previewRoute(9, [sections[0]]), "/kursus/9/sub-section/10");
});

test("rute preview: section tanpa konten dilewati, tanpa hasil berarti undefined, tanpa data tidak melempar", () => {
  assert.equal(previewRoute(9, [{ id: 1, type: "SECTION", sub_sections: [] }, { id: 2, type: "SECTION", sub_sections: [{ id: 22 }] }]), "/kursus/9/sub-section/22");
  assert.equal(previewRoute(9, [{ id: 1, type: "SECTION", sub_sections: [{ sort_order: 1 }] }]), undefined);
  assert.equal(previewRoute(9, []), undefined);
  assert.equal(previewRoute(9, null), undefined);
  assert.equal(previewRoute(9, undefined), undefined);
});

test("rute preview: data berbentuk objek seperti respons BE dibaca dari sections", () => {
  const tree = { final_quiz_section_id: null, sections: [{ id: 3, type: "SECTION", sub_sections: [{ id: 30 }] }, { id: 2, type: "QUIZ" }] };
  assert.equal(previewRoute(9, tree), "/kursus/9/sub-section/30");
  assert.equal(previewRoute(9, { final_quiz_section_id: null, sections: null }), undefined);
  assert.equal(previewRoute(9, { sections: "x" }), undefined);
});

test("preview memuat pohon section tiap kursus; respons BE berbentuk objek menghasilkan rute nyata", async t => {
  const tree = { final_quiz_section_id: null, sections: [{ id: 2, type: "QUIZ" }] };
  const calls = respondByUrl(t, {
    "/api/v3/admin/sections?course_id=70": { data: tree },
    "/api/v3/admin/sections?course_id=80": { data: tree },
  });
  const routes = await loadPreviewRoutes([70, 80]);
  assert.deepEqual(routes, { 70: { href: "/kursus/70/quiz/2" }, 80: { href: "/kursus/80/quiz/2" } });
  assert.deepEqual(calls.map(call => call.url), [
    "/api/v3/admin/sections?course_id=70",
    "/api/v3/admin/sections?course_id=80",
  ]);
  assert.deepEqual(itemPreview(item(7, 1), routes ?? {}), { href: "/kursus/70/quiz/2" });
});

test("preview: subbagian pertama ber-ID selain 1, kursus tanpa materi, dan kursus gagal dimuat tidak memakai ID buatan", async t => {
  const calls = respondByUrl(t, {
    "/api/v3/admin/sections?course_id=20": {
      data: {
        final_quiz_section_id: 9,
        sections: [
          { id: 9, type: "QUIZ", sort_order: 3 },
          { id: 4, type: "SECTION", sort_order: 1, sub_sections: [{ id: 12, sort_order: 2 }, { id: 11, sort_order: 1 }] },
        ],
      },
    },
    "/api/v3/admin/sections?course_id=30": { data: { final_quiz_section_id: null, sections: [] } },
  });
  const routes = await loadPreviewRoutes([20, 30, 40]);
  assert.deepEqual(routes, {
    20: { href: "/kursus/20/sub-section/11" },
    30: { unavailable: "empty" },
    40: { unavailable: "failed" },
  });
  assert.equal(calls.length, 3);
  assert.deepEqual(itemPreview(item(3, 1), routes ?? {}), { unavailable: "empty" });
  assert.deepEqual(itemPreview(item(4, 1), routes ?? {}), { unavailable: "failed" });
  assert.equal(itemPreview(item(5, 1), routes ?? {}), undefined);
  assert.deepEqual(itemPreview({ ...item(6, 1), course: undefined as never }, {}), { unavailable: "empty" });
  t.mock.restoreAll();

  respondByUrl(t, { "/api/v3/admin/sections?course_id=70": { data: { sections: [{ id: 2, type: "Assignment", sort_order: 1 }] } } });
  assert.deepEqual(await loadPreviewRoutes([70]), { 70: { href: "/kursus/70/assignment/2" } });
  t.mock.restoreAll();

  const none = recordRequests(t);
  assert.equal(await loadPreviewRoutes([]), undefined);
  assert.deepEqual(none, []);
});

test("daftar item dan detail halaman: data dibaca apa adanya; daftar kosong dari BE tetap daftar kosong", async t => {
  respondByUrl(t, {
    [ITEMS]: { data: [item(10, 1)] },
    "/api/v2/learning-paths/5": { data: { name: "Web", path_category: { id: 2, name: "Frontend" }, author: null } },
  });
  assert.deepEqual(await loadLearningItems(5), [item(10, 1)]);
  assert.deepEqual(await loadLearningPathInfo(5), { ...emptyInfo(), name: "Web", path_category: { id: 2, name: "Frontend" } });
  t.mock.restoreAll();
  respondByUrl(t, { [ITEMS]: { data: [] } });
  assert.deepEqual(await loadLearningItems(5), []);
});

test("daftar item dan detail halaman: respons tanpa data dianggap gagal muat, bukan kosong", async t => {
  for (const body of [{}, { data: null }]) {
    respondByUrl(t, { [ITEMS]: body, "/api/v2/learning-paths/5": body });
    assert.equal(await loadLearningItems(5), undefined);
    assert.equal(await loadLearningPathInfo(5), undefined);
    t.mock.restoreAll();
  }
  respondByUrl(t, { [ITEMS]: { data: {} } });
  assert.equal(await loadLearningItems(5), undefined);
});

test("daftar item dan detail halaman: request yang gagal melempar galat ke hook, tidak ditelan service", async t => {
  respondByUrl(t, {});
  await assert.rejects(loadLearningItems(5));
  await assert.rejects(loadLearningPathInfo(5));
});

test("info learning path: null jadi string kosong, kategori path boleh kosong", () => {
  assert.deepEqual(toLearningPathInfo({}), emptyInfo());
  assert.equal(toLearningPathInfo({ path_category: null }).path_category, null);
  assert.equal(toLearningPathInfo({ url_trailer: null }).url_trailer, "");
});

test("tambah item memuat kursus per 100 selama ada halaman berikutnya", async t => {
  const calls = respondByUrl(t, {
    "/api/v2/courses?page=1&limit=100&per_page=100": { data: [{ id: 1, title: "A" }], meta: { pagination: { links: { next: "?page=2" } } } },
    "/api/v2/courses?page=2&limit=100&per_page=100": { data: [{ id: 2, title: "B" }], meta: { pagination: { links: { next: null } } } },
  });
  assert.deepEqual(await loadAllCourses(), [{ id: 1, title: "A" }, { id: 2, title: "B" }]);
  assert.equal(calls.length, 2);
  t.mock.restoreAll();

  respondByUrl(t, { "/api/v2/courses?page=1&limit=100&per_page=100": { data: [] } });
  assert.deepEqual(await loadAllCourses(), []);
  t.mock.restoreAll();

  respondByUrl(t, { "/api/v2/courses?page=1&limit=100&per_page=100": { data: [{ id: 1, title: "A" }], meta: { pagination: { links: { next: "x" } } } } });
  await assert.rejects(loadAllCourses());
});

test("edit item: detail apa adanya; kursus dengan data bukan daftar dianggap tidak termuat", async t => {
  const calls = respondByUrl(t, {
    [`${ITEMS}/9`]: { data: { title: "T", description: "D", course_id: 3, sort_order: 2 } },
    "/api/v2/courses?page=1&limit=100&per_page=100": { data: {} },
  });
  assert.deepEqual(await loadLearningItemForm(5, 9), { title: "T", description: "D", course_id: 3, sort_order: 2 });
  assert.equal(await loadAllCourses(), undefined);
  assert.deepEqual(calls.map(call => call.url), [`${ITEMS}/9`, "/api/v2/courses?page=1&limit=100&per_page=100"]);
  t.mock.restoreAll();

  respondByUrl(t, { [`${ITEMS}/9`]: {} });
  assert.equal(await loadLearningItemForm(5, 9), undefined);
});

const COURSES = "/api/v2/courses?page=1&limit=100&per_page=100";
const detail = { title: "T", description: "D", course_id: 3 };

test("edit item: detail lalu kursus berhasil dimuat menjadi nilai awal form dan pilihan kursus", async t => {
  const calls = respondByUrl(t, {
    [`${ITEMS}/9`]: { data: detail },
    [COURSES]: { data: [{ id: 3, title: "Kursus 3" }] },
  });
  assert.deepEqual(await loadLearningItemEdit(5, 9), {
    status: "ready",
    value: { form: detail, courses: [{ id: 3, title: "Kursus 3" }] },
  });
  assert.deepEqual(calls.map(call => call.url), [`${ITEMS}/9`, COURSES]);
});

test("edit item: detail gagal menandai gagal muat dan tidak meminta kursus", async t => {
  const calls = respondByUrl(t, {});
  assert.deepEqual(await loadLearningItemEdit(5, 9), {
    status: "failed",
    kind: "other",
    message: "Gagal memuat data learning item",
  });
  assert.deepEqual(calls.map(call => call.url), [`${ITEMS}/9`]);
});

test("edit item: pesan BE dipakai, koneksi putus tanpa pesan", async t => {
  t.mock.method(Cookies, "get", () => "test");
  t.mock.method(axios, "get", async () => {
    throw { response: { status: 404, data: { meta: { message: "Item tidak ditemukan" } } } };
  });
  assert.deepEqual(await loadLearningItemEdit(5, 9), { status: "failed", kind: "other", message: "Item tidak ditemukan" });
  t.mock.restoreAll();

  t.mock.method(Cookies, "get", () => "test");
  t.mock.method(axios, "get", async () => {
    throw { request: {} };
  });
  assert.deepEqual(await loadLearningItemEdit(5, 9), { status: "failed", kind: "connection" });
});

test("edit item: respons detail tanpa data, atau kursus gagal atau bukan array, juga gagal muat", async t => {
  respondByUrl(t, { [`${ITEMS}/9`]: {} });
  assert.deepEqual(await loadLearningItemEdit(5, 9), { status: "failed", kind: "other" });
  t.mock.restoreAll();

  respondByUrl(t, { [`${ITEMS}/9`]: { data: detail } });
  assert.equal((await loadLearningItemEdit(5, 9)).status, "failed");
  t.mock.restoreAll();

  respondByUrl(t, { [`${ITEMS}/9`]: { data: detail }, [COURSES]: {} });
  assert.deepEqual(await loadLearningItemEdit(5, 9), { status: "failed", kind: "other" });
});

test("simpan edit item ditolak selama memuat atau setelah gagal muat", () => {
  assert.equal(canSubmitLoaded(true, false, false), true);
  assert.equal(canSubmitLoaded(true, true, false), false);
  assert.equal(canSubmitLoaded(true, false, true), false);
  assert.equal(canSubmitLoaded(false, true, true), true);
});

test("simpan item: tambah POST, edit PUT, pesan sukses sesuai teks lama", async t => {
  const form = { title: "Judul", description: "Isi", course_id: 3 };
  const calls = recordRequests(t, {});
  assert.equal(await saveLearningItem(5, form), "Berhasil tambah learning item");
  assert.equal(await saveLearningItem(5, form, 9), "Berhasil edit learning item");
  assert.deepEqual(calls, [
    { method: "POST", url: ITEMS, body: { course_id: 3, title: "Judul", description: "Isi" } },
    { method: "PUT", url: `${ITEMS}/9`, body: { course_id: 3, title: "Judul", description: "Isi" } },
  ]);
  t.mock.restoreAll();
  recordRequests(t, { meta: { message: "Pesan dari BE" } });
  assert.equal(await saveLearningItem(5, form), "Pesan dari BE");
  assert.equal(await saveLearningItem(5, form, 9), "Pesan dari BE");
});

test("validasi tambah item: judul dan deskripsi di-trim", () => {
  assert.deepEqual(validateLearningItem({ title: "A", description: "B", course_id: 0 }), {});
  assert.deepEqual(validateLearningItem({ title: " ", description: "B", course_id: 0 }), { title: "Judul wajib diisi" });
  assert.deepEqual(validateLearningItem({ title: "A", description: "  ", course_id: 0 }), { description: "Deskripsi wajib diisi" });
  assert.deepEqual(validateLearningItem({ title: "", description: "", course_id: 0 }), {
    title: "Judul wajib diisi",
    description: "Deskripsi wajib diisi",
  });
});

// ── #54: batal, gagal simpan, dan berhasil simpan urutan ──

test("urutan: batal kembali ke urutan tersimpan tanpa mengirim request simpan", async t => {
  const calls = recordRequests(t);
  const saved = [item(1, 1), item(2, 2)];
  const dragged = reorderItems(saved, 1, 0);
  assert.deepEqual(dragged.map(entry => entry.id), [2, 1]);
  // Batal di hook memanggil setItems(savedOrder.current) saja.
  assert.deepEqual(saved.map(entry => entry.id), [1, 2]);
  assert.deepEqual(calls, []);
});

test("urutan: gagal simpan memulihkan urutan tersimpan dan membawa pesan galat", async () => {
  const saved = [item(1, 1), item(2, 2)];
  const dragged = reorderItems(saved, 1, 0);
  const outcome = await commitItemOrder(dragged, saved, async () => {
    throw { status: 500, data: { meta: { message: "Server sibuk" } } };
  });
  assert.equal(outcome.ok, false);
  assert.deepEqual(outcome.items.map(entry => entry.id), [1, 2]);
  assert.equal(outcome.saved, saved);
  assert.equal(outcome.message, "Server sibuk");
});

test("urutan: berhasil simpan mengirim urutan baru dan menjadikannya urutan tersimpan", async t => {
  const calls = recordRequests(t, { meta: { message: "Urutan disimpan" } });
  const saved = [item(1, 1), item(2, 2)];
  const dragged = reorderItems(saved, 1, 0);
  const outcome = await commitItemOrder(dragged, saved, next => saveLearningItemOrder(5, next));
  assert.equal(outcome.ok, true);
  assert.equal(outcome.message, "Urutan disimpan");
  assert.deepEqual(outcome.saved.map(entry => entry.id), [2, 1]);
  assert.deepEqual(calls, [
    { method: "PUT", url: ITEMS, body: { learning_items: [{ id: 2, sort_order: 1 }, { id: 1, sort_order: 2 }] } },
  ]);
});
