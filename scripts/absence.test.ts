import assert from "node:assert/strict";
import test from "node:test";
import axios from "axios";
import Cookies from "js-cookie";
import type { Absence } from "../features/shared/absence";
import { pageNumbers, pageOffset, visibleAbsences } from "../features/shared/absence/utils/management";
import { loadAbsenceRole, loadAbsences, loadAbsenceStats, saveAbsenceReview } from "../features/shared/absence/services/absenceService";
import { absenceRole, absenceTotals, getStatusLabel, reviewDecision } from "../features/shared/absence/utils/absence";

test("filter keterangan memakai jenis izin pada halaman aktif tanpa mengubah data", () => {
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
  for (const role of ["admin", "assistant", "lecture"]) assert.equal(absenceRole(role), role);
});

test("filter, pencarian, dan pagination tetap memakai parameter absensi lama", async t => {
  const urls: string[] = [];
  t.mock.method(Cookies, "get", () => "test");
  t.mock.method(axios, "get", async (url: string) => {
    urls.push(url.slice(url.indexOf("/api/v1/")));
    return { data: { data: [], meta: { pagination: { total_pages: 5 } } } };
  });
  const base = "/api/v1/lecture/presences/absences?search=Test&page=2&limit=3";
  for (const filter of ["semua", "menunggu", "approved", "rejected"]) {
    assert.deepEqual(await loadAbsences("lecture", "Test", 2, filter), { rows: [], pagination: { total_pages: 5 } });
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

for (const [sessionRole, apiRole] of Object.entries({
  admin: "admin", superadmin: "admin", assistant: "assistant", lecture: "lecture",
})) {
  test(`absensi ${sessionRole} memakai endpoint sesi untuk daftar, statistik, dan verifikasi`, async t => {
    const calls: unknown[] = [];
    const stats = { total: 2, menunggu: 1, diterima: 1, ditolak: 0 };
    t.mock.method(Cookies, "get", () => "test");
    t.mock.method(axios, "get", async (url: string) => {
      const path = url.slice(url.indexOf("/api/v1/"));
      calls.push(path);
      if (path === "/api/v1/auth/role") return { data: { data: { role: sessionRole } } };
      if (path.endsWith("/stats")) return { data: { data: stats } };
      return { data: { data: [], meta: { pagination: { total_pages: 1 } } } };
    });
    t.mock.method(axios, "post", async (url: string, body: unknown) => {
      calls.push([url.slice(url.indexOf("/api/v1/")), body]);
      return { data: { meta: { message: "Tersimpan" } } };
    });

    const role = await loadAbsenceRole();
    assert.equal(role, apiRole);
    await loadAbsences(role, "", 1, "semua");
    assert.deepEqual(await loadAbsenceStats(role), stats);
    for (const action of ["approve", "reject"] as const) {
      const review = { presenceId: 17, absenceId: 8, action };
      assert.equal(await saveAbsenceReview(role, review, "Catatan", reviewDecision(action)), "Tersimpan");
    }
    const base = `/api/v1/${apiRole}/presences`;
    assert.deepEqual(calls, [
      "/api/v1/auth/role",
      base + "/absences?search=&page=1&limit=3",
      base + "/absences/stats",
      [base + "/17/absences/8", { approve_status: 2, approve_note: "Catatan" }],
      [base + "/17/absences/8", { approve_status: 3, approve_note: "Catatan" }],
    ]);
  });
}

test("karakter khusus pada pencarian absensi tidak mengubah status atau halaman", async t => {
  const search = "A+B &approve_status=3#izin";
  const urls: URL[] = [];
  t.mock.method(Cookies, "get", () => "test");
  t.mock.method(axios, "get", async (url: string) => {
    urls.push(new URL(url.slice(url.indexOf("/api/")), "https://example.test"));
    return { data: { data: [], meta: { pagination: { total_pages: 4 } } } };
  });
  await loadAbsences("assistant", search, 2, "approved");
  assert.equal(urls[0].pathname, "/api/v1/assistant/presences/absences");
  const params = urls[0].searchParams;
  assert.equal(params.get("search"), search);
  assert.deepEqual(params.getAll("approve_status"), ["2"]);
  assert.equal(params.get("page"), "2");
  assert.equal(params.get("limit"), "3");
});
