import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";

import { getNavigation, groupNavigation } from "../../features/shared/dashboard-navigation/config";
import { toMenuSnapshot } from "../../features/shared/dashboard-navigation/utils/menu-snapshot";
import type { DashboardRole } from "../../features/shared/dashboard-navigation/types/nav";

const fixturePath = path.join(__dirname, "legacy-menu.fixture.json");
const fixture: Record<DashboardRole, unknown> = JSON.parse(fs.readFileSync(fixturePath, "utf8"));

const ROLES: DashboardRole[] = ["superadmin", "admin", "dosen", "asisten", "student"];

test("Kelas Aktif dan Riwayat Kelas mahasiswa masing-masing punya tautan langsung", () => {
  const items = getNavigation("student");
  const history = items.find(item => item.id === "riwayat-kelas");
  assert.equal(history?.href, "/dashboard/student/kelas");
  assert.ok(!history?.dynamicChildren && !history?.children);
  const active = items.find(item => item.id === "kelas");
  assert.equal(active?.href, "/dashboard/student/classroom");
  assert.equal(active?.tourId, "tour-kelas");
  assert.ok(!active?.dynamicChildren && !active?.children);
});

test("Kelas asisten dan dosen langsung membuka daftar tanpa submenu", () => {
  for (const role of ["asisten", "dosen"] as const) {
    const item = getNavigation(role).find(entry => entry.id === "kelas");
    assert.equal(item?.href, `/dashboard/${role}/kelas`);
    assert.ok(!item?.dynamicChildren && !item?.children);
  }
});

for (const role of ROLES) {
  test(`grup sidebar ${role} hanya menampilkan menu role tersebut satu kali`, () => {
    const items = getNavigation(role);
    const groups = groupNavigation(items);
    const titles = ["Menu Utama", "Akademik"];
    if (role !== "asisten" && role !== "dosen") titles.push("Kurikulum & Konten");
    if (role === "admin" || role === "superadmin") titles.push("Sistem");
    assert.deepEqual(groups.map((group) => group.title), titles);
    assert.deepEqual(groups[0].items.map((item) => item.id), ["dashboard"]);
    assert.ok(groups.every((group) => group.items.length > 0));
    assert.deepEqual(groups.flatMap((group) => group.items.map((item) => item.id)).sort(), items.map((item) => item.id).sort());
  });

  test(`menu ${role} sama persis dengan snapshot legacy`, () => {
    const snapshot = toMenuSnapshot(getNavigation(role));
    assert.deepEqual(snapshot, fixture[role]);
  });
}

test("ID panel submenu stabil saat posisi React berubah dan tombol mengontrol panel yang benar", async () => {
  const React = await import("react");
  Object.assign(globalThis, { React });
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { SidebarProvider } = await import("../../features/shared/ui");
  const { NavMenuItem } = await import("../../features/shared/dashboard-navigation/components/NavMenuItem");

  for (const role of ROLES) {
    const ids = new Set<string>();
    for (const item of getNavigation(role).filter(entry => entry.children || entry.dynamicChildren)) {
      // Slot kosong mengubah posisi useId tanpa menambah elemen HTML.
      const render = (open: boolean, shifted: boolean) => {
        const entry = React.createElement(NavMenuItem, {
          item: { ...item, children: [] }, isActive: () => open,
        });
        const tree = shifted ? React.createElement(React.Fragment, null, null, entry) : entry;
        const html = renderToStaticMarkup(React.createElement(SidebarProvider, null,
          React.createElement("ul", null, tree)));
        const panel = html.match(/<div [^>]*\bid="([^"]+)"/)?.[1];
        assert.ok(panel, item.id);
        if (open) assert.equal(html.match(/aria-controls="([^"]+)"/)?.[1], panel);
        return panel;
      };
      const id = render(false, false);
      assert.equal(render(false, true), id);
      assert.equal(render(true, true), id);
      assert.ok(!ids.has(id));
      ids.add(id);
    }
  }
});
