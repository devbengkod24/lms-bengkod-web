import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { draftAssignment, groupFields, sortFields } from "../features/shared/classroom/utils/assignmentDetail";

Object.assign(globalThis, { React });

const draft = {
  title: "  ", startTime: "2026-12-21T10:00", deadline: "", blocks: [
    { id: "a", type: "longtext", content: "Uraikan arsitektur.", is_locked: true, points: 0 },
    { id: "b", type: "file", content: JSON.stringify({ uploadedFileName: "", uploadedFileUrl: "https://example.com/berkas/ketentuan%20akhir.pdf" }), is_locked: true },
    { id: "c", type: "file", content: JSON.stringify({ uploadedFileName: "", uploadedFileUrl: "" }), is_locked: false, points: 40 },
    { id: "d", type: "file", content: " ", is_locked: false, points: 30 },
    { id: "e", type: "longtext", content: "", is_locked: false, points: 30 },
  ],
};

test("draf editor dipetakan ke bidang tugas mahasiswa tanpa jawaban atau nilai", () => {
  const assignment = draftAssignment(draft);
  assert.equal(assignment.title, "Tanpa Judul");
  assert.equal(assignment.start_time, "2026-12-21T10:00");
  assert.equal(assignment.end_time, undefined);
  const fields = assignment.builder_fields ?? [];
  assert.deepEqual(fields.map(field => field.id), [1, 2, 3, 4, 5]);
  assert.equal(fields[3].content, undefined);
  const groups = groupFields(fields);
  assert.deepEqual(groups.map(group => [group.title, group.items.length]), [["Detail Tugas", 2], ["Pengumpulan Tugas", 3]]);
  assert.deepEqual(sortFields([{ id: 2, type: "file", is_locked: true, sort_order: 2 }, { id: 1, type: "file", is_locked: true, sort_order: 1 }]).map(field => field.id), [1, 2]);
});

test("pratinjau admin memakai susunan halaman mahasiswa dan pengumpulan nonaktif", async () => {
  const { AssignmentDraftPreview } = await import("../features/shared/classroom/components/assignment-detail/AssignmentDraftPreview");
  const html = renderToStaticMarkup(React.createElement(AssignmentDraftPreview, { draft }));
  assert.match(html, /<h2[^>]*>Tanpa Judul<\/h2>/);
  assert.match(html, /Diberikan/);
  assert.doesNotMatch(html, /Tenggat|Belum Dikumpulkan|Sisa Waktu|Nilai Anda/);
  assert.match(html, /aria-label="Detail Tugas"[\s\S]*aria-label="Pengumpulan Tugas"/);
  assert.match(html, /Uraikan arsitektur\./);
  assert.match(html, />ketentuan akhir\.pdf</);
  assert.match(html, /href="https:\/\/example\.com\/berkas\/ketentuan%20akhir\.pdf"/);
  assert.equal(html.match(/type="file"/g)?.length, 2);
  assert.equal(new Set(html.match(/id="assignment-field-\d+-title"/g)).size, 3);
  assert.match(html, /40 poin[\s\S]*30 poin[\s\S]*30 poin/);
  assert.match(html, /<button[^>]*disabled=""[^>]*>Kumpulkan Tugas<\/button>/);
  assert.match(html, /Pengumpulan tidak aktif di pratinjau\./);
  assert.match(renderToStaticMarkup(React.createElement(AssignmentDraftPreview, { draft: null })), /Belum ada komponen tugas/);
  const lockedOnly = { ...draft, blocks: draft.blocks.slice(0, 1) };
  assert.doesNotMatch(renderToStaticMarkup(React.createElement(AssignmentDraftPreview, { draft: lockedOnly })), /Pengumpulan Tugas"/);
});

test("halaman mahasiswa tetap menampilkan status, nilai dan jawaban tersimpan", async () => {
  const { AssignmentDetailHeader } = await import("../features/shared/classroom/components/assignment-detail/AssignmentDetailHeader");
  const { AssignmentDetailSections } = await import("../features/shared/classroom/components/assignment-detail/AssignmentDetailSections");
  const assignment = { title: "Tugas 1", start_time: "2026-01-01T01:00:00Z", end_time: "2026-01-05T09:00:00Z" };
  const header = renderToStaticMarkup(React.createElement(AssignmentDetailHeader, { assignment, status: "graded", submittedAt: "2026-01-02T01:00:00Z", score: 88 }));
  assert.match(header, /<h1[^>]*>Tugas 1<\/h1>/);
  assert.match(header, /Sudah Dinilai/);
  assert.match(header, /88/);
  assert.match(header, /Dikumpulkan/);
  const fields = [{ id: 5, type: "longtext", is_locked: false, points: 20 }];
  const html = renderToStaticMarkup(React.createElement(AssignmentDetailSections, {
    fields, answers: [{ builder_field_id: 5, value_text: "Jawaban saya", score: 15 }], editing: false, graded: true,
    files: {}, textFor: () => "", onText: () => {}, onFile: () => {},
  }));
  assert.match(html, /Jawaban saya/);
  assert.match(html, /15 \/ 20 poin/);
  assert.doesNotMatch(html, /Kumpulkan Tugas/);
});
