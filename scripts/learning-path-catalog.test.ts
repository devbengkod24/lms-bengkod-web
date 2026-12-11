import assert from "node:assert/strict";
import test from "node:test";
import { categoryName, filterPaths, levelName } from "../features/landing/learning-path/utils/filters";
import type { PathItem } from "../features/landing/learning-path/types";

const paths: PathItem[] = [
  { id: 1, name: "Analisis Data", short_description: "Belajar Python", path_category: { id: 1, name: "Data Sains" }, level: "beginner" },
  { id: 2, name: "Flutter", category: "Mobile Developer", level: "intermediate" },
  { id: 3, name: "Machine Learning", path_category: { id: 1, name: "Data Sains" }, level: "advanced" },
  { id: 4, name: "Dasar pemrograman" },
];

test("all paths remain visible with no filters", () => {
  assert.deepEqual(filterPaths(paths, "Semua", "", []), paths);
});
test("category, trimmed case-insensitive search and level filters combine", () => {
  assert.deepEqual(filterPaths(paths, "data sains", " PYTHON ", ["Pemula"]).map((path) => path.id), [1]);
  assert.deepEqual(filterPaths(paths, "Data Sains", "Python", ["Mahir"]), []);
});
test("multiple levels use OR while category uses AND", () => {
  assert.deepEqual(filterPaths(paths, "Data Sains", "", ["Pemula", "Mahir"]).map((path) => path.id), [1, 3]);
});
test("missing category and level have stable labels", () => {
  assert.equal(categoryName(paths[3]), "Lainnya");
  assert.equal(levelName(null), "Pemula");
  assert.equal(levelName("Intermediate"), "Menengah");
  assert.equal(levelName("advanced"), "Mahir");
});
test("empty catalogs and unmatched queries return no results", () => {
  assert.deepEqual(filterPaths([], "Semua", "", []), []);
  assert.deepEqual(filterPaths(paths, "Semua", "tidak-ditemukan", []), []);
});
