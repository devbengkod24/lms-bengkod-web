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

const contentRoutes = [
  "kelas/7/edit/free", "kelas/7/edit/premium",
  "kursus", "kursus/tambah", "kursus/7", "kursus/7/edit", "kursus/7/section",
  "kursus/7/section/3", "kursus/7/section/3/tambah",
  "kursus/7/section/3/sub/form-builder", "kursus/7/section/3/sub/preview",
  "learning-path", "learning-path/tambah", "learning-path/7",
  "learning-path/7/edit", "learning-path/7/tambah", "learning-path/7/3/edit",
  "template", "template/builder", "template/builder/7", "template/preview/7",
];

for (const role of ["admin", "superadmin", "dosen", "asisten", "student"]) {
  test(`rute konten dan edit kelas untuk ${role} tidak memakai halaman dinamis staf`, () => {
    for (const suffix of contentRoutes) {
      const url = `/${role}/${suffix}`;
      const matches = pages.filter(page => page.regex.test(url));
      // Static segments such as "tambah" may also match a sibling [id].
      assert.ok(matches.every(page => page.path.startsWith(`/${role}/`)), url);
      if (role === "admin" || role === "superadmin") {
        assert.ok(matches.length > 0, url);
      } else if (role === "student" && suffix.startsWith("learning-path/") && suffix.split("/").length === 2) {
        assert.deepEqual(matches.map(page => page.path), ["/student/learning-path/[id]"], url);
      } else {
        assert.equal(matches.length, role === "student" && suffix === "learning-path" ? 1 : 0, url);
      }
    }
  });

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
