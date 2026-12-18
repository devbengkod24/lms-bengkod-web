import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import axios from "axios";
import Cookies from "js-cookie";
import { INVALID_ID_MESSAGE, isTemporaryItemId, missingTitleOrIdMessage, parseItemId, resolveSaveTarget, toApiContentType } from "../features/admin/course-material/utils/saveTarget";
import { safeContent, toArticleFields, toQuizConfiguration, toQuizFields, toTugasFields } from "../features/admin/course-material/utils/materialPayload";
import { createdId, isCreate, saveMaterial } from "../features/admin/course-material/services/materialService";
import { editorCopy, materialKindOf, previewCopy } from "../features/admin/course-material/utils/editorCopy";
import type { EditorKind, SaveContext } from "../features/admin/course-material/types";

// ── Oracle: cabang penentu tujuan simpan disalin apa adanya dari tiga handler lama ──

type Old = { endpoint: string; isCreateNew: boolean; payload: Record<string, unknown> };

function oldTarget(editor: EditorKind, ctx: SaveContext, itemId: string): Old {
  const payload: Record<string, unknown> = {};
  const mapCategoryToApiType = (c: string) => (c?.toLowerCase() === "tugas" ? "ASSIGNMENT" : c?.toLowerCase() === "quiz" ? "QUIZ" : "ARTICLE");
  const { category: normalizedCategory, parentSectionId, isFromSection, subSectionId, sectionId, courseId } = ctx;
  if (ctx.isTemporary) {
    if (parentSectionId) {
      payload.sub_section_id = Number(subSectionId);
      payload.course_id = Number(courseId);
      payload.type = normalizedCategory.toUpperCase();
      return { endpoint: "/api/v3/admin/sub-sub-sections", isCreateNew: true, payload };
    }
    payload.course_id = Number(courseId);
    payload.type = editor === "tugas" ? mapCategoryToApiType(normalizedCategory) : normalizedCategory.toUpperCase();
    if (normalizedCategory === "quiz") payload.is_final_quiz = true;
    return { endpoint: "/api/v3/admin/sections", isCreateNew: true, payload };
  }
  if (editor !== "article" && isFromSection) return { endpoint: `/api/v3/admin/sections/${itemId}`, isCreateNew: false, payload };
  if (parentSectionId) {
    payload.sub_section_id = Number(subSectionId);
    return { endpoint: `/api/v3/admin/sub-sub-sections/${itemId}`, isCreateNew: false, payload };
  }
  payload.section_id = Number(sectionId);
  if (editor === "tugas") payload.type = mapCategoryToApiType(normalizedCategory);
  return { endpoint: `/api/v3/admin/sub-sections/${itemId}`, isCreateNew: false, payload };
}

type Call = { method: string; url: string; body?: unknown };
const apiPath = (url: string) => url.slice(url.indexOf("/api/"));

function record(t: TestContext, body: unknown = { data: { id: 900 } }) {
  const calls: Call[] = [];
  t.mock.method(Cookies, "get", () => "test");
  for (const method of ["post", "put"] as const) {
    t.mock.method(axios, method, async (url: string, data: unknown) => {
      calls.push({ method: method.toUpperCase(), url: apiPath(url), body: data });
      return { data: body };
    });
  }
  return calls;
}

test("matriks tujuan simpan: 3 editor x semua kombinasi konteks sama dengan cabang lama, termasuk endpoint nyata", async t => {
  const calls = record(t);
  let cases = 0;
  for (const editor of ["article", "quiz", "tugas"] as EditorKind[]) {
    for (const category of ["article", "quiz", "tugas"]) {
      for (const isTemporary of [true, false]) {
        for (const parentSectionId of [null, "", "7"]) {
          for (const isFromSection of [true, false]) {
            for (const courseId of ["12", null]) {
              const ctx: SaveContext = { category, isTemporary, parentSectionId, isFromSection, subSectionId: "33", sectionId: "44", courseId };
              const itemId = isTemporary ? "1700000000000" : "55";
              const expected = oldTarget(editor, ctx, itemId);
              const target = resolveSaveTarget(editor, ctx);
              assert.deepEqual(target.fields, expected.payload, JSON.stringify({ editor, ctx }));
              assert.equal(isCreate(target), expected.isCreateNew);
              calls.length = 0;
              await saveMaterial(target, Number(itemId), { title: "T", ...target.fields });
              assert.equal(calls[0].url, expected.endpoint, JSON.stringify({ editor, ctx }));
              assert.equal(calls[0].method, expected.isCreateNew ? "POST" : "PUT");
              cases++;
            }
          }
        }
      }
    }
  }
  assert.equal(cases, 216);
});

test("ID sementara, validasi ID, dan pesan galat sama dengan lama", () => {
  assert.equal(isTemporaryItemId("1700000000000"), true);
  assert.equal(isTemporaryItemId("999999999999"), false);
  assert.equal(isTemporaryItemId("55"), false);
  assert.equal(isTemporaryItemId("abcdefghijklm"), false);
  assert.equal(parseItemId("55"), 55);
  for (const bad of ["0", "-3", "abc"]) assert.equal(parseItemId(bad), null);
  assert.equal(INVALID_ID_MESSAGE, "ID konten tidak valid. Buka ulang dari halaman Section lalu simpan lagi.");
  assert.equal(missingTitleOrIdMessage(""), "Judul wajib diisi sebelum menyimpan.");
  assert.equal(missingTitleOrIdMessage("Judul"), "ID konten tidak ditemukan. Buka ulang dari halaman Section lalu simpan lagi.");
  assert.deepEqual(["tugas", "QUIZ", "article", "lain", ""].map(toApiContentType), ["ASSIGNMENT", "QUIZ", "ARTICLE", "ARTICLE", "ARTICLE"]);
});

test("content kosong, null, atau teks 'null'/'undefined' jadi satu spasi; nilai lain dipertahankan", () => {
  for (const empty of [undefined, null, "", "   ", "null", "NULL", "undefined"]) assert.equal(safeContent(empty), " ");
  assert.equal(safeContent("Halo"), "Halo");
  assert.equal(safeContent(0), 0);
  const obj = { a: 1 };
  assert.equal(safeContent(obj), obj);
});

test("builder_fields artikel", () => {
  assert.deepEqual(toArticleFields([{ type: "text", content: "Isi" }, { type: "code", content: null }]), [
    { type: "text", content: "Isi", sort_order: 1, is_required: false },
    { type: "code", content: " ", sort_order: 2, is_required: false },
  ]);
});

test("builder_fields kuis: id lama, nilai bawaan, jawaban benar tunggal/ganda, jawaban teks", () => {
  const fields = toQuizFields([
    { builder_field_id: 9, type: "multiple_choice", question: "A?", points: 5, options: [{ id: "a", text: "Ya" }, { id: "b" }], correctAnswer: "b" },
    { type: "checkbox", options: [{ id: 1, text: "x" }, { id: 2, text: "y" }], correctAnswer: [2] },
    { type: "shorttext", question: "Ibu kota?", correctAnswer: "Jakarta" },
    { type: "number", correctAnswer: "" },
  ]);
  assert.deepEqual(fields, [
    { id: 9, type: "multiple_choice", content: "A?", points: 5, sort_order: 1, is_required: true, options: [
      { label: "Ya", is_correct: false, sort_order: 1 }, { label: "", is_correct: true, sort_order: 2 },
    ] },
    { type: "checkbox", content: "Pertanyaan baru", points: 2, sort_order: 2, is_required: true, options: [
      { label: "x", is_correct: false, sort_order: 1 }, { label: "y", is_correct: true, sort_order: 2 },
    ] },
    { type: "shorttext", content: "Ibu kota?", points: 2, sort_order: 3, is_required: true, correct_answer_text: "Jakarta" },
    { type: "number", content: "Pertanyaan baru", points: 2, sort_order: 4, is_required: true },
  ]);
  assert.deepEqual(toQuizConfiguration({ max_attempts: 3 }), { max_attempts: 3, duration_minutes: null, passing_grade: null });
});

test("builder_fields tugas: blok biasa, blok file dengan JSON, blok file dengan JSON rusak", () => {
  const file = JSON.stringify({ content: "Unggah laporan", uploadedFileUrl: "https://x/f.pdf", uploadedFileName: "f.pdf", label: "Laporan", allowedTypes: ["pdf"], maxSize: 5 });
  assert.deepEqual(toTugasFields([
    { builder_field_id: 4, type: "text", content: "Soal", points: 10, is_locked: true },
    { type: "file", content: file },
    { type: "file_upload", content: "bukan json" },
    { type: "file", content: "" },
  ]), [
    { id: 4, type: "text", content: "Soal", points: 10, sort_order: 1, is_required: false, is_locked: true },
    { type: "file", content: "Unggah laporan", points: 0, sort_order: 2, is_required: false, is_locked: false,
      file_url: "https://x/f.pdf", file_name: "f.pdf", label: "Laporan", allowed_types: ["pdf"], max_size: 5 },
    { type: "file_upload", content: "bukan json", points: 0, sort_order: 3, is_required: false, is_locked: false,
      file_url: null, file_name: null, label: null, allowed_types: null, max_size: null },
    { type: "file", content: " ", points: 0, sort_order: 4, is_required: false, is_locked: false,
      file_url: null, file_name: null, label: null, allowed_types: null, max_size: null },
  ]);
});

test("ID baru dibaca dari data.id lalu id", () => {
  assert.equal(createdId({ data: { id: 5 } }), 5);
  assert.equal(createdId({ id: 6 }), 6);
  assert.equal(createdId(undefined), undefined);
});

test("editorCopy memberi judul, badge, dan label tombol per jenis materi", () => {
  assert.deepEqual(editorCopy("quiz", true), {
    heading: "Editor Kuis",
    subtitle: "Atur batas pengerjaan, nilai kelulusan, serta daftar soal dan kunci jawaban kuis.",
    badge: "Kuis evaluasi",
    preview: "Preview Kuis",
    save: "Simpan Kuis",
  });
  assert.equal(editorCopy("quiz", false).badge, "Kuis materi");
  assert.equal(editorCopy("assignment", true).heading, "Editor Tugas");
  assert.equal(editorCopy("tugas", false).badge, "Tugas");
  assert.equal(editorCopy("article", false).save, "Simpan Artikel");
  assert.equal(materialKindOf("ARTICLE"), "article");
  assert.equal(materialKindOf("task"), "tugas");
  assert.equal(previewCopy("quiz").heading, "Pratinjau Kuis");
});
