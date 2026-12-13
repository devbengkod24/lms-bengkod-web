import assert from "node:assert/strict";
import { test } from "node:test";

import { computeBreadcrumbMobileVisibility } from "../../features/shared/dashboard-navigation/utils/breadcrumb-visibility";
import type { BreadcrumbItem } from "../../features/shared/dashboard-navigation/types/nav";

function crumb(text: string, alwaysShow?: boolean): BreadcrumbItem {
  return alwaysShow ? { text, alwaysShow: true } : { text };
}

test("trail 4 item: alwaysShow + secondLast + last tampil, item pertama disembunyikan tanpa dropdown", () => {
  const items = [crumb("Dashboard"), crumb("Admin", true), crumb("Kelas"), crumb("Detail")];
  const result = computeBreadcrumbMobileVisibility(items);
  assert.deepEqual(result.visibleIndexes, [1, 2, 3]);
  assert.deepEqual(result.collapsedIndexes, []);
  // Tidak ada dropdown "…" dan index 1 adalah crumb tampil pertama di mobile
  // -> tidak ada apa pun sebelumnya, separator bawaannya tidak boleh tampil
  // di mobile (hanya index 2 dan 3 yang punya crumb tampil sebelumnya).
  assert.deepEqual(result.mobileSeparatorIndexes, [2, 3]);
});

test("trail 2 item: hanya item terakhir yang tampil di mobile, tanpa separator nyasar", () => {
  const items = [crumb("Dashboard"), crumb("Settings")];
  const result = computeBreadcrumbMobileVisibility(items);
  assert.deepEqual(result.visibleIndexes, [1]);
  assert.deepEqual(result.collapsedIndexes, []);
  // Satu-satunya crumb tampil (index 1) tidak punya apa pun sebelumnya di
  // mobile (tidak ada dropdown) -> tidak boleh ada separator sama sekali.
  assert.deepEqual(result.mobileSeparatorIndexes, []);
});

test("trail 1 item: tidak ada yang tampil di mobile (item itu juga item pertama)", () => {
  const items = [crumb("Hanya Satu")];
  const result = computeBreadcrumbMobileVisibility(items);
  assert.deepEqual(result.visibleIndexes, []);
  assert.deepEqual(result.collapsedIndexes, []);
  assert.deepEqual(result.mobileSeparatorIndexes, []);
});

test("trail 5 item dengan item tengah bukan alwaysShow masuk dropdown, item pertama tetap tidak pernah masuk dropdown", () => {
  const items = [crumb("Dashboard"), crumb("Admin"), crumb("Pengguna"), crumb("Kelas"), crumb("Detail")];
  const result = computeBreadcrumbMobileVisibility(items);
  // lastIndex=4, secondLast=3("Kelas"); index 1 & 2 bukan first/last/secondLast/alwaysShow -> dropdown.
  assert.deepEqual(result.visibleIndexes, [3, 4]);
  assert.deepEqual(result.collapsedIndexes, [1, 2]);
  // Dropdown "…" tampil (collapsedIndexes tidak kosong) sehingga crumb tampil
  // pertama (index 3) PUNYA sesuatu sebelumnya (trigger "…") -> separatornya
  // tetap tampil di mobile, begitu juga index 4 (sesudah index 3).
  assert.deepEqual(result.mobileSeparatorIndexes, [3, 4]);
});
