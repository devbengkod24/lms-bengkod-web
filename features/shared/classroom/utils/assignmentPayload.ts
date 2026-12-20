import { fileSettings, isFile, type TugasDraft } from "../../kursus/form-builder/tugas/tugasModel";

export function assignmentPayload(data: TugasDraft) {
  const builder_fields = data.blocks.map((block, index) => {
    const file = isFile(block.type) ? fileSettings(block.content) : null;
    let content = block.content.trim() || "-";
    if (file) {
      const { uploadedFileName, uploadedFileUrl, label = "", allowedTypes } = file;
      content = uploadedFileName || uploadedFileUrl || label || allowedTypes
        ? JSON.stringify({ uploadedFileName, uploadedFileUrl, label, allowedTypes })
        : "-";
    }
    return {
      type: block.type, content, points: block.points ?? 0, sort_order: index + 1,
      is_required: false, is_locked: block.is_locked ?? true,
      file_url: file?.uploadedFileUrl || null, file_name: file?.uploadedFileName || null,
      correct_answer_text: null, options: [],
    };
  });
  return {
    title: data.title, type: data.assignmentType || "task", builder_fields,
    start_time: data.startTime || new Date().toISOString(),
    end_time: data.deadline || new Date(Date.now() + 7 * 86400000).toISOString(),
  };
}
