import type { LessonBlock, LessonData, RawLessonBlock } from "../types/content";

export function readLessonBlocks(detailData: LessonData, contentId: number) {
  const blocks: LessonBlock[] = [];
  const rawFields = detailData.builder_fields || detailData.blocks || [];
  if (rawFields && rawFields.length > 0) {
    rawFields.forEach((field, idx) => {
      const order = field.sort_order ?? field.order ?? (idx + 1);
      if (field.type === "video" && field.content) {
        // Bukan URL YouTube: jangan dipakai sebagai ID embed, tampilkan sebagai tautan
        const videoId = field.content.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=|youtu.be\/)([a-zA-Z0-9_-]{11})/)?.[1];
        blocks.push({ type: videoId ? "video" : "video_link", content: videoId ?? field.content, sort_order: order });
      } else if (field.type === "image" && field.content) {
        blocks.push({ type: "image", content: field.content, sort_order: order });
      } else if (field.type === "file_upload" || field.type === "file") {
        blocks.push({ type: "file_upload", content: field.content || "", sort_order: order });
      } else if (field.content) {
        blocks.push({ type: "richtext", content: field.content, sort_order: order });
      }
    });
  } else if (detailData.content || detailData.body) {
    blocks.push({ type: "richtext", content: detailData.content || detailData.body, sort_order: 1 });
  } else if (typeof window !== "undefined") {
    const localData =
      localStorage.getItem(`article_builder_${contentId}`) ||
      localStorage.getItem(`saved_article_${contentId}`);
    if (localData) {
      try {
        const parsed = JSON.parse(localData);
        const loadedBlocks = parsed.blocks || (Array.isArray(parsed) ? parsed : []);
        loadedBlocks.forEach((b: RawLessonBlock, idx: number) => {
          blocks.push({
            type: b.type || "richtext",
            content: b.content || "",
            sort_order: b.order || b.sort_order || (idx + 1),
          });
        });
      } catch { }
    }
  }
  blocks.sort((a, b) => a.sort_order - b.sort_order);
  return blocks;
}
