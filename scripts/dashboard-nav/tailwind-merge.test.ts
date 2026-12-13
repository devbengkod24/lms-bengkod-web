import assert from "node:assert/strict";
import { test } from "node:test";

import { cn } from "../../features/shared/lib/utils";

/**
 * tailwind-merge v3 target Tailwind CSS v4 dan mengubah grup konflik
 * `outline` (v4 mengganti "outline-none" menjadi "outline-hidden"), sehingga
 * v3 tidak lagi menganggap "outline-none" dan "outline" sebagai konflik.
 * Proyek ini memakai Tailwind 3.4, jadi `cn()` harus tetap membuang
 * "outline-none" ketika "outline" datang belakangan — perilaku tailwind-merge
 * ^2.6.0, bukan v3.
 */
test("cn membuang outline-none saat outline menyusul (konflik khusus Tailwind 3)", () => {
  assert.equal(cn("outline-none", "outline"), "outline");
});
