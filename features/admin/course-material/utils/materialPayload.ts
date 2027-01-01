import type { ArticleBlockInput, QuizConfigInput, QuizQuestionInput, TugasBlockInput } from "../types";

// BE mewajibkan content terisi bila builder_fields dikirim: kosong, "null", atau "undefined" jadi satu spasi.
export function safeContent(raw: unknown): unknown {
  const text = String(raw ?? "");
  return raw != null && text.trim() !== "" && text.toLowerCase() !== "null" && text.toLowerCase() !== "undefined" ? raw : " ";
}

export function toArticleFields(blocks: ArticleBlockInput[]) {
  return blocks.map((block, idx) => ({
    type: block.type,
    content: safeContent(block.content),
    sort_order: idx + 1,
    is_required: false,
  }));
}

export function toQuizFields(questions: QuizQuestionInput[]) {
  return questions.map((q, idx) => {
    const field: Record<string, unknown> = {
      ...(q.builder_field_id ? { id: q.builder_field_id } : {}),
      type: q.type,
      content: q.question || "Pertanyaan baru",
      points: q.points || 2,
      sort_order: idx + 1,
      is_required: true,
    };
    if (q.options && Array.isArray(q.options)) {
      field.options = q.options.map((opt, optIdx) => ({
        label: opt.text || "",
        is_correct: Array.isArray(q.correctAnswer) ? q.correctAnswer.includes(opt.id) : q.correctAnswer === opt.id,
        sort_order: optIdx + 1,
      }));
    }
    if ((q.type === "shorttext" || q.type === "number") && q.correctAnswer) {
      field.correct_answer_text = q.correctAnswer;
    }
    return field;
  });
}

export function toQuizConfiguration(config: QuizConfigInput) {
  return {
    max_attempts: config.max_attempts ?? null,
    duration_minutes: config.duration_minutes ?? null,
    passing_grade: config.passing_grade ?? null,
  };
}

type FileConfig = { content?: string; uploadedFileUrl?: string; uploadedFileName?: string; label?: string; allowedTypes?: unknown; maxSize?: unknown };

// Blok file menyimpan konfigurasi sebagai JSON di content; kolomnya diangkat ke tingkat atas.
export function toTugasFields(blocks: TugasBlockInput[]) {
  return blocks.map((block, idx) => {
    const content = safeContent(block.content);
    const isFileType = block.type === "file" || block.type === "file_upload";
    let fileConfig: FileConfig = {};
    if (isFileType && content && content !== " ") {
      try {
        fileConfig = JSON.parse(content as string);
      } catch {
        // perilaku lama: content bukan JSON dibiarkan
      }
    }
    return {
      ...(block.builder_field_id ? { id: block.builder_field_id } : {}),
      type: block.type,
      content: isFileType ? (fileConfig.content || content) : content,
      points: block.points || 0,
      sort_order: idx + 1,
      is_required: block.is_required ?? false,
      is_locked: block.is_locked ?? false,
      ...(isFileType
        ? {
            file_url: fileConfig.uploadedFileUrl || null,
            file_name: fileConfig.uploadedFileName || null,
            label: fileConfig.label || null,
            allowed_types: fileConfig.allowedTypes || null,
            max_size: fileConfig.maxSize || null,
          }
        : {}),
    };
  });
}
