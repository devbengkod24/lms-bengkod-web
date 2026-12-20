import test from "node:test";
import { displayDate, visibleRows } from "../features/shared/classroom/utils/detail";
import assert from "node:assert/strict";
import { moduleDetails } from "../features/shared/classroom/utils/classroomModules";
import { normalizeStudents, studentAccess } from "../features/shared/classroom/utils/classroomStudents";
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

test("aksi tambah mahasiswa mengikuti peran dan tampilan yang sudah berlaku", () => {
  for (const mobile of [true, false]) {
    assert.deepEqual(studentAccess("admin", mobile), { admin: true, assistant: false, canAdd: true });
    assert.deepEqual(studentAccess("assistant", mobile), { admin: false, assistant: true, canAdd: mobile });
    assert.equal(studentAccess("lecture", mobile).canAdd, false);
  }
});

test("tautan penilaian mempertahankan peran, kelas, jenis materi dan mode penilaian", () => {
  const item = {
    id: 7, title: "Modul", type: "sub-section" as const,
    builder_fields: [{ needs_manual_grading: false, is_auto_graded: true }],
    submission_summary: { submitted: 2, total_students: 4, pending_grading: 0, graded: 2 },
  };
  const quiz = moduleDetails(item, "12", "assistant", "QUIZ");
  assert.equal(quiz.href, "/dashboard/asisten/kelas/12/quiz/7?assignmentId=7&itemType=sub-section&classroomId=12");
  assert.equal(quiz.progress, 50);
  assert.equal(quiz.isManual, false);
  const task = moduleDetails({
    ...item, builder_fields: [{ needs_manual_grading: true, is_auto_graded: false }],
  }, "12", "lecture", "ASSIGNMENT");
  assert.equal(task.href, "/dashboard/dosen/kelas/12/assignment/7?assignmentId=7&itemType=sub-section&classroomId=12");
  assert.equal(task.isManual, true);
});
