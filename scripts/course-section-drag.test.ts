import assert from "node:assert/strict";
import test from "node:test";
import axios from "axios";
import Cookies from "js-cookie";
import { persistOrder } from "../features/admin/course-section/services/sectionService";
import { planDrag, type Move } from "../features/admin/course-section/utils/sectionDrag";
import type { Section, SubSection } from "../features/admin/course-section/types";

const sub = (id: number, sort_order: number, items: number[] = []): SubSection => ({
  id, sort_order, name: String(id), category: "ARTICLE", subSections: [],
  items: items.map((id, index) => ({ id, title: String(id), sort_order: index + 1, type: "ARTICLE" })),
});
const chapter = (id: number, subSections: SubSection[]): Section => ({
  id, name: String(id), sort_order: id - 29, type: "SECTION", is_published: false, subSections,
});
const tree = [chapter(30, [sub(20, 1, [34]), sub(21, 2)]), chapter(31, [sub(22, 1)]), chapter(32, [])];
const drag: Move = {
  type: "SUBSECTION", draggableId: "subsection-21",
  source: { droppableId: "subsections-30", index: 1 },
  destination: { droppableId: "subsections-31", index: 0 },
};
const move = (patch: Partial<Move>, sections = tree) => planDrag(sections, null, 3, { ...drag, ...patch });
const ids = (sections: Section[]) => sections.map(s => s.subSections.map(sub => sub.id));
const order = (parent: number, ...ids: number[]) => ({
  parent, order: ids.map((id, i) => ({ id, sort_order: i + 1 })),
});

for (const failure of ["success", "404", "422", "network"] as const) {
  test(`Satu PATCH subtopik ke tujuan walau sumber menjadi kosong: ${failure}`, async t => {
    const calls: unknown[] = [];
    t.mock.method(Cookies, "get", () => "test");
    t.mock.method(axios, "patch", async (url: string, body: unknown) => {
      calls.push([url.slice(url.indexOf("/api/")), body]);
      if (failure === "network") throw { request: {} };
      if (failure === "404" || failure === "422") {
        throw { response: { status: failure === "404" ? 404 : 422, data: {} } };
      }
      return { data: {} };
    });
    const result = await persistOrder(item.type, move(item).target);
    const expected = [
      ["/api/v3/sub-sections/22/sub-sub-sections/reorder", { order: [{ id: 34, sort_order: 1 }] }],
    ];
    assert.deepEqual(calls, expected);
    assert.equal(result.ok, failure === "success");
    if (result.ok === false) {
      assert.equal(result.reload, failure !== "422");
    }
  });
}

test("QA-03: hanya PATCH 31, seluruh tujuan dikirim dan asal dinomori ulang di UI", async t => {
  const calls: unknown[] = [];
  t.mock.method(Cookies, "get", () => "test");
  t.mock.method(axios, "patch", async (url: string, body: unknown) => {
    calls.push([url.slice(url.indexOf("/api/")), body]);
    return { data: {} };
  });
  const result = move({ draggableId: "subsection-20", source: { ...drag.source, index: 0 } });
  assert.equal(result.crossParent, true);
  assert.equal(result.sections[0].subSections[0].sort_order, 1);
  assert.equal((await persistOrder(drag.type, result.target)).ok, true);
  assert.deepEqual(calls, [["/api/v3/sections/31/sub-sections/reorder", {
    order: [{ id: 20, sort_order: 1 }, { id: 22, sort_order: 2 }],
  }]]);
});

test("30 ke 31: hanya simpan tujuan, tanpa mutasi atau duplikasi", () => {
  const result = move({});
  assert.deepEqual(result.target, order(31, 21, 22));
  assert.deepEqual(ids(result.sections), [[20], [21, 22], []]);
  assert.deepEqual(ids(tree), [[20, 21], [22], []]);
  const back = move({ source: drag.destination, destination: drag.source }, result.sections);
  assert.deepEqual(back.sections, tree);
});

test("pindah ke bab kosong tanpa PATCH ke asal yang menjadi kosong", () => {
  const result = move({ draggableId: "subsection-22", source: drag.destination,
    destination: { droppableId: "subsections-32", index: 0 } });
  assert.deepEqual(result.target, order(32, 22));
  assert.deepEqual(ids(result.sections), [[20, 21], [], [22]]);
});

const item: Move = {
  type: "ITEM", draggableId: "item-34",
  source: { droppableId: "items-20", index: 0 },
  destination: { droppableId: "items-22", index: 0 },
};

test("subtopik antar-materi dan kembali mempertahankan isi", () => {
  const result = move(item);
  assert.deepEqual(result.target, order(22, 34));
  assert.equal(result.sections[1].subSections[0].items[0].title, "34");
  assert.deepEqual(move({ ...item, source: item.destination, destination: item.source }, result.sections).sections, tree);
});

test("batal, posisi sama, ID salah, indeks invalid dan duplikat diabaikan", () => {
  for (const destination of [null, drag.source, { droppableId: "subsections-99", index: 0 },
    { ...drag.destination, index: -1 }, { ...drag.destination, index: 2 }]) {
    assert.equal(move({ destination }), null);
  }
  assert.equal(move({ draggableId: "subsection-99" }), null);
  assert.equal(move({}, [tree[0], chapter(31, [sub(21, 1)])]), null);
});

test("tujuan kuis, tugas, final quiz dan anak bab terlarang ditolak", () => {
  for (const type of ["QUIZ", "ASSIGNMENT"] as const) {
    const blocked = [tree[0], { ...tree[1], type }];
    assert.equal(move({}, blocked), null);
    assert.equal(move(item, blocked), null);
    assert.equal(move(item, [tree[0], chapter(31, [{ ...sub(22, 1), category: type }])]), null);
  }
  assert.equal(planDrag(tree, 31, 3, drag), null);
  assert.equal(planDrag(tree, 31, 3, item), null);
});

test("reorder dalam satu daftar hanya satu PATCH pada setiap level", () => {
  assert.deepEqual(move({ destination: { ...drag.source, index: 0 } }).target, order(30, 21, 20));
  assert.deepEqual(move({ ...item, destination: { ...item.source, index: 1 } },
    [chapter(30, [sub(20, 1, [34, 35])])]).target, order(20, 35, 34));
  assert.deepEqual(move({ type: "SECTION", draggableId: "section-30",
    source: { droppableId: "sections", index: 0 }, destination: { droppableId: "sections", index: 2 },
  }).target, order(3, 31, 32, 30));
});
