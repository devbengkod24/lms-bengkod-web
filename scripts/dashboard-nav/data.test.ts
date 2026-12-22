import assert from "node:assert/strict";
import { test } from "node:test";

import { getNavigation } from "../../features/shared/dashboard-navigation/config";
import { matchPath } from "../../features/shared/dashboard-navigation/utils/match-path";
import { readSidebarOpen } from "../../features/shared/dashboard-navigation/utils/sidebar-preference";
import { studentBreadcrumb, studentClassroomNavigationPath } from "../../features/student/dashboard-navigation/student-breadcrumb";

test("readSidebarOpen: default terbuka, false tersimpan tertutup, mobile selalu tertutup", () => {
  assert.equal(readSidebarOpen(null, false), true);
  assert.equal(readSidebarOpen("false", false), false);
  assert.equal(readSidebarOpen("true", true), false);
});

test("Daftar, detail aktif dan detail riwayat menandai satu menu mahasiswa", () => {
  const root = "/dashboard/student";
  const history = [{ classrooms: [{ id: 2, name: "Kelas lalu" }] }];
  for (const [path, expected] of [
    ["/classroom", "kelas"],
    ["/classroom/1", "kelas"],
    ["/classroom/1/assignment/9", "kelas"],
    ["/kelas", "riwayat-kelas"],
    ["/classroom/2", "riwayat-kelas"],
  ]) {
    const target = studentClassroomNavigationPath(root + path, history);
    const items = getNavigation("student").filter(item => matchPath(target, item.href, item.exact));
    assert.deepEqual(items.map(item => item.id), [expected]);
  }
  assert.equal(studentBreadcrumb(root + "/classroom/1", [], history)[1].href, root + "/classroom");
  assert.equal(studentBreadcrumb(root + "/classroom/2", [], history)[1].href, root + "/kelas");
});
