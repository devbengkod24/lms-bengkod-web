import assert from "node:assert/strict";
import test from "node:test";
import {
  draftKey,
  editorTitleKey,
  migrateQuizDraft,
  readDraftToSave,
  syncPreviewDraft,
  writeArticleDraft,
  writePreviewMeta,
  writeQuizDraft,
  writeTugasDraft,
} from "../features/admin/course-material/utils/draftStorage";
import { leaveTargetOf } from "../features/admin/course-material/utils/leaveGuard";
import { builderTitleKey } from "../features/shared/kursus/form-builder/shared";

function fakeStorage(initial: Record<string, string> = {}) {
  const store = new Map(Object.entries(initial));
  (globalThis as unknown as { localStorage: Pick<Storage, "getItem" | "setItem" | "removeItem"> }).localStorage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => void store.set(key, String(value)),
    removeItem: (key) => void store.delete(key),
  };
  return store;
}

const snapshot = (store: Map<string, string>) => Object.fromEntries([...store.entries()].sort());

test("nama kunci draf tidak berubah", () => {
  assert.deepEqual(Object.values(draftKey).map((key) => key("7")), [
    "article_builder_7", "quiz_builder_7", "quiz_config_7", "tugas_builder_7",
    "saved_article_7", "saved_quiz_7", "saved_tugas_7", "saved_title_7", "preview_7", "unsaved_article_7",
  ]);
  assert.equal(editorTitleKey("article", "3", "7"), "title_7");
  assert.equal(editorTitleKey("quiz", "3", "7"), builderTitleKey("quiz", "3", "7"));
  assert.equal(editorTitleKey("tugas", "3", "7"), builderTitleKey("tugas", "3", "7"));
});

test("tulis draf artikel, kuis, tugas sama dengan isi yang dulu ditulis handler", () => {
  const store = fakeStorage();
  const blocks = [{ type: "text", content: "Isi" }];
  writeArticleDraft("7", "title_7", "Judul", blocks);
  writeQuizDraft("8", "tq", "Kuis", [{ type: "shorttext", question: "?" }]);
  writeTugasDraft("9", "tt", { title: "Tugas", blocks: [{ type: "text", content: "Soal" }], config: { a: 1 }, startTime: "s", deadline: "d" });
  assert.deepEqual(snapshot(store), {
    article_builder_7: JSON.stringify(blocks),
    title_7: "Judul",
    saved_article_7: JSON.stringify({ title: "Judul", blocks }),
    saved_title_7: "Judul",
    quiz_builder_8: JSON.stringify([{ type: "shorttext", question: "?" }]),
    tq: "Kuis",
    saved_quiz_8: JSON.stringify({ title: "Kuis", questions: [{ type: "shorttext", question: "?" }] }),
    saved_title_8: "Kuis",
    tugas_builder_9: JSON.stringify({ blocks: [{ type: "text", content: "Soal" }], title: "Tugas", startTime: "s", deadline: "d" }),
    tt: "Tugas",
    saved_tugas_9: JSON.stringify({ title: "Tugas", blocks: [{ type: "text", content: "Soal" }], config: { a: 1 }, startTime: "s", deadline: "d" }),
    saved_title_9: "Tugas",
  });
});

test("migrasi draf kuis dari ID sementara hanya bila draf ada; judul kosong jadi string kosong", () => {
  const store = fakeStorage({ quiz_builder_1700000000000: "[1]" });
  migrateQuizDraft("1700000000000", "55", "tmp_title", "real_title");
  assert.equal(store.get("quiz_builder_55"), "[1]");
  assert.equal(store.get("real_title"), "");
  const empty = fakeStorage();
  migrateQuizDraft("1", "2", "a", "b");
  assert.deepEqual(snapshot(empty), {});
});

test("sinkron preview: artikel, kuis (array atau objek), tugas (array, objek, tanggal lama dipertahankan, draf rusak)", () => {
  const store = fakeStorage({
    article_builder_1: '[{"type":"text"}]',
    quiz_builder_2: '{"questions":[{"id":1}]}',
    quiz_builder_3: '[{"id":2}]',
    tugas_builder_4: '{"blocks":[{"t":1}],"soal":"S","config":{"c":1},"deadline":"baru"}',
    saved_tugas_4: '{"startTime":"lama","deadline":"lama"}',
    tugas_builder_5: '[{"t":2}]',
    saved_tugas_5: "rusak",
  });
  syncPreviewDraft("article", "1", "A");
  syncPreviewDraft("quiz", "2", "B");
  syncPreviewDraft("quiz", "3", "C");
  syncPreviewDraft("tugas", "4", "D");
  syncPreviewDraft("tugas", "5", "E");
  syncPreviewDraft("tugas", "6", "tanpa draf");
  assert.equal(store.get("saved_article_1"), JSON.stringify({ title: "A", blocks: [{ type: "text" }] }));
  assert.equal(store.get("saved_quiz_2"), JSON.stringify({ title: "B", questions: [{ id: 1 }] }));
  assert.equal(store.get("saved_quiz_3"), JSON.stringify({ title: "C", questions: [{ id: 2 }] }));
  assert.equal(store.get("saved_tugas_4"), JSON.stringify({ title: "D", blocks: [{ t: 1 }], soal: "S", deskripsi: "", config: { c: 1 }, startTime: "lama", deadline: "baru" }));
  assert.equal(store.get("saved_tugas_5"), JSON.stringify({ title: "E", blocks: [{ t: 2 }], soal: "", deskripsi: "", config: {}, startTime: "", deadline: "" }));
  assert.equal(store.get("saved_title_4"), "D");
  assert.equal(store.has("saved_tugas_6"), false);

  const before = Date.now();
  writePreviewMeta("9", { category: "quiz", itemName: "Q", subSectionId: "3" });
  const meta = JSON.parse(store.get("preview_9") ?? "{}");
  assert.deepEqual({ ...meta, timestamp: 0 }, { category: "quiz", itemName: "Q", itemId: "9", subSectionId: "3", timestamp: 0 });
  assert.ok(meta.timestamp >= before);
});

test("baca draf untuk tombol Simpan: judul dari kunci judul atau nama item; tanpa draf null", () => {
  fakeStorage({
    tA: "Judul Baru",
    article_builder_1: '[{"type":"text"}]',
    quiz_builder_2: "[]",
    quiz_config_2: '{"max_attempts":2}',
    quiz_builder_3: "[]",
    tugas_builder_4: '{"blocks":[1],"startTime":"s"}',
  });
  assert.deepEqual(readDraftToSave("article", "1", "tA", "Nama"), { kind: "article", data: { title: "Judul Baru", blocks: [{ type: "text" }] } });
  assert.deepEqual(readDraftToSave("quiz", "2", "x", "Nama"), { kind: "quiz", data: { title: "Nama", questions: [], config: { max_attempts: 2 } } });
  assert.deepEqual(readDraftToSave("quiz", "3", "x", "Nama"), { kind: "quiz", data: { title: "Nama", questions: [], config: undefined } });
  assert.deepEqual(readDraftToSave("tugas", "4", "x", "N"), { kind: "tugas", data: { title: "N", blocks: [1], config: {}, startTime: "s", deadline: "" } });
  assert.equal(readDraftToSave("article", "9", "x", "N"), null);
  assert.equal(readDraftToSave("lain", "1", "x", "N"), null);
});

test("penjaga keluar: hanya klik kiri biasa ke halaman lain di origin yang sama yang dikonfirmasi", () => {
  const current = { href: "http://app.test/dashboard/admin/kursus/1/section/2/sub/form-builder?itemId=3", origin: "http://app.test", pathname: "/dashboard/admin/kursus/1/section/2/sub/form-builder", search: "?itemId=3" };
  const click = { defaultPrevented: false, button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false };
  const anchor = (href: string, extra: Partial<{ target: string; hasDownload: boolean; inEditable: boolean }> = {}) => ({ href, target: "", hasDownload: false, inEditable: false, ...extra });

  assert.equal(leaveTargetOf(click, anchor("http://app.test/dashboard/admin/kursus/1/section#atas"), current), "/dashboard/admin/kursus/1/section#atas");
  assert.equal(leaveTargetOf(click, anchor("/dashboard/admin/kursus?page=2"), current), "/dashboard/admin/kursus?page=2");
  assert.equal(leaveTargetOf(click, null, current), null);
  assert.equal(leaveTargetOf(click, anchor("https://luar.test/x"), current), null);
  assert.equal(leaveTargetOf(click, anchor(current.href + "#bagian"), current), null);
  assert.equal(leaveTargetOf(click, anchor("/x", { target: "_blank" }), current), null);
  assert.equal(leaveTargetOf(click, anchor("/x", { hasDownload: true }), current), null);
  assert.equal(leaveTargetOf(click, anchor("/x", { inEditable: true }), current), null);
  for (const modifier of [{ metaKey: true }, { ctrlKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }, { defaultPrevented: true }]) {
    assert.equal(leaveTargetOf({ ...click, ...modifier }, anchor("/x"), current), null);
  }
});
