import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { ClassroomDetailModel } from "../features/shared/classroom/hooks/useClassroomDetail";

// tsx runs the project's preserved JSX outside Next.js.
Object.assign(globalThis, { React });

// Node renders markup without Next.js's CSS loader in this test process.
require.extensions[".css"] = (module) => {
  module.exports = {};
};

async function render(role: "lecture" | "assistant", section: string, mobile = false, failed = false) {
  const { PremiumTeachingDetail } = await import("../features/shared/classroom/components/detail/PremiumTeachingDetail");
  const model = {
    role_user: role, activeSection: section, isMobile: mobile, classroomId: "7",
    searchTerm: "", currentPage: 1, currentPageInfo: 1, totalPages: 2, assignmentTotal: 6,
    assignmentStatus: failed ? "error" : "ready",
    tugas: [{ id: "51", title: "Proyek", type: "task", deadline: "2026-01-01T12:00:00Z",
      student: { total_submitted: 2, student_need_to_submit: 6 } }],
    kelas: [{
      classroom: { name: "Kelas Uji", id: 7, student_count: 1 },
      students: [{ id: 2, name: "Mahasiswa Uji", saved_score: null, task_score: 55, calculated_score: 72.5 }],
      presences: [{ id: 9, week: 1, presence_date: "2026-01-01", attendance_count: 1 }],
      assistants: [], courses: [], class_informations: [],
    }],
    studentSearchResults: [], classroomList: [],
  } as unknown as ClassroomDetailModel;
  return renderToStaticMarkup(React.createElement(PremiumTeachingDetail, { model }));
}

test("pertemuan bersama mempertahankan rute dan aksi tiap pengajar", async () => {
  const lecturer = await render("lecture", "pertemuan");
  assert.match(lecturer, /dashboard\/dosen\/kelas\/7\/9/);
  assert.match(lecturer, /Tambah Pertemuan/);
  assert.match(lecturer, /Hapus pertemuan 1/);
  assert.doesNotMatch(lecturer, /Penilaian Modul/);
  const assistant = await render("assistant", "pertemuan");
  assert.match(assistant, /dashboard\/asisten\/kelas\/7\/9/);
  assert.match(assistant, /Penilaian Modul/);
  assert.doesNotMatch(assistant, /Tambah Pertemuan|Hapus pertemuan/);
});

test("nilai akhir dan aksi mahasiswa mengikuti tampilan dosen sebelumnya", async () => {
  for (const mobile of [true, false]) {
    const html = await render("lecture", "mahasiswa", mobile);
    assert.match(html, /72\.50/);
    assert.match(html, /Konfirmasi Nilai/);
    assert.doesNotMatch(html, /title="(Hapus|Pindahkan) Mahasiswa"/);
    assert.equal(html.includes("Tambah Mahasiswa"), !mobile);
    const assistant = await render("assistant", "mahasiswa", mobile);
    assert.doesNotMatch(assistant, /Konfirmasi Nilai/);
  }
});

test("tugas V1 memakai jumlah pengumpulan, tautan, halaman server dan tombol coba lagi", async () => {
  const html = await render("lecture", "tugas");
  assert.match(html, /2\/6/);
  assert.match(html, /idClassroom=7&amp;idAssignment=51/);
  assert.match(html, /dari 6 tugas/);
  assert.match(await render("lecture", "tugas", false, true), /Coba lagi/);
});

test("asisten dapat mencoba lagi saat tugas gagal tanpa menampilkan baris lama", async () => {
  const html = await render("assistant", "tugas", false, true);
  assert.match(html, /Daftar tugas gagal dimuat/);
  assert.match(html, /Coba lagi/);
  assert.doesNotMatch(html, /Proyek/);
});
