import assert from "node:assert/strict";
import test from "node:test";
import { getApiErrorMessage as message, getApiSuccessMessage } from "../app/lib/apiErrors";
import { getErrorMessage } from "../features/shared/classroom/utils/classroomMessages";

const endpoint = "/api/v3/student/classrooms/327/assignments/1700/submit";
const failure = { message: "No response received for API Request to " + endpoint, request: {} };

test("pengiriman tugas tanpa konfirmasi dibedakan dari kegagalan unggah", () => {
  const expected = "Pengiriman jawaban belum terkonfirmasi. Periksa status tugas sebelum mengirim ulang.";
  for (const error of [failure, { code: "ETIMEDOUT" }, { status: 504 }]) {
    assert.equal(message(error, "Gagal", "assignment-submit"), expected);
  }
  assert.equal(message(failure), "Koneksi bermasalah. Periksa jaringan Anda.");
  assert.equal(getErrorMessage(failure, "Gagal"), message(failure));
});

test("pesan jaringan dan batas waktu tidak memuat rincian teknis", () => {
  assert.equal(message(new Error("Network Error")), message(failure));
  assert.equal(message({ ...failure, code: "ECONNABORTED" }), "Respons terlalu lama. Silakan coba lagi.");
  assert.equal(message({ message: "Error setting up API Request to " + endpoint }, "Gagal memuat"), "Gagal memuat");
  assert.equal(message({ message: "API POST Request for " + endpoint }, "Gagal memuat"), "Gagal memuat");
});

test("status HTTP dari request dan Axios menghasilkan pesan Indonesia", () => {
  for (const [status, text] of [
    [401, "Sesi Anda"], [403, "Anda tidak memiliki akses"], [404, "Data yang Anda cari"],
    [429, "Terlalu banyak"], [500, "Terjadi gangguan"], [503, "Layanan sedang"],
  ] as const) {
    assert.ok(message({ status, message: "API Request for " + endpoint }).startsWith(text));
    assert.ok(message({ response: { status }, message: "Request failed with status code " + status }).startsWith(text));
  }
  assert.equal(message({ status: 401 }, "Gagal masuk", "login"), "Gagal masuk");
  assert.equal(message({ status: 500, data: { message: "SQLSTATE internal" } }), message({ status: 500 }));
});

test("validasi backend tetap diutamakan termasuk errors Laravel dan urutan field", () => {
  const errors = { password: ["Kata sandi wajib diisi."], email: ["Email tidak valid."] };
  for (const error of [
    { status: 422, data: { error: errors } },
    { response: { status: 422, data: { meta: { errors } } } },
    { status: 422, data: { message: "Validasi gagal" }, body: { errors } },
    { meta: { errors } },
  ]) assert.equal(message(error), "Email tidak valid.");
  assert.equal(message({ status: 422, data: { error: "Tugas sudah dikumpulkan." } }, "Gagal", "assignment-submit"), "Tugas sudah dikumpulkan.");
  assert.equal(message({ status: 403, data: { message: "Kelas sudah tidak aktif" } }), "Kelas sudah tidak aktif");
  assert.equal(getApiSuccessMessage({ meta: { message: "Berhasil Masuk!" } }), "Berhasil Masuk!");
});
