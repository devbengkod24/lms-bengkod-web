import assert from "node:assert/strict";
import { test } from "node:test";
import axios from "axios";
import Cookies from "js-cookie";
import {
  lectureDetailError, loadLectureAssignments, mapClassroomDetail, requestClassroomDetail,
} from "../features/shared/classroom/services/classroomDetailService";

test("detail dosen terpisah dari tugas V1, termasuk ketika tugas gagal dimuat", async t => {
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
  assert.equal(requests[2], "/api/v1/lecture/classrooms/2/assignments?search=A+%26+B&page=2&per_page=5");
  assert.deepEqual(result, { rows: [{ id: 7 }], totalPages: 3, total: 12 });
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
