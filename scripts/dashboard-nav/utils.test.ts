import assert from "node:assert/strict";
import { test } from "node:test";

import { matchPath } from "../../features/shared/dashboard-navigation/utils/match-path";
import { normalizeRole } from "../../features/shared/dashboard-navigation/utils/normalize-role";

test("matchPath exact membedakan root dari turunannya", () => {
  assert.equal(matchPath("/dashboard/admin", "/dashboard/admin", true), true);
  assert.equal(matchPath("/dashboard/admin/kelas", "/dashboard/admin", true), false);
});

test("matchPath prefix mencocokkan turunan tapi bukan string mirip", () => {
  assert.equal(matchPath("/dashboard/admin/kelas/12", "/dashboard/admin/kelas"), true);
  assert.equal(matchPath("/dashboard/admin/kelasx", "/dashboard/admin/kelas"), false);
});

test("matchPath membuang trailing slash dan query sebelum membandingkan", () => {
  assert.equal(matchPath("/dashboard/admin/kelas/", "/dashboard/admin/kelas"), true);
  assert.equal(matchPath("/dashboard/admin/kelas?tab=1", "/dashboard/admin/kelas"), true);
});

test("normalizeRole menerjemahkan alias legacy dan meneruskan nilai mentah", () => {
  assert.equal(normalizeRole("lecture"), "dosen");
  assert.equal(normalizeRole("assistant"), "asisten");
  assert.equal(normalizeRole("student"), "student");
  assert.equal(normalizeRole(undefined), "");
  assert.equal(normalizeRole("tamu"), "tamu");
});
