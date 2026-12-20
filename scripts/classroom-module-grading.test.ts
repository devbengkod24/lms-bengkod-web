import assert from "node:assert/strict";
import test from "node:test";
import { filterModuleStudents, gradingHref, showGradingStatus, submissionTime } from "../features/shared/classroom/utils/moduleGrading";

test("kolom status penilaian selalu ada pada assignment dan mengikuti builder pada quiz", () => {
  assert.equal(showGradingStatus("ASSIGNMENT", undefined), true);
  assert.equal(showGradingStatus("QUIZ", undefined), false);
  assert.equal(showGradingStatus("QUIZ", [{ needs_manual_grading: false }]), false);
  assert.equal(showGradingStatus("QUIZ", [{ needs_manual_grading: false }, { needs_manual_grading: true }]), true);
});

test("waktu quiz berasal dari submitted_at, assignment memakai waktu pembaruan lebih dahulu", () => {
  const student = {
    student_id: 1, student_name: "Peserta", classroom_id: 9, id: null, status: null, total_score: null,
    submitted_at: "2026-01-01T10:00:00", attempted_at: "2026-01-02T10:00:00",
    last_attempted_at: "2026-01-03T10:00:00", updated_at: "2026-01-04T10:00:00",
  };
  assert.equal(submissionTime("QUIZ", student), "2026-01-01 10:00:00");
  assert.equal(submissionTime("ASSIGNMENT", student), "2026-01-04 10:00:00");
  assert.equal(submissionTime("ASSIGNMENT", { ...student, updated_at: null }), "2026-01-03 10:00:00");
  assert.equal(submissionTime("QUIZ", { ...student, submitted_at: null }), "-");
});

test("Detail memakai peran, kelas, modul, dan ID pengumpulan yang benar", () => {
  for (const user of ["asisten", "dosen"]) {
    for (const type of ["QUIZ", "ASSIGNMENT"] as const) {
      const context = { user, type, classroomId: "9", assignmentId: "5", courseId: 4, itemType: "sub-section" };
      assert.equal(gradingHref(context, { id: null, status: "SUBMITTED" }), null);
      assert.equal(gradingHref(context, { id: 23, status: null }), null);
      assert.equal(gradingHref(context, { id: 23, status: "PENDING_GRADING" }),
        `/dashboard/${user}/kelas/9/${type.toLowerCase()}/5/grade/23?courseId=4&type=sub-section`);
    }
  }
});

test("filter pengumpulan mencakup penilaian manual tanpa mengubah ringkasan saat pencarian", () => {
  const statuses = [null, "SUBMITTED", "PENDING_GRADING", "GRADED"] as const;
  const students = statuses.map((status, index) => ({
    status, student_id: index, student_name: "Peserta " + index, classroom_id: 1, id: index || null,
    total_score: null, submitted_at: null,
  }));
  const result = filterModuleStudents(students, "submitted", "  PESERTA 2 ");
  assert.deepEqual(result.counts, { all: 4, submitted: 3, missing: 1, pending: 1 });
  assert.deepEqual(result.matches, [students[2]]);
  assert.deepEqual(filterModuleStudents(students, "missing", "").matches, [students[0]]);
  assert.deepEqual(filterModuleStudents(students, "pending", "").matches, [students[2]]);
  assert.equal(filterModuleStudents(students, "all", "lain").matches.length, 0);
  assert.equal(filterModuleStudents([], "all", "").counts.all, 0);
});
