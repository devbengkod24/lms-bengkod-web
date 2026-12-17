"use client";

import { sanitizeHtml } from "@/app/lib/sanitizeHtml";
import { AssignmentFileBlock } from "./AssignmentFileBlock";
import type { AssignmentBlock, AssignmentViewProps } from "./types/assignment";

interface Props extends Pick<AssignmentViewProps, "blocks" | "isStudent" | "isSubmitted" | "getSubmittedAnswer" | "uploadedFiles" | "setUploadedFiles" | "isClassExpired"> {
  pointsLabel: (block: AssignmentBlock) => string;
}

export function AssignmentBlocks({ blocks, pointsLabel, isStudent, isSubmitted, getSubmittedAnswer, uploadedFiles, setUploadedFiles, isClassExpired }: Props) {
  return (
    <div className="space-y-6">
      {blocks.map((block, index) => {
        if (block.type === "longtext") {
          const isLocked = block.is_locked ?? true;
          if (isLocked) {
            return (
              <div key={block.id || index} className="border-l-4 border-blue-500 bg-white px-5 py-4 rounded-r-lg group-data-[student=true]/assignment:rounded-xl group-data-[student=true]/assignment:border group-data-[student=true]/assignment:border-line group-data-[student=true]/assignment:border-l-navy800">
                <p className="text-[11px] font-semibold tracking-widest text-blue-500 uppercase mb-1.5 m-0 group-data-[student=true]/assignment:text-navy800 group-data-[student=true]/assignment:normal-case group-data-[student=true]/assignment:tracking-normal">Penugasan</p>
                <p className="text-[14px] text-gray-800 leading-relaxed m-0 whitespace-pre-wrap">{block.content || "Tidak ada instruksi"}</p>
              </div>
            );
          }
          return (
            <div key={block.id || index} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
              <div className="flex items-center mb-3">
                <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase flex items-center gap-1.5 m-0">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                  Jawaban
                </p>
                {(block.points !== undefined && block.points !== null) && (
                  <span className="ml-auto text-[12px] font-medium bg-gray-50 border border-gray-200 rounded-full px-2.5 py-0.5 text-gray-500">
                    {pointsLabel(block)}
                  </span>
                )}
              </div>
              {isStudent ? (
                isSubmitted ? (
                  <div className="w-full border border-gray-200 px-3 py-2.5 text-[14px] text-gray-800 bg-gray-50 rounded-lg min-h-[96px] whitespace-pre-wrap">
                    {getSubmittedAnswer(block.id) || <span className="text-gray-400 italic">Tidak ada jawaban</span>}
                  </div>
                ) : (
                  <textarea
                    rows={4}
                    data-block-id={block.id}
                    aria-label="Jawaban tugas"
                    disabled={isClassExpired}
                    placeholder="Klik jawaban di sini..."
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[14px] text-gray-800 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 resize-y bg-gray-50"
                  />
                )
              ) : (
                <div className="w-full border border-gray-200 px-3 py-2.5 text-[14px] text-gray-400 bg-gray-50 rounded-lg min-h-[96px] italic">
                  {isSubmitted ? "Belum ada jawaban" : (block.content || "Belum ada jawaban")}
                </div>
              )}
            </div>
          );
        }

        if (block.type === "file") {
          return <AssignmentFileBlock key={block.id || index} block={block} index={index} pointsLabel={pointsLabel} isStudent={isStudent}
            isSubmitted={isSubmitted} getSubmittedAnswer={getSubmittedAnswer} uploadedFiles={uploadedFiles} setUploadedFiles={setUploadedFiles} isClassExpired={isClassExpired} />;
        }

        if (block.type === "richtext") {
          return (
            <div key={block.id || index} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
              <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeHtml(block.content || "") }} />
            </div>
          );
        }

        if (block.type === "image") {
          return (
            <div key={block.id || index} className="bg-white border border-gray-200 rounded-xl px-5 py-4 flex justify-center">
              <img src={block.content} alt="" style={{ maxWidth: "720px", width: "100%", borderRadius: "8px" }} />
            </div>
          );
        }

        if (block.type === "video" && block.content) {
          return (
            <div key={block.id || index} className="bg-white border border-gray-200 rounded-xl px-5 py-4 flex justify-center">
              <div style={{ width: "100%", maxWidth: "720px" }}>
                {block.content.includes("youtube.com") || block.content.includes("youtu.be") ? (
                  <iframe src={block.content.replace("watch?v=", "embed/").replace("youtu.be/", "www.youtube.com/embed/")} style={{ width: "100%", aspectRatio: "16/9", borderRadius: "8px" }} allowFullScreen />
                ) : (
                  <video src={block.content} controls className="w-full rounded-lg" />
                )}
              </div>
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}
