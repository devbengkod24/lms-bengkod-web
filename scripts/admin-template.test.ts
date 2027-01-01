import assert from "node:assert/strict";
import test from "node:test";
import {
  canSaveTemplate,
  templateListUrl,
  validateTemplateDetail,
} from "../features/admin/template/utils/templateAccess";

for (const role of ["admin", "superadmin"]) {
  test(`Kembali dari preview kosong dan edit gagal tetap di area ${role}`, () => {
    const list = `/dashboard/${role}/template`;
    assert.equal(templateListUrl(`${list}/preview/404`), list);
    assert.equal(templateListUrl(`${list}/builder/7`), list);
  });
}

test("Edit terkunci sampai detail ID aktif berhasil dimuat, termasuk saat retry", () => {
  assert.equal(canSaveTemplate(7, null), false);
  assert.equal(canSaveTemplate(7, 6), false);
  assert.equal(canSaveTemplate(7, 7), true);
  assert.equal(canSaveTemplate(8, 7), false);
});

test("ID tidak valid tidak membuka mode pembuatan", () => {
  assert.equal(canSaveTemplate(NaN, null), false);
  assert.equal(canSaveTemplate(0, null), false);
  assert.equal(canSaveTemplate(undefined, null), true);
});

test("Detail kosong, tidak lengkap atau salah ID ditolak", () => {
  for (const detail of [null, {}, { id: 7 }, { id: 8, title: "Lain" }]) {
    assert.throws(() => validateTemplateDetail(detail, 7));
  }
  const valid = { id: 7, title: "Kuis", type: "QUIZ", builder_fields: [{ type: "single" }] };
  for (const partial of [
    { id: 7, title: "Kuis" }, { ...valid, type: undefined }, { ...valid, type: "OTHER" },
    { ...valid, builder_fields: null }, { ...valid, builder_fields: [null] }, { ...valid, builder_fields: [{}] },
  ]) assert.throws(() => validateTemplateDetail(partial, 7));
  for (const type of ["QUIZ", "ARTICLE", "SECTION", "ASSIGNMENT"]) {
    assert.doesNotThrow(() => validateTemplateDetail({ ...valid, type }, 7));
  }
});
