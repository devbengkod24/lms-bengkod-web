import assert from "node:assert/strict";
import test from "node:test";
import { toTugasFields } from "../features/admin/course-material/utils/materialPayload";
import {
  fieldsToBlocks, moveBlock, newBlock, sanitizeBlocks,
} from "../features/shared/kursus/form-builder/tugas/tugasModel";

for (const flags of [[false, true], [true, true], [true, false], [false, false]]) {
  test(`Assignment mempertahankan is_required ${flags} saat teks dan poin diedit`, () => {
    const fields = flags.map((is_required, i) => ({
      id: i + 1, type: i ? "longtext" : "richtext", content: "Awal", is_required,
      is_locked: false, points: 50, sort_order: i + 1,
    }));
    const blocks = fieldsToBlocks(fields);
    assert.deepEqual(blocks.map(b => b.is_required), flags);
    const edited = blocks.map((b, i) => ({ ...b, content: "Revisi", points: i ? 60 : 40 }));
    const payload = toTugasFields(sanitizeBlocks(edited));
    assert.deepEqual(payload.map(f => f.is_required), flags);
    assert.deepEqual(payload.map(f => f.points), [40, 60]);
    assert.equal(payload[0].content, "Revisi");
    const moved = toTugasFields(sanitizeBlocks(moveBlock(edited, 1, 0)));
    assert.deepEqual(moved.map(f => [f.id, f.sort_order, f.is_required]), [[2, 1, flags[1]], [1, 2, flags[0]]]);
  });
}

test("Assignment baru memakai default API, nilai eksplisit tetap mengikuti blok", () => {
  const blocks = fieldsToBlocks([{ type: "file", is_required: true, is_locked: true }]);
  assert.deepEqual(toTugasFields([...blocks, newBlock("longtext", 1)]).map(f => f.is_required), [true, false]);
});
