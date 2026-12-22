import type { PreviewBlock } from "../../kursus/preview";
import type { AssignmentField, ClassroomAssignmentData } from "../types/assignmentDetail";

const VISIBLE = ["longtext", "file", "file_upload"];

export function sortFields(fields: AssignmentField[] = []) {
  return [...fields].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
}

export function groupFields(fields: AssignmentField[]) {
  const visible = fields.filter(field => VISIBLE.includes(field.type));
  return [
    { title: "Detail Tugas", items: visible.filter(field => field.is_locked) },
    { title: "Pengumpulan Tugas", items: visible.filter(field => !field.is_locked) },
  ].filter(group => group.items.length > 0);
}

export function draftAssignment(draft: { title: string; startTime: string; deadline: string; blocks: PreviewBlock[] }): ClassroomAssignmentData {
  return {
    title: draft.title.trim() || "Tanpa Judul",
    start_time: draft.startTime || undefined,
    end_time: draft.deadline || undefined,
    builder_fields: draft.blocks.map((block, index) => ({
      id: index + 1,
      type: block.type,
      is_locked: block.is_locked ?? true,
      sort_order: index,
      content: block.content?.trim() ? block.content : undefined,
      file_url: block.file_url,
      file_name: block.file_name,
      points: block.points ?? null,
    })),
  };
}
