import { test } from "node:test";
import assert from "node:assert/strict";
import { calendarMeetings, calendarMonth } from "../features/student/dashboard/utils/calendar";

const now = Date.parse("2026-12-31T10:00:00+07:00");
const item = { id: 1, name: "Kelas", day: 4, time_start: "10:00:00", time_end: "11:30:00", is_active: true };

test("navigasi lintas tahun dan posisi awal bulan dengan Senin sebagai kolom pertama", () => {
  assert.equal(calendarMonth("2026-12-31", 1).prefix, "2027-01");
  assert.equal(calendarMonth("2027-01", -1).prefix, "2026-12");
  assert.equal(calendarMonth("2027-01").startColumn, 5);
  assert.equal(calendarMonth("2028-02").days, 29);
});

test("tiga pertemuan terdekat melintasi tahun, termasuk yang sedang berlangsung hingga jam selesai WIB", () => {
  const classes = [item, { ...item, id: 2, day: "5" }];
  const { nearest, byDay } = calendarMeetings(classes, "2026-12", now);
  assert.deepEqual(nearest.map(row => row.date), ["2026-12-31", "2027-01-01", "2027-01-07"]);
  assert.equal(nearest[0].time, "10.00 – 11.30 WIB");
  assert.equal(byDay.get("2026-12-31")?.length, 1);
  assert.equal(byDay.has("2027-01-01"), false);
  const after = calendarMeetings([item], "2026-12", nearest[0].end);
  assert.deepEqual(after.nearest.map(row => row.date), ["2027-01-07", "2027-01-14", "2027-01-21"]);
});

test("tanggal mulai dan akhir membatasi jadwal mingguan termasuk hari Minggu", () => {
  const { byDay, nearest } = calendarMeetings([{
    ...item, day: 0, start_class: "2027-01-01", start_date: "2027-01-10", end_class: "2027-01-17",
  }], "2027-01", now);
  assert.deepEqual([...byDay.keys()], ["2027-01-10", "2027-01-17"]);
  assert.deepEqual(nearest.map(row => row.date), [...byDay.keys()]);
});

test("kelas tidak aktif, riwayat, jadwal tidak lengkap dan jam tidak valid tidak dimunculkan", () => {
  const result = calendarMeetings([
    { ...item, id: 2, is_active: false }, { ...item, id: 3, is_history: true },
    { ...item, id: 4, day: null }, { ...item, id: 5, time_start: null },
    { ...item, id: 6, time_end: "35:00" }, { ...item, id: 7, end_class: "2026-11-30" },
  ], "2026-12", now);
  assert.equal(result.byDay.size, 0);
  assert.deepEqual(result.nearest, []);
});

test("agenda tanggal terpilih diurutkan, tidak ganda, dan tetap lengkap di atas tiga kelas", () => {
  const classes = [item, item, ...[3, 2, 1].map(n => ({ ...item, id: n + 1, time_start: "0" + n + ":00" }))];
  const { byDay, nearest } = calendarMeetings(classes, "2026-12", now);
  assert.deepEqual(byDay.get("2026-12-31")?.map(row => row.classroom.id), [2, 3, 4, 1]);
  assert.equal(nearest.length, 3);
});
