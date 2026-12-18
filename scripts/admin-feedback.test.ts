import assert from "node:assert/strict";
import test from "node:test";
import { collectPages, pageOf } from "../features/admin/shared/list/pagination";
import { summarizeFeedback } from "../features/admin/content/feedback/utils/summarizeFeedback";

test("rating dan jumlah ulasan memakai seluruh halaman sebelum dipaginasi", async () => {
  const rows = await collectPages(async (page) => ({
    items: page === 1 ? [{ rating: 5 }, { rating: 4 }] : [{ rating: 3 }],
    pagination: { current_page: page, total_pages: 2 },
  }), new AbortController().signal);
  assert.equal(summarizeFeedback(rows, "all").averageRating, "4.0");
  const result = summarizeFeedback(rows, "lte3");
  assert.equal(result.averageRating, "3.0");
  assert.deepEqual(pageOf(result.filtered, 2).items, [{ rating: 3 }]);
  assert.equal(summarizeFeedback([], "all").averageRating, "0.0");
});

test("pencarian yang dibatalkan berhenti sebelum halaman berikutnya", async () => {
  const controller = new AbortController();
  const calls: number[] = [];
  await assert.rejects(collectPages(async (page) => {
    calls.push(page);
    controller.abort();
    return { items: [], pagination: { current_page: page, total_pages: 2 } };
  }, controller.signal), { name: "AbortError" });
  assert.deepEqual(calls, [1]);
});
