import assert from "node:assert/strict";
import test from "node:test";
import axios from "axios";
import Cookies from "js-cookie";
import type { Absence } from "../features/shared/absence";
import { pageNumbers, pageOffset, visibleAbsences } from "../features/admin/absence/utils/absence";
import { loadAbsences, saveAbsenceReview } from "../features/shared/absence/services/absenceService";
import { absenceRole, absenceTotals, getStatusLabel, reviewDecision } from "../features/shared/absence/utils/absence";

test("filter keterangan admin memakai jenis izin pada halaman aktif tanpa mengubah data", () => {
  const rows = [{ absence_type: "SAKIT" }, { absence_type: "Izin" }] as Absence[];
  assert.deepEqual(visibleAbsences(rows, "Sakit"), [rows[0]]);
  assert.deepEqual(visibleAbsences(rows, "Lainnya"), []);
  assert.equal(visibleAbsences(rows, ""), rows);
  assert.equal(rows.length, 2);
});

test("nomor baris memakai ukuran halaman API dan navigasi tetap menjangkau halaman terakhir", () => {
  assert.equal(pageOffset({ current_page: 3, per_page: 10, total_pages: 9 }), 20);
  assert.deepEqual(pageNumbers(1, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(pageNumbers(5, 9), [1, null, 4, 5, 6, null, 9]);
});

test("hanya superadmin memakai alias admin untuk API absensi", () => {
  assert.equal(absenceRole("superadmin"), "admin");
  for (const role of ["admin", "asisten", "dosen"]) assert.equal(absenceRole(role), role);
});

test("filter, pencarian, dan pagination tetap memakai parameter absensi lama", async t => {
  const urls: string[] = [];
  t.mock.method(Cookies, "get", () => "test");
  t.mock.method(axios, "get", async (url: string) => {
    urls.push(url.slice(url.indexOf("/api/v1/")));
    return { data: { data: [], meta: { pagination: { total_pages: 5 } } } };
  });
  const base = "/api/v1/dosen/presences/absences?search=Test&page=2&limit=3";
  for (const filter of ["semua", "menunggu", "approved", "rejected"]) {
    assert.deepEqual(await loadAbsences("dosen", "Test", 2, filter), { rows: [], pagination: { total_pages: 5 } });
  }
  assert.deepEqual(urls, [base, ...[1, 2, 3].map(code => base + "&approve_status=" + code)]);
});

test("label data kosong mengikuti filter dan statistik global memakai total dari API", () => {
  assert.deepEqual(["semua", "menunggu", "approved", "rejected"].map(getStatusLabel),
    ["Absensi", "Menunggu", "Diterima", "Ditolak"]);
  assert.deepEqual(absenceTotals({ total: 12, menunggu: 2, ditolak: 1 }), {
    totalAll: 12, totalMenunggu: 2, totalApproved: 0, totalRejected: 1,
  });
});

test("setujui dan tolak menjaga ID pertemuan, ID izin, status, dan keterangan", async t => {
  const calls: unknown[] = [];
  t.mock.method(Cookies, "get", () => "test");
  t.mock.method(axios, "post", async (url: string, body: unknown) => {
    calls.push([url.slice(url.indexOf("/api/v1/")), body]);
    return { data: { meta: { message: "Tersimpan" } } };
  });
  for (const action of ["approve", "reject"] as const) {
    const review = { presenceId: 17, absenceId: 8, action };
    assert.equal(await saveAbsenceReview("admin", review, "Catatan", reviewDecision(action)), "Tersimpan");
  }
  const url = "/api/v1/admin/presences/17/absences/8";
  assert.deepEqual(calls, [
    [url, { approve_status: 2, approve_note: "Catatan" }],
    [url, { approve_status: 3, approve_note: "Catatan" }],
  ]);
});
