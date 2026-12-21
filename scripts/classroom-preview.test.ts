import assert from "node:assert/strict";
import test from "node:test";
import { classroomPreviewKey, readClassroomPreview, storeClassroomPreview } from "../features/shared/classroom/utils/classroomPreview";

function tab() {
  const data = new Map<string, string>();
  return {
    setItem: (key: string, value: string) => data.set(key, value),
    getItem: (key: string) => data.get(key) ?? null,
    read: (id: string, task: string) => JSON.parse(data.get(classroomPreviewKey(id, task)) ?? "null"),
  };
}

test("preview tugas terpisah per tab, kelas dan tugas", () => {
  const first = tab();
  const second = tab();
  const draft = { assignmentType: "uts" as const, title: "A", blocks: [], startTime: "", deadline: "" };
  storeClassroomPreview("7", "new", draft, first);
  storeClassroomPreview("8", "new", { ...draft, title: "B" }, first);
  storeClassroomPreview("7", "10", { ...draft, title: "C" }, first);
  storeClassroomPreview("7", "new", { ...draft, title: "D" }, second);
  assert.equal(first.read("7", "new").title, "A");
  assert.equal(first.read("7", "new").type, "uts");
  assert.equal(first.read("8", "new").title, "B");
  assert.equal(first.read("7", "10").title, "C");
  assert.equal(second.read("7", "new").title, "D");
  assert.equal(second.read("7", "10"), null);
});

test("pratinjau membedakan draf kosong, tersimpan, rusak dan penyimpanan ditolak", () => {
  const storage = tab();
  const key = classroomPreviewKey("7", "new");
  const draft = { title: "Latihan", startTime: "2026-12-21T10:00", deadline: "", blocks: [
    { id: "a", type: "longtext" as const, content: "Uraikan.", points: 100, order: 0 },
  ] };
  assert.equal(readClassroomPreview(key, storage), null);
  storeClassroomPreview("7", "new", { ...draft, assignmentType: "task" }, storage);
  assert.deepEqual(readClassroomPreview(key, storage), { ...draft, type: "task" });
  for (const raw of ["{", "null", "{}", JSON.stringify({ ...draft, blocks: [null] })]) {
    storage.setItem(key, raw);
    assert.equal(readClassroomPreview(key, storage), "error");
  }
  assert.equal(readClassroomPreview(key, { getItem() { throw new Error(); } }), "error");
});
