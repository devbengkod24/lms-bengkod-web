"use client";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { TEMPLATE_DUMMY, TemplateData } from "@/app/interface/Template";
import dynamic from "next/dynamic";
const MDEditor = dynamic(() => import("@uiw/react-md-editor"), { ssr: false });

function getTemplateById(id: string): TemplateData | undefined {
  const stored = localStorage.getItem("bengkod_templates");
  if (stored) {
    const parsed = JSON.parse(stored);
    const found = parsed.find((t: TemplateData) => t.id === id);
    if (found) return found;
  }
  return TEMPLATE_DUMMY.find((t) => t.id === id);
}

function normalizeType(type: string): string {
  return type
    .toLowerCase()
    .replace(/[\s-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function parseComponentString(compStr: string): { type: string; count?: number; hint?: string } {
  // Split by | to get hint
  const parts = compStr.split("|");
  const mainStr = parts[0];
  const hint = parts[1] || undefined;

  const match = mainStr.match(/^(.+?)(?:\sx(\d+))?$/);
  const raw = match ? match[1].trim() : mainStr;
  return {
    type: normalizeType(raw),
    count: match && match[2] ? parseInt(match[2]) : undefined,
    hint,
  };
}

// ============================================================
// QUIZ COMPONENTS
// ============================================================
function SingleChoicePreview({ label, count, hint }: { label: string; count?: number; hint?: string }) {
  const optionCount = count || 4;
  const options = Array.from({ length: optionCount }, (_, i) => String.fromCharCode(65 + i));
  return (
    <div className="space-y-4">
      <p className="text-sm font-medium text-neutral1">{label || "Pertanyaan Pilihan Tunggal"}</p>
      {hint && <p className="text-xs text-neutral3">{hint}</p>}
      <div className="space-y-3 pl-0">
        {options.map((opt, i) => (
          <label key={i} className="flex items-center gap-3 cursor-pointer group">
            <div className="w-5 h-5 rounded-full border-2 border-gray-200 group-hover:border-primary1 transition-colors flex-shrink-0" />
            <span className="text-sm text-neutral1">Opsi {opt}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

function MultipleChoicePreview({ label, count, hint }: { label: string; count?: number; hint?: string }) {
  const optionCount = count || 4;
  const options = Array.from({ length: optionCount }, (_, i) => String.fromCharCode(65 + i));
  return (
    <div className="space-y-4">
      <p className="text-sm font-medium text-neutral1">{label || "Pertanyaan Pilihan Ganda"}</p>
      {hint && <p className="text-xs text-neutral3">{hint}</p>}
      <div className="space-y-3 pl-0">
        {options.map((opt, i) => (
          <label key={i} className="flex items-center gap-3 cursor-pointer group">
            <div className="w-5 h-5 rounded border-2 border-gray-200 group-hover:border-primary1 transition-colors flex-shrink-0" />
            <span className="text-sm text-neutral1">Opsi {opt}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

function ShortTextPreview({ label, placeholder }: { label: string; placeholder?: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral1">{label || "Pertanyaan Jawaban Singkat"}</p>
      <input
        type="text"
        placeholder={placeholder || "Jawaban singkat..."}
        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-neutral1 bg-white placeholder-neutral3/50 outline-none focus:border-primary1 transition-colors"
        disabled
      />
    </div>
  );
}

function LongTextPreview({ label, placeholder }: { label: string; placeholder?: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral1">{label || "Pertanyaan Jawaban Panjang"}</p>
      <textarea
        placeholder={placeholder || "Jawaban panjang..."}
        rows={4}
        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-neutral1 bg-white placeholder-neutral3/50 outline-none focus:border-primary1 transition-colors resize-none"
        disabled
      />
    </div>
  );
}

function NumberPreview({ label, placeholder }: { label: string; placeholder?: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral1">{label || "Pertanyaan Angka"}</p>
      <input
        type="number"
        placeholder={placeholder || "0"}
        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-neutral1 bg-white placeholder-neutral3/50 outline-none focus:border-primary1 transition-colors"
        disabled
      />
    </div>
  );
}

// ============================================================
// ARTIKEL COMPONENTS
// ============================================================
function RichTextPreview({ label }: { label: string }) {
  const placeholder = "## Judul\n\nTulis konten artikel di sini...";
  return (
    <div className="space-y-2" data-color-mode="light">
      <p className="text-sm font-medium text-neutral1">{label || "Teks Artikel"}</p>
      <MDEditor
        value={placeholder}
        preview="edit"
        hideToolbar={false}
        visibleDragbar={false}
        style={{
          borderRadius: "8px",
          minHeight: "140px",
        }}
        className="bg-white"
        textareaProps={{
          disabled: true,
          placeholder: "",
        }}
      />
    </div>
  );
}

function ImagePreview({ label }: { label: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral1">{label || "Gambar"}</p>
      <div className="border-2 border-dashed border-gray-200 rounded-lg min-h-[120px] flex flex-col items-center justify-center bg-neutral5 cursor-pointer hover:border-primary1/50 transition-colors">
        <svg className="w-10 h-10 text-neutral3 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
        <span className="text-sm text-neutral3">Upload gambar</span>
      </div>
    </div>
  );
}

function VideoEmbedPreview({ label }: { label: string }) {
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
          <svg className="w-12 h-12 text-neutral3" fill="currentColor" viewBox="0 0 24 24">
            <polygon points="5 3 19 12 5 21 5 3" />
          </svg>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// TUGAS COMPONENTS
// ============================================================
function FileUploadPreview({ label }: { label: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral1">{label || "Upload File"}</p>
      <div className="border-2 border-dashed border-gray-200 rounded-lg min-h-[150px] flex flex-col items-center justify-center bg-neutral5 cursor-pointer hover:border-primary1/50 transition-colors px-4">
        <svg className="w-10 h-10 text-neutral3 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
        <p className="text-sm font-medium text-neutral1 mb-1">Drag & drop file di sini</p>
        <p className="text-xs text-neutral3">atau klik untuk memilih file</p>
      </div>
    </div>
  );
}

function renderComponent(compStr: string, sectionIndex: number, compIndex: number) {
  const { type, count, hint } = parseComponentString(compStr);
  console.log(`[DEBUG] compStr: "${compStr}" => type: "${type}", count: ${count}, hint: "${hint}"`);

  const labels: Record<string, string> = {
    single_choice: "Pertanyaan Pilihan Tunggal",
    multiple_choice: "Pertanyaan Pilihan Ganda",
    short_text: "Pertanyaan Jawaban Singkat",
    long_text: "Pertanyaan Jawaban Panjang",
    number: "Pertanyaan Angka",
    date: "Pertanyaan Tanggal",
    file_upload: "Upload File",
    image: "Gambar",
    rich_text: "Teks Artikel",
    video_embed: "Video",
    richtext: "Teks Artikel",
    text: "Pertanyaan Jawaban Singkat",
    textarea: "Pertanyaan Jawaban Panjang",
    input: "Pertanyaan Jawaban Singkat",
  };

  const label = labels[type] || type;

  switch (type) {
    case "single_choice":
    case "radio":
      return <SingleChoicePreview key={`${sectionIndex}-${compIndex}`} label={label} count={count} hint={hint} />;
    case "multiple_choice":
    case "checkbox":
      return <MultipleChoicePreview key={`${sectionIndex}-${compIndex}`} label={label} count={count} hint={hint} />;
    case "short_text":
    case "text":
    case "input":
      return <ShortTextPreview key={`${sectionIndex}-${compIndex}`} label={label} placeholder={hint} />;
    case "long_text":
    case "textarea":
      return <LongTextPreview key={`${sectionIndex}-${compIndex}`} label={label} placeholder={hint} />;
    case "number":
      return <NumberPreview key={`${sectionIndex}-${compIndex}`} label={label} placeholder={hint} />;
    case "date":
      return (
        <div className="space-y-2">
          <p className="text-sm font-medium text-neutral1">{label}</p>
          <input
            type="date"
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-neutral1 bg-white outline-none focus:border-primary1 transition-colors"
            disabled
          />
        </div>
      );
    case "file_upload":
      return <FileUploadPreview key={`${sectionIndex}-${compIndex}`} label={label} />;
    case "image":
      return <ImagePreview key={`${sectionIndex}-${compIndex}`} label={label} />;
    case "rich_text":
    case "richtext":
      return <RichTextPreview key={`${sectionIndex}-${compIndex}`} label={label} />;
    case "video_embed":
    case "video":
      return <VideoEmbedPreview key={`${sectionIndex}-${compIndex}`} label={label} />;
    default:
      return (
        <div key={`${sectionIndex}-${compIndex}`} className="border border-gray-100 rounded-lg p-4">
          <p className="text-sm text-neutral3">Unknown: {type}</p>
        </div>
      );
  }
}

export default function PreviewTemplatePage() {
  const params = useParams();
  const router = useRouter();
  const id = (params.id as string) || "";
  const [template, setTemplate] = useState<TemplateData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      const data = getTemplateById(id);
      setTemplate(data || null);
      setLoading(false);
    }
  }, [id]);

  if (loading) {
    return (
      <div className="px-4 py-5">
        <div className="mb-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gray-100 rounded-lg animate-pulse" />
            <div className="w-32 h-6 bg-gray-100 rounded animate-pulse" />
          </div>
          <div className="w-full h-6 bg-gray-100 rounded mb-2 animate-pulse" />
          <div className="w-2/3 h-4 bg-gray-100 rounded mb-3 animate-pulse" />
          <div className="w-20 h-5 bg-gray-100 rounded animate-pulse" />
        </div>
        <div>
          <div className="w-20 h-4 bg-gray-100 rounded mb-4 animate-pulse" />
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="border border-gray-100 rounded-lg p-4">
                <div className="w-16 h-3 bg-gray-100 rounded mb-4" />
                <div className="w-full h-10 bg-gray-100 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!template) {
    return (
      <div className="px-4 py-5 text-center">
        <svg className="w-12 h-12 mx-auto text-neutral3 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
        <p className="text-neutral1 font-medium mb-4">Template tidak ditemukan</p>
        <button
          onClick={() => router.push("/dashboard/admin/template")}
          className="px-4 py-2 bg-primary1 text-white rounded-lg hover:bg-primary2 transition-colors text-sm font-medium"
        >
          Kembali
        </button>
      </div>
    );
  }

  const categoryColors: Record<string, string> = {
    quiz: "bg-purple-100 text-purple-700",
    tugas: "bg-orange-100 text-orange-700",
    artikel: "bg-blue-100 text-blue-700",
  };

  const categoryLabels: Record<string, string> = {
    quiz: "Quiz",
    tugas: "Tugas",
    artikel: "Artikel",
  };

  return (
    <div className="px-4 py-5">
      <hr className="border-gray-100 mb-4" />
      <div className="flex flex-col gap-1 mb-6">
        <h2 className="text-xl font-semibold text-neutral1">{template.name}</h2>
        <p className="text-sm text-neutral3">{template.desc}</p>
        <span className={`inline-block text-xs font-medium px-3 py-1 rounded-[6px] w-fit mt-1 ${categoryColors[template.category] || "bg-gray-100 text-gray-700"}`}>
          {categoryLabels[template.category] || template.category}
        </span>
      </div>

      {/* Preview Components */}
      <div>
        {template.category === "artikel" ? (
          <div className="space-y-6">
            {template.components.map((compStr, index) => (
              <div key={index}>
                {renderComponent(compStr, 0, index)}
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-5">
            {template.components.map((compStr, index) => {
              const rendered = renderComponent(compStr, 0, index);
              return (
                <div key={index} className="flex items-start gap-3">
                  <span className="text-sm font-medium text-neutral2 mt-0.5 flex-shrink-0">{index + 1}.</span>
                  <div className="flex-1">{rendered}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
