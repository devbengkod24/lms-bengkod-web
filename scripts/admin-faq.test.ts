import assert from "node:assert/strict";
import test from "node:test";
import axios from "axios";

Object.defineProperty(globalThis, "document", { value: { cookie: "access_token=test" }, configurable: true });
import { listFaqs, saveFaq } from "../features/admin/content/faq/services/faqService";

test("filter status FAQ dan karakter khusus dikirim ke API, status 2 tetap tersimpan", async () => {
  const calls: { url: string; body?: string }[] = [];
  axios.defaults.adapter = async (config) => {
    calls.push({ url: config.url!, body: config.data });
    return { data: { data: [] }, config, status: 200, statusText: "OK", headers: {} };
  };
  await listFaqs("A & B", 1, 10, 2);
  const query = new URLSearchParams(calls[0].url.split("?")[1]);
  assert.equal(query.get("search"), "A & B");
  assert.equal(query.get("status"), "2");
  await saveFaq({ id: 1, question: "Apa?", answer: "Contoh", status: 2 });
  assert.equal(JSON.parse(calls[1].body!).status, 2);
});
