import assert from "node:assert/strict";
import { test } from "node:test";
import { pageNumbers } from "../features/admin/classroom/utils/classroomList";
import {
  classroomAccess,
  classroomPage,
  classroomRequest,
} from "../features/shared/classroom/utils/classroomList";

const query = {
  role: "admin",
  currentPage: 2,
  itemsPerPage: 10,
  isMobile: false,
  statusFilter: "all",
  kategoriFilter: "all",
  searchTerm: "",
};
const rows = Array.from({ length: 23 }, (_, id) => ({ id, is_active: id % 2 === 0 }));

test("hanya superadmin dapat menghapus kelas", () => {
  assert.deepEqual(classroomAccess("admin"), { canManage: true, canDelete: false });
  assert.deepEqual(classroomAccess("superadmin"), { canManage: true, canDelete: true });
  for (const role of ["dosen", "asisten", undefined]) {
    assert.deepEqual(classroomAccess(role), { canManage: false, canDelete: false });
  }
});

test("daftar superadmin memakai endpoint admin dan role lain tetap", () => {
  assert.deepEqual(classroomRequest({ ...query, role: "superadmin" }), {
    role: "admin", page: 2, limit: 10,
  });
  assert.equal(classroomRequest({ ...query, role: "dosen" }).role, "dosen");
});

test("tanpa filter status, pertahankan halaman dan jumlah halaman dari API", () => {
  const page = rows.slice(10, 20);
  assert.deepEqual(classroomPage(page, query, 3, 23), { rows: page, totalPages: 3, total: 23 });
  assert.equal(classroomPage([], query).totalPages, 1);
});

test("desktop memfilter status sebelum membagi halaman", () => {
  const active = { ...query, statusFilter: "active" };
  assert.deepEqual(classroomRequest(active), { role: "admin", page: 1, limit: 1000 });
  assert.deepEqual(classroomPage(rows, active, 1, 23), { rows: [rows[20], rows[22]], totalPages: 2, total: 12 });
});

test("nomor halaman menampilkan halaman aktif, awal, dan akhir tanpa duplikasi", () => {
  assert.deepEqual(pageNumbers(1, 4), [1, 2, 3, 4]);
  assert.deepEqual(pageNumbers(5, 10), [1, null, 4, 5, 6, null, 10]);
  assert.deepEqual(pageNumbers(10, 10), [1, null, 7, 8, 9, 10]);
});

test("ponsel menampilkan semua hasil filter tanpa pemotongan halaman kedua", () => {
  const mobile = { ...query, statusFilter: "inactive", isMobile: true, itemsPerPage: 1000 };
  assert.deepEqual(classroomPage(rows, mobile).rows, rows.filter((row) => !row.is_active));
});
