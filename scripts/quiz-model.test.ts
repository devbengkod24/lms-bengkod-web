import assert from "node:assert/strict";
import test from "node:test";
import {
  addOption, configFromApi, fieldsToQuestions, isCorrectOption, isTemporaryQuizId, moveQuestion, newQuestion, removeOption, toggleCorrect, totalPoints,
} from "../features/shared/kursus/form-builder/quiz/quizModel";

const fields = [
  { id: 7, type: "single", content: "Tag judul?", points: 50, options: [{ label: "<head>" }, { label: "<h1>", is_correct: true }] },
  { id: 8, type: "multiple", content: "Semantik?", options: [{ label: "<strong>", is_correct: true }, { label: "<em>", is_correct: true }, { label: "<div>" }] },
  { id: 9, type: "longtext", content: "Jelaskan" },
];

test("fieldsToQuestions memetakan kunci jawaban berdasarkan label", () => {
  const [single, multiple, essay] = fieldsToQuestions(fields, { defaultPoints: 2, withFieldId: true, withCorrect: true }, 1);
  assert.equal(single.builder_field_id, 7);
  assert.equal(single.points, 50);
  assert.equal(single.correctAnswer, single.options?.[1].id);
  assert.deepEqual(multiple.correctAnswer, [multiple.options?.[0].id, multiple.options?.[1].id]);
  assert.equal(multiple.points, 2);
  assert.equal(essay.options, undefined);
  assert.equal(essay.correctAnswer, undefined);
});

test("fieldsToQuestions memuat jawaban Short Text dan Number dari correct_answer_text", () => {
  const [short, num, empty] = fieldsToQuestions([
    { type: "shorttext", content: "Ibu kota?", correct_answer_text: "Jakarta" },
    { type: "number", content: "Jumlah heading?", correct_answer_text: "6" },
    { type: "number", content: "Kosong", correct_answer_text: null },
  ], { defaultPoints: 2, withFieldId: true, withCorrect: true }, 1);
  assert.equal(short.correctAnswer, "Jakarta");
  assert.equal(num.correctAnswer, "6");
  assert.equal(empty.correctAnswer, undefined);
});

test("fieldsToQuestions tanpa id field dan tanpa kunci untuk template yang diseret", () => {
  const [single] = fieldsToQuestions(fields, { defaultPoints: 1, withFieldId: false, withCorrect: false }, 1);
  assert.equal("builder_field_id" in single, false);
  assert.equal("correctAnswer" in single, false);
});

test("newQuestion memberi opsi awal dan poin bawaan per tipe", () => {
  assert.deepEqual(newQuestion("single", 5).options?.map((o) => o.text), ["Opsi A", "Opsi B"]);
  assert.equal(newQuestion("longtext", 5).points, 10);
  assert.equal(newQuestion("number", 5).points, 5);
  assert.equal(newQuestion("multiple", 5).points, 2);
});

test("toggleCorrect mengganti kunci single dan membalik kunci multiple", () => {
  const single = newQuestion("single", 1);
  const [a, b] = single.options!;
  assert.equal(toggleCorrect(toggleCorrect(single, a.id), b.id).correctAnswer, b.id);
  const multiple = newQuestion("multiple", 2);
  const [c, d] = multiple.options!;
  const both = toggleCorrect(toggleCorrect(multiple, c.id), d.id);
  assert.deepEqual(both.correctAnswer, [c.id, d.id]);
  assert.equal(isCorrectOption(toggleCorrect(both, c.id), c.id), false);
});

test("removeOption menjaga minimal dua opsi dan membersihkan kunci", () => {
  const base = newQuestion("single", 1);
  assert.equal(removeOption(base, 0), base);
  const three = toggleCorrect(addOption(base, 2), base.options![0].id);
  const removed = removeOption(three, 0);
  assert.equal(removed.options?.length, 2);
  assert.equal(removed.correctAnswer, removed.options?.[0].id);
  const multi = toggleCorrect(addOption(newQuestion("multiple", 3), 4), "opt_3_1");
  assert.deepEqual(removeOption(multi, 0).correctAnswer, []);
  assert.equal(addOption(base, 9).options?.[2].text, "Opsi 3");
});

test("moveQuestion, totalPoints, configFromApi, dan id sementara", () => {
  const qs = [newQuestion("single", 1), newQuestion("longtext", 2), newQuestion("number", 3)];
  assert.deepEqual(moveQuestion(qs, 0, 2).map((q) => q.id), ["q_2", "q_3", "q_1"]);
  assert.equal(moveQuestion(qs, 1, 1), qs);
  assert.equal(totalPoints(qs), 17);
  assert.deepEqual(configFromApi({ passing_grade: 70 }), { max_attempts: null, duration_minutes: null, passing_grade: 70 });
  assert.equal(isTemporaryQuizId("1797593090653"), true);
  assert.equal(isTemporaryQuizId("33"), false);
});
