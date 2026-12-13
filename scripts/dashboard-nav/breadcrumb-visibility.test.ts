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
});

test("trail 2 item: hanya item terakhir yang tampil di mobile", () => {
  const items = [crumb("Dashboard"), crumb("Settings")];
  const result = computeBreadcrumbMobileVisibility(items);
  assert.deepEqual(result.visibleIndexes, [1]);
  assert.deepEqual(result.collapsedIndexes, []);
});

test("trail 1 item: tidak ada yang tampil di mobile (item itu juga item pertama)", () => {
  const items = [crumb("Hanya Satu")];
  const result = computeBreadcrumbMobileVisibility(items);
  assert.deepEqual(result.visibleIndexes, []);
  assert.deepEqual(result.collapsedIndexes, []);
});

test("trail 5 item dengan item tengah bukan alwaysShow masuk dropdown, item pertama tetap tidak pernah masuk dropdown", () => {
  const items = [crumb("Dashboard"), crumb("Admin"), crumb("Pengguna"), crumb("Kelas"), crumb("Detail")];
  const result = computeBreadcrumbMobileVisibility(items);
  // lastIndex=4, secondLast=3("Kelas"); index 1 & 2 bukan first/last/secondLast/alwaysShow -> dropdown.
  assert.deepEqual(result.visibleIndexes, [3, 4]);
  assert.deepEqual(result.collapsedIndexes, [1, 2]);
});
