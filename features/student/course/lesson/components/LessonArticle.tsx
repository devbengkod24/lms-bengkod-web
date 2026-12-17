"use client";

import { useEffect } from "react";
import { marked } from "marked";
import { sanitizeHtml } from "@/app/lib/sanitizeHtml";
import { layoutImageProps } from "@/app/lib/imageLayout";
import { copyIcon, parseYoutube, renderer } from "../utils/lessonMarkdown";
import type { LessonBlock } from "../types/content";

export function LessonArticle({ contentBlocks }: { contentBlocks: LessonBlock[] }) {
  useEffect(() => {
    const handleCopy = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest(".copy-btn") : null;
      if (!target) return;
      const code = decodeURIComponent(target.getAttribute("data-code"));
      navigator.clipboard.writeText(code);
      target.innerHTML = "✅";
      setTimeout(() => { target.innerHTML = copyIcon; }, 1000);
    };
    document.addEventListener("click", handleCopy);
    return () => document.removeEventListener("click", handleCopy);
  }, []);

  return (
          <>
            {contentBlocks.length === 0 ? (
              <div className="min-h-[200px] flex flex-col items-center justify-center text-center px-4">
                <svg className="w-12 h-12 text-neutral3 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z" />
                </svg>
                <p className="text-sm font-medium text-neutral2">Materi belum tersedia</p>
                <p className="text-xs text-neutral3 mt-1">Konten untuk artikel ini belum ditambahkan.</p>
              </div>
            ) : (
              <div className="space-y-8">
                {contentBlocks.map((block, index) => (
                  <div key={index}>
                    {block.type === "richtext" && (
                      <div className="markdown-preview prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeHtml(marked.parse(parseYoutube(block.content || ""), { renderer, breaks: true, gfm: true }) as string) }} />
                    )}
                    {block.type === "video" && block.content && (
                      <div style={{ display: "flex", justifyContent: "center" }}>
                        <div style={{ width: "100%", maxWidth: "720px" }}>
                          <iframe title="Video materi" src={`https://www.youtube.com/embed/${block.content}`} style={{ width: "100%", aspectRatio: "16/9", borderRadius: "8px", display: "block" }} frameBorder="0" allowFullScreen />
                        </div>
                      </div>
                    )}
                    {block.type === "video_link" && (
                      /^https?:\/\//.test(block.content) ? (
                        <a href={block.content} target="_blank" rel="noopener noreferrer" className="text-sm text-primary1 underline break-all">
                          Buka video: {block.content}
                        </a>
                      ) : (
                        <p className="text-sm text-neutral3 italic">Video tidak dapat ditampilkan.</p>
                      )
                    )}
                    {block.type === "image" && (
                      <img {...layoutImageProps(block.content)} alt="" />
                    )}
                    {(block.type === "file_upload" || block.type === "file") && (
                      <div className="border-2 border-dashed border-gray-200 rounded-lg min-h-[120px] flex flex-col items-center justify-center bg-neutral5">
                        <svg className="w-10 h-10 text-neutral3 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
                        </svg>
                        <p className="text-sm text-neutral3">File upload</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
  );
}
