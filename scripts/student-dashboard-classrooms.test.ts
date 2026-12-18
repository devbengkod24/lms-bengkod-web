import { test } from "node:test";
import assert from "node:assert/strict";
import { classroomRows, classroomSchedule } from "../features/student/dashboard/utils/activeClassrooms";

const classes = [4, 3, 2, 1].map(id => ({ id, name: "Kelas " + id }));

test("Kelas Aktif membatasi tiga baris dan mempertahankan urutan saat diperluas", () => {
  assert.deepEqual(classroomRows(classes, [], false).map(row => row.id), [4, 3, 2]);
  assert.deepEqual(classroomRows(classes, [], true).map(row => row.id), [4, 3, 2, 1]);
  assert.equal(classroomRows(classes.slice(0, 2), [], false).length, 2);
  assert.deepEqual(classroomRows([], [], false), []);
});

test("Jenis kelas mengikuti ID pendaftaran tanpa menebak data yang tidak tersedia", () => {
  const categories = [{ classrooms: [{ ...classes[1], is_free: false }, { ...classes[0], is_free: true }] }];
  assert.deepEqual(classroomRows(classes, categories, false).map(row => row.is_free), [true, false, undefined]);
});

test("Jadwal mendukung hari Minggu dan kelas tanpa jam", () => {
  assert.equal(classroomSchedule({ ...classes[0], day: 5, time_start: "13:30:00", time_end: "15:00:00" }), "Jumat, 13.30–15.00");
  assert.equal(classroomSchedule({ ...classes[0], day: 0 }), "Minggu");
  assert.equal(classroomSchedule({ ...classes[0], day: null }), "");
});
