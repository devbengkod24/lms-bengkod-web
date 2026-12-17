import assert from "node:assert/strict";
import test from "node:test";
import Axios from "axios";
import type { ReadRequestOptions } from "../app/api/request";
import { getStudentNotifications } from "../features/student/notifications/services/notifications";
import type { ClassInformation } from "../features/student/notifications/types/studentNotifications";
import { getNotificationPage } from "../features/student/notifications/utils/pagination";

const enrolledPath = "/api/v2/categories/enrolled";
const dashboardPath = "/api/v3/student/dashboards";
const detail = (id: number) => `/api/v3/student/classrooms/${id}/detail`;
const unavailable = Symbol("source unavailable");

function announcement(id: number, classroomId: number): ClassInformation {
  return { id, classroom_id: classroomId, title: `Pengumuman ${id}`, description: "Pengumuman uji" };
}

function enrolled(...ids: number[]) {
  return { data: [{ classrooms: ids.map((id) => ({ id })) }] };
}

async function withResponses(
  responses: Record<string, unknown>,
  run: (calls: string[]) => Promise<void>,
) {
  const previous = Axios.defaults.adapter;
  const document = Object.getOwnPropertyDescriptor(globalThis, "document");
  const calls: string[] = [];
  let handlesMaintenanceLocally = true;
  Object.defineProperty(globalThis, "document", { configurable: true, value: { cookie: "access_token=synthetic" } });
  Axios.defaults.adapter = async (config) => {
    const path = new URL(config.url, "https://example.test").pathname;
    calls.push(path);
    handlesMaintenanceLocally &&= (config as ReadRequestOptions).handleMaintenanceLocally === true;
    const data = responses[path];
    if (data === undefined || data === unavailable) throw { response: { status: 503 } };
    return { config, data, status: 200, statusText: "OK", headers: {} };
  };
  try {
    await run(calls);
    assert.equal(handlesMaintenanceLocally, true);
  } finally {
    Axios.defaults.adapter = previous;
    if (document) Object.defineProperty(globalThis, "document", document);
    else Reflect.deleteProperty(globalThis, "document");
  }
}

test("partial failure preserves dashboard and classroom items, processes the next batch, and paginates 5–5–2", async () => {
  const timestamp = "2026-12-17T02:00:00Z";
  const recent = { ...announcement(12, 11), title: "Judul ringkasan", created_at: timestamp };
  const responses = {
    [enrolledPath]: enrolled(11, 22, 33, 44, 55, 11),
    [dashboardPath]: { data: { informations: [recent, announcement(1, 22)] } },
    [detail(11)]: { data: { class_informations: [announcement(12, 11)] } },
    [detail(22)]: unavailable,
    [detail(33)]: { data: { class_informations: [announcement(11, 33)] } },
    [detail(44)]: { data: { class_informations: [] } },
    [detail(55)]: { data: { class_informations: Array.from({ length: 9 }, (_, index) => announcement(index + 2, 55)) } },
  };
  await withResponses(responses, async (calls) => {
    const result = await getStudentNotifications(() => true);
    assert.equal(result.status, "partial");
    assert.deepEqual(calls.filter((path) => path.endsWith("/detail")), [11, 22, 33, 44, 55].map(detail));
    assert.equal(result.items.length, 12);
    assert.deepEqual(result.items[0], { ...announcement(12, 11), created_at: timestamp });
    assert.equal(result.items.at(-1)?.classroom_id, 22);

    const pages = [1, 2, 3].map((page) => getNotificationPage(result.items, page));
    assert.deepEqual(pages.map(({ visibleItems }) => visibleItems.length), [5, 5, 2]);
    assert.deepEqual(pages.flatMap(({ visibleItems }) => visibleItems.map(({ id }) => id)),
      [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);

    responses[detail(22)] = { data: { class_informations: [announcement(1, 22)] } };
    responses[detail(33)] = { data: { class_informations: [announcement(11, 33), announcement(1, 33)] } };
    const retried = await getStudentNotifications(() => true);
    assert.equal(retried.status, "complete");
    assert.deepEqual(retried.items.filter(({ id }) => id === 1).map(({ classroom_id }) => classroom_id), [22, 33]);
  });
});

test("the dashboard survives a failed enrollment list", async () => {
  const item = announcement(1, 11);
  await withResponses({ [enrolledPath]: unavailable, [dashboardPath]: { data: { informations: [item] } } }, async () => {
    assert.deepEqual(await getStudentNotifications(() => true), { status: "partial", items: [item] });
  });
});

test("HTTP 200 with a failed dashboard announcements section and failed classroom details is a total failure", async () => {
  await withResponses({
    [enrolledPath]: enrolled(11),
    [dashboardPath]: { data: { informations: [] }, meta: { sections: { informations: { ok: false } } } },
    [detail(11)]: unavailable,
  }, async () => {
    assert.deepEqual(await getStudentNotifications(() => true), { status: "failed", items: [] });
  });
});

test("a successful empty response and a partially failed empty response are distinct", async () => {
  const responses = { [enrolledPath]: enrolled(), [dashboardPath]: { data: { informations: [] } } };
  await withResponses(responses, async () => {
    assert.deepEqual(await getStudentNotifications(() => true), { status: "complete", items: [] });
    responses[enrolledPath] = undefined;
    assert.deepEqual(await getStudentNotifications(() => true), { status: "partial", items: [] });
    responses[dashboardPath] = undefined;
    assert.deepEqual(await getStudentNotifications(() => true), { status: "failed", items: [] });
  });
});
