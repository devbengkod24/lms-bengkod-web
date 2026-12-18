import assert from "node:assert/strict";
import test from "node:test";
import { findUser, listUsers } from "../features/admin/users/services/userService";
import { collectPages, pageOf } from "../features/admin/shared/list/pagination";
import axios from "axios";

Object.defineProperty(globalThis, "document", { value: { cookie: "access_token=test" }, configurable: true });

function respond(data: unknown) {
  axios.defaults.adapter = async (config) => ({
    data: { data }, config, status: 200, statusText: "OK", headers: {},
  });
}

test("detail pengguna tidak boleh kosong atau berasal dari akun lain", async () => {
  respond(null);
  await assert.rejects(findUser("mahasiswa", "1"), /tidak valid/);
  respond({ id: 2, name: "Uji", email: "qa@example.invalid" });
  await assert.rejects(findUser("mahasiswa", "1"), /tidak valid/);
});

test("filter asisten memakai API dan mempertahankan nilai nonaktif", async () => {
  let query = new URLSearchParams();
  axios.defaults.adapter = async (config) => {
    query = new URLSearchParams(config.url!.split("?")[1]);
    return { data: { data: [] }, config, status: 200, statusText: "OK", headers: {} };
  };
  await listUsers("asisten", "A&B", 1, 10, false);
  assert.equal(query.get("is_active"), "0");
  assert.equal(query.get("search"), "A&B");
});

test("akun nonaktif dari halaman berikutnya dapat muncul di halaman pertama hasil filter", async () => {
  const rows = await collectPages(async (page) => ({
    items: [{ id: page, isActive: page === 1 }],
    pagination: { current_page: page, total_pages: 2 },
  }), new AbortController().signal);
  const result = pageOf(rows.filter((item) => !item.isActive), 1);
  assert.equal(result.pagination.total, 1);
  assert.equal(result.items[0].id, 2);
});
