import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import test from "node:test";
import { getRouteRegex } from "next/dist/shared/lib/router/utils/route-regex";

const pages = readdirSync("app/(dashboard)/dashboard", { recursive: true })
  .map(file => file.replaceAll("\\", "/"))
  .filter(file => file.endsWith("/page.tsx"))
  .map(file => file.slice(0, -"/page.tsx".length).split("/"))
  .filter(parts => !parts.some(part => part.startsWith("_") || part.startsWith("@")))
  .map(parts => "/" + parts.filter(part => !part.startsWith("(")).join("/"))
  .map(path => ({ path, regex: getRouteRegex(path).re }));

const shared = [
  "event", "event/tambah", "event/7/edit",
  "kategori-kelas", "kategori-kelas/tambah", "kategori-kelas/7/edit",
  "kategori-learning-path", "kategori-learning-path/tambah", "kategori-learning-path/7/edit",
  "pengguna/asisten", "pengguna/asisten/tambah",
  "pengguna/dosen", "pengguna/dosen/tambah",
  "pengguna/mahasiswa", "pengguna/mahasiswa/tambah",
  "pertanyaan", "token",
];
const exclusive = ["pengguna/admin", "pengguna/admin/tambah", "log-aktivitas"];

for (const role of ["admin", "superadmin", "dosen", "asisten", "student"]) {
  test(`rute administrasi untuk ${role} tidak memiliki fallback lintas role`, () => {
    for (const suffix of [...shared, ...exclusive]) {
      const url = `/${role}/${suffix}`;
      const allowed = role === "superadmin" || (role === "admin" && shared.includes(suffix));
      const matches = pages.filter(page => page.regex.test(url));
      assert.equal(matches.length, allowed ? 1 : 0, url);
      if (allowed) assert.ok(matches[0].path.startsWith(`/${role}/`), url);
    }
  });
}
