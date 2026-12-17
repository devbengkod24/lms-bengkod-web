"use client";

import type { AssignmentBlock, AssignmentViewProps } from "./types/assignment";

interface Props extends Pick<AssignmentViewProps, "isStudent" | "isSubmitted" | "getSubmittedAnswer" | "uploadedFiles" | "setUploadedFiles" | "isClassExpired"> {
  block: AssignmentBlock;
  index: number;
  pointsLabel: (block: AssignmentBlock) => string;
}

export function AssignmentFileBlock({ block, index, pointsLabel, isStudent, isSubmitted, getSubmittedAnswer, uploadedFiles, setUploadedFiles, isClassExpired }: Props) {
  const isLocked = block.is_locked ?? true;
  if (isLocked) {
    const fileConfig = block.content ? JSON.parse(block.content) : {};
    const hasFile = fileConfig.uploadedFileName;
    return (
      <div key={block.id || index} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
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
            <a href={fileConfig.uploadedFileUrl || "#"} target="_blank" rel="noopener noreferrer" className="text-[13px] text-blue-600 font-medium flex items-center gap-1 hover:underline">
              Lihat
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
            </a>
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
  }
  const fileInputId = `file-input-${block.id || index}`;
  const blockKey = String(block.id || index);
  const uploadedFile = uploadedFiles[blockKey] ?? null;
  return (
    <div key={block.id || index} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
      <div className="flex items-center mb-3">
        <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase flex items-center gap-1.5 m-0">
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
          Upload jawaban
        </p>
        {(block.points !== undefined && block.points !== null) && (
          <span className="ml-auto text-[12px] font-medium bg-gray-50 border border-gray-200 rounded-full px-2.5 py-0.5 text-gray-500">
            {pointsLabel(block)}
          </span>
        )}
      </div>
      {isStudent ? (
        isSubmitted ? (
          (() => {
            const fileUrl = getSubmittedAnswer(block.id);
            const fileName = fileUrl ? fileUrl.split("/").pop() || "File jawaban" : null;
            return fileUrl ? (
              <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2">
                <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                </div>
                <span className="flex-1 text-[13px] font-medium text-gray-800 truncate">{fileName}</span>
                <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="text-[13px] text-blue-600 font-medium flex items-center gap-1 hover:underline flex-shrink-0">
                  Lihat
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
                </a>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2">
                <span className="text-[13px] text-gray-400 italic">Tidak ada file jawaban</span>
              </div>
            );
          })()
        ) : (
          <>
            <input type="file" id={fileInputId} className="hidden" disabled={isClassExpired} onChange={(e) => { const file = e.target.files?.[0]; if (file) setUploadedFiles(prev => ({ ...prev, [blockKey]: file })); }} />
            {!uploadedFile ? (
              <label htmlFor={fileInputId} className="border-2 border-dashed border-gray-200 rounded-lg min-h-[100px] flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors">
                <svg className="w-6 h-6 text-gray-400 mb-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" /></svg>
                <p className="text-[13px] text-gray-500">Drag & drop file di sini</p>
                <span className="text-[12px] text-gray-400">atau klik untuk memilih file</span>
              </label>
            ) : (
              <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                <svg className="w-7 h-7 text-blue-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                <span className="text-[13px] text-gray-700 truncate flex-1">{uploadedFile.name}</span>
                <button type="button" aria-label="Hapus file jawaban" onClick={() => { setUploadedFiles(prev => ({ ...prev, [blockKey]: null })); const input = document.getElementById(fileInputId) as HTMLInputElement; if (input) input.value = ""; }} className="text-gray-400 hover:text-gray-600 transition-colors">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                </button>
              </div>
            )}
          </>
        )
      ) : (
        <div className="border-2 border-dashed border-gray-100 rounded-lg min-h-[100px] flex flex-col items-center justify-center bg-gray-50">
          <svg className="w-6 h-6 text-gray-300 mb-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" /></svg>
          <p className="text-[13px] text-gray-300">Belum ada file jawaban</p>
        </div>
      )}
    </div>
  );
}
