import assert from "node:assert/strict";
import test from "node:test";
import { assignmentList, assignmentRow } from "../features/student/classroom/utils/assignmentList";

const now = Date.parse("2026-06-15T17:10:00Z"); // 16 Juni pukul 00.10 WIB
const assignment = { id: 1, title: "Tugas API", end_time: "2026-06-16T10:00:00Z" };

test("tenggat hari ini mengikuti WIB, termasuk saat tanggal UTC masih kemarin", () => {
  const row = assignmentRow(assignment, now);
  assert.equal(row.state, "open");
  assert.equal(row.dueToday, true);
  assert.match(row.deadline!, /WIB$/);
  assert.equal(assignmentRow({ ...assignment, end_time: "2026-06-16T18:00:00Z" }, now).dueToday, false);
});

test("waktu buka dan batas akhir tetap inklusif", () => {
  const task = { ...assignment, start_time: new Date(now).toISOString() };
  const end = Date.parse(task.end_time);
  assert.equal(assignmentRow(task, now - 1).state, "upcoming");
  assert.equal(assignmentRow(task, now).state, "open");
  assert.equal(assignmentRow(task, end).state, "open");
  assert.equal(assignmentRow(task, end + 1).state, "overdue");
});

test("pengumpulan dan penilaian tetap terlihat meski tenggat lewat", () => {
  const late = Date.parse(assignment.end_time) + 1;
  for (const data of [{ submission_id: 5 }, { is_uploaded: true }, { tasks: { is_submitted: true } },
    { status: "PENDING_GRADING" }, { status: "SUBMITTED" }]) {
    assert.equal(assignmentRow({ ...assignment, ...data }, late).state, "submitted");
    assert.equal(assignmentRow({ ...assignment, ...data }, now).dueToday, false);
  }
  assert.equal(assignmentRow({ ...assignment, status: "GRADED" }, late).state, "graded");
});

test("filter jenis memadukan pencarian dengan status apa pun tanpa mengubah total dan urutan", () => {
  const items = [
    { ...assignment, type: "task" },
    { ...assignment, id: 2, type: "UTS", status: "GRADED" },
    { ...assignment, id: 3, type: "uas" },
    { ...assignment, id: 4, type: "task", title: "Proyek", status: "SUBMITTED" },
    { id: 5, title: "Tanpa jenis" },
  ];
  const result = assignmentList(items, "task", " api ", now);
  assert.deepEqual(result.counts, { all: 5, task: 2, uts: 1, uas: 1 });
  assert.deepEqual(result.results.map(row => row.item.id), [1]);
  assert.deepEqual(assignmentList(items, "task", "", now).results.map(row => row.state), ["open", "submitted"]);
  assert.equal(assignmentList(items, "uts", "", now).results[0].state, "graded");
  assert.deepEqual(assignmentList(items, "uas", "", now).results.map(row => row.item.id), [3]);
  assert.deepEqual(assignmentList(items, "all", "", now).results.map(row => row.item.id), [1, 2, 3, 4, 5]);
  assert.deepEqual(assignmentList(items, "all", "lain", now).results, []);
});

test("tanggal kosong atau rusak tidak memunculkan tenggat palsu", () => {
  const item = { ...assignment, end_time: "invalid" };
  assert.equal(assignmentRow(item, now).deadline, null);
  assert.equal(assignmentRow({ ...item, deadline: assignment.end_time }, now).dueToday, true);
});
