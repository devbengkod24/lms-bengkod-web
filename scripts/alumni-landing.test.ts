import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { GET } from "../app/api/public/alumni-landing/route";
import { formatJobTitle } from "../features/landing/types/alumniLanding";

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
  id: 42, name: "Alumni", foto: "/api/v1/media/avatar.webp", headline: "Membangun produk digital",
  tahun_lulus: 2024, domisili: null, nama_job: "Studio", jabatan_job: "co_founder", keahlian: ["PHP"],
};
const metrics = { total_alumni_terdaftar: 275, total_karya_live: 12 };

function isKarya(url: RequestInfo | URL) {
  return String(url).includes("showcase-spotlight");
}

function alumniResponse(items: unknown[] = [alumni], counts: unknown = metrics) {
  return Response.json({ data: { items, metrics: counts } });
}

function karyaResponse(items: unknown[] = [karya], total = 12) {
  return Response.json({ data: { items, total_karya_live: total } });
}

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

for (const count of [0, 2, 6]) {
  test(`${count} profil tetap ${count} dan mengikuti urutan upstream`, async () => {
    configure();
    const items = Array.from({ length: count }, (_, index) => ({ ...alumni, id: 86 - index * 3 }));
    globalThis.fetch = async url => isKarya(url) ? karyaResponse([]) : alumniResponse(items);
    const response = await GET();
    const body = await response.json();
    assert.deepEqual(body.alumni.map((item: { id: number }) => item.id), items.map(item => item.id));
    assert.equal(body.sections.alumni.status, count ? "ready" : "empty");
    assert.equal(body.sections.spotlight.status, "empty");
    assert.equal(body.total_alumni_terdaftar, 275);
    assert.equal(body.total_karya_live, 12);
    assert.equal(body.degraded, false);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
  });
}

test("field banner/foto backend dipetakan ke URL absolut dan opsi fetch dibatasi", async () => {
  configure();
  globalThis.fetch = async (url, options) => {
    assert.equal(options?.cache, "no-store");
    assert.ok(options?.signal);
    assert.deepEqual(options?.headers, { Accept: "application/json" });
    assert.equal(String(url), isKarya(url) ? "https://alumni.example.test/api/v1/public/showcase-spotlight?limit=3" :
      "https://alumni.example.test/api/v1/public/alumni?limit=6");
    return isKarya(url) ? karyaResponse() : alumniResponse();
  };
  const body = await (await GET()).json();
  assert.equal(body.spotlight[0].banner_url, "https://alumni.example.test/api/v1/media/karya.webp");
  assert.equal(body.alumni[0].foto_url, "https://alumni.example.test/api/v1/media/avatar.webp");
  assert.equal(body.sections.spotlight.status, "ready");
  assert.equal(body.sections.alumni.status, "ready");
});

test("URL kosong, cacat, dan protokol selain HTTP(S) menjadi null", async () => {
  configure();
  const photos = [null, "  ", "https://[invalid", "ftp://example.test/avatar.webp", "https://cdn.example.test/avatar.webp"];
  globalThis.fetch = async url => isKarya(url) ?
    karyaResponse([{ ...karya, banner: undefined, banner_url: "https://cdn.example.test/banner.webp" }]) :
    alumniResponse(photos.map((foto, id) => ({ ...alumni, id: id + 1, foto })));
  const body = await (await GET()).json();
  assert.equal(body.spotlight[0].banner_url, "https://cdn.example.test/banner.webp");
  assert.deepEqual(body.alumni.map((item: { foto_url: string | null }) => item.foto_url),
    [null, null, null, null, "https://cdn.example.test/avatar.webp"]);
});

test("mapper hanya menyalin field publik dan label jabatan mengikuti enum", async () => {
  configure();
  const { foto, ...publicFields } = alumni;
  globalThis.fetch = async url => isKarya(url) ? karyaResponse() : alumniResponse([{
    ...alumni, status_karir: "bekerja", status_karir_label: "Bekerja", email: "private@example.test",
    nim: "private", no_hp: "private", eligibility: true, spotlight_sampai: "2026-12-31", foto_url: "https://other.test",
  }]);
  const body = await (await GET()).json();
  assert.deepEqual(body.alumni, [{ ...publicFields, foto_url: `https://alumni.example.test${foto}` }]);
  assert.deepEqual(["founder", "co_founder", "staff", "freelance", null].map(role =>
    formatJobTitle(role as Parameters<typeof formatJobTitle>[0])), ["Founder", "Co-Founder", "Staff", "Freelance", null]);
});

test("error HTTP salah satu endpoint tidak membuang bagian yang sehat", async () => {
  configure();
  globalThis.fetch = async url => isKarya(url) ? new Response(null, { status: 503 }) : alumniResponse();
  const body = await (await GET()).json();
  assert.equal(body.sections.spotlight.error, "upstream");
  assert.equal(body.sections.alumni.status, "ready");
  assert.equal(body.alumni.length, 1);
  assert.equal(body.degraded, true);
});

test("alumni gagal tidak menghasilkan nol palsu atau membuang karya", async () => {
  configure();
  globalThis.fetch = async url => isKarya(url) ? karyaResponse() : new Response(null, { status: 503 });
  const body = await (await GET()).json();
  assert.equal(body.sections.alumni.error, "upstream");
  assert.equal(body.sections.spotlight.status, "ready");
  assert.equal(body.total_alumni_terdaftar, null);
  assert.equal(body.total_karya_live, 12);
});

test("429 meneruskan waktu retry dan tidak langsung mengulang upstream", async () => {
  configure();
  let requests = 0;
  const now = Date.now();
  const retryDate = new Date(now + 120_000).toUTCString();
  globalThis.fetch = async url => {
    requests++;
    return new Response(null, { status: 429, headers: { "Retry-After": isKarya(url) ? "60" : retryDate } });
  };
  const body = await (await GET()).json();
  assert.equal(requests, 2);
  assert.equal(body.sections.alumni.error, "rate_limited");
  assert.equal(body.sections.spotlight.error, "rate_limited");
  assert.equal(body.retryAt, Date.parse(retryDate));
});

test("item atau metrik di luar kontrak ditandai invalid_response per bagian", async () => {
  configure();
  for (const item of [{ ...alumni, foto: undefined }, { ...alumni, tahun_lulus: "2024" },
    { ...alumni, headline: 1 }, { ...alumni, jabatan_job: "manager" }, { ...alumni, keahlian: [1] }]) {
    globalThis.fetch = async url => isKarya(url) ? karyaResponse() : alumniResponse([item]);
    const body = await (await GET()).json();
    assert.equal(body.sections.alumni.error, "invalid_response");
    assert.equal(body.sections.spotlight.status, "ready");
  }
  for (const value of [-1, 0.5, "12", null, undefined]) {
    globalThis.fetch = async url => isKarya(url) ? karyaResponse() : alumniResponse([], { ...metrics, total_alumni_terdaftar: value });
    const body = await (await GET()).json();
    assert.equal(body.sections.alumni.error, "invalid_response");
    assert.equal(body.total_alumni_terdaftar, null);
  }
  globalThis.fetch = async url => isKarya(url) ? karyaResponse([], -1) : alumniResponse([], {
    total_alumni_terdaftar: 0, total_karya_live: 0,
  });
  const body = await (await GET()).json();
  assert.equal(body.sections.spotlight.error, "invalid_response");
  assert.equal(body.total_alumni_terdaftar, 0);
  assert.equal(body.total_karya_live, 0);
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
