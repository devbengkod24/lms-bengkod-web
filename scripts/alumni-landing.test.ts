import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { GET } from "../app/api/public/alumni-landing/route";

const originalFetch = globalThis.fetch;
const originalBase = process.env.ALUMNI_API_URL;
const originalMock = process.env.ALUMNI_DEV_MOCK;

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalBase === undefined) delete process.env.ALUMNI_API_URL;
  else process.env.ALUMNI_API_URL = originalBase;
  if (originalMock === undefined) delete process.env.ALUMNI_DEV_MOCK;
  else process.env.ALUMNI_DEV_MOCK = originalMock;
});

function configure() {
  process.env.ALUMNI_API_URL = "https://alumni.example.test/";
  process.env.ALUMNI_DEV_MOCK = "0";
}

const karya = {
  post_id: 7, nama: "Karya", tagline: "Deskripsi", link: "https://example.test",
  author_name: "Alumni", kategori_industri_label: "Teknologi", stack: ["PHP"],
  banner: "/api/v1/media/karya.webp",
};
const alumni = {
  id: 1, name: "Alumni", status_karir_label: "Bekerja", keahlian: ["PHP"],
  foto: "/api/v1/media/avatar.webp",
};

test("konfigurasi kosong atau bukan origin tidak memanggil upstream", async () => {
  configure();
  globalThis.fetch = async () => { throw new Error("Must not fetch"); };
  for (const value of ["", "not-a-url", "ftp://alumni.test", "https://alumni.test/api/v1", "https://user:password@alumni.test"]) {
    process.env.ALUMNI_API_URL = value;
    const body = await (await GET()).json();
    assert.equal(body.sections.spotlight.error, "configuration");
    assert.equal(body.sections.alumni.error, "configuration");
    assert.equal(body.degraded, true);
  }
});

test("daftar kosong yang valid dibedakan dari kegagalan", async () => {
  configure();
  globalThis.fetch = async () => Response.json({ data: { items: [] } });
  const response = await GET();
  const body = await response.json();
  assert.equal(body.sections.spotlight.status, "empty");
  assert.equal(body.sections.alumni.status, "empty");
  assert.equal(body.degraded, false);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
});

test("field banner/foto backend dipetakan ke URL absolut dan opsi fetch dibatasi", async () => {
  configure();
  globalThis.fetch = async (url, options) => {
    assert.equal(options?.cache, "no-store");
    assert.ok(options?.signal);
    return Response.json({ data: { items: String(url).includes("spotlight") ? [karya] : [alumni] } });
  };
  const body = await (await GET()).json();
  assert.equal(body.spotlight[0].banner_url, "https://alumni.example.test/api/v1/media/karya.webp");
  assert.equal(body.alumni[0].foto_url, "https://alumni.example.test/api/v1/media/avatar.webp");
  assert.equal(body.sections.spotlight.status, "ready");
  assert.equal(body.sections.alumni.status, "ready");
});

test("URL CDN dan field media lama tetap diterima; protokol berbahaya ditolak", async () => {
  configure();
  globalThis.fetch = async url => Response.json({ data: { items: String(url).includes("spotlight") ?
    [{ ...karya, banner: undefined, banner_url: "https://cdn.example.test/banner.webp" }] :
    [{ ...alumni, foto: undefined, foto_url: "javascript:alert(1)" }] } });
  const body = await (await GET()).json();
  assert.equal(body.spotlight[0].banner_url, "https://cdn.example.test/banner.webp");
  assert.equal(body.alumni[0].foto_url, null);
});

test("error HTTP salah satu endpoint tidak membuang bagian yang sehat", async () => {
  configure();
  globalThis.fetch = async url => String(url).includes("spotlight") ?
    new Response(null, { status: 503 }) : Response.json({ data: { items: [alumni] } });
  const body = await (await GET()).json();
  assert.equal(body.sections.spotlight.error, "upstream");
  assert.equal(body.sections.alumni.status, "ready");
  assert.equal(body.alumni.length, 1);
  assert.equal(body.degraded, true);
});

test("koneksi gagal dan timeout memiliki kode berbeda", async () => {
  configure();
  for (const [name, expected] of [["TypeError", "connection"], ["TimeoutError", "timeout"]]) {
    globalThis.fetch = async () => { const error = new Error("Unavailable"); error.name = name; throw error; };
    const body = await (await GET()).json();
    assert.equal(body.sections.spotlight.error, expected);
    assert.equal(body.sections.alumni.error, expected);
  }
});

test("JSON rusak, envelope salah, dan item salah tidak dianggap data kosong", async () => {
  configure();
  for (const payload of ["not json", JSON.stringify({ data: [] }), JSON.stringify({ data: { items: [null] } })]) {
    globalThis.fetch = async () => new Response(payload, { headers: { "Content-Type": "application/json" } });
    const body = await (await GET()).json();
    assert.equal(body.sections.spotlight.error, "invalid_response");
    assert.equal(body.sections.alumni.error, "invalid_response");
    assert.equal(body.degraded, true);
  }
});
