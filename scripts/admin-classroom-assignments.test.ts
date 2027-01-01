import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { ClassroomDetailModel } from "../features/shared/classroom/hooks/useClassroomDetail";
import type { DetailProps } from "../features/shared/classroom/types/classroomDetail";

Object.assign(globalThis, { React });

const task = (id: number, title: string, type = "task", summary = true) => ({
  id: String(id), title, type, start_time: "2026-01-01T01:00:00Z", end_time: "2026-01-05T09:00:00Z",
  deadline: "2026-01-04T09:00:00Z", file: id === 1 ? "https://example.com/berkas/soal-uji.pdf" : null,
  ...(summary ? { submission_summary: { submitted: 3, total_students: 8 } } : {}),
});

async function render(role: string, tugas: ReturnType<typeof task>[]) {
  const { PremiumAssignments } = await import("../features/shared/classroom/components/detail/assignments/PremiumAssignments");
  const item = { classroom: { id: 7 } } as unknown as DetailProps["item"];
  const model = { role_user: role, tugas, assignmentStatus: "ready", isMobile: false } as unknown as ClassroomDetailModel;
  return renderToStaticMarkup(React.createElement(PremiumAssignments, { item, model }));
}

test("admin dan superadmin memakai baris tugas pengajar tanpa tombol penilaian", async () => {
  const rows = [task(1, "Tugas Uji"), task(2, "UTS Uji", "uts"), task(3, "UAS Uji", "uas")];
  for (const role of ["admin", "superadmin"]) {
    const html = await render(role, rows);
    assert.match(html, />Tugas<\/th><th[^>]*>Tipe<\/th><th[^>]*>Tenggat<\/th><th[^>]*>Status/);
    assert.doesNotMatch(html, />No<\/th>|>Deadline<\/th>/);
    assert.match(html, /3\/8/);
    assert.match(html, /soal-uji\.pdf/);
    assert.match(html, /Aksi lainnya untuk Tugas Uji/);
    assert.doesNotMatch(html, /Penilaian/);
    assert.match(html, /Tambah Tugas \/ Ujian/);
    assert.match(html, /7\/tambah-tugas\?idClassroom=7/);
    assert.match(html, />UTS</);
    assert.match(html, /dari 3 tugas/);
  }
});

test("admin mempertahankan empat baris per halaman dan pesan daftar kosong", async () => {
  const many = [1, 2, 3, 4, 5].map(id => task(id, `Tugas ${id}`));
  const html = await render("admin", many);
  assert.match(html, /Menampilkan 1–4 dari 5 tugas/);
  assert.doesNotMatch(html, /Tugas 5/);
  assert.match(await render("admin", []), /Tidak ada tugas untuk ditampilkan/);
});

test("pengumpulan tanpa data dari API admin tampil sebagai tanda kosong, bukan 0/0", async () => {
  const html = await render("admin", [task(1, "Tugas Uji", "task", false)]);
  assert.doesNotMatch(html, /0\/0|mahasiswa<\/span>/);
  assert.match(html, /<span class="text-muted-foreground"><span class="sm:hidden">Pengumpulan: <\/span>-<\/span>/);
});

test("asisten tetap punya penilaian dan lima baris per halaman", async () => {
  const many = [1, 2, 3, 4, 5, 6].map(id => task(id, `Tugas ${id}`));
  const html = await render("assistant", many);
  assert.match(html, /Penilaian Tugas 1/);
  assert.match(html, /7\/penilaian\?idClassroom=7&amp;idAssignment=1/);
  assert.match(html, /Menampilkan 1–5 dari 6 tugas/);
});
