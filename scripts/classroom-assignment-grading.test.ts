import assert from "node:assert/strict";
import test from "node:test";
import { filterAssignmentStudents, lateAssignmentStudents, readAssignmentSubmissions } from "../features/shared/classroom/utils/assignmentGrading";

const student = {
  student_id: 1, student_name: "Peserta", id: null, status: null,
  total_score: null, submitted_at: null,
};

test("daftar V3 dan respons berlapis mempertahankan nilai nol serta pagination", () => {
  const students = [student, { ...student, student_id: 2, id: 8, status: "GRADED", total_score: 0 }];
  const meta = { pagination: { total_pages: 4 } };
  const expected = { students, totalPages: 4 };
  assert.deepEqual(readAssignmentSubmissions({ data: { students }, meta }), expected);
  assert.deepEqual(readAssignmentSubmissions({ data: { data: { students }, meta } }), expected);
  assert.deepEqual(readAssignmentSubmissions({ data: {} }), { students: [], totalPages: undefined });
});

test("field V3 yang tidak ada dan tenggat kosong tidak memicu force submit", () => {
  const legacy = { ...student, id: 3, task_id: null, submit_date: null };
  const now = new Date("2026-12-01T10:00:00Z");
  const past = "2026-12-01T09:00:00Z";
  assert.deepEqual(lateAssignmentStudents([student], past, now), []);
  assert.deepEqual(lateAssignmentStudents([legacy], "", now), []);
  assert.deepEqual(lateAssignmentStudents([legacy], now.toISOString(), now), []);
  assert.deepEqual(lateAssignmentStudents([
    legacy, { ...legacy, task_id: 1 }, { ...legacy, submit_date: past },
  ], past, now), [legacy]);
});

test("pencarian dan filter asisten memakai semua mahasiswa tanpa mengubah skor", () => {
  const graded = { ...student, student_id: 2, id: 8, student_name: "Dina", status: "GRADED", total_score: 0 };
  const pending = { ...student, student_id: 3, id: 9, student_name: "Dini", status: "PENDING_GRADING" };
  const students = [student, graded, pending];
  assert.deepEqual(filterAssignmentStudents(students, " DIN ", "submitted"), [graded, pending]);
  assert.deepEqual(filterAssignmentStudents(students, "", "missing"), [student]);
  assert.deepEqual(filterAssignmentStudents(students, "din", "PENDING_GRADING"), [pending]);
  assert.equal(filterAssignmentStudents(students, "", "GRADED")[0].total_score, 0);
  assert.deepEqual(filterAssignmentStudents(students, "zzz", "all"), []);
});
