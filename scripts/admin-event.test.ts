import assert from "node:assert/strict";
import test from "node:test";
import { findEvent } from "../features/admin/content/event/services/eventService";
import axios from "axios";

Object.defineProperty(globalThis, "document", { value: { cookie: "access_token=test" }, configurable: true });

function respond(data: unknown) {
  axios.defaults.adapter = async (config) => ({
    data: { data }, config, status: 200, statusText: "OK", headers: {},
  });
}

test("detail event kosong dan ID berbeda tidak dapat membuka form edit", async () => {
  respond(null);
  await assert.rejects(findEvent(3), /tidak valid/);
  respond({ id: 4, title: "Uji" });
  await assert.rejects(findEvent(3), /tidak valid/);
  respond({ id: 3, title: "Uji", date_event: "2026-01-10T00:00:00", images: [] });
  assert.equal((await findEvent(3)).dateEvent, "2026-01-10");
});
