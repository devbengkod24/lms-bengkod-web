import { fileSettings } from "../form-builder/tugas/tugasModel";
import type { PreviewBlock } from "./types";

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function previewAttachment(block: PreviewBlock) {
  const config = fileSettings(text(block.content));
  const url = text(config.uploadedFileUrl) || text(block.file_url);
  const name = text(config.uploadedFileName) || text(block.file_name);
  if (!url) return name ? { name, url: null } : null;

  try {
    const parsed = new URL(url, "https://preview.invalid");
    if (!["http:", "https:"].includes(parsed.protocol)) return null;
    const filename = parsed.pathname.split("/").pop() || "Lampiran";
    if (name) return { url, name };
    try {
      return { url, name: decodeURIComponent(filename) };
    } catch {
      return { url, name: filename };
    }
  } catch {
    return null;
  }
}
