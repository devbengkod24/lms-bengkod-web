import assert from "node:assert/strict";
import test from "node:test";
import axios from "axios";

Object.defineProperty(globalThis, "document", { value: { cookie: "access_token=test" }, configurable: true });
import { listTokens } from "../features/admin/token/services/tokenService";

test("pencarian token dilakukan di server bersama filter dan pagination", async () => {
  let query = new URLSearchParams();
  axios.defaults.adapter = async (config) => {
    query = new URLSearchParams(config.url!.split("?")[1]);
    return { data: { data: [] }, config, status: 200, statusText: "OK", headers: {} };
  };
  await listTokens("0", "1", 1, 10, " A+B ");
  assert.equal(query.get("search"), "A+B");
  assert.equal(query.get("page"), "1");
  assert.equal(query.get("used"), "0");
  assert.equal(query.get("expired"), "1");
  await listTokens("", "", 2);
  assert.equal(query.has("used"), false);
  assert.equal(query.has("expired"), false);
  assert.equal(query.has("search"), false);
});
