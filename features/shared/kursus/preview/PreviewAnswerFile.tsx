"use client";

import { useId, useState } from "react";

// Berkas hanya untuk simulasi di blok ini, tanpa unggahan ke server.
export function PreviewAnswerFile({ points }: { points?: number }) {
  const fileInputId = useId();
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  return (
    <div className="bg-white border border-gray-200 rounded-xl px-5 py-4">
      <div className="flex items-center mb-3">
        <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase flex items-center gap-1.5 m-0">
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
          Upload jawaban
        </p>
        {points != null && (
          <span className="ml-auto text-[12px] font-medium bg-gray-50 border border-gray-200 rounded-full px-2.5 py-0.5 text-gray-500">
            {points} poin
          </span>
        )}
      </div>
      <input
        type="file"
        id={fileInputId}
        className="peer sr-only"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          if (file) setUploadedFile(file);
          event.currentTarget.value = "";
        }}
      />
      <label
        htmlFor={fileInputId}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          const file = event.dataTransfer.files[0];
          if (file) setUploadedFile(file);
        }}
        className="border-2 border-dashed border-gray-200 rounded-lg min-h-[100px] flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-navy700"
      >
        <svg className="w-6 h-6 text-gray-400 mb-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" /></svg>
        <p className="text-[13px] text-gray-500">Seret & Lepaskan file di sini</p>
        <span className="text-[12px] text-gray-400">atau klik untuk memilih file</span>
      </label>
      {uploadedFile && (
        <div className="mt-2 flex items-center gap-2 bg-gray-50  rounded-lg px-3 py-2">
          <svg className="w-7 h-7 text-blue-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
          <span className="text-[13px] text-gray-700 truncate flex-1">{uploadedFile.name}</span>
          <button type="button" aria-label="Hapus file jawaban" onClick={() => setUploadedFile(null)} className="cursor-pointer text-gray-400 hover:text-gray-600 transition-colors">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </button>
        </div>
      )}
    </div>
  );
}
