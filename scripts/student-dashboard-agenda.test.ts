import { test } from "node:test";
import assert from "node:assert/strict";
import { assignmentLink, buildAgenda, localDay, remainingAssignments, type AssignmentItem } from "../features/student/dashboard/utils/agenda";

const item: AssignmentItem = {
  id: 5, source: "classroom", title: "Latihan", type: "task", classroom: { id: 7, name: "Kelas" },
  end_time: "2026-12-31T16:59:00Z", is_open: true, is_closed: false,
};
const now = Date.parse("2026-12-31T16:00:00Z");

test("tenggat WIB dan agenda konsisten ketika hari dan tahun berganti", () => {
  assert.equal(localDay(now), "2026-12-31");
  const rows = buildAgenda([{ ...item, end_time: "2026-12-31T17:00:00Z" }, item], now);
  assert.equal(rows[0].label, "Hari ini");
  assert.equal(rows[0].date, "2026-12-31");
  assert.equal(rows[1].label, "Besok");
  assert.equal(rows[1].date, "2027-01-01");
  assert.match(rows[0].time, /23.59 WIB/);
});

test("tugas terbuka didahulukan, tenggat kosong dan tugas belum dibuka dibedakan", () => {
  const rows = buildAgenda([
    { ...item, is_open: false }, { ...item, is_closed: true }, { ...item, end_time: null },
    { ...item, end_time: "2027-01-03T14:00:00Z" }, item,
  ], now);
  assert.deepEqual(rows.map(row => row.label), ["Hari ini", "3 hari lagi", "Tanpa tenggat", "Belum dibuka", "Ditutup"]);
  assert.equal(buildAgenda([item], now + 3600000)[0].label, "Ditutup");
  assert.equal(buildAgenda([{ ...item, end_time: "invalid" }], now)[0].date, null);
});

test("tautan hanya dibuat untuk tugas dengan konteks kelas yang benar", () => {
  assert.equal(assignmentLink(item), "/dashboard/student/classroom/7/assignment/5");
  assert.equal(assignmentLink({ ...item, source: "course" }), null);
  assert.equal(assignmentLink({ ...item, classroom: null }), null);
});

test("halaman tambahan diambil hanya jika salah satu kelompok melebihi batas API", async () => {
  const offsets: number[] = [];
  const page = async (offset: number) => {
    offsets.push(offset);
    return { data: { course_assignments: { data: [item] } } };
  };
  const signal = new AbortController().signal;
  assert.deepEqual(await remainingAssignments({ classroom_assignments: { meta: { total: 50 } } }, page, signal), []);
  const extra = await remainingAssignments({ course_assignments: { meta: { total: 101 } } }, page, signal);
  assert.deepEqual(offsets, [50, 100]);
  assert.equal(extra.length, 2);
});
