import assert from "node:assert/strict";
import { test } from "node:test";

import { readSidebarOpen } from "../../features/shared/dashboard-navigation/utils/sidebar-preference";
import { toStudentNavChildren } from "../../features/student/dashboard-navigation/to-nav-children";

test("readSidebarOpen: default terbuka, false tersimpan tertutup, mobile selalu tertutup", () => {
  assert.equal(readSidebarOpen(null, false), true);
  assert.equal(readSidebarOpen("false", false), false);
  assert.equal(readSidebarOpen("true", true), false);
});

test("toStudentNavChildren: status ikut isLoading, item urut sesuai kategori", () => {
  assert.deepEqual(toStudentNavChildren([], false), {
    kelas: { status: "ready", items: [] },
  });

  assert.deepEqual(toStudentNavChildren([], true), {
    kelas: { status: "loading", items: [] },
  });

  const category = [{ classrooms: [{ id: 1, name: "A" }, { id: 2, name: "B" }] }];
  const result = toStudentNavChildren(category, false);
  assert.deepEqual(result.kelas.items, [
    { title: "A", href: "/dashboard/student/classroom/1" },
    { title: "B", href: "/dashboard/student/classroom/2" },
  ]);
  assert.deepEqual(Object.keys(result), ["kelas"]);
});
