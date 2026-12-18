import type { PreviewBlock, PreviewCategory, PreviewQuestion, PreviewState } from "../types";

export type PreviewPatch = Partial<PreviewState>;
export type PreviewSource = "section" | "subsub" | "sub";

const parse = (raw: string): unknown => JSON.parse(raw);
type Loose = Record<string, unknown>;

// Draf di localStorage dibaca dulu. hasLocalData false berarti API dipakai sebagai cadangan.
export function readLocalPreview(category: PreviewCategory, itemId: string, itemName: string): { patch: PreviewPatch; hasLocalData: boolean } {
  const patch: PreviewPatch = {};
  let hasLocalData = false;
  const savedTitle = localStorage.getItem(`saved_title_${itemId}`) || itemName;
  if (savedTitle && savedTitle !== "Untitled") patch.title = savedTitle;

  if (category === "quiz") {
    const quizData = localStorage.getItem(`quiz_builder_${itemId}`);
    if (quizData) {
      try {
        const parsed = parse(quizData) as PreviewQuestion[] | { questions?: PreviewQuestion[] };
        const loaded = Array.isArray(parsed) ? parsed : parsed.questions || [];
        if (Array.isArray(loaded) && loaded.length > 0) {
          patch.questions = loaded;
          hasLocalData = true;
        }
      } catch {
        // perilaku lama: draf rusak diabaikan
      }
    }
    const configData = localStorage.getItem(`quiz_config_${itemId}`);
    if (configData) {
      try {
        patch.quizConfig = parse(configData) as PreviewState["quizConfig"];
      } catch {
        // perilaku lama: konfigurasi rusak diabaikan
      }
    }
    return { patch, hasLocalData };
  }

  const raw =
    category === "tugas"
      ? localStorage.getItem(`saved_tugas_${itemId}`) || localStorage.getItem(`tugas_builder_${itemId}`) || localStorage.getItem(`assignment_builder_${itemId}`)
      : localStorage.getItem(`article_builder_${itemId}`);
  if (raw) {
    try {
      const parsed = parse(raw) as PreviewBlock[] | { blocks?: PreviewBlock[]; startTime?: string; deadline?: string };
      const loaded = (!Array.isArray(parsed) && parsed.blocks) || (Array.isArray(parsed) ? parsed : []);
      if (Array.isArray(loaded) && loaded.length > 0) {
        patch.blocks = loaded;
        hasLocalData = true;
      }
      if (category === "tugas" && !Array.isArray(parsed)) {
        if (parsed.startTime) patch.startTime = parsed.startTime;
        if (parsed.deadline) patch.deadline = parsed.deadline;
      }
    } catch {
      // perilaku lama: draf rusak diabaikan
    }
  }
  return { patch, hasLocalData };
}

export function previewSource(isSectionLevel: boolean, parentSectionId: string): PreviewSource {
  if (isSectionLevel) return "section";
  return parentSectionId ? "subsub" : "sub";
}

// Respons detail bisa berbentuk { data: { data } }, { data }, atau langsung objek.
export function unwrapPreviewDetail(res: unknown): Loose | undefined {
  const value = res as { data?: { data?: Loose } & Loose } | undefined;
  return (value?.data?.data || value?.data || value) as Loose | undefined;
}

const CHOICE = ["single", "single_choice", "multiple", "multiple_choice"];
const MULTIPLE = ["multiple", "multiple_choice"];

export function mapPreviewQuestions(fields: Loose[], now: number = Date.now()): PreviewQuestion[] {
  return fields.map((f, idx) => {
    const type = f.type as string;
    const isChoiceType = CHOICE.includes(type);
    const options = isChoiceType
      ? ((f.options as Loose[]) || []).map((opt, optIdx) => ({
          id: opt.id ? String(opt.id) : `opt_${idx}_${optIdx}`,
          text: (opt.label as string) || (opt.text as string) || "",
          is_correct: opt.is_correct === true || opt.is_correct === 1,
        }))
      : undefined;
    let correctAnswer: string | string[] | undefined;
    if (isChoiceType && options) {
      correctAnswer = MULTIPLE.includes(type)
        ? options.filter((o) => o.is_correct).map((o) => o.id)
        : options.find((o) => o.is_correct)?.id;
    } else {
      correctAnswer = (f.correct_answer_text || f.correct_answer || f.correctAnswer) as string | undefined;
    }
    return {
      id: f.id ? String(f.id) : `q_${now}_${idx}`,
      type,
      question: (f.question as string) || (f.content as string) || "",
      options,
      points: (f.points as number) ?? 0,
      correctAnswer,
    };
  });
}

// Artikel dan tugas memakai pemetaan blok yang sama.
export function mapPreviewBlocks(fields: Loose[], now: number = Date.now()): PreviewBlock[] {
  return fields.map((f, idx) => ({
    id: f.id ? `block_${f.id}` : `block_${now}_${idx}`,
    type: f.type as string,
    content: (f.content as string) ?? "",
    uploadInstruction: (f.upload_instruction || f.uploadInstruction) as string | undefined,
    is_locked: (f.is_locked as boolean) ?? true,
    points: (f.points as number) ?? 0,
  }));
}

export function apiPreviewPatch(category: PreviewCategory, data: Loose, now: number = Date.now()): PreviewPatch {
  const patch: PreviewPatch = {};
  if (data.title) patch.title = data.title as string;
  const fields = (data.builder_fields as Loose[]) || [];
  const configuration = data.configuration as Loose | undefined;
  if (category === "quiz") {
    patch.questions = mapPreviewQuestions(fields, now);
    if (configuration) {
      patch.quizConfig = {
        max_attempts: (configuration.max_attempts as number) ?? null,
        duration_minutes: (configuration.duration_minutes as number) ?? null,
        passing_grade: (configuration.passing_grade as number) ?? null,
      };
    }
    return patch;
  }
  patch.blocks = mapPreviewBlocks(fields, now);
  if (category === "tugas" && configuration) {
    if (configuration.start_time) patch.startTime = configuration.start_time as string;
    if (configuration.end_time || configuration.deadline) patch.deadline = (configuration.end_time || configuration.deadline) as string;
  }
  return patch;
}

export function readTugasSoal(itemId: string): string {
  const savedData = localStorage.getItem(`saved_tugas_${itemId}`) || localStorage.getItem(`tugas_builder_${itemId}`);
  if (!savedData) return "";
  try {
    return (parse(savedData) as { soal?: string }).soal || "";
  } catch {
    return "";
  }
}

export function formatTugasDate(dateStr: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const day = date.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const time = date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false }).replace(":", ".");
  return `${day} · ${time}`;
}
