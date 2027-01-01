import type { BlockType } from "../ToolboxSidebar";

export interface Block {
  id: string;
  builder_field_id?: number | null;
  type: BlockType;
  content: string;
  order: number;
  points: number;
  is_required?: boolean;
  is_locked?: boolean;
}

export interface FileUploadConfig {
  uploadedFileName: string;
  uploadedFileUrl: string;
}

export type FileSettings = FileUploadConfig & { label?: string; allowedTypes?: string };
export type AssignmentType = "task" | "uts" | "uas";
export type TugasDraft = {
  title: string;
  blocks: Block[];
  startTime: string;
  deadline: string;
  assignmentType: AssignmentType;
};

export type ApiField = {
  id?: number | null;
  type: string;
  content?: string | null;
  sort_order?: number;
  points?: number;
  is_required?: boolean;
  is_locked?: boolean;
  file_name?: string;
  file_url?: string;
};

export const isFile = (type: string) => type === "file" || type === "file_upload" || type === "UPLOAD_FILE";
const emptyFile = { uploadedFileName: "", uploadedFileUrl: "" };

export function fileSettings(content: string): FileSettings {
  if (!content || content === "-" || !content.trim()) return emptyFile;
  try {
    const config = JSON.parse(content);
    if (config && typeof config === "object") return { ...emptyFile, ...config };
  } catch {
    if (/^https?:\/\//.test(content)) return { ...emptyFile, uploadedFileUrl: content };
  }
  return { ...emptyFile, label: content };
}

export function localTime(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function assignmentType(value?: string): AssignmentType {
  const type = value?.toLowerCase();
  return type === "uts" || type === "uas" ? type : "task";
}

export function fieldsToBlocks(fields: ApiField[], templateOffset?: number, now = Date.now()): Block[] {
  const template = templateOffset !== undefined;
  return fields.map((field, index) => {
    const locked = field.is_locked ?? !template;
    const content = field.content ?? "";
    const id = template ? null : field.id ?? null;
    return {
      id: id ? `block_${id}` : `block_${now}_${index}`,
      builder_field_id: id,
      type: field.type as BlockType,
      content: !content.trim() || /^(null|undefined)$/i.test(content) ? " " : content,
      order: template ? templateOffset + index : field.sort_order || index,
      points: locked ? 0 : field.points ?? 0,
      is_required: field.is_required ?? false,
      is_locked: locked,
    };
  });
}

export function newBlock(type: BlockType, order: number): Block {
  return {
    id: `block_${Date.now()}`, builder_field_id: null, type, order,
    content: isFile(type) ? JSON.stringify(emptyFile) : "", points: 0, is_locked: false,
  };
}

export function toggleLock(block: Block): Block {
  return { ...block, is_locked: !block.is_locked, points: block.is_locked ? block.points : 0 };
}

export function totalPoints(blocks: Block[]) {
  return blocks.reduce((sum, block) => sum + (block.is_locked ? 0 : block.points || 0), 0);
}

export function sanitizeBlocks(blocks: Block[]): Block[] {
  return blocks.map(block => {
    const content = isFile(block.type)
      ? JSON.stringify(fileSettings(block.content))
      : block.content?.trim() ? block.content : "-";
    return { ...block, content, points: block.is_locked ? 0 : block.points ?? 0 };
  });
}

export function moveBlock(blocks: Block[], from: number, to: number) {
  const next = [...blocks];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next.map((block, order) => ({ ...block, order }));
}
