import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import axios from "axios";
import Cookies from "js-cookie";
import { loadPreviewDetail } from "../features/admin/course-material/services/previewService";
import { previewAttachment } from "../features/shared/kursus/preview/previewAttachment";
import { formatTugasDate } from "../features/shared/kursus/preview/formatTugasDate";
import {
  apiPreviewPatch,
  mapPreviewBlocks,
  mapPreviewQuestions,
  previewSource,
  readLocalPreview,
  readTugasSoal,
  unwrapPreviewDetail,
} from "../features/admin/course-material/utils/previewData";

function fakeStorage(initial: Record<string, string> = {}) {
  const store = new Map(Object.entries(initial));
  (globalThis as unknown as { localStorage: Pick<Storage, "getItem"> }).localStorage = { getItem: (key) => store.get(key) ?? null };
}

test("draf lokal: judul tersimpan, nama item, atau tidak diisi bila 'Untitled'", () => {
  fakeStorage({ saved_title_1: "Judul Draf" });
  assert.equal(readLocalPreview("article", "1", "Nama").patch.title, "Judul Draf");
  fakeStorage();
  assert.equal(readLocalPreview("article", "1", "Nama").patch.title, "Nama");
  assert.equal("title" in readLocalPreview("article", "1", "Untitled").patch, false);
});

test("draf kuis: array atau {questions}, kosong tidak dihitung, konfigurasi dibaca terpisah, draf rusak diabaikan", () => {
  fakeStorage({ quiz_builder_1: '[{"id":"q"}]', quiz_config_1: '{"max_attempts":2}' });
  assert.deepEqual(readLocalPreview("quiz", "1", "N"), { patch: { title: "N", questions: [{ id: "q" }], quizConfig: { max_attempts: 2 } }, hasLocalData: true });
  fakeStorage({ quiz_builder_1: '{"questions":[{"id":"r"}]}' });
  assert.deepEqual(readLocalPreview("quiz", "1", "N").patch.questions, [{ id: "r" }]);
  fakeStorage({ quiz_builder_1: "[]", quiz_config_1: "rusak" });
  assert.deepEqual(readLocalPreview("quiz", "1", "N"), { patch: { title: "N" }, hasLocalData: false });
  fakeStorage({ quiz_builder_1: "null" });
  assert.equal(readLocalPreview("quiz", "1", "N").hasLocalData, false);
});

test("draf tugas: urutan saved_tugas, tugas_builder, assignment_builder; jadwal tetap dibaca walau blok kosong", () => {
  fakeStorage({ saved_tugas_1: '{"blocks":[{"id":"a"}],"startTime":"s","deadline":"d"}', tugas_builder_1: '{"blocks":[{"id":"b"}]}' });
  assert.deepEqual(readLocalPreview("tugas", "1", "N"), { patch: { title: "N", blocks: [{ id: "a" }], startTime: "s", deadline: "d" }, hasLocalData: true });
  fakeStorage({ tugas_builder_1: '[{"id":"b"}]' });
  assert.deepEqual(readLocalPreview("tugas", "1", "N").patch.blocks, [{ id: "b" }]);
  fakeStorage({ assignment_builder_1: '{"blocks":[],"deadline":"d"}' });
  assert.deepEqual(readLocalPreview("tugas", "1", "N"), { patch: { title: "N", deadline: "d" }, hasLocalData: false });
});

test("draf artikel: hanya article_builder; jadwal tidak dibaca untuk artikel", () => {
  fakeStorage({ article_builder_1: '{"blocks":[{"id":"x"}],"startTime":"s"}', saved_tugas_1: '{"blocks":[{"id":"t"}]}' });
  assert.deepEqual(readLocalPreview("article", "1", "N"), { patch: { title: "N", blocks: [{ id: "x" }] }, hasLocalData: true });
  fakeStorage({ article_builder_1: "rusak" });
  assert.equal(readLocalPreview("article", "1", "N").hasLocalData, false);
});

test("sumber API cadangan dan endpoint detail", async t => {
  assert.equal(previewSource(true, "4"), "section");
  assert.equal(previewSource(false, "4"), "subsub");
  assert.equal(previewSource(false, ""), "sub");
  const urls: string[] = [];
  t.mock.method(Cookies, "get", () => "test");
  t.mock.method(axios, "get", async (url: string) => {
    urls.push(url.slice(url.indexOf("/api/")));
    return { data: {} };
  });
  await loadPreviewDetail("section", 5);
  await loadPreviewDetail("subsub", 6);
  await loadPreviewDetail("sub", 7);
  assert.deepEqual(urls, ["/api/v3/admin/sections/5", "/api/v3/admin/sub-sub-sections/6", "/api/v3/admin/sub-sections/7"]);
});

test("bentuk respons detail: data.data, data, atau objek langsung", () => {
  assert.deepEqual(unwrapPreviewDetail({ data: { data: { title: "A" } } }), { title: "A" });
  assert.deepEqual(unwrapPreviewDetail({ data: { title: "B" } }), { title: "B" });
  assert.deepEqual(unwrapPreviewDetail({ title: "C" }), { title: "C" });
  assert.equal(unwrapPreviewDetail(undefined), undefined);
});

test("pemetaan soal dari API: opsi, jawaban benar tunggal/ganda/teks, ID cadangan", () => {
  const questions = mapPreviewQuestions([
    { id: 1, type: "single_choice", content: "A?", points: 3, options: [{ id: 10, label: "Ya", is_correct: 1 }, { text: "Tidak" }] },
    { type: "multiple", question: "B?", options: [{ id: 20, label: "x", is_correct: true }, { id: 21, label: "y", is_correct: true }, { id: 22, label: "z" }] },
    { id: 3, type: "shorttext", content: "C?", correct_answer_text: "jawab" },
    { id: 4, type: "number", correct_answer: "5" },
  ], 1000);
  assert.deepEqual(questions, [
    { id: "1", type: "single_choice", question: "A?", options: [{ id: "10", text: "Ya", is_correct: true }, { id: "opt_0_1", text: "Tidak", is_correct: false }], points: 3, correctAnswer: "10" },
    { id: "q_1000_1", type: "multiple", question: "B?", options: [{ id: "20", text: "x", is_correct: true }, { id: "21", text: "y", is_correct: true }, { id: "22", text: "z", is_correct: false }], points: 0, correctAnswer: ["20", "21"] },
    { id: "3", type: "shorttext", question: "C?", options: undefined, points: 0, correctAnswer: "jawab" },
    { id: "4", type: "number", question: "", options: undefined, points: 0, correctAnswer: "5" },
  ]);
});

test("pemetaan blok dan patch API per kategori (kuis, tugas, artikel)", () => {
  assert.deepEqual(mapPreviewBlocks([{ id: 7, type: "text", content: null, upload_instruction: "u", is_locked: false, points: 2 }, { type: "image" }], 5), [
    { id: "block_7", type: "text", content: "", uploadInstruction: "u", is_locked: false, points: 2 },
    { id: "block_5_1", type: "image", content: "", uploadInstruction: undefined, is_locked: true, points: 0 },
  ]);
  assert.deepEqual(apiPreviewPatch("quiz", { title: "K", builder_fields: [], configuration: { duration_minutes: 30 } }, 1), {
    title: "K", questions: [], quizConfig: { max_attempts: null, duration_minutes: 30, passing_grade: null },
  });
  assert.deepEqual(apiPreviewPatch("tugas", { builder_fields: [], configuration: { start_time: "s", deadline: "d" } }, 1), { blocks: [], startTime: "s", deadline: "d" });
  assert.deepEqual(apiPreviewPatch("tugas", { configuration: { end_time: "e", deadline: "d" } }, 1), { blocks: [], deadline: "e" });
  assert.deepEqual(apiPreviewPatch("article", { title: "", configuration: { start_time: "s" } }, 1), { blocks: [] });
});

test("soal tugas dan format tanggal", () => {
  fakeStorage({ saved_tugas_1: '{"soal":"A"}', tugas_builder_2: '{"soal":"B"}', saved_tugas_3: "rusak" });
  assert.equal(readTugasSoal("1"), "A");
  assert.equal(readTugasSoal("2"), "B");
  assert.equal(readTugasSoal("3"), "");
  assert.equal(readTugasSoal("4"), "");
  assert.equal(formatTugasDate(""), "");
  assert.match(formatTugasDate("2026-12-10T23:59:00"), /2026 · 23\.59$/);
});

test("lampiran dari URL lama atau JSON tanpa nama memakai nama berkas tanpa query", () => {
  const url = "https://example.org/bab/Panduan%20UTS.pdf?download=1#page=3";
  for (const content of [url, JSON.stringify({ uploadedFileUrl: url })]) {
    const [block] = mapPreviewBlocks([{ type: "file", content }]);
    assert.deepEqual(previewAttachment(block), { url, name: "Panduan UTS.pdf" });
  }
});

test("lampiran mendukung kolom API terpisah dan mempertahankan nama dari server", () => {
  const url = "/storage/berkas.pdf";
  const [block] = mapPreviewBlocks([{ type: "file_upload", file_url: url, file_name: "Materi.pdf" }]);
  assert.deepEqual(previewAttachment(block), { url, name: "Materi.pdf" });
  assert.deepEqual(previewAttachment({ ...block, file_name: undefined }), { url, name: "berkas.pdf" });
});

test("lampiran rusak tidak membuat tautan kosong atau menghentikan pratinjau", () => {
  const block = { id: "1", type: "file", content: "{rusak" };
  assert.equal(previewAttachment(block), null);
  assert.equal(previewAttachment({ ...block, file_url: "data:text/plain,abc" }), null);
  assert.deepEqual(previewAttachment({ ...block, file_name: "Dokumen" }), { name: "Dokumen", url: null });
  assert.equal(previewAttachment({ ...block, file_url: "https://example.org/%ZZ" })?.name, "%ZZ");
});
