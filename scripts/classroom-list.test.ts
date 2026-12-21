import assert from "node:assert/strict";
import { test } from "node:test";
import axios from "axios";
import Cookies from "js-cookie";
import { teachingList } from "../features/shared/classroom/utils/teachingList";
import { listClassrooms } from "../features/shared/classroom/services/classroomService";
import { pageNumbers } from "../features/shared/classroom/utils/detail";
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

test("tab pengajar menghitung semua hasil dan membatasi lima kelas per halaman", () => {
  const classes = rows.map(row => ({ ...row, name: row.id < 12 ? "Web A & B" : "Mobile" }));
  const first = teachingList(classes, " web A & b ", "active", 1);
  assert.deepEqual(first.counts, { all: 12, active: 6, inactive: 6 });
  assert.equal(first.rows.length, 5);
  assert.equal(teachingList(classes, "Web", "active", 2).rows[0].id, 10);
  assert.ok(teachingList(classes, "", "inactive", 1).rows.every(row => !row.is_active));
  assert.equal(teachingList(classes, "tidak ada", "all", 3).rows.length, 0);
});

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

test("daftar dosen memakai V1, memetakan label dan mempertahankan pencarian serta paginasi", async t => {
  t.mock.method(Cookies, "get", () => "test");
  const urls: URL[] = [];
  t.mock.method(axios, "get", async (url: string) => {
    const request = new URL(url.slice(url.indexOf("/api/")), "http://localhost");
    urls.push(request);
    const page = Number(request.searchParams.get("page"));
    return { data: {
      data: [{ id: page, name: "A & B", lecture: "Pengajar", period: "Genap", day: "Senin", is_active: page === 2 }],
      meta: { pagination: { current_page: page, total_pages: 2, total: 2 } },
    } };
  });
  const lecture = { ...query, role: "lecture", itemsPerPage: 1, searchTerm: "A & B" };
  const result = await listClassrooms(lecture);
  assert.equal(urls[0].pathname, "/api/v1/lecture/classrooms");
  assert.equal(urls[0].searchParams.get("search"), lecture.searchTerm);
  assert.equal(urls[0].searchParams.get("per_page"), "1");
  assert.equal(result.rows[0].id, 2);
  assert.equal(result.rows[0].lecture_name, "Pengajar");
  assert.equal(result.rows[0].period_label, "Genap");
  assert.equal(result.rows[0].day_label, "Senin");
  assert.equal(result.rows[0].is_free, null);
  assert.equal(result.total, 2);
  const active = await listClassrooms({ ...lecture, currentPage: 1, statusFilter: "active" });
  assert.deepEqual(active.rows.map(row => row.id), [2]);
  assert.equal(active.total, 1);
  const mobile = await listClassrooms({ ...lecture, isMobile: true, itemsPerPage: 1000 });
  assert.deepEqual(mobile.rows.map(row => row.id), [1, 2]);
  const assisted = await listClassrooms({ ...query, role: "assistant", allPages: true });
  assert.deepEqual(assisted.rows.map(row => row.id), [1, 2]);
  assert.equal(urls[urls.length - 1].pathname, "/api/v1/assistant/classrooms");
  for (const role of ["admin", "superadmin"]) {
    await listClassrooms({ ...query, role });
    assert.equal(urls[urls.length - 1].pathname, `/api/v3/${role === "superadmin" ? "admin" : role}/classrooms`);
  }
});

test("pencarian kelas tetap satu nilai dan tidak menimpa kategori, halaman atau akses", async t => {
  const searchTerm = "C++ &is_free=true#kelas";
  const urls: URL[] = [];
  t.mock.method(Cookies, "get", () => "test");
  t.mock.method(axios, "get", async (url: string) => {
    urls.push(new URL(url.slice(url.indexOf("/api/")), "https://example.test"));
    return { data: { data: [], meta: { pagination: { total_pages: 2, total: 26 } } } };
  });
  await listClassrooms({ ...query, role: "superadmin", searchTerm, kategoriFilter: "premium", itemsPerPage: 25 });
  assert.equal(urls[0].pathname, "/api/v3/admin/classrooms");
  const params = urls[0].searchParams;
  assert.equal(params.get("search"), searchTerm);
  assert.deepEqual(params.getAll("is_free"), ["false"]);
  assert.equal(params.get("per_page"), "25");
  assert.equal(params.get("page"), "2");
});
