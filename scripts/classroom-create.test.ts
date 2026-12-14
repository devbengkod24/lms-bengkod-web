import assert from "node:assert/strict";
import { test } from "node:test";
import {
  gradeTotals,
  initialFreeForm,
  initialPremiumForm,
  toggleAssistantId,
} from "../features/admin/classroom/utils/classroomForm";

test("kelas Free hanya memuat informasi dasar, periode, dan bobot 100/0", () => {
  assert.deepEqual(initialFreeForm(), {
    name: "",
    is_free: true,
    path_id: undefined,
    start_class: "",
    end_class: "",
    description: "",
    course_percent: 100,
    assignment_percent: 0,
  });
});

test("kelas Premium dimulai pada Senin dengan kuota dan bobot semula", () => {
  const form = initialPremiumForm();
  assert.equal(form.is_free, false);
  assert.equal(form.day, 1);
  assert.equal(form.quota, 30);
  assert.deepEqual([form.course_percent, form.assignment_percent], [60, 40]);
  assert.deepEqual([form.task_percent, form.uts_percent, form.uas_percent], [40, 30, 30]);
  assert.deepEqual(gradeTotals(form), { finalGradeSum: 100, classAssignmentSum: 100 });
  assert.notEqual(form.assistants, initialPremiumForm().assistants);
});

test("bobot kosong dihitung nol secara terpisah untuk kedua kelompok", () => {
  const form = { ...initialPremiumForm(), course_percent: undefined, uts_percent: undefined };
  assert.deepEqual(gradeTotals(form), { finalGradeSum: 40, classAssignmentSum: 70 });
});

test("memilih ulang asisten menghapus ID tanpa mengubah pilihan lainnya", () => {
  const selected = [5, 8];
  assert.deepEqual(toggleAssistantId(selected, 3), [5, 8, 3]);
  assert.deepEqual(toggleAssistantId(selected, 5), [8]);
  assert.deepEqual(selected, [5, 8]);
});
