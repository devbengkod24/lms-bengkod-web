import assert from "node:assert/strict";
import test from "node:test";
import { editableFields, freeEditForm, premiumEditForm } from "../features/admin/classroom/utils/classroomEdit";

test("form free memakai nilai awal saat bobot kosong dan mempertahankan angka nol", () => {
  const free = freeEditForm({});
  assert.equal(free.course_percent, 100);
  assert.equal(free.assignment_percent, 0);
  assert.equal(freeEditForm({ course_percent: 0 }).course_percent, 0);
});

test("form premium memetakan jadwal, persentase, dan asisten dari detail kelas", () => {
  const form = premiumEditForm({
    time_start: "2026-12-15T08:30:00+07:00",
    time_end: "9.45",
    task_percent: "40%",
    uts_percent: 0,
    uas_percent: "",
    assistants: [{ id: 3, name: "A" }, { id: 7, name: "B" }],
    quota: 0,
  });
  assert.equal(form.time_start, "08:30");
  assert.equal(form.time_end, "09:45");
  assert.equal(form.task_percent, 40);
  assert.equal(form.uts_percent, 0);
  assert.equal(form.uas_percent, undefined);
  assert.equal(form.quota, 0);
  assert.deepEqual(form.assistants, [3, 7]);
  assert.deepEqual(premiumEditForm({ assistants: [3, 7] }).assistants, [3, 7]);
});

test("update free dan premium mengecualikan jenis kelas dan tanggal mulai", () => {
  const data = { name: "Kelas A", start_class: "2026-01-01", end_class: "2026-04-30" };
  for (const form of [freeEditForm(data), premiumEditForm(data)]) {
    const payload = editableFields(form);
    assert.equal("is_free" in payload, false);
    assert.equal("start_class" in payload, false);
    assert.deepEqual({ ...payload, is_free: form.is_free, start_class: data.start_class }, form);
  }
});
