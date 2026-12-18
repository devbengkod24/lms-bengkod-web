import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import axios from "axios";
import Cookies from "js-cookie";
import {
  contentEditorUrl,
  createContent,
  createSection,
  createSubSection,
  findSectionOfSubSection,
  inList,
  inMap,
  isLeafType,
  loadSectionTree,
  mapApiToSections,
  mapApiToSubSections,
  moveAndRenumber,
  publishSection,
  readSectionRoute,
  realContentId,
  realSubSectionId,
  removeContent,
  removeSection,
  removeSubSection,
  renameSection,
  reorderContent,
  reorderSections,
  reorderSubSections,
  saveRealContentId,
  saveRealSubSectionId,
  saveSectionType,
  sectionEditorUrl,
  subSectionEditorUrl,
  toApiContentType,
  toApiSectionType,
  toOrderPayload,
  type ApiSection,
  type ContentItem,
  type Section,
  type SubSection,
} from "../features/admin/course-section";

type Call = { method: string; url: string; body?: unknown };
const apiPath = (url: string) => url.slice(url.indexOf("/api/"));

function respond(t: TestContext, responses: Record<string, unknown>) {
  const calls: Call[] = [];
  t.mock.method(Cookies, "get", () => "test");
  const handle = (method: string) => async (url: string, body?: unknown) => {
    calls.push(method === "GET" || method === "DELETE" ? { method, url: apiPath(url) } : { method, url: apiPath(url), body });
    const reply = responses[`${method} ${apiPath(url)}`];
    if (reply === undefined) throw { response: { status: 404, data: {} } };
    return { data: reply };
  };
  for (const method of ["get", "post", "put", "patch", "delete"] as const) t.mock.method(axios, method, handle(method.toUpperCase()));
  return calls;
}

const apiTree: ApiSection[] = [
  {
    id: 1, title: "Pengenalan", type: "SECTION", is_published: true, sort_order: 1,
    sub_sections: [{ id: 11, title: "Dasar", type: "ARTICLE", sort_order: 1, sub_sub_sections: [{ id: 111, title: "Halo", type: "ARTICLE", sort_order: 1 }] }],
  },
  { id: 2, title: "Kuis Akhir", type: "QUIZ", is_published: false, sub_sections: [] },
];

const item = (id: number, sort_order = 1): ContentItem => ({ id, title: `I${id}`, type: "ARTICLE", sort_order });
const sub = (id: number, items: ContentItem[] = [], category: SubSection["category"] = "ARTICLE"): SubSection => ({ id, name: `S${id}`, category, sort_order: 1, subSections: [], items });
const section = (id: number, subs: SubSection[] = [], type: Section["type"] = "SECTION"): Section => ({ id, name: `Sec ${id}`, type, sort_order: id, is_published: true, subSections: subs });

// ── Pemetaan respons ──

test("pemetaan respons BE ke daftar section dan peta sub-section", () => {
  const sections = mapApiToSections(apiTree);
  assert.deepEqual(sections[0], {
    id: 1, name: "Pengenalan", type: "SECTION", sort_order: 1, is_published: true,
    subSections: [{ id: 11, name: "Dasar", category: "ARTICLE", sort_order: 1, subSections: [], items: [{ id: 111, title: "Halo", type: "ARTICLE", sort_order: 1 }] }],
  });
  assert.equal(sections[1].sort_order, 0);
  assert.equal(sections[1].is_published, false);
  assert.deepEqual(mapApiToSubSections(apiTree), { 1: sections[0].subSections, 2: [] });
});

test("tipe daun dan tipe API section/konten sama dengan cabang lama", () => {
  for (const leaf of ["quiz", "QUIZ", "tugas", "Assignment"]) assert.equal(isLeafType(leaf), true);
  for (const other of ["article", "SECTION", null, undefined, ""]) assert.equal(isLeafType(other), false);
  assert.deepEqual(["article", "tugas", "quiz", "SECTION"].map((c) => toApiSectionType(c as never)), ["SECTION", "ASSIGNMENT", "QUIZ", "SECTION"]);
  assert.deepEqual(["article", "tugas", "quiz", "QUIZ"].map((c) => toApiContentType(c as never)), ["ARTICLE", "ASSIGNMENT", "QUIZ", "ARTICLE"]);
});

// ── Pembaruan pohon ──

test("pindah urutan menomori ulang 1..n; payload urutan dari posisi", () => {
  const moved = moveAndRenumber([item(1, 5), item(2, 9), item(3, 1)], 2, 0);
  assert.deepEqual(moved.map(({ id, sort_order }) => [id, sort_order]), [[3, 1], [1, 2], [2, 3]]);
  assert.deepEqual(toOrderPayload(moved), [{ id: 3, sort_order: 1 }, { id: 1, sort_order: 2 }, { id: 2, sort_order: 3 }]);
});

test("tambah konten, ganti ID sementara, lalu hapus: peta dan daftar tetap sama isinya", () => {
  const map = { 1: [sub(11, [item(111)], null)], 2: [sub(21)] };
  const list = [section(1, map[1]), section(2, map[2])];
  const temp = item(1700000000000);
  const addedMap = inMap.addItem(map, 11, temp, "article");
  const addedList = inList.addItem(list, 11, temp, "article");
  assert.deepEqual(addedMap[1][0].items.map((i) => i.id), [111, temp.id]);
  assert.equal(addedMap[1][0].category, "article");
  assert.deepEqual(addedList[0].subSections, addedMap[1]);

  const realMap = inMap.replaceItemId(addedMap, 11, temp, 555);
  const realList = inList.replaceItemId(addedList, 11, temp, 555);
  assert.deepEqual(realMap[1][0].items.map((i) => i.id), [111, 555]);
  assert.deepEqual(realList[0].subSections, realMap[1]);

  assert.deepEqual(inMap.removeItem(realMap, 11, 555)[1][0].items.map((i) => i.id), [111]);
  assert.deepEqual(inList.removeItem(realList, 11, 555)[0].subSections[0].items.map((i) => i.id), [111]);
});

test("kategori sub-section lama tidak ditimpa saat menambah konten", () => {
  const map = { 1: [sub(11, [], "quiz")] };
  assert.equal(inMap.addItem(map, 11, item(1), "article")[1][0].category, "quiz");
});

test("tambah sub-section, ganti ID sementara, lalu batalkan", () => {
  const map = { 1: [sub(11)] };
  const list = [section(1, map[1]), section(2)];
  const temp = sub(1700000000001);
  const addedMap = inMap.addSubSection(map, 1, temp);
  const addedList = inList.addSubSection(list, 1, temp);
  assert.deepEqual(addedMap[1].map((s) => s.id), [11, temp.id]);
  assert.deepEqual(addedList[0].subSections.map((s) => s.id), [11, temp.id]);
  assert.deepEqual(inMap.addSubSection({}, 3, temp), { 3: [temp] });

  const realMap = inMap.replaceSubSectionId(addedMap, 1, temp.id, 77);
  const realList = inList.replaceSubSectionId(addedList, 1, temp.id, 77);
  assert.deepEqual(realMap[1].map((s) => s.id), [11, 77]);
  assert.deepEqual(realList[0].subSections.map((s) => s.id), [11, 77]);

  assert.deepEqual(inMap.removeSubSection(realMap, 77), { 1: [map[1][0]] });
  assert.deepEqual(inList.removeSubSection(realList, 77)[0].subSections.map((s) => s.id), [11]);
});

test("hapus section, publikasi, susun ulang sub-section dan konten", () => {
  const list = [section(1, [sub(11, [item(1, 1), item(2, 2)]), sub(12)]), section(2)];
  const map = { 1: list[0].subSections, 2: [] };
  assert.deepEqual(inList.removeSection(list, 1).map((s) => s.id), [2]);
  assert.equal(inList.setPublished(list, 2, false)[1].is_published, false);
  assert.equal(inList.setPublished(list, 2, false)[0].is_published, true);

  const subs = moveAndRenumber(map[1], 1, 0);
  assert.deepEqual(inMap.setSubSections(map, 1, subs)[1].map((s) => s.id), [12, 11]);
  assert.deepEqual(inList.setSubSections(list, 1, subs)[0].subSections.map((s) => s.id), [12, 11]);

  assert.equal(findSectionOfSubSection(map, 11), 1);
  assert.ok(Number.isNaN(findSectionOfSubSection(map, 99)));
  const items = moveAndRenumber(map[1][0].items, 1, 0);
  assert.deepEqual(inMap.setItems(map, 1, 0, items)[1][0].items.map((i) => i.id), [2, 1]);
  assert.deepEqual(inList.setItems(list, 11, items)[0].subSections[0].items.map((i) => i.id), [2, 1]);
});

// ── URL form-builder (kontrak dengan editor dan breadcrumb) ──

function oldUrls(pathname: string, sec: Section, subSection: SubSection, content: ContentItem, storedSub: string | null, storedItem: string | null) {
  const segments = pathname.split("/");
  const courseId = segments[segments.indexOf("kursus") + 1];
  const userRole = segments[2];
  const normalizedType = sec.type?.toUpperCase();
  const subCategory = (subSection.category || "article").toLowerCase();
  const itemCategory = (content.type || "article").toLowerCase();
  return [
    `/dashboard/${userRole}/kursus/${courseId}/section/${sec.id}/sub/form-builder?category=${normalizedType.toLowerCase()}&itemId=${sec.id}&name=${encodeURIComponent(sec.name)}&subSectionId=${sec.id}&courseId=${courseId}&userRole=${userRole}&fromSection=true`,
    `/dashboard/${userRole}/kursus/${courseId}/section/${sec.id}/sub/form-builder?category=${subCategory}&itemId=${storedSub || subSection.id}&name=${encodeURIComponent(subSection.name)}&subSectionId=${sec.id}&courseId=${courseId}&userRole=${userRole}`,
    `/dashboard/${userRole}/kursus/${courseId}/section/${sec.id}/sub/form-builder?category=${itemCategory}&itemId=${storedItem || content.id}&name=${encodeURIComponent(content.title)}&subSectionId=${subSection.id}&parentSectionId=${sec.id}&courseId=${courseId}&userRole=${userRole}`,
  ];
}

test("URL editor sama persis dengan cara lama (peran, nama dengan karakter khusus, ID asli dari localStorage)", () => {
  const store = new Map<string, string>();
  (globalThis as unknown as { localStorage: Pick<Storage, "getItem" | "setItem"> }).localStorage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => void store.set(key, value),
  };
  const sec = { ...section(4, [], "QUIZ"), name: "Kuis & Ujian #1" };
  const subSection = { ...sub(40), name: "Bab 1/2 ?", category: null };
  const content = { ...item(400), title: "Materi 100% ", type: "QUIZ" as const };
  for (const pathname of ["/dashboard/admin/kursus/9/section", "/dashboard/superadmin/kursus/12/section"]) {
    for (const stored of [false, true]) {
      store.clear();
      if (stored) {
        saveRealSubSectionId(40, 4040);
        saveRealContentId(400, 4400);
      }
      const expected = oldUrls(pathname, sec, subSection, content, store.get("real_id_sub_40") ?? null, store.get("real_id_400") ?? null);
      assert.deepEqual(
        [
          sectionEditorUrl(pathname, sec, "quiz"),
          subSectionEditorUrl(pathname, sec, subSection, realSubSectionId(40)),
          contentEditorUrl(pathname, sec, subSection, content, realContentId(400)),
        ],
        expected,
      );
    }
  }
  assert.deepEqual(readSectionRoute("/dashboard/admin/kursus/9/section"), { courseId: "9", userRole: "admin" });
  saveSectionType(5, "quiz");
  assert.equal(store.get("section_type_5"), "quiz");
});

// ── Service ──

test("muat pohon: judul, final quiz, dan sections; 404 diteruskan ke halaman", async t => {
  respond(t, { "GET /api/v3/admin/sections?course_id=9": { data: { final_quiz_section_id: 2, sections: apiTree, course: { title: "Go" } } } });
  assert.deepEqual(await loadSectionTree("9"), { courseTitle: "Go", finalQuizSectionId: 2, apiSections: apiTree });
  await assert.rejects(loadSectionTree("10"), (error: { status?: number }) => error.status === 404);
});

test("mutasi memakai endpoint lama dan pesan bawaan yang sama", async t => {
  const calls = respond(t, {
    "POST /api/v3/admin/sections": { id: 31 },
    "PUT /api/v3/admin/sections/31": {},
    "PUT /api/v3/admin/sections/31/publish": {},
    "DELETE /api/v3/admin/sections/31": {},
    "DELETE /api/v3/admin/sub-sections/32": {},
    "DELETE /api/v3/admin/sub-sub-sections/33": {},
    "POST /api/v3/admin/sub-sections": { data: { id: 32 } },
    "POST /api/v3/admin/sub-sub-sections": { id: 33 },
    "PATCH /api/v3/courses/9/sections/reorder": {},
    "PATCH /api/v3/sections/31/sub-sections/reorder": {},
    "PATCH /api/v3/sub-sections/32/sub-sub-sections/reorder": { meta: { message: "Dari BE" } },
  });
  const order = [{ id: 1, sort_order: 1 }];
  assert.deepEqual(await createSection({ course_id: 9, title: "A", type: "QUIZ", is_final_quiz: true }), { message: "Section berhasil ditambahkan", id: 31 });
  assert.equal(await renameSection(31, "B"), "Section berhasil diperbarui");
  assert.equal(await publishSection(31, true), "Section berhasil dipublikasi");
  assert.equal(await publishSection(31, false), "Section berhasil disembunyikan");
  assert.equal(await removeSection(31), "Section berhasil dihapus");
  assert.equal(await removeSubSection(32), "Sub section berhasil dihapus");
  assert.equal(await removeContent(33), "Konten berhasil dihapus");
  assert.deepEqual(await createSubSection({ section_id: 31, title: "S", type: "ARTICLE" }), { message: "Sub section berhasil ditambahkan", realId: 32 });
  assert.deepEqual(await createContent({ section_id: 31, sub_section_id: 32, title: "K", type: "QUIZ" }), { message: "Konten berhasil ditambahkan", realId: 33 });
  assert.equal(await reorderSections(9, order), "Urutan section berhasil diperbarui");
  assert.equal(await reorderSubSections(31, order), "Urutan sub section berhasil diperbarui");
  assert.equal(await reorderContent(32, order), "Dari BE");
  assert.deepEqual(calls.map((c) => `${c.method} ${c.url}`), [
    "POST /api/v3/admin/sections", "PUT /api/v3/admin/sections/31", "PUT /api/v3/admin/sections/31/publish", "PUT /api/v3/admin/sections/31/publish",
    "DELETE /api/v3/admin/sections/31", "DELETE /api/v3/admin/sub-sections/32", "DELETE /api/v3/admin/sub-sub-sections/33",
    "POST /api/v3/admin/sub-sections", "POST /api/v3/admin/sub-sub-sections",
    "PATCH /api/v3/courses/9/sections/reorder", "PATCH /api/v3/sections/31/sub-sections/reorder", "PATCH /api/v3/sub-sections/32/sub-sub-sections/reorder",
  ]);
  assert.deepEqual(calls[0].body, { course_id: 9, title: "A", type: "QUIZ", is_final_quiz: true });
  assert.deepEqual(calls[2].body, { is_published: true });
  assert.deepEqual(calls[9].body, { order });
});
