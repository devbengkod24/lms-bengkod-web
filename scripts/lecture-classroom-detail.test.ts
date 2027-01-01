import assert from "node:assert/strict";
import { test } from "node:test";
import axios from "axios";
import Cookies from "js-cookie";
import {
  lectureDetailError, loadLectureAssignments, mapClassroomDetail, requestClassroomDetail,
} from "../features/shared/classroom/services/classroomDetailService";

test("detail dosen terpisah dari tugas V3, termasuk ketika tugas gagal dimuat", async t => {
  t.mock.method(Cookies, "get", () => "test");
  const requests: string[] = [];
  t.mock.method(axios, "get", async (url: string) => {
    const path = url.slice(url.indexOf("/api/"));
    requests.push(path);
    if (path.endsWith("/detail")) return { data: { data: { classroom: { id: 2, name: "A" } } } };
    if (requests.length === 2) throw new Error("offline");
    return { data: { data: [{ id: 7 }], meta: { pagination: { total_pages: 3, total: 12 } } } };
  });
  const { detail, assignments } = requestClassroomDetail("2", "lecture", "", 1, 5);
  assert.equal(assignments, null);
  const model = await mapClassroomDetail((await detail).data);
  assert.deepEqual(requests, ["/api/v1/lecture/classrooms/2/detail"]);
  await assert.rejects(loadLectureAssignments("2", "A & B", 2, 5));
  assert.equal(model.classroom.id, 2);
  const result = await loadLectureAssignments("2", "A & B", 2, 5);
  assert.equal(requests[2], "/api/v3/assistant/classrooms/2/assignments?search=A+%26+B&page=2&per_page=5");
  assert.deepEqual(result.rows.map(row => row.id), [7]);
  assert.equal(result.totalPages, 3);
  assert.equal(result.total, 12);
});

test("pesan detail dosen membedakan alasan 403, kelas tidak ditemukan, dan gangguan jaringan", () => {
  assert.equal(lectureDetailError({ status: 403, data: { error: "Kelas sudah tidak aktif" } }), "Kelas sudah tidak aktif.");
  assert.equal(lectureDetailError({ status: 403, data: { error: "Kelas tidak ditemukan" } }), "Kelas tidak ditemukan.");
  assert.equal(lectureDetailError({ status: 403 }), "Anda tidak memiliki akses ke kelas ini.");
  assert.equal(lectureDetailError({ status: 404 }), "Kelas tidak ditemukan.");
  assert.equal(lectureDetailError(new Error("offline")), "Detail kelas gagal dimuat. Silakan coba lagi.");
});

test("jalur detail dan tugas admin serta asisten tetap sama", async t => {
  t.mock.method(Cookies, "get", () => "test");
  const paths: string[] = [];
  t.mock.method(axios, "get", async (url: string) => {
    paths.push(url.slice(url.indexOf("/api/")).split("?")[0]);
    return { data: {} };
  });
  for (const role of ["admin", "assistant"]) {
    const { assignments, detail } = requestClassroomDetail("2", role, "", 1, 5);
    await Promise.all([detail, assignments]);
  }
  assert.deepEqual(paths.sort(), [
    "/api/v1/assistant/classrooms/2/detail",
    "/api/v3/admin/classrooms/2/assignments",
    "/api/v3/admin/classrooms/2/detail",
    "/api/v3/assistant/classrooms/2/assignments",
  ]);
});

test("V3 tanpa pagination mencari sebelum membagi halaman dan memetakan tenggat serta pengumpulan", async t => {
  t.mock.method(Cookies, "get", () => "test");
  const data = [
    { id: 1, title: "Lain" }, { id: 2, title: "Kuis awal" },
    { id: 3, title: "Kuis akhir", end_time: "2027-01-02", submission_summary: { submitted: 2, total_students: 6 } },
  ];
  t.mock.method(axios, "get", async () => ({ data: { data, meta: { success: true } } }));
  const result = await loadLectureAssignments("2", " KUIS ", 2, 1);
  assert.equal(result.total, 2);
  assert.equal(result.totalPages, 2);
  assert.deepEqual(result.rows.map(row => row.id), [3]);
  assert.equal(result.rows[0].deadline, "2027-01-02");
  assert.deepEqual(result.rows[0].student, { total_submitted: 2, student_need_to_submit: 6 });
  assert.deepEqual((await loadLectureAssignments("2", "absen", 1, 5)).rows, []);
});
