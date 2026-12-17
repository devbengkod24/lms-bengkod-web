import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import Axios from "axios";
import { autosaveQuizAnswers, getQuizSubmission, startQuizSession, submitQuizAnswer } from "../app/api/kursus";
import { resolveClassroomId, withCourseClassroom } from "../app/lib/classroom";

const classrooms = [{ id: 11, path_id: 1 }, { id: 22, path_id: 2 }];
const answers = [{ builder_field_id: 1, value_text: "Jawaban uji" }];
const originalAdapter = Axios.defaults.adapter;
let cookie: { cookie: string };
let posts: { url: string; classroomId: number }[];
let checkedClassrooms: number[];
let failLookup: boolean;
let omitListPathIds: boolean;
let failSubmit: boolean;
let failDetail: number | null;
let expiredClassroom: number | null;

beforeEach(() => {
  posts = [];
  checkedClassrooms = [];
  failLookup = false;
  omitListPathIds = false;
  failSubmit = false;
  failDetail = null;
  expiredClassroom = null;
  cookie = { cookie: "access_token=synthetic; current_classroom_id=11" };
  Object.defineProperty(globalThis, "document", { value: cookie, configurable: true });

  Axios.defaults.adapter = async (config) => {
    const url = config.url ?? "";
    const respond = (data: unknown) => ({
      data: { data, meta: {} },
      status: 200,
      statusText: "OK",
      headers: {},
      config,
    });

    if (url.endsWith("/api/v2/categories/enrolled")) {
      if (failLookup) throw new Error("Fixture network failure");
      return respond([{ classrooms: omitListPathIds ? classrooms.map(({ id }) => ({ id })) : classrooms }]);
    }

    const detailId = url.match(/\/api\/v3\/student\/classrooms\/(\d+)\/detail$/)?.[1];
    if (detailId) {
      const id = Number(detailId);
      checkedClassrooms.push(id);
      if (id === failDetail) throw new Error("Fixture detail failure");
      const classroom = classrooms.find((room) => room.id === id);
      assert.ok(classroom, "Unexpected classroom detail request");
      return respond({
        path: { id: classroom.path_id },
        courses: [{ id: 7 }],
        end_class_status: id === expiredClassroom ? "expired" : "active",
      });
    }

    if (url.includes("/my-submission?") || url.includes("/start?")) {
      const id = new URL(url, "https://example.test").searchParams.get("classroom_id");
      if (url.includes("/start?")) posts.push({ url, classroomId: Number(id) });
      return respond({ submission_id: Number(id) });
    }

    if (config.method === "post") {
      const { classroom_id } = JSON.parse(config.data);
      posts.push({ url, classroomId: classroom_id });
      if (failSubmit) throw { response: { status: 403, data: { meta: {} } } };
      return respond({ submission_id: 1 });
    }
    throw new Error("Unexpected request for " + url);
  };
});

afterEach(() => {
  Axios.defaults.adapter = originalAdapter;
  Reflect.deleteProperty(globalThis, "document");
});

for (const { initialClass, pathId, selectedClass } of [
  { initialClass: 11, pathId: 2, selectedClass: 22 },
  { initialClass: 22, pathId: 1, selectedClass: 11 },
]) {
  test(`path ${pathId} uses class ${selectedClass} after class ${initialClass} was opened`, async () => {
    cookie.cookie = `access_token=synthetic; current_classroom_id=${initialClass}`;
    const entry = withCourseClassroom("/kursus/7/sub-section/1", { pathId });
    const entryQuery = new URL(entry, "https://example.test").searchParams;
    const quiz = withCourseClassroom("/kursus/7/quiz/2", { pathId: entryQuery.get("path_id") });
    const query = new URL(quiz, "https://example.test").searchParams;

    const resolved = await resolveClassroomId(7, Number(query.get("path_id")));
    assert.deepEqual(resolved, { id: selectedClass, expired: false });
    assert.deepEqual(checkedClassrooms, [selectedClass]);

    await submitQuizAnswer(7, "section", 2, answers, resolved.id);
    await submitQuizAnswer(7, "sub-section", 3, answers, resolved.id);
    await autosaveQuizAnswers(7, "section", 2, [{ field_id: 1, value: "Jawaban uji" }], resolved.id);
    assert.deepEqual(posts.map(({ url, classroomId }) => [url.slice(url.indexOf("/api/")), classroomId]), [
      ["/api/v3/courses/7/section/2/submit", selectedClass],
      ["/api/v3/courses/7/sub-section/3/submit", selectedClass],
      ["/api/v3/courses/7/section/2/autosave", selectedClass],
    ]);
  });
}

test("class details identify the selected path when the enrollment list omits path IDs", async () => {
  omitListPathIds = true;
  assert.deepEqual(await resolveClassroomId(7, 2), { id: 22, expired: false });
  assert.deepEqual(checkedClassrooms, [11, 22]);
});

test("a class detail link selects its class even when the enrollment lookup fails", async () => {
  failLookup = true;
  const href = withCourseClassroom("/kursus/7/sub-section/1", { classroomId: 22 });
  const query = new URL(href, "https://example.test").searchParams;
  const resolved = await resolveClassroomId(7, null, Number(query.get("classroom_id")));
  assert.deepEqual(resolved, { id: 22, expired: false });
  await submitQuizAnswer(7, "section", 4, answers, resolved.id);
  assert.equal(posts[0].classroomId, 22);
});

test("an ambiguous or unavailable classroom blocks submit and autosave", async () => {
  const ambiguous = await resolveClassroomId(7);
  const missingPath = await resolveClassroomId(7, 99);
  const invalidClass = await resolveClassroomId(7, 1, 22);
  failDetail = 22;
  const unavailableClass = await resolveClassroomId(7, 2);
  failLookup = true;
  const unavailableList = await resolveClassroomId(7, 2);

  for (const room of [ambiguous, missingPath, invalidClass, unavailableClass, unavailableList]) {
    assert.equal(room.id, null);
    await assert.rejects(submitQuizAnswer(7, "section", 2, answers, room.id), /pilih kelas yang sesuai/);
    await assert.rejects(autosaveQuizAnswers(7, "section", 2, [], room.id), /pilih kelas yang sesuai/);
  }
  assert.deepEqual(posts, []);
});

test("an expired class in the selected path does not switch to an active class in another path", async () => {
  expiredClassroom = 22;
  assert.deepEqual(await resolveClassroomId(7, 2), { id: 22, expired: true });
  assert.deepEqual(checkedClassrooms, [22]);
});

test("a rejected submission is never retried into a different class", async () => {
  const resolved = await resolveClassroomId(7, 2);
  failSubmit = true;
  await assert.rejects(submitQuizAnswer(7, "section", 2, answers, resolved.id), { status: 403 });
  assert.deepEqual(posts.map(({ classroomId }) => classroomId), [22]);
});

test("submission reads and timer start follow the selected classroom, ignoring the old cookie", async () => {
  for (const id of [22, 11]) {
    cookie.cookie = "access_token=synthetic; current_classroom_id=" + (id === 22 ? 11 : 22);
    for (const type of ["section", "sub-section", "sub-sub-section"]) {
      assert.equal((await getQuizSubmission(7, type, 1, id)).submission_id, id);
    }
    await startQuizSession(7, "section", 1, id);
    assert.equal(posts.at(-1)?.classroomId, id);
  }
  await assert.rejects(submitQuizAnswer(7, "section", 1, answers), /pilih kelas/);
  await assert.rejects(getQuizSubmission(7, "section", 1, null), /pilih kelas/);
  await assert.rejects(startQuizSession(7, "section", 1, null), /pilih kelas/);
});
