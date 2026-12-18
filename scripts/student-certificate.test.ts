import assert from "node:assert/strict";
import test from "node:test";
import { certificatePdfUrl, certificateValidity } from "../features/student/certificate/validity";

test("masa berlaku mengikuti waktu API dan batas 30 hari", () => {
  const now = Date.parse("2026-08-01T00:00:00+07:00");
  assert.equal(certificateValidity("2026-08-01T00:00:00+07:00", now), "expired");
  assert.equal(certificateValidity("2026-08-31T00:00:00+07:00", now), "expiring");
  assert.equal(certificateValidity("2026-08-31T00:00:01+07:00", now), "active");
  assert.equal(certificateValidity(null, now), "unlimited");
  assert.equal(certificateValidity("invalid", now), "unknown");
  assert.equal(certificateValidity(undefined, now), "unknown");
});

test("tautan unduh mempertahankan parameter URL dan menolak placeholder seeder", () => {
  for (const url of ["https://example.org/doc?id=1&version=2", "/storage/demo.pdf", "http://localhost:8001/demo.pdf"]) {
    assert.equal(certificatePdfUrl(url), url);
  }
  for (const url of [null, "", "http://inicertificate", "https://inicertificate/", "javascript:void(0)", "//example.org"]) {
    assert.equal(certificatePdfUrl(url), null);
  }
});
