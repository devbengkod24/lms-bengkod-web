import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";

const ROOT = path.join(__dirname, "..", "..");
const UI_DIR = path.join(ROOT, "features", "shared", "ui");
const DASHBOARD_NAV_DIR = path.join(ROOT, "features", "shared", "dashboard-navigation");
const STUDENT_DIR = path.join(ROOT, "features", "student");
const ALUMNI_DIR = path.join(ROOT, "features", "alumni");
const APP_DIR = path.join(ROOT, "app");
const FEATURES_DIR = path.join(ROOT, "features");

const ROLE_MODULE_PATTERN = /from\s+["']@\/features\/(admin|student|alumni|dosen|asisten|superadmin)/;
const DASHBOARD_NAV_IMPORT_PATTERN = /from\s+["']@\/features\/shared\/dashboard-navigation/;
const APP_IMPORT_PATTERN = /from\s+["']@\/app\//;
const ADMIN_IMPORT_PATTERN = /from\s+["']@\/features\/admin/;
const DASHBOARD_NAV_DEEP_IMPORT_PATTERN = /from\s+["']@\/features\/shared\/dashboard-navigation\//;

function listSourceFiles(dir: string, excludeDirs: string[] = []): string[] {
  if (!fs.existsSync(dir)) return [];
  const result: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (excludeDirs.includes(full)) continue;
    if (entry.isDirectory()) {
      result.push(...listSourceFiles(full, excludeDirs));
    } else if (entry.isFile() && (full.endsWith(".ts") || full.endsWith(".tsx"))) {
      result.push(full);
    }
  }
  return result;
}

function relative(file: string): string {
  return path.relative(ROOT, file).split(path.sep).join("/");
}

test("ui tidak mengimpor dashboard-navigation, app, atau modul role", () => {
  for (const file of listSourceFiles(UI_DIR)) {
    const content = fs.readFileSync(file, "utf8");
    assert.equal(
      DASHBOARD_NAV_IMPORT_PATTERN.test(content),
      false,
      `${relative(file)} tidak boleh mengimpor @/features/shared/dashboard-navigation`,
    );
    assert.equal(
      APP_IMPORT_PATTERN.test(content),
      false,
      `${relative(file)} tidak boleh mengimpor @/app/`,
    );
    assert.equal(
      ROLE_MODULE_PATTERN.test(content),
      false,
      `${relative(file)} tidak boleh mengimpor modul role (@/features/<role>)`,
    );
  }
});

test("dashboard-navigation tidak mengimpor modul role", () => {
  const files = listSourceFiles(DASHBOARD_NAV_DIR);
  if (files.length === 0) return;
  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    assert.equal(
      ROLE_MODULE_PATTERN.test(content),
      false,
      `${relative(file)} tidak boleh mengimpor modul role (@/features/<role>)`,
    );
  }
});

test("file baru ≤ 200 baris", () => {
  const files = [...listSourceFiles(UI_DIR), ...listSourceFiles(DASHBOARD_NAV_DIR)];
  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    const lineCount = content.split("\n").length;
    assert.ok(
      lineCount <= 200,
      `${relative(file)} memiliki ${lineCount} baris, melebihi batas 200 baris`,
    );
  }
});

test("student dan alumni tidak mengimpor admin", () => {
  const files = [...listSourceFiles(STUDENT_DIR), ...listSourceFiles(ALUMNI_DIR)];
  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    assert.equal(
      ADMIN_IMPORT_PATTERN.test(content),
      false,
      `${relative(file)} tidak boleh mengimpor @/features/admin`,
    );
  }
});

test("kode di luar dashboard-navigation hanya boleh impor lewat barrel-nya", () => {
  const files = [
    ...listSourceFiles(APP_DIR),
    ...listSourceFiles(FEATURES_DIR, [DASHBOARD_NAV_DIR]),
  ];
  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    assert.equal(
      DASHBOARD_NAV_DEEP_IMPORT_PATTERN.test(content),
      false,
      `${relative(file)} tidak boleh deep-import @/features/shared/dashboard-navigation/<subpath>, gunakan barrel @/features/shared/dashboard-navigation`,
    );
  }
});

test("folder ui berisi primitive yang dibutuhkan", () => {
  const required = [
    "sheet.tsx",
    "dropdown-menu.tsx",
    "tooltip.tsx",
    "collapsible.tsx",
    "breadcrumb.tsx",
    "avatar.tsx",
    "separator.tsx",
    "skeleton.tsx",
    "button.tsx",
    path.join("sidebar", "index.ts"),
  ];
  for (const name of required) {
    const full = path.join(UI_DIR, name);
    assert.ok(fs.existsSync(full), `${relative(full)} harus ada di features/shared/ui`);
  }
});
