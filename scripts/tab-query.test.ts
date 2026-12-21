import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { resolveTab } from "../features/shared/hooks/useTabQuery";

Object.assign(globalThis, { React });

test("kelas premium hanya mengaktifkan penilaian modul bagi peran yang memiliki tab itu", async () => {
  const { premiumSections } = await import("../features/shared/classroom/components/detail/PremiumTabs");
  for (const role of ["admin", "superadmin", "lecture", "assistant"]) {
    const tabs = premiumSections(role).map(item => item.id);
    const options = { valueOfTab: (id: string) => id === "penilaian" ? "penilaian-modul" : id };
    assert.equal(resolveTab(tabs, "penilaian-modul", options), role === "assistant" ? "penilaian" : "pertemuan");
    assert.equal(resolveTab(tabs, "tugas", options), "tugas");
  }
});

test("kelas free mengabaikan tab eksklusif premium dan tautan nilai lama", async () => {
  const { FREE_SECTIONS } = await import("../features/shared/classroom/components/detail/PremiumTabs");
  const tabs = FREE_SECTIONS.map(item => item.id);
  assert.equal(resolveTab(tabs, "tugas", { fallback: "penilaian" }), "mahasiswa");
  assert.equal(resolveTab(tabs, "informasi"), "informasi");
});

test("tautan lama dipakai saat tidak ada tab, pilihan eksplisit mendapat prioritas", () => {
  const tabs = ["pertemuan", "penilaian", "tugas"];
  assert.equal(resolveTab(tabs, null, { fallback: "penilaian" }), "penilaian");
  assert.equal(resolveTab(tabs, "pertemuan", { fallback: "penilaian" }), "pertemuan");
  assert.equal(resolveTab(tabs, "tugas", { fallback: "penilaian" }), "tugas");
  assert.equal(resolveTab(["QUIZ", "ASSIGNMENT"], "ASSIGNMENT"), "ASSIGNMENT");
});

test("tab dengan label tetap dapat dipilih lewat slug yang berbeda", () => {
  const options = { valueOfTab: (label: string) => label.toLowerCase().replaceAll(" ", "-") };
  const tabs = ["Tugas", "Kehadiran", "Pengumuman", "Detail Nilai"];
  assert.equal(resolveTab(tabs, "detail-nilai", options), "Detail Nilai");
  assert.equal(resolveTab(tabs, "pengumuman", options), "Pengumuman");
  assert.equal(resolveTab(tabs, "mahasiswa", options), "Tugas");
});
