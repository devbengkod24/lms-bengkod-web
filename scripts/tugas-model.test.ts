import test from "node:test";
import assert from "node:assert/strict";
import {
  fieldsToBlocks, sanitizeBlocks, toggleLock, totalPoints, type Block,
} from "../features/shared/kursus/form-builder/tugas/tugasModel";
import { assignmentPayload } from "../features/shared/classroom/utils/assignmentPayload";

const fields = [
  { id: 7, type: "longtext", content: " Soal ", sort_order: 1 },
  { id: 9, type: "file", content: "null", points: 100, is_locked: false, sort_order: 2 },
];
const text: Block = { id: "a", builder_field_id: 7, type: "longtext", content: " Soal ", order: 0, points: 40, is_locked: false };
const upload = { uploadedFileName: "soal.pdf", uploadedFileUrl: "https://example.org/soal.pdf" };
const file: Block = { ...text, id: "b", builder_field_id: 9, type: "file", content: JSON.stringify(upload), points: 60, order: 1 };
const draft = { title: "Latihan", blocks: [text, file], assignmentType: "uts" as const, startTime: "2026-12-21T08:00", deadline: "2026-12-22T10:00" };

test("API mempertahankan ID, urutan dan kunci serta menormalkan isi kosong", () => {
  const [first, second] = fieldsToBlocks(fields);
  assert.deepEqual(first, { ...text, id: "block_7", order: 1, points: 0, is_locked: true });
  assert.equal(second.builder_field_id, 9);
  assert.equal(second.content, " ");
  assert.equal(second.is_locked, false);
  assert.equal(second.points, 100);
});

test("template menambah blok baru tanpa membawa id asal", () => {
  const blocks = fieldsToBlocks(fields, 3);
  assert.deepEqual(blocks.map(b => [b.builder_field_id, b.order, b.is_locked]), [[null, 3, false], [null, 4, false]]);
  assert.notEqual(blocks[0].id, blocks[1].id);
});

test("mengunci mengosongkan poin dan membuka tidak mengembalikan poin lama", () => {
  assert.equal(totalPoints([]), 0);
  assert.equal(totalPoints([text, file]), 100);
  const locked = toggleLock(text);
  assert.equal(locked.is_locked, true);
  assert.equal(totalPoints([locked, file]), 60);
  assert.deepEqual(toggleLock(locked), { ...text, points: 0 });
});

test("sanitasi sebelum simpan menjaga lampiran dan mengisi konten kosong", () => {
  const blocks = sanitizeBlocks([{ ...text, content: "  " }, { ...file, content: "" }, file]);
  assert.equal(blocks[0].content, "-");
  assert.deepEqual(JSON.parse(blocks[1].content), { uploadedFileName: "", uploadedFileUrl: "" });
  assert.deepEqual(blocks[2], file);
});

test("tambah mengirim tipe, tanggal lokal, file JSON dan urutan satu-based tanpa id", () => {
  const common = { is_required: false, is_locked: false, correct_answer_text: null, options: [] };
  assert.deepEqual(assignmentPayload(draft), {
    title: draft.title, type: "uts", start_time: draft.startTime, end_time: draft.deadline,
    builder_fields: [
      { ...common, type: "longtext", content: "Soal", sort_order: 1, points: 40, file_url: null, file_name: null },
      { ...common, type: "file", content: JSON.stringify({ ...upload, label: "" }), sort_order: 2, points: 60,
        file_url: upload.uploadedFileUrl, file_name: upload.uploadedFileName },
    ],
  });
});

test("blok terkunci dari template tidak ikut menambah poin", () => {
  const [locked] = fieldsToBlocks([{ ...fields[1], is_locked: true }], 0);
  assert.equal(locked.points, 0);
  assert.equal(totalPoints([{ ...locked, points: 100 }]), 0);
  assert.equal(sanitizeBlocks([{ ...locked, points: 100 }])[0].points, 0);
});

test("label dan tipe file tanpa unggahan tetap berada di content", () => {
  const settings = { label: "Laporan", allowedTypes: "PDF" };
  const blocks = sanitizeBlocks([{ ...file, content: JSON.stringify(settings) }]);
  const [field] = assignmentPayload({ ...draft, blocks }).builder_fields;
  assert.deepEqual(JSON.parse(field.content), { uploadedFileName: "", uploadedFileUrl: "", ...settings });
  assert.equal(field.file_url, null);
});
