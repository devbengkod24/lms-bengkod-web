import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";

import { getNavigation } from "../../features/shared/dashboard-navigation/config";
import { ACTIVE_ICON_MAP } from "../../features/shared/dashboard-navigation/utils/active-icon";
import type { DashboardRole } from "../../features/shared/dashboard-navigation/types/nav";

const ROOT = path.join(__dirname, "..", "..");
const DASHBOARD_NAV_DIR = path.join(ROOT, "features", "shared", "dashboard-navigation");
const WILDCARD_REMIXICON_IMPORT = /import\s+\*\s+as\s+\w+\s+from\s+["']@remixicon\/react["']/;

const ROLES: DashboardRole[] = ["superadmin", "admin", "dosen", "asisten", "student", "alumni"];

function listSourceFiles(dir: string): string[] {
  const result: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      result.push(...listSourceFiles(full));
    } else if (entry.isFile() && (full.endsWith(".ts") || full.endsWith(".tsx"))) {
      result.push(full);
    }
  }
  return result;
}

test("dashboard-navigation tidak mengimpor seluruh paket @remixicon/react (import * as)", () => {
  for (const file of listSourceFiles(DASHBOARD_NAV_DIR)) {
    const content = fs.readFileSync(file, "utf8");
    assert.equal(
      WILDCARD_REMIXICON_IMPORT.test(content),
      false,
      `${path.relative(ROOT, file)} tidak boleh "import * as ... from @remixicon/react" (mematikan tree-shaking)`,
    );
  }
});

test("setiap ikon yang dipakai getNavigation(role) untuk 6 role terdaftar di ACTIVE_ICON_MAP", () => {
  for (const role of ROLES) {
    for (const item of getNavigation(role)) {
      assert.ok(
        ACTIVE_ICON_MAP.has(item.icon),
        `Ikon untuk item "${item.id}" (role ${role}) belum didaftarkan di ACTIVE_ICON_MAP`,
      );
    }
  }
});
