import assert from "node:assert/strict";
import test from "node:test";
import { assignmentScorePayload, assignmentScores } from "../features/shared/classroom/utils/assignmentSubmission";

test("nilai awal mengikuti skor jawaban dan mempertahankan nilai nol", () => {
  assert.deepEqual(assignmentScores({ id: 12, answers: [
    { builder_field_id: 21, score: "37.5" },
    { builder_field_id: 22, score: null },
    { builder_field_id: 23, score: 0 },
  ] }), { 21: 37.5, 22: 0, 23: 0 });
  assert.deepEqual(assignmentScores({ id: 12, answers: null }), {});
});

test("payload tugas kelas memuat semua nilai per field tanpa menghitung ulang total", () => {
  const scores = assignmentScores({ id: 12, total_score: 75, answers: [
    { builder_field_id: 21, score: 25 },
    { builder_field_id: 22, score: null },
  ] });
  assert.deepEqual(assignmentScorePayload({ ...scores, 21: 35, 25: 10 }), [
    { builder_field_id: 21, score: 35 },
    { builder_field_id: 22, score: 0 },
    { builder_field_id: 25, score: 10 },
  ]);
  assert.deepEqual(assignmentScorePayload({}), []);
});
