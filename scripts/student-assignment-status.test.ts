import assert from "node:assert/strict";
import test from "node:test";
import { submissionState } from "../features/student/classroom-assignment/submissionState";

test("pengumpulan belum dinilai tidak menampilkan nilai nol", () => {
  for (const status of ["SUBMITTED", "PENDING_GRADING"]) {
    const result = submissionState({ status, is_graded: false, can_edit: true }, false);
    assert.equal(result.graded, false);
    assert.equal(result.status, status === "SUBMITTED" ? "submitted" : "pending");
    assert.equal(result.editable, true);
  }
});

test("status penilaian dan izin API mengunci perubahan sebelum tenggat", () => {
  for (const submission of [{ status: "GRADED" }, { is_graded: true }, { can_edit: false }, { is_past_deadline: true }]) {
    assert.equal(submissionState(submission, false).editable, false);
  }
  assert.equal(submissionState({ status: "GRADED" }, false).graded, true);
  assert.equal(submissionState(null, false).editable, true);
  assert.equal(submissionState(null, true).editable, false);
  assert.equal(submissionState({ can_edit: true }, true).editable, false);
});

test("tanggal penilaian tidak menggantikan waktu pengumpulan", () => {
  const dates = { submitted_at: "2026-08-01", graded_at: "2026-08-04", last_attempted_at: "2026-08-02" };
  assert.equal(submissionState(dates, false).submittedAt, dates.submitted_at);
  assert.equal(submissionState({ graded_at: dates.graded_at }, false).submittedAt, undefined);
});
