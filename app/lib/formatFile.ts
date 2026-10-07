/**
 * Helper to safely parse file URLs and original file names from string / JSON.
 * Supports:
 * - JSON string: {"url":"...","file_name":"ladimas.jpeg"} or {"uploadedFileUrl":"...","uploadedFileName":"..."}
 * - Raw URL string: "https://.../HUKkxGNiplirbPhL0pQf.jpeg"
 * - Object with url / file_name
 */
export interface ParsedFileInfo {
  fileUrl: string;
  fileName: string;
  hasFile: boolean;
}

export const parseFileValue = (val: any): ParsedFileInfo => {
  if (!val || val === "-" || val === "null" || val === "undefined") {
    return { fileUrl: "", fileName: "", hasFile: false };
  }

  // If already an object
  if (typeof val === "object" && val !== null) {
    const fileUrl = val.url || val.fileUrl || val.uploadedFileUrl || "";
    const fileName =
      val.file_name ||
      val.fileName ||
      val.uploadedFileName ||
      val.name ||
      (fileUrl ? fileUrl.split("/").pop() : "File");
    return {
      fileUrl,
      fileName,
      hasFile: Boolean(fileUrl || (fileName && fileName !== "File")),
    };
  }

  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed || trimmed === "-") {
      return { fileUrl: "", fileName: "", hasFile: false };
    }

    // Try parsing as JSON
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === "object") {
        const fileUrl =
          parsed.url || parsed.fileUrl || parsed.uploadedFileUrl || "";
        const fileName =
          parsed.file_name ||
          parsed.fileName ||
          parsed.uploadedFileName ||
          parsed.name ||
          (fileUrl ? fileUrl.split("/").pop() : "File");

        if (fileUrl || (fileName && fileName !== "File")) {
          return {
            fileUrl,
            fileName: fileName || (fileUrl ? fileUrl.split("/").pop() : "File"),
            hasFile: true,
          };
        }
      }
    } catch {
      // Not JSON, treat as raw string
    }

    // Raw HTTP URL
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      return {
        fileUrl: trimmed,
        fileName: trimmed.split("/").pop() || "File",
        hasFile: true,
      };
    }
  }

  return { fileUrl: "", fileName: "", hasFile: false };
};

/**
 * Serialize a file upload into a JSON string containing URL and original file name
 */
export const serializeFileAnswer = (url: string, originalFileName: string): string => {
  return JSON.stringify({
    url: url || "",
    file_name: originalFileName || (url ? url.split("/").pop() : "File"),
  });
};
