import assert from "node:assert/strict";
import test from "node:test";
import { assistantCourseHref, assistantSchedule } from "../features/assistant/classroom/utils/overview";

test("detail asisten mempertahankan hari, jam, semester, dan tanggal mulai dari API V1", () => {
  assert.deepEqual(assistantSchedule({
    day: "Selasa", time_start: "08.00", time_end: "10.00", period: "Semester Genap (2026)",
    start_date: "2026-02-03", start_date_formatted: "3 Februari 2026",
  }), {
    schedule: "Selasa, 08.00 – 10.00",
    duration: "Semester Genap (2026) · Mulai 3 Februari 2026",
  });
});

test("jadwal dan periode kosong tidak menghasilkan label atau pemisah tambahan", () => {
  assert.deepEqual(assistantSchedule({ day: null, period: null }), { schedule: "", duration: "" });
  assert.equal(assistantSchedule({ day: "Senin", start_date: null }).schedule, "Senin");
});

test("tautan kursus asisten membuka artikel pertama atau kembali ke halaman kursus", () => {
  assert.equal(assistantCourseHref(8, 12), "/kursus/8/sub-section/12");
  assert.equal(assistantCourseHref(8, null), "/kursus/8");
});
