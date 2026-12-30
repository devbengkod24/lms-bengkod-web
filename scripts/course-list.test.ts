import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import axios from "axios";
import Cookies from "js-cookie";
import { deleteAdminCourse, getAdminListCourses, getAdminSectionCourse } from "../app/api/admin/course";
import {
  loadCourses,
  loadFirstSubSectionId,
  loadPreviewSubSectionIds,
  removeCourse,
} from "../features/admin/course/services/courseListService";
import {
  COURSE_PAGE_SIZE,
  listRange,
  visiblePages,
  canListCourses,
  courseBreadcrumbLabels,
  coursePreviewHref,
  courseTemplateHref,
  firstSubSectionId,
  toToolsList,
} from "../features/admin/course/utils/courseList";
import type { CourseData } from "../features/admin/course/types";

type Call = { method: string; url: string };
const apiPath = (url: string) => url.slice(url.indexOf("/api/"));

function respondByUrl(t: TestContext, responses: Record<string, unknown>) {
  const calls: Call[] = [];
  t.mock.method(Cookies, "get", () => "test");
  const handle = (method: string) => async (url: string) => {
    calls.push({ method, url: apiPath(url) });
    const body = responses[`${method} ${apiPath(url)}`];
    if (body === undefined) throw { response: { status: 500, data: {} } };
    return { data: body };
  };
  t.mock.method(axios, "get", handle("GET"));
  t.mock.method(axios, "delete", handle("DELETE"));
  return calls;
}

const course = (id: number, extra: Partial<CourseData> = {}): CourseData => ({
  id,
  first_article_id: id * 100,
  title: `Kursus ${id}`,
  image: "",
  background_image: "",
  tools: "",
  rating: 0,
  level: "Pemula",
  student_count: 0,
  ...extra,
});

// ── Karakterisasi wrapper lama (wrapper tidak diubah) ──

test("wrapper daftar kursus: parameter hanya dikirim bila terisi", async t => {
  const calls = respondByUrl(t, {
    "GET /api/v2/courses?page=1&limit=9&per_page=9": { data: [] },
    "GET /api/v2/courses?search=web+dasar&page=2&limit=18&per_page=18": { data: [] },
    "GET /api/v2/courses?": { data: [] },
  });
  await getAdminListCourses("", 1, 9);
  await getAdminListCourses("web dasar", 2, 18);
  await getAdminListCourses();
  assert.deepEqual(calls.map(call => call.url), [
    "/api/v2/courses?page=1&limit=9&per_page=9",
    "/api/v2/courses?search=web+dasar&page=2&limit=18&per_page=18",
    "/api/v2/courses?",
  ]);
});

test("wrapper hapus dan pohon section memakai endpoint lama", async t => {
  const calls = respondByUrl(t, {
    "DELETE /api/v2/courses/7": { meta: { message: "ok" } },
    "GET /api/v3/admin/sections?course_id=7": { data: [] },
  });
  await deleteAdminCourse(7);
  await getAdminSectionCourse("7");
  assert.deepEqual(calls, [
    { method: "DELETE", url: "/api/v2/courses/7" },
    { method: "GET", url: "/api/v3/admin/sections?course_id=7" },
  ]);
});

// ── Service dan util baru ──

test("daftar dimuat untuk superadmin, admin, dan lecture dengan request yang sama", async t => {
  const list = { data: [course(1)], meta: { pagination: { total_pages: 3 } } };
  const calls = respondByUrl(t, { "GET /api/v2/courses?search=go&page=2&limit=9&per_page=9": list });
  for (const role of ["superadmin", "admin", "lecture"]) {
    assert.deepEqual(await loadCourses({ search: "go", page: 2, pageSize: 9 }, role), list);
  }
  assert.equal(calls.length, 3);
});

test("peran lain tidak mengirim request dan tidak mengubah daftar", async t => {
  const calls = respondByUrl(t, {});
  for (const role of ["assistant", "student", "", undefined]) {
    assert.equal(await loadCourses({ search: "", page: 1, pageSize: 9 }, role), undefined);
    assert.equal(canListCourses(role), false);
  }
  assert.deepEqual(calls, []);
});

test("galat daftar diteruskan ke pemanggil", async t => {
  respondByUrl(t, {});
  await assert.rejects(loadCourses({ search: "", page: 1, pageSize: 9 }, "admin"));
});

test("hapus: pesan BE atau teks bawaan; galat diteruskan", async t => {
  respondByUrl(t, { "DELETE /api/v2/courses/3": { meta: { message: "Kursus dihapus" } }, "DELETE /api/v2/courses/4": {} });
  assert.equal(await removeCourse(3), "Kursus dihapus");
  assert.equal(await removeCourse(4), "Berhasil menghapus kursus");
  await assert.rejects(removeCourse(5));
});

test("preview: respons objek dan array mengarah ke materi pertama, bukan first_article_id", async t => {
  const tree = { final_quiz_section_id: null, sections: [{ id: 1, sub_sections: [{ id: 11 }] }] };
  assert.equal(firstSubSectionId(tree), 11);
  const calls = respondByUrl(t, {
    "GET /api/v3/admin/sections?course_id=1": { data: tree },
    "GET /api/v3/admin/sections?course_id=2": { data: tree.sections },
  });
  const ready: number[] = [];
  const ids = await loadPreviewSubSectionIds([course(1), course(2), course(3)], id => ready.push(id));
  assert.deepEqual(ids, { 1: 11, 2: 11 });
  assert.deepEqual(ready, [1, 2]);
  assert.deepEqual(calls.map(call => call.url), [
    "/api/v3/admin/sections?course_id=1",
    "/api/v3/admin/sections?course_id=2",
    "/api/v3/admin/sections?course_id=3",
  ]);
  assert.equal(coursePreviewHref(course(1), ids), "/kursus/1/sub-section/11");
  assert.equal(coursePreviewHref(course(3), ids), null);
});

test("preview mengikuti sort_order bab dan materi tanpa mengubah data asal", () => {
  const sections = [
    { sort_order: 3, sub_sections: [{ id: 99 }] },
    { sort_order: 1, sub_sections: [] },
    { sort_order: 2, sub_sections: [{ id: 15, sort_order: 2 }, { id: 42, sort_order: 1 }] },
  ];
  assert.equal(firstSubSectionId(sections), 42);
  assert.equal(firstSubSectionId({ sections }), 42);
  assert.equal(sections[0].sort_order, 3);
  assert.equal(sections[2].sub_sections[0].id, 15);
});

test("preview kosong atau rusak tidak membuat tautan palsu", () => {
  for (const sections of [null, {}, [], [null], [{ sub_sections: [{ id: 0 }, {}] }]]) {
    assert.equal(firstSubSectionId({ sections }), null);
  }
  assert.equal(coursePreviewHref(course(1), {}), null);
});

test("toolbar kursus membuka Template sesuai role aktif", () => {
  for (const role of ["admin", "superadmin"]) {
    assert.equal(courseTemplateHref(`/dashboard/${role}/kursus`), `/dashboard/${role}/template`);
  }
});

test("preview: data array lama tetap dibaca; tanpa subbagian atau galat = null", async t => {
  assert.equal(firstSubSectionId([{ sub_sections: [] }, { sub_sections: [{ id: 22 }, { id: 23 }] }]), 22);
  assert.equal(firstSubSectionId([{}]), null);
  assert.equal(firstSubSectionId(null), null);
  respondByUrl(t, { "GET /api/v3/admin/sections?course_id=9": { data: [{ sub_sections: [{ id: 5 }] }] } });
  assert.equal(await loadFirstSubSectionId(9), 5);
  assert.equal(await loadFirstSubSectionId(10), null);
  assert.equal(coursePreviewHref(course(9), { 9: 5 }), "/kursus/9/sub-section/5");
});

test("tools dipecah koma dan di-trim; label breadcrumb per kursus; ukuran halaman tetap", () => {
  assert.deepEqual(toToolsList(" React, Next.js ,,TS "), ["React", "Next.js", "TS"]);
  assert.deepEqual(toToolsList(undefined), []);
  assert.deepEqual(courseBreadcrumbLabels([course(1), course(2)]), { "course:1": "Kursus 1", "course:2": "Kursus 2" });
  assert.equal(COURSE_PAGE_SIZE, 9);
});

test("rentang kursus mengikuti ukuran halaman tetap dan jumlah hasil", () => {
  assert.equal(listRange(1, COURSE_PAGE_SIZE, 0, 0), "Menampilkan 0 dari 0 kursus");
  assert.equal(listRange(2, COURSE_PAGE_SIZE, 3, 12), "Menampilkan 10–12 dari 12 kursus");
});

test("navigasi kursus menampilkan halaman awal, tengah dan akhir", () => {
  assert.deepEqual(visiblePages(1, 2), [1, 2]);
  assert.deepEqual(visiblePages(1, 8), [1, 2, 3, null, 8]);
  assert.deepEqual(visiblePages(4, 8), [1, null, 3, 4, 5, null, 8]);
  assert.deepEqual(visiblePages(8, 8), [1, null, 6, 7, 8]);
});
