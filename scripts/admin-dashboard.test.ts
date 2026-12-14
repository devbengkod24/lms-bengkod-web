import assert from "node:assert/strict";
import { test } from "node:test";
import { createDashboardLoader } from "../features/admin/dashboard/services/dashboardRequests";
import type { DashboardData } from "../features/admin/dashboard/types";
import { buildBarCharts, buildTrendSeries } from "../features/admin/dashboard/utils/charts";

const emptyDashboard: DashboardData = {
  cards: { total_students: 0, total_courses: 0, active_classes: 0, total_learning_paths: 0 },
  recent_contents: [], top_5_popular_courses: [], popularitas: [], sertifikasi: [], tren: [], submission_activity: [],
};

test("permintaan tahun yang sama dibagi saat paralel dan selama satu menit, terpisah per dashboard", async (t) => {
  const requests: number[] = [];
  const fetchYear = async (year: number) => {
    requests.push(year);
    return emptyDashboard;
  };
  let now = 0;
  t.mock.method(Date, "now", () => now);
  const admin = createDashboardLoader(fetchYear);
  const superadmin = createDashboardLoader(fetchYear);
  await Promise.all([admin(2026), admin(2026)]);
  assert.deepEqual(requests, [2026]);
  now = 59_999;
  await Promise.all([2024, 2025, 2026].map(admin));
  assert.deepEqual(requests, [2026, 2024, 2025]);
  await superadmin(2026);
  now = 60_000;
  await admin(2026);
  assert.deepEqual(requests, [2026, 2024, 2025, 2026, 2026]);
});

test("permintaan yang gagal dapat dicoba ulang tanpa menunggu cache kedaluwarsa", async () => {
  let attempts = 0;
  const load = createDashboardLoader(async () => {
    if (++attempts === 1) throw new Error("offline");
    return emptyDashboard;
  });
  await assert.rejects(load(2026), /offline/);
  assert.equal(await load(2026), emptyDashboard);
  assert.equal(attempts, 2);
});

test("tren memakai lima peringkat tahun pilihan dan mengisi tahun tanpa data dengan nol", () => {
  const paths = ["A", "B", "C", "D", "E", "F"].map((name, id) => ({
    id, name, image: null, student_count: id + 1,
  }));
  const trend = buildTrendSeries(
    [2025, 2026],
    [{ tren: [{ ...paths[0], student_count: 99 }, paths[1]] }, { tren: paths }],
    2026,
  );

  assert.deepEqual(trend.top5Lps, ["F", "E", "D", "C", "B"]);
  assert.deepEqual(trend.rows, [
    { tahun: 2025, F: 0, E: 0, D: 0, C: 0, B: 2 },
    { tahun: 2026, F: 6, E: 5, D: 4, C: 3, B: 2 },
  ]);
});

test("grafik mengurutkan nilai, menyingkat label, dan mempertahankan nama lengkap serta urutan sumber", () => {
  const first = { id: 1, name: "A", image: null };
  const second = { id: 2, name: "Pemrograman", image: null };
  const popularitas = [{ ...first, class_count: 1 }, { ...second, class_count: 10 }];
  const sertifikasi = [{ ...second, student_count: 3 }, { ...first, student_count: 20 }];
  const result = buildBarCharts({ popularitas, sertifikasi });

  assert.equal(result.popularitasData[0].nama, "Pemrogra…");
  assert.equal(result.popularitasData[0].namaFull, second.name);
  assert.deepEqual(result.popularitasData.map((item) => item.color), ["#1E3A8A", "#93C5FD"]);
  assert.deepEqual(result.sertifikasiData.map((item) => item.value), [20, 3]);
  assert.equal(result.popularitasMax, 15);
  assert.equal(result.sertifikasiMax, 25);
  assert.equal(popularitas[0].id, first.id);
  assert.equal(sertifikasi[0].id, second.id);
});

test("sertifikasi mempertahankan semua hasil dan menandai nilai tertinggi yang sama", () => {
  const sertifikasi = Array.from({ length: 10 }, (_, id) => ({
    id, name: String(id), image: null, student_count: Math.min(id + 1, 9),
  }));
  const { sertifikasiData } = buildBarCharts({ popularitas: [], sertifikasi });
  assert.equal(sertifikasiData.length, 10);
  assert.equal(sertifikasiData.filter((item) => item.color === "#1E3A8A").length, 2);
});

test("grafik kosong tetap memiliki batas sumbu positif", () => {
  assert.deepEqual(buildBarCharts(null), {
    popularitasData: [], popularitasMax: 5, sertifikasiData: [], sertifikasiMax: 5,
  });
  assert.deepEqual(buildTrendSeries([2026], [{ tren: [] }], 2026), {
    rows: [{ tahun: 2026 }], top5Lps: [],
  });
});
