import assert from "node:assert/strict";
import test from "node:test";
import { classroomPreviewKey, storeClassroomPreview } from "../features/shared/classroom/utils/classroomPreview";

function tab() {
  const data = new Map<string, string>();
  return {
    setItem: (key: string, value: string) => data.set(key, value),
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
