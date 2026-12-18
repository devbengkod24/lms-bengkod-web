import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import axios from "axios";
import Cookies from "js-cookie";
import { getAdminCourse, postAdminCourses, putAdminCourses } from "../app/api/admin/course";
import { getProfile } from "../app/api/general";
import { getSelectLecture } from "../app/api/kelas";
import {
  loadCourseForm,
  loadLectureOptions,
  loadOwnLecture,
  saveCourse,
} from "../features/admin/course/services/courseFormService";
import {
  COURSE_LEVELS,
  INVALID_IMAGE_MESSAGE,
  courseFormError,
  emptyCourseForm,
  filterLectures,
  isAllowedImageUrl,
  toCourseFormValues,
} from "../features/admin/course/utils/courseForm";

type Call = { method: string; url: string; body?: unknown };
const apiPath = (url: string) => url.slice(url.indexOf("/api/"));

function respond(t: TestContext, responses: Record<string, unknown>) {
  const calls: Call[] = [];
  t.mock.method(Cookies, "get", () => "test");
  const handle = (method: string) => async (url: string, body?: unknown) => {
    calls.push(body === undefined || method === "GET" ? { method, url: apiPath(url) } : { method, url: apiPath(url), body });
    const reply = responses[`${method} ${apiPath(url)}`];
    if (reply === undefined) throw { response: { status: 500, data: {} } };
    return { data: reply };
  };
  t.mock.method(axios, "get", handle("GET"));
  t.mock.method(axios, "post", handle("POST"));
  t.mock.method(axios, "put", handle("PUT"));
  return calls;
}

const values = { title: "Go", description: "D", image: "https://img.example/a.png", tools: "Go", level: "Mahir", lecture_id: 4 };

// ── Karakterisasi wrapper lama (wrapper tidak diubah) ──

test("wrapper form kursus memakai endpoint dan payload lama", async t => {
  const calls = respond(t, {
    "GET /api/v2/courses/7": { data: {} },
    "POST /api/v2/courses": {},
    "PUT /api/v2/courses/7": {},
    "GET /api/v1/admin/dropdown/lectures": { data: [] },
    "GET /api/v1/auth/profile": { data: {} },
  });
  await getAdminCourse("7");
  await postAdminCourses(values);
  await putAdminCourses("7", values);
  await getSelectLecture();
  await getProfile();
  assert.deepEqual(calls, [
    { method: "GET", url: "/api/v2/courses/7" },
    { method: "POST", url: "/api/v2/courses", body: values },
    { method: "PUT", url: "/api/v2/courses/7", body: values },
    { method: "GET", url: "/api/v1/admin/dropdown/lectures" },
    { method: "GET", url: "/api/v1/auth/profile" },
  ]);
});

// ── Service baru ──

test("simpan: tambah memakai POST, edit memakai PUT, pesan BE atau teks bawaan per mode", async t => {
  const calls = respond(t, { "POST /api/v2/courses": {}, "PUT /api/v2/courses/7": { meta: { message: "Tersimpan" } } });
  assert.equal(await saveCourse(values), "Berhasil tambah kursus");
  assert.equal(await saveCourse(values, "7"), "Tersimpan");
  assert.deepEqual(calls.map(call => `${call.method} ${call.url}`), ["POST /api/v2/courses", "PUT /api/v2/courses/7"]);
  t.mock.restoreAll();
  respond(t, { "PUT /api/v2/courses/8": {} });
  assert.equal(await saveCourse(values, "8"), "Successfully changed the course");
  await assert.rejects(saveCourse(values, "9"));
});

test("muat edit: nilai kosong diganti bawaan; judul dan nama dosen ikut dibaca", async t => {
  respond(t, {
    "GET /api/v2/courses/7": { data: { title: "Go", description: null, image: "", tools: undefined, level: "", lecture_id: 0, lecture_name: "Bu Ani" } },
    "GET /api/v2/courses/8": { data: {} },
  });
  assert.deepEqual(await loadCourseForm("7"), {
    values: { title: "Go", description: "", image: "", tools: "", level: "Pemula", lecture_id: 0 },
    title: "Go",
    lectureName: "Bu Ani",
  });
  assert.deepEqual(await loadCourseForm("8"), { values: emptyCourseForm(), title: "", lectureName: "" });
  await assert.rejects(loadCourseForm("9"));
});

test("dosen dan profil sendiri dibaca dari data respons", async t => {
  respond(t, {
    "GET /api/v1/admin/dropdown/lectures": { data: [{ id: 1, name: "Ani", identity_code: "A", is_active: true }] },
    "GET /api/v1/auth/profile": { data: { id: 5, name: "Budi", email: "x" } },
  });
  assert.deepEqual(await loadLectureOptions(), [{ id: 1, name: "Ani", identity_code: "A", is_active: true }]);
  assert.deepEqual(await loadOwnLecture(), { id: 5, name: "Budi" });
});

// ── Util baru ──

test("validasi: gambar dulu, lalu dosen; aturan dan pesan berbeda antara tambah dan edit", () => {
  assert.equal(courseFormError(false, "admin", false, 4), INVALID_IMAGE_MESSAGE);
  assert.equal(courseFormError(true, "admin", false, 0), INVALID_IMAGE_MESSAGE);
  assert.equal(courseFormError(false, "admin", true, 0), "Pilih dosen terlebih dahulu.");
  assert.equal(courseFormError(false, "lecture", true, 0), null);
  assert.equal(courseFormError(false, "superadmin", true, 4), null);
  assert.equal(courseFormError(true, "admin", true, 0), "Silakan pilih dosen terlebih dahulu");
  assert.equal(courseFormError(true, "lecture", true, 0), "Silakan pilih dosen terlebih dahulu");
  assert.equal(courseFormError(true, "admin", true, 4), null);
});

test("domain gambar dicek dari hostname; URL tidak valid ditolak", () => {
  const domains = ["img.example", "cdn.example"];
  assert.equal(isAllowedImageUrl("https://img.example/a.png", domains), true);
  assert.equal(isAllowedImageUrl("https://evil.example/img.example.png", domains), false);
  assert.equal(isAllowedImageUrl("img.example/a.png", domains), false);
  assert.equal(isAllowedImageUrl("", domains), false);
});

test("cari dosen tidak peka huruf besar; level dan form kosong tetap", () => {
  const options = [
    { id: 1, name: "Ani Rahma", identity_code: "A", is_active: true },
    { id: 2, name: "Budi", identity_code: "B", is_active: true },
  ];
  assert.deepEqual(filterLectures(options, "rah").map(option => option.id), [1]);
  assert.deepEqual(filterLectures(options, "").map(option => option.id), [1, 2]);
  assert.deepEqual(COURSE_LEVELS, ["Pemula", "Menengah", "Mahir"]);
  assert.deepEqual(emptyCourseForm(), { title: "", description: "", image: "", tools: "", level: "Pemula", lecture_id: 0 });
  assert.deepEqual(toCourseFormValues({ level: "Mahir", lecture_id: 3 }).level, "Mahir");
});
