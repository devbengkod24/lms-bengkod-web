import assert from "node:assert/strict";
import test from "node:test";
import { meetingPage, meetingRow, todayInJakarta } from "../features/shared/classroom/utils/meetings";

test("status pertemuan berpindah pada tengah malam WIB dan nol hadir tetap nol", () => {
  const today = todayInJakarta(new Date("2026-12-19T17:00:00Z"));
  assert.equal(today, "2026-12-20");
  const rows = ["2026-12-24", "2026-12-20", "2024-04-11"].map(presence_date =>
    meetingRow({ presence_date, attendance_count: 0 }, today, "schedule"));
  assert.deepEqual(rows.map(row => row.status), ["Mendatang", "Hari ini", "Selesai"]);
  assert.deepEqual(rows.map(row => row.attended), [null, 0, 0]);
  assert.equal(meetingRow({ presence_date: today, attendance_count: 4 }, today, "schedule").attended, 4);
});

test("paginasi pertemuan mempertahankan urutan API dan membatasi lima sesi", () => {
  const ids = [7, 2, 8, 4, 3, 9];
  assert.deepEqual(meetingPage(ids, 1, 5).visible, [7, 2, 8, 4, 3]);
  assert.deepEqual(meetingPage(ids, 2, 5), { page: 2, totalPages: 2, visible: [9] });
  assert.equal(meetingPage(ids.slice(0, 5), 2, 5).page, 1);
  assert.deepEqual(meetingPage([], 1, 5).visible, []);
});

test("admin mempertahankan angka dari API untuk jadwal mendatang dan empat baris per halaman", () => {
  const session = { presence_date: "2026-12-24", attendance_count: 0 };
  const today = "2026-12-20";
  assert.equal(meetingRow(session, today, "management").attended, 0);
  assert.equal(meetingRow(session, today, "schedule").attended, null);
  assert.deepEqual(meetingPage([1, 2, 3, 4, 5], 2, 4), { page: 2, totalPages: 2, visible: [5] });
});
