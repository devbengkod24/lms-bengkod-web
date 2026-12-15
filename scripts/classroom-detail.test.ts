import test from "node:test";
import { displayDate, visibleRows } from "../features/admin/classroom/utils/detail";
import assert from "node:assert/strict";
import { normalizeStudents } from "../features/shared/classroom/utils/classroomStudents";
import { filterAssignments, getAssignmentStatus } from "../features/shared/classroom/utils/classroomAssignments";
import { getApiMessage, getErrorMessage } from "../features/shared/classroom/utils/classroomMessages";

test("pencarian mahasiswa menerima respons dropdown dan daftar bertingkat", () => {
  const expected = [{ id: 7, name: "Peserta", identity_code: "TEST-7", email: "", semester: undefined }];
  for (const rows of [
    [{ id: "7", full_name: "Peserta", nim: "TEST-7" }],
    { data: [{ id: 7, name: "Peserta", identityCode: "TEST-7" }] },
    { data: { data: [{ id: 7, name: "Peserta", identity_code: "TEST-7" }] } },
  ]) {
    assert.deepEqual(normalizeStudents(rows), expected);
  }
  assert.deepEqual(normalizeStudents([{ id: 7 }, { name: "Peserta" }]), []);
});

test("jumlah tugas per kategori mengikuti pencarian sebelum filter kategori", () => {
  const assignments = ["task", "uts", "uas"].map((type, index) => ({
    id: String(index), type, title: index === 2 ? "Presentasi" : "Basis Data",
    description: "", start_time: "", deadline: "",
  }));
  const { counts, filtered } = filterAssignments(assignments, " DATA ", "uts");
  assert.deepEqual(counts, { all: 2, task: 1, uts: 1, uas: 0 });
  assert.deepEqual(filtered, [assignments[1]]);
});

test("status tugas tetap berlangsung tepat pada batas mulai dan selesai", () => {
  const start = "2026-01-01T00:00:00Z";
  const end = "2026-01-03T00:00:00Z";
  assert.equal(getAssignmentStatus(start, end, Date.parse(start) - 1), "upcoming");
  assert.equal(getAssignmentStatus(start, end, Date.parse(start)), "ongoing");
  assert.equal(getAssignmentStatus(start, end, Date.parse(end)), "ongoing");
  assert.equal(getAssignmentStatus(start, end, Date.parse(end) + 1), "finished");
});

test("pesan dari metadata API diprioritaskan dan fallback tetap tersedia", () => {
  const data = { meta: { message: "Detail" }, message: "Umum" };
  assert.equal(getApiMessage({ data }, "OK"), "Detail");
  assert.equal(getErrorMessage({ response: { data } }, "Gagal"), "Detail");
  assert.equal(getErrorMessage(null, "Gagal"), "Gagal");
});

test("detail premium membatasi empat baris dan menyesuaikan halaman setelah penghapusan", () => {
  const rows = [1, 2, 3, 4, 5];
  assert.deepEqual(visibleRows(rows, 1), { page: 1, rows: [1, 2, 3, 4] });
  assert.deepEqual(visibleRows(rows, 2), { page: 2, rows: [5] });
  assert.deepEqual(visibleRows(rows.slice(0, 4), 2), { page: 1, rows: [1, 2, 3, 4] });
  assert.deepEqual(visibleRows([], 2), { page: 1, rows: [] });
});

test("tanggal detail premium tidak menampilkan tanggal palsu ketika data kosong", () => {
  assert.equal(displayDate(undefined), "—");
  assert.equal(displayDate("invalid"), "—");
  assert.match(displayDate("2026-03-21"), /2026/);
});
