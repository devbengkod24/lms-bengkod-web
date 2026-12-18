import { useState } from "react";
import type { ReactNode } from "react";
import type { PreviewBlock } from "../../types";
import { ImagePreview, VideoPreview } from "./PreviewMedia";
import { RichTextPreview } from "./RichTextPreview";

export function TugasBlocks({ blocks }: { blocks: PreviewBlock[] }) {
  // Hanya untuk mencoba unggah di preview; tidak dikirim ke mana pun.
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  return (
    <div className="space-y-3">
      {blocks.map((block, index) => {
        const isLocked = block.is_locked ?? true;
        let Component: ReactNode = null;
        switch (block.type) {
          case "file_upload":
          case "file":
            if (isLocked) {
              // Lampiran — seperti section-card + attachment-row
              const fileConfig = block.content ? JSON.parse(block.content) : {};
              const hasFile = fileConfig.uploadedFileName;
              Component = (
                <div className="bg-white border border-gray-200 rounded-xl px-5 py-4">
                  <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase mb-2.5 flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" /></svg>
                    Lampiran
                  </p>
                  {hasFile ? (
                    <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center flex-shrink-0">
                        <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                      </div>
                      <span className="flex-1 text-[13px] font-medium text-gray-800 truncate">{fileConfig.uploadedFileName}</span>
                      <a href={fileConfig.uploadedFileUrl || "#"}
                        target="_blank"
                        rel="noopener noreferrer" className="text-[13px] text-blue-600 font-medium flex items-center gap-1 hover:underline">
                        Lihat
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                          <polyline points="15 3 21 3 21 9" />
                          <line x1="10" y1="14" x2="21" y2="3" />
                        </svg>            </a>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2">
                      <div className="w-8 h-8 bg-gray-200 rounded-md flex items-center justify-center flex-shrink-0">
                        <svg className="w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                      </div>
                      <span className="text-[13px] text-gray-400">Belum ada file ketentuan</span>
                    </div>
                  )}
                </div>
              );
            } else {
              // Upload jawaban mahasiswa — seperti section-card + upload-zone + points-badge
              const fileInputId = `file-input-${block.id || index}`;
              Component = (
                <div className="bg-white border border-gray-200 rounded-xl px-5 py-4">
                  <div className="flex items-center mb-3">
                    <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase flex items-center gap-1.5 m-0">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
                      Upload jawaban
                    </p>
                    {(block.points !== undefined && block.points !== null) && (
                      <span className="ml-auto text-[12px] font-medium bg-gray-50 border border-gray-200 rounded-full px-2.5 py-0.5 text-gray-500">
                        {block.points} poin
                      </span>
                    )}
                  </div>
                  <input type="file" id={fileInputId} className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) setUploadedFile(file); }} />
                  <label
                    htmlFor={fileInputId}
                    className="border-2 border-dashed border-gray-200 rounded-lg min-h-[100px] flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    <svg className="w-6 h-6 text-gray-400 mb-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" /></svg>
                    <p className="text-[13px] text-gray-500">Seret & Lepaskan file di sini</p>
                    <span className="text-[12px] text-gray-400">atau klik untuk memilih file</span>
                  </label>
                  {uploadedFile && (
                    <div className="mt-2 flex items-center gap-2 bg-gray-50  rounded-lg px-3 py-2">
                      <svg className="w-7 h-7 text-blue-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                      <span className="text-[13px] text-gray-700 truncate flex-1">{uploadedFile.name}</span>
                      <button type="button" onClick={() => setUploadedFile(null)} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                      </button>
                    </div>
                  )}
                </div>
              );
            }
            break;

          case "longtext":
          case "long_text":
            if (isLocked) {
              // Penugasan/instruksi — seperti section-card biasa
              Component = (
                <div className="border-l-4 border-blue-500 bg-white pl-4 pr-4 py-3 rounded-r-lg">
                  <p className="text-[11px] font-semibold tracking-widest text-blue-500 uppercase mb-1.5 m-0">
                    Penugasan
                  </p>
                  <p className="text-[14px] text-gray-800 leading-relaxed m-0 whitespace-pre-wrap">{block.content || "Tidak ada instruksi"}</p>
                </div>
              );
            } else {
              // Textarea jawaban — seperti section-card + textarea + points-badge
              Component = (
                <div className="bg-white border border-gray-200 rounded-xl px-5 py-4">
                  <div className="flex items-center mb-3">
                    <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase flex items-center gap-1.5 m-0">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                      Jawaban
                    </p>
                    {(block.points !== undefined && block.points !== null) && (
                      <span className="ml-auto text-[12px] font-medium bg-gray-50 border border-gray-200 rounded-full px-2.5 py-0.5 text-gray-500">
                        {block.points} poin
                      </span>
                    )}
                  </div>
                  <textarea
                    rows={4}
                    placeholder="Ketik jawaban di sini..."
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[14px] text-gray-800 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 resize-y bg-gray-50"
                  />
                </div>
              );
            }
            break;
          case "rich_text":
          case "richtext":
            Component = <RichTextPreview content={block.content} />;
            break;
          case "image":
            Component = <ImagePreview src={block.content} />;
            break;
          case "video":
            Component = <VideoPreview src={block.content} />;
            break;
          default:
            Component = <div className="text-sm text-gray-400">Unknown: {block.type}</div>;
        }
        return (
          <div key={block.id || index}>
            {Component}
          </div>
        );
      })}
    </div>
  );
}
