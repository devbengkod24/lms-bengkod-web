import assert from "node:assert/strict";
import { assignmentReadOnly, isHistoryClassroom } from "../app/lib/classroomStatus";
import { submissionState } from "../features/student/classroom-assignment/submissionState";
import { test } from "node:test";
import { historyResults, historySubtitle, loadHistory } from "../features/student/classroom-history/utils/history";

test("kartu menampilkan kategori dan Learning Path tanpa nama ganda atau pemisah kosong", () => {
  const item = { id: 1, name: "Kelas Web", classroom_category_name: "Pelatihan" };
  assert.equal(historySubtitle({ ...item, path: { name: "Frontend" } }), "Pelatihan · Frontend");
  assert.equal(historySubtitle({ ...item, path: { name: " kelas   WEB " } }), "Pelatihan");
  assert.equal(historySubtitle({ ...item, path: { name: "pelatihan" } }), "Pelatihan");
  assert.equal(historySubtitle({ ...item, classroom_category_name: null, path: { name: "Frontend" } }), "Frontend");
  assert.equal(historySubtitle({ ...item, classroom_category_name: " ", path: null }), "");
});

test("riwayat menutup editor meski tenggat masih terbuka dan API jawaban mengizinkan edit", () => {
  for (const data of [{ is_history: true, end_class_status: "unknown" }, { is_history: false, end_class_status: "expired" }]) {
    const readOnly = assignmentReadOnly(data);
    assert.equal(isHistoryClassroom(data), true);
    assert.equal(submissionState(null, false, readOnly).status, "archived");
    assert.equal(submissionState(null, false, readOnly).editable, false);
    assert.equal(submissionState({ can_edit: true }, false, readOnly).editable, false);
    assert.equal(submissionState({ is_graded: true }, false, readOnly).status, "graded");
  }
  assert.throws(() => assignmentReadOnly(null));
  assert.throws(() => assignmentReadOnly({}));
});

test("kelas aktif mempertahankan ketentuan pengumpulan", () => {
  const readOnly = assignmentReadOnly({ is_history: false, end_class_status: "active" });
  assert.equal(readOnly, false);
  assert.equal(submissionState(null, false, readOnly).editable, true);
  assert.equal(submissionState({ can_edit: true }, false, readOnly).editable, true);
  assert.equal(submissionState(null, true, readOnly).editable, false);
});

const records = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  name: i === 11 ? "Analisis Data" : "Kelas " + (i + 1),
  period_label: i === 11 ? "Semester Genap (2024)" : "Semester Ganjil (2025)",
  end_class: i === 11 ? "2024-06-01" : "2025-12-01",
}));

function getPage(page: number) {
  return {
    data: records.slice((page - 1) * 10, page * 10),
    pagination: { current_page: page, last_page: 2, total: records.length },
  };
}

test("pencarian menjangkau kelas di halaman kedua sebelum pagination", async () => {
  const calls: number[] = [];
  const classes = await loadHistory(async page => {
    calls.push(page);
    return getPage(page);
  }, new AbortController().signal);
  assert.deepEqual(calls, [1, 2]);
  const result = historyResults(classes, "  aNALISis ", "latest", 1);
  assert.equal(result.count, 1);
  assert.equal(result.items[0].id, 12);
  assert.equal(result.pages, 1);
  assert.equal(historyResults(classes, "tidak ditemukan", "latest", 1).count, 0);
  const second = historyResults(classes, "", "latest", 2);
  assert.equal(second.start, 11);
  assert.deepEqual(second.items.map(item => item.id), [11, 12]);
});

test("tanggal terbaru, terlama, A–Z dan kelas tanpa semester", () => {
  const other = { id: 13, name: "Proyek", period_label: null, end_class: null };
  const classes = [other, records[11], records[0]];
  assert.deepEqual(historyResults(classes, "", "latest", 1).items.map(c => c.id), [1, 12, 13]);
  assert.deepEqual(historyResults(classes, "", "oldest", 1).items.map(c => c.id), [12, 1, 13]);
  assert.equal(historyResults(classes, "", "name", 1).items[0].name, "Analisis Data");
  assert.deepEqual(historyResults(classes, "Proyek", "latest", 1).items, [other]);
  assert.equal(classes[0], other);
});

test("data parsial tidak ditampilkan sebagai riwayat lengkap", async () => {
  const signal = new AbortController().signal;
  await assert.rejects(loadHistory(async page => {
    if (page === 2) throw new Error("offline");
    return getPage(page);
  }, signal), /offline/);
  await assert.rejects(loadHistory(async () => getPage(1), signal), /tidak valid/);
  await assert.rejects(loadHistory(async page => ({ ...getPage(page), data: [] }), signal), /belum lengkap/);
});

test("riwayat benar-benar kosong dan pembatalan saat keluar halaman", async () => {
  const controller = new AbortController();
  assert.deepEqual(await loadHistory(async () => ({
    data: [], pagination: { current_page: 1, last_page: 1, total: 0 },
  }), controller.signal), []);
  await assert.rejects(loadHistory(async page => {
    controller.abort();
    return getPage(page);
  }, controller.signal), { name: "AbortError" });
});
