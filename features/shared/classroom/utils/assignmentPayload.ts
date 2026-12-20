import {
  assignmentType, fieldsToBlocks, fileSettings, isFile, localTime, type ApiField, type TugasDraft,
} from "../../kursus/form-builder/tugas/tugasModel";

export function validAssignmentId(value: string | null): value is string {
  return !!value && /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value));
}

type AssignmentDetail = {
  id: number;
  classroom_id: number;
  title: string;
  type: string;
  start_time: string;
  end_time: string;
  builder_fields: ApiField[];
};

export function assignmentDraft(data: AssignmentDetail, classroomId: string, itemId: string): TugasDraft {
  if (String(data?.id) !== itemId || String(data.classroom_id) !== classroomId ||
    typeof data.title !== "string" || !["task", "uts", "uas"].includes(data.type?.toLowerCase()) ||
    !Array.isArray(data.builder_fields) || !localTime(data.start_time) || !localTime(data.end_time)) {
    throw new Error("Detail tugas tidak lengkap");
  }
  const fields = data.builder_fields.map(field => {
    if (!field.id || !field.type) throw new Error("Blok tugas tidak lengkap");
    if (!isFile(field.type)) return field;
    const config = fileSettings(field.content ?? "");
    const url = config.uploadedFileUrl || field.file_url || "";
    const name = config.uploadedFileName || field.file_name || url.split("/").pop() || "";
    return { ...field, content: JSON.stringify({ ...config, uploadedFileName: name, uploadedFileUrl: url }) };
  });
  return {
    title: data.title, assignmentType: assignmentType(data.type), blocks: fieldsToBlocks(fields),
    startTime: localTime(data.start_time), deadline: localTime(data.end_time),
  };
}

export function assignmentPayload(data: TugasDraft, editing = false) {
  const builder_fields = data.blocks.map((block, index) => {
    const file = isFile(block.type) ? fileSettings(block.content) : null;
    let content = block.content.trim() || "-";
    if (file) {
      const { uploadedFileName, uploadedFileUrl, label = "", allowedTypes } = file;
      content = uploadedFileName || uploadedFileUrl || label || allowedTypes
        ? JSON.stringify({ uploadedFileName, uploadedFileUrl, label, allowedTypes })
        : "-";
      if (editing && /^https?:\/\//.test(uploadedFileUrl)) content = uploadedFileUrl;
    }
    return {
      ...(editing && block.builder_field_id ? { id: block.builder_field_id } : {}),
      type: block.type, content, points: block.points ?? 0, sort_order: index + 1,
      is_required: false, is_locked: block.is_locked ?? true,
      ...(!editing && { file_url: file?.uploadedFileUrl || null, file_name: file?.uploadedFileName || null }),
      correct_answer_text: null, options: [],
    };
  });
  return {
    title: data.title, ...(!editing && { type: data.assignmentType || "task" }), builder_fields,
    start_time: data.startTime || new Date().toISOString(),
    end_time: data.deadline || new Date(Date.now() + 7 * 86400000).toISOString(),
  };
}
