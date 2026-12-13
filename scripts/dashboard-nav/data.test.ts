import assert from "node:assert/strict";
import { test } from "node:test";

import { readSidebarOpen } from "../../features/shared/dashboard-navigation/utils/sidebar-preference";
import { toAsistenNavChildren } from "../../features/shared/dashboard-navigation/utils/asisten-classes";
import { toStudentNavChildren } from "../../features/student/dashboard-navigation/to-nav-children";

test("readSidebarOpen: default terbuka, false tersimpan tertutup, mobile selalu tertutup", () => {
  assert.equal(readSidebarOpen(null, false), true);
  assert.equal(readSidebarOpen("false", false), false);
  assert.equal(readSidebarOpen("true", true), false);
});

test("toAsistenNavChildren: menerima array langsung maupun terbungkus data.data, selain itu []", () => {
  assert.deepEqual(toAsistenNavChildren({ data: [{ id: 3, name: "PBO A" }] }), [
    { title: "PBO A", href: "/dashboard/asisten/kelas/3" },
  ]);

  const wrapped = toAsistenNavChildren({ data: { data: [{ id: 4, name: "X" }] } });
  assert.equal(wrapped.length, 1);
  assert.deepEqual(wrapped[0], { title: "X", href: "/dashboard/asisten/kelas/4" });

  assert.deepEqual(toAsistenNavChildren(undefined), []);
  assert.deepEqual(toAsistenNavChildren({ data: "error" }), []);
});

test("toStudentNavChildren: status ikut isLoading, item urut sesuai kategori", () => {
  assert.deepEqual(toStudentNavChildren([], [], false), {
    kelas: { status: "ready", items: [] },
    "riwayat-kelas": { status: "ready", items: [] },
  });

  assert.deepEqual(toStudentNavChildren([], [], true), {
    kelas: { status: "loading", items: [] },
    "riwayat-kelas": { status: "loading", items: [] },
  });

  const category = [{ classrooms: [{ id: 1, name: "A" }, { id: 2, name: "B" }] }];
  const result = toStudentNavChildren(category, [], false);
  assert.deepEqual(result.kelas.items, [
    { title: "A", href: "/dashboard/student/classroom/1" },
    { title: "B", href: "/dashboard/student/classroom/2" },
  ]);
  assert.deepEqual(result["riwayat-kelas"], { status: "ready", items: [] });
});
