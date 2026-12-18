import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import axios from "axios";
import Cookies from "js-cookie";
import {
  deleteAdminLerningPath,
  getAdminDetailLearningPath,
  getAdminListLearningPath,
  getAdminListLearningPathByStatus,
  permanentDeleteLearningPath,
  postAdminLearningPath,
  putAdminLearningPath,
  restoreAdminLearningPath,
} from "../app/api/admin/learning-path";
import { getAllPathCategories, getDropdownPathCategories } from "../app/api/pathCategory";
import {
  archiveLearningPath,
  loadCategoryOptions,
  loadFormCategoryOptions,
  loadLearningPathForm,
  loadLearningPaths,
  removeLearningPath,
  restoreLearningPath,
  saveLearningPath,
} from "../features/admin/learning-path/services/learningPathService";
import { emptyForm, toFormValues } from "../features/admin/learning-path/utils/learningPathForm";
import {
  badgeCategoryName,
  canListLearningPaths,
  isUnprocessable,
  toCategoryPills,
} from "../features/admin/learning-path/utils/learningPathList";
import { createLatestGate, runLatest } from "../features/admin/learning-path/utils/latestRequest";
import { canSubmitLoaded, loadErrorKind } from "../features/admin/learning-path/utils/loadError";

type Call = { method: string; url: string; body?: unknown };

const LP = "/api/v1/admin/learning-paths";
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

test("daftar aktif mengirim search, page, limit, per_page dan filter kategori bila ada", async t => {
  const calls = recordRequests(t);
  await getAdminListLearningPath("", 1, 8, null);
  await getAdminListLearningPath("web", 2, 12, 5);
  assert.deepEqual(calls, [
    { method: "GET", url: `${LP}?search=&page=1&limit=8&per_page=8` },
    { method: "GET", url: `${LP}?search=web&page=2&limit=12&per_page=12&path_category_id=5` },
  ]);
});

test("daftar diarsipkan menambah status=archived sebelum filter kategori", async t => {
  const calls = recordRequests(t);
  await getAdminListLearningPathByStatus("", 1, 8, "archived", null);
  await getAdminListLearningPathByStatus("web", 3, 20, "archived", 5);
  assert.deepEqual(calls, [
    { method: "GET", url: `${LP}?search=&page=1&limit=8&per_page=8&status=archived` },
    { method: "GET", url: `${LP}?search=web&page=3&limit=20&per_page=20&status=archived&path_category_id=5` },
  ]);
});

test("pencarian dikirim apa adanya tanpa di-encode (perilaku lama, dicatat sebagai bug)", async t => {
  const calls = recordRequests(t);
  await getAdminListLearningPath("C++ & UI", 1, 8, null);
  assert.deepEqual(calls, [{ method: "GET", url: `${LP}?search=C++ & UI&page=1&limit=8&per_page=8` }]);
});

test("kategori untuk pill: daftar 100 per halaman, cadangan lewat dropdown", async t => {
  const calls = recordRequests(t);
  await getAllPathCategories(1, "", 100);
  await getDropdownPathCategories();
  assert.deepEqual(calls, [
    { method: "GET", url: "/api/v3/admin/path-categories?page=1&per_page=100" },
    { method: "GET", url: "/api/v1/admin/dropdown/path-categories" },
  ]);
});

test("arsipkan, pulihkan, dan hapus permanen memakai metode, URL, dan body yang sama", async t => {
  const calls = recordRequests(t);
  await deleteAdminLerningPath(7);
  await restoreAdminLearningPath(7);
  await permanentDeleteLearningPath(7);
  assert.deepEqual(calls, [
    { method: "DELETE", url: `${LP}/7` },
    { method: "POST", url: `${LP}/7/restore`, body: {} },
    { method: "DELETE", url: "/api/v1/superadmin/learning-paths/7/destroy" },
  ]);
});

test("tambah: field opsional kosong dikirim null, type_path null, kategori boleh kosong", async t => {
  const calls = recordRequests(t);
  await postAdminLearningPath("Web", "", "https://img/a.png", null, null, null, null, null, null, null);
  assert.deepEqual(calls, [
    {
      method: "POST",
      url: LP,
      body: {
        name: "Web",
        description: "",
        image: "https://img/a.png",
        type_path: null,
        short_description: null,
        background_image: null,
        author: null,
        url_trailer: null,
        category: null,
        path_category_id: null,
      },
    },
  ]);
});

test("detail dan simpan edit memakai ID di URL dan mempertahankan type_path", async t => {
  const calls = recordRequests(t);
  await getAdminDetailLearningPath(7);
  await putAdminLearningPath(7, "Web", "Isi", "https://img/a.png", "regular", "Ringkas", "https://img/b.png", "Nafi", "https://yt/x", "Frontend", 3);
  assert.deepEqual(calls, [
    { method: "GET", url: `${LP}/7` },
    {
      method: "PUT",
      url: `${LP}/7`,
      body: {
        name: "Web",
        description: "Isi",
        image: "https://img/a.png",
        type_path: "regular",
        short_description: "Ringkas",
        background_image: "https://img/b.png",
        author: "Nafi",
        url_trailer: "https://yt/x",
        category: "Frontend",
        path_category_id: 3,
      },
    },
  ]);
});

// ── Service dan util baru: harus menghasilkan request yang sama dengan wrapper di atas ──

const ARCHIVED = "&status=archived";
const query = { search: "", page: 1, pageSize: 8, tab: "active", categoryId: null } as const;

test("service daftar mengirim request yang sama dengan wrapper lama", async t => {
  const calls = recordRequests(t);
  await loadLearningPaths(query, "admin");
  await loadLearningPaths({ ...query, search: "web", page: 2, pageSize: 12, categoryId: 5 }, "superadmin");
  await loadLearningPaths({ ...query, tab: "archived" }, "admin");
  await loadLearningPaths({ ...query, tab: "archived", search: "C++ & UI #1%", categoryId: 5 }, "superadmin");
  assert.deepEqual(calls, [
    { method: "GET", url: `${LP}?search=&page=1&limit=8&per_page=8` },
    { method: "GET", url: `${LP}?search=web&page=2&limit=12&per_page=12&path_category_id=5` },
    { method: "GET", url: `${LP}?search=&page=1&limit=8&per_page=8${ARCHIVED}` },
    { method: "GET", url: `${LP}?search=C%2B%2B%20%26%20UI%20%231%25&page=1&limit=8&per_page=8${ARCHIVED}&path_category_id=5` },
  ]);
});

test("daftar hanya dimuat untuk admin dan superadmin; peran lain tidak mengirim request", async t => {
  const calls = recordRequests(t);
  for (const role of ["lecture", "assistant", "student", "", undefined]) {
    assert.equal(await loadLearningPaths(query, role), undefined);
  }
  assert.deepEqual(calls, []);
  assert.deepEqual([canListLearningPaths("admin"), canListLearningPaths("superadmin"), canListLearningPaths("dosen")], [true, true, false]);
});

type Step = { body: unknown } | { fail: true };

function scriptGets(t: TestContext, steps: Step[]) {
  const calls: Call[] = [];
  let index = 0;
  t.mock.method(Cookies, "get", () => "test");
  t.mock.method(axios, "get", async (url: string) => {
    calls.push({ method: "GET", url: apiPath(url) });
    const step = steps[index++];
    if ("fail" in step) throw { response: { status: 500, data: {} } };
    return { data: step.body };
  });
  return calls;
}

const CATEGORIES = "/api/v3/admin/path-categories?page=1&per_page=100";
const DROPDOWN = "/api/v1/admin/dropdown/path-categories";
const rows = [{ id: 1, name: "Web" }];

test("kategori pill: daftar master dipakai bila berupa array, dropdown tidak dipanggil", async t => {
  const calls = scriptGets(t, [{ body: { data: rows } }]);
  assert.deepEqual(await loadCategoryOptions(), rows);
  assert.deepEqual(calls.map(call => call.url), [CATEGORIES]);
});

test("kategori pill: respons bukan array atau gagal jatuh ke dropdown", async t => {
  let calls = scriptGets(t, [{ body: { data: {} } }, { body: { data: rows } }]);
  assert.deepEqual(await loadCategoryOptions(), rows);
  assert.deepEqual(calls.map(call => call.url), [CATEGORIES, DROPDOWN]);
  t.mock.restoreAll();

  calls = scriptGets(t, [{ fail: true }, { body: { data: rows } }]);
  assert.deepEqual(await loadCategoryOptions(), rows);
  assert.deepEqual(calls.map(call => call.url), [CATEGORIES, DROPDOWN]);
  t.mock.restoreAll();

  calls = scriptGets(t, [{ fail: true }, { fail: true }]);
  assert.equal(await loadCategoryOptions(), undefined);
  assert.deepEqual(calls.map(call => call.url), [CATEGORIES, DROPDOWN]);
});

test("kategori pill: dropdown yang gagal setelah respons bukan array dicoba sekali lagi (perilaku lama)", async t => {
  const calls = scriptGets(t, [{ body: {} }, { fail: true }, { fail: true }]);
  assert.equal(await loadCategoryOptions(), undefined);
  assert.deepEqual(calls.map(call => call.url), [CATEGORIES, DROPDOWN, DROPDOWN]);
});

test("kategori form memakai dropdown, gagal atau tanpa data berarti kosong", async t => {
  let calls = scriptGets(t, [{ body: { data: rows } }]);
  assert.deepEqual(await loadFormCategoryOptions(), rows);
  assert.deepEqual(calls.map(call => call.url), [DROPDOWN]);
  t.mock.restoreAll();

  scriptGets(t, [{ fail: true }]);
  assert.equal(await loadFormCategoryOptions(), undefined);
  t.mock.restoreAll();

  scriptGets(t, [{ body: {} }]);
  assert.equal(await loadFormCategoryOptions(), undefined);
});

test("arsipkan, pulihkan, hapus permanen: request sama, pesan dari BE atau teks bawaan", async t => {
  const calls = recordRequests(t, {});
  assert.equal(await archiveLearningPath(7, "Web"), "Berhasil mengarsipkan alur pembelajaran Web");
  assert.equal(await restoreLearningPath(7, "Web"), "Berhasil memulihkan alur pembelajaran Web");
  assert.equal(await removeLearningPath(7, "Web"), "Berhasil menghapus permanen alur pembelajaran Web");
  assert.deepEqual(calls, [
    { method: "DELETE", url: `${LP}/7` },
    { method: "POST", url: `${LP}/7/restore`, body: {} },
    { method: "DELETE", url: "/api/v1/superadmin/learning-paths/7/destroy" },
  ]);
  t.mock.restoreAll();

  recordRequests(t, { meta: { message: "Pesan dari BE" } });
  assert.equal(await archiveLearningPath(7, "Web"), "Pesan dari BE");
  assert.equal(await restoreLearningPath(7, "Web"), "Pesan dari BE");
  assert.equal(await removeLearningPath(7, "Web"), "Pesan dari BE");
});

const filled = {
  name: "Web",
  description: "Isi",
  image: "https://img/a.png",
  short_description: "Ringkas",
  background_image: "https://img/b.png",
  author: "Nafi",
  url_trailer: "https://yt/x",
  category: "Frontend",
  type_path: "regular",
  path_category_id: 3,
};

test("tambah: form kosong mengirim string kosong sebagai null dan type_path null", async t => {
  const calls = recordRequests(t, {});
  const message = await saveLearningPath({ ...emptyForm(), name: "Web", image: "https://img/a.png" });
  assert.equal(message, "Berhasil tambah learning path");
  assert.deepEqual(calls, [
    {
      method: "POST",
      url: LP,
      body: {
        name: "Web",
        description: "",
        image: "https://img/a.png",
        type_path: null,
        short_description: null,
        background_image: null,
        author: null,
        url_trailer: null,
        category: null,
        path_category_id: null,
      },
    },
  ]);
});

test("simpan edit: PUT ke ID di URL, type_path dipertahankan, pesan sukses edit", async t => {
  const calls = recordRequests(t, {});
  assert.equal(await saveLearningPath(filled, 7), "Berhasil edit learning path");
  assert.deepEqual(calls, [
    {
      method: "PUT",
      url: `${LP}/7`,
      body: {
        name: "Web",
        description: "Isi",
        image: "https://img/a.png",
        type_path: "regular",
        short_description: "Ringkas",
        background_image: "https://img/b.png",
        author: "Nafi",
        url_trailer: "https://yt/x",
        category: "Frontend",
        path_category_id: 3,
      },
    },
  ]);
  t.mock.restoreAll();

  recordRequests(t, { meta: { message: "Pesan dari BE" } });
  assert.equal(await saveLearningPath(filled), "Pesan dari BE");
});

test("edit: detail dimuat jadi nilai awal form", async t => {
  const calls = recordRequests(t, { data: { ...filled, path_category: { id: 3, name: "Web" } } });
  assert.deepEqual(await loadLearningPathForm(7), { status: "ready", value: filled });
  assert.deepEqual(calls, [{ method: "GET", url: `${LP}/7` }]);
});

function failGet(t: TestContext, error: unknown) {
  t.mock.method(Cookies, "get", () => "test");
  t.mock.method(axios, "get", async () => {
    throw error;
  });
}

test("edit: request detail gagal menandai gagal muat, bukan form kosong", async t => {
  failGet(t, { response: { status: 404, data: { meta: { message: "Learning path tidak ditemukan" } } } });
  assert.deepEqual(await loadLearningPathForm(7), {
    status: "failed",
    kind: "other",
    message: "Learning path tidak ditemukan",
  });
  t.mock.restoreAll();

  failGet(t, { response: { status: 500, data: {} } });
  assert.deepEqual(await loadLearningPathForm(7), {
    status: "failed",
    kind: "other",
    message: "Gagal memuat detail learning path",
  });
  t.mock.restoreAll();

  failGet(t, { request: {} });
  assert.deepEqual(await loadLearningPathForm(7), { status: "failed", kind: "connection" });
});

test("edit: respons tanpa data juga gagal muat, tanpa pesan galat", async t => {
  recordRequests(t, {});
  assert.deepEqual(await loadLearningPathForm(7), { status: "failed", kind: "other" });
  t.mock.restoreAll();

  recordRequests(t, { data: null });
  assert.deepEqual(await loadLearningPathForm(7), { status: "failed", kind: "other" });
});

test("daftar: respons tanpa array data dianggap gagal muat, bukan daftar kosong", async t => {
  recordRequests(t, { data: [] });
  assert.deepEqual(await loadLearningPaths(query, "admin"), { data: [] });
  t.mock.restoreAll();

  for (const body of [{}, { data: null }, { data: {} }, { meta: {} }]) {
    recordRequests(t, body);
    assert.equal(await loadLearningPaths(query, "admin"), undefined);
    t.mock.restoreAll();
  }
});

test("daftar: request yang gagal melempar galat ke hook, tidak ditelan service", async t => {
  failGet(t, { response: { status: 500, data: {} } });
  await assert.rejects(loadLearningPaths(query, "admin"));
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
  assert.equal(canSubmitLoaded(true, false, false), true);
  assert.equal(canSubmitLoaded(true, true, false), false);
  assert.equal(canSubmitLoaded(true, false, true), false);
  assert.equal(canSubmitLoaded(true, true, true), false);
  assert.equal(canSubmitLoaded(false, false, false), true);
});

test("nilai form edit: null jadi string kosong, kategori dari path_category lalu path_category_id", () => {
  assert.deepEqual(toFormValues({}), emptyForm());
  assert.equal(toFormValues({ path_category: { id: 3, name: "Web" }, path_category_id: 9 }).path_category_id, 3);
  assert.equal(toFormValues({ path_category_id: 9 }).path_category_id, 9);
  assert.equal(toFormValues({ path_category: null, path_category_id: null }).path_category_id, null);
  assert.equal(toFormValues({ short_description: null, author: null }).short_description, "");
});

test("pill kategori: Semua di depan, nama kosong dan Lainnya disaring, nama di-trim", () => {
  const options = [
    { id: 1, name: " Web " },
    { id: 2, name: "Lainnya" },
    { id: 3, name: "  lainnya " },
    { id: 4, name: "   " },
    { id: 5, name: "Mobile" },
  ];
  assert.deepEqual(toCategoryPills(options), [
    { id: null, name: "Semua" },
    { id: 1, name: "Web" },
    { id: 5, name: "Mobile" },
  ]);
  assert.deepEqual(toCategoryPills([]), [{ id: null, name: "Semua" }]);
});

test("badge kategori kartu: tanpa nama atau Lainnya tidak ditampilkan", () => {
  assert.equal(badgeCategoryName({ name: " Web " }), "Web");
  assert.equal(badgeCategoryName({ name: "LAINNYA" }), null);
  assert.equal(badgeCategoryName({ name: "" }), null);
  assert.equal(badgeCategoryName(null), null);
  assert.equal(badgeCategoryName(undefined), null);
});

test("cabang 422 mengenali galat {status} dari request.ts dan galat axios mentah", () => {
  assert.equal(isUnprocessable({ response: { status: 422 } }), true);
  assert.equal(isUnprocessable({ status: 422, data: {}, body: {} }), true);
  assert.equal(isUnprocessable({ status: 500, data: {}, body: {} }), false);
  assert.equal(isUnprocessable(null), false);
  assert.equal(isUnprocessable(new Error("x")), false);
});

// ── #53: hanya permintaan terbaru yang boleh mengubah daftar ──

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function track() {
  const events: string[] = [];
  return {
    events,
    handlers: (name: string) => ({
      onData: (value: string) => events.push(`${name}:data:${value}`),
      onError: () => events.push(`${name}:error`),
      onSettled: () => events.push(`${name}:settled`),
    }),
  };
}

test("respons lama yang datang belakangan tidak menimpa hasil pencarian terbaru", async () => {
  const gate = createLatestGate();
  const { events, handlers } = track();
  const awal = deferred<string>();
  const cari = deferred<string>();
  const runAwal = runLatest(gate, () => awal.promise, handlers("awal"));
  const runCari = runLatest(gate, () => cari.promise, handlers("cari"));
  cari.resolve("0 hasil");
  await runCari;
  awal.resolve("6 hasil");
  await runAwal;
  assert.deepEqual(events, ["cari:data:0 hasil", "cari:settled"]);
});

test("permintaan lama yang gagal setelah permintaan terbaru berhasil tidak memunculkan galat", async () => {
  const gate = createLatestGate();
  const { events, handlers } = track();
  const lama = deferred<string>();
  const baru = deferred<string>();
  const runLama = runLatest(gate, () => lama.promise, handlers("lama"));
  const runBaru = runLatest(gate, () => baru.promise, handlers("baru"));
  baru.resolve("tab arsip");
  await runBaru;
  lama.reject({ request: {} });
  await runLama;
  assert.deepEqual(events, ["baru:data:tab arsip", "baru:settled"]);
});

test("permintaan terbaru yang gagal tetap menampilkan galat dan mengakhiri memuat", async () => {
  const gate = createLatestGate();
  const { events, handlers } = track();
  await runLatest(gate, async () => {
    throw new Error("x");
  }, handlers("satu"));
  assert.deepEqual(events, ["satu:error", "satu:settled"]);
});
