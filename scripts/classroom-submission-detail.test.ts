import assert from "node:assert/strict";
import test from "node:test";
import type { StudentSubmission, SubmissionField } from "../features/shared/classroom/types/submissionDetail";
import { initialScores, manualScores, submissionDate } from "../features/shared/classroom/utils/submissionGrading";

const fields: SubmissionField[] = [
  { id: 1, type: "single", is_locked: false },
  { id: 2, type: "longtext", is_locked: false },
  { id: 3, type: "file", is_locked: true },
  { id: 4, type: "longtext" },
  { id: 5, type: "file", is_locked: false },
  { id: 6, type: "longtext", is_locked: false },
];

const submission: StudentSubmission = {
  id: 79,
  submitted_at: "2026-01-02T03:00:00Z",
  updated_at: "2026-01-03T04:00:00Z",
  answers: ["25.00", "12.50", "4", null, "0"].map((score, index) => ({
    builder_field_id: index + 1, score, value_text: "uji",
  })),
};

test("skor awal mempertahankan nilai desimal dan nol dari jawaban", () => {
  assert.deepEqual(initialScores(submission), { 1: 25, 2: 12.5, 3: 4, 4: 0, 5: 0 });
  assert.deepEqual(initialScores(null), {});
});

test("quiz hanya mengirim nilai manual yang memiliki jawaban", () => {
  assert.deepEqual(manualScores("QUIZ", fields, submission, initialScores(submission)), [
    { builder_field_id: 2, score: 12.5 },
    { builder_field_id: 3, score: 4 },
    { builder_field_id: 4, score: 0 },
    { builder_field_id: 5, score: 0 },
  ]);
});

test("assignment mengecualikan instruksi terkunci dan field tanpa is_locked", () => {
  assert.deepEqual(manualScores("ASSIGNMENT", fields, submission, { 2: 15, 3: 5, 6: 15 }), [
    { builder_field_id: 2, score: 15 },
    { builder_field_id: 5, score: 0 },
  ]);
  assert.deepEqual(manualScores("ASSIGNMENT", fields, { id: 1 }, {}), []);
});

test("tanggal jawaban mengikuti prioritas waktu halaman lama dalam WIB", () => {
  const format = (iso: string) => new Date(iso).toLocaleString("id-ID", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta",
  });
  assert.equal(submissionDate("QUIZ", submission), format("2026-01-02T03:00:00Z"));
  assert.equal(submissionDate("ASSIGNMENT", submission), format("2026-01-03T04:00:00Z"));
  assert.equal(submissionDate("QUIZ", { id: 1 }), "-");
});
