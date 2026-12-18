import assert from "node:assert/strict";
import test from "node:test";
import { listRange, visiblePages } from "../features/admin/learning-path/utils/learningPathList";

test("rentang learning path kosong dan halaman akhir", () => {
  assert.equal(listRange(1, 8, 0, 0), "Menampilkan 0 dari 0 learning path");
  assert.equal(listRange(3, 8, 2, 18), "Menampilkan 17–18 dari 18 learning path");
});

test("nomor halaman di awal, tengah, dan akhir", () => {
  assert.deepEqual(visiblePages(1, 2), [1, 2]);
  assert.deepEqual(visiblePages(2, 9), [1, 2, 3, null, 9]);
  assert.deepEqual(visiblePages(5, 9), [1, null, 4, 5, 6, null, 9]);
  assert.deepEqual(visiblePages(8, 9), [1, null, 7, 8, 9]);
});
