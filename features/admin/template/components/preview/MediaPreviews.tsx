"use client";

import React from "react";
import dynamic from "next/dynamic";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), { ssr: false });

export function RichTextPreview({ label }: { label: string }) {
  return (
    <div className="space-y-2" data-color-mode="light">
      <p className="text-sm font-medium text-neutral1">
        {label || "Teks Artikel"}
      </p>
      <MDEditor
        value="## Judul\n\nTulis konten artikel di sini..."
        preview="edit"
        hideToolbar={false}
        visibleDragbar={false}
        style={{ borderRadius: "8px", minHeight: "140px" }}
        className="bg-white"
        textareaProps={{ disabled: true, placeholder: "" }}
      />
    </div>
  );
}

export function ImagePreview({ label }: { label: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral1">{label || "Gambar"}</p>
      <div className="border-2 border-dashed border-gray-200 rounded-lg min-h-[120px] flex flex-col items-center justify-center bg-neutral5 cursor-pointer hover:border-primary1/50 transition-colors">
        <svg
          className="w-10 h-10 text-neutral3 mb-2"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
        <span className="text-sm text-neutral3">Upload gambar</span>
      </div>
    </div>
  );
}

export function VideoEmbedPreview({ label }: { label: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral1">{label || "Video"}</p>
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <input
          type="text"
          placeholder="Masukkan link video..."
          className="w-full px-3 py-2.5 text-sm text-neutral1 bg-neutral5 placeholder-neutral3/50 outline-none border-b border-gray-200"
          disabled
        />
        <div className="h-32 flex items-center justify-center bg-[#f0f5fe]">
          <svg
            className="w-12 h-12 text-neutral3"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <polygon points="5 3 19 12 5 21 5 3" />
          </svg>
        </div>
      </div>
    </div>
  );
}

export function FileUploadPreview({ label }: { label: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral1">
        {label || "Upload File"}
      </p>
      <div className="border-2 border-dashed border-gray-200 rounded-lg min-h-[150px] flex flex-col items-center justify-center bg-neutral5 cursor-pointer hover:border-primary1/50 transition-colors px-4">
        <svg
          className="w-10 h-10 text-neutral3 mb-3"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
        <p className="text-sm font-medium text-neutral1 mb-1">
          Seret & Lepaskan file di sini
        </p>
        <p className="text-xs text-neutral3">atau klik untuk memilih file</p>
      </div>
    </div>
  );
}
