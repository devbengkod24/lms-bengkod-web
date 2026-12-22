import assert from "node:assert/strict";
import { test } from "node:test";
import { activeClassroomRows, loadClassroomPages, searchActiveClassrooms } from "../features/student/classroom/utils/activeClassroomList";
import { visibleRows } from "../features/shared/classroom/utils/detail";

test("daftar membaca seluruh halaman API lalu menyaring riwayat, duplikasi, dan kelas nonaktif", async () => {
  const calls: number[] = [];
  const first = [1, 2, 3, 4, 5, 6].map(id => ({ id, name: "Kelas " + id }));
  const last = [
    { ...first[0] },
    { id: 7, name: "Sejarah", is_history: true },
    { id: 8, name: "Basis Data" },
    { id: 9, name: "Telah berakhir" },
    { id: 10, name: "Nonaktif", is_active: false },
  ];
  const rows = await loadClassroomPages(async page => {
    calls.push(page);
    return { data: page === 1 ? first : last, current_page: page, last_page: 2 };
  });
  const active = activeClassroomRows(rows, [{ id: 9, name: "Telah berakhir", end_class: "2000-01-01" }], [{ id: 2 }]);
  assert.deepEqual(calls, [1, 2]);
  assert.deepEqual(active.map(item => item.id), [1, 3, 4, 5, 6, 8]);
  assert.deepEqual(visibleRows(active, 2, 5).rows.map(item => item.id), [8]);
  assert.deepEqual(searchActiveClassrooms(active, " BASIS data ").map(item => item.id), [8]);
  assert.deepEqual(searchActiveClassrooms(active, "Tidak ada"), []);
});

test("daftar kosong dan kegagalan halaman berikutnya tidak menghasilkan data parsial", async () => {
  assert.deepEqual(await loadClassroomPages(async () => ({ data: [], last_page: 1, total: 0 })), []);
  await assert.rejects(loadClassroomPages(async page => {
    if (page === 2) throw new Error("Koneksi gagal");
    return { data: [{ id: 1, name: "Kelas 1" }], last_page: 2 };
  }), /Koneksi gagal/);
});
