import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";

import { getNavigation } from "../../features/shared/dashboard-navigation/config";
import { toMenuSnapshot } from "../../features/shared/dashboard-navigation/utils/menu-snapshot";
import type { DashboardRole } from "../../features/shared/dashboard-navigation/types/nav";

const fixturePath = path.join(__dirname, "legacy-menu.fixture.json");
const fixture: Record<DashboardRole, unknown> = JSON.parse(fs.readFileSync(fixturePath, "utf8"));

const ROLES: DashboardRole[] = ["superadmin", "admin", "dosen", "asisten", "student", "alumni"];

for (const role of ROLES) {
  test(`menu ${role} sama persis dengan snapshot legacy`, () => {
    const snapshot = toMenuSnapshot(getNavigation(role));
    assert.deepEqual(snapshot, fixture[role]);
  });
}
