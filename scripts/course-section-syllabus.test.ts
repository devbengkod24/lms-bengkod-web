import assert from "node:assert/strict";
import test from "node:test";
import { mapApiToSections } from "../features/admin/course-section/utils/sectionMapping";
import { summarizeSyllabus, syllabusPreview } from "../features/admin/course-section/utils/syllabus";

const [empty, quiz, chapter, assignment] = mapApiToSections([
  { id: 7, title: "Awal", type: "SECTION", is_published: false, sub_sections: [] },
  { id: 8, title: "Tes", type: "QUIZ", is_published: true, sub_sections: [] },
  { id: 9, title: "Dasar", type: "SECTION", is_published: true, sub_sections: [
    { id: 32, title: "Baca", type: "ARTICLE", sub_sub_sections: [{ id: 65, title: "Isi", type: "ARTICLE" }] },
    { id: 33, title: "Latihan", type: "QUIZ", sub_sub_sections: [] },
  ] },
  { id: 10, title: "Proyek", type: "ASSIGNMENT", is_published: false, sub_sections: [] },
]);

test("nomor bab mengikuti urutan tanpa evaluasi, subtopik tidak dihitung dua kali", () => {
  const summary = summarizeSyllabus([chapter, quiz, empty, assignment]);
  assert.deepEqual([...summary.numbers], [[9, 1], [7, 2]]);
  assert.equal(summary.materials, 2);
  assert.equal(summary.chapters, 2);
  assert.equal(summary.evaluations, 2);
});

test("silabus kosong atau bab tanpa materi belum punya preview", () => {
  assert.deepEqual(summarizeSyllabus([]), { chapters: 0, materials: 0, evaluations: 0, numbers: new Map() });
  assert.equal(syllabusPreview("4", []), null);
  assert.equal(syllabusPreview("4", [empty]), null);
});

test("preview menuju materi atau evaluasi pertama sesuai urutan", () => {
  assert.equal(syllabusPreview("4", [empty, chapter, quiz]), "/kursus/4/sub-section/32");
  assert.equal(syllabusPreview("4", [quiz, chapter]), "/kursus/4/quiz/8");
  assert.equal(syllabusPreview("4", [assignment]), "/kursus/4/assignment/10");
});
