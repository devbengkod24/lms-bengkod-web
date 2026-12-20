"use client";

import { useEffect, useState } from "react";
import {
  RiAlignLeft, RiCheckboxLine, RiDraggable, RiFileTextLine, RiImageLine, RiNumber1,
  RiRadioButtonLine, RiText, RiUpload2Line, RiVideoLine,
} from "@remixicon/react";
import { FIELD_TYPE_LABELS, type FieldType } from "@/app/api/admin/course";
import { getListTemplates as adminTemplates } from "@/app/api/admin/template-builder";
import { getListTemplates as assistantTemplates } from "@/app/api/assistant/template-builder";
import { toast } from "react-toastify";

export type QuestionType = "single" | "multiple" | "longtext" | "shorttext" | "number" | "date";
export type BlockType = "file" | "longtext" | "richtext" | "image" | "video" | "file_upload" | "long_text" | "rich_text";
export type CategoryType = "quiz" | "article" | "task";

export interface Template {
  id: string;
  title: string;
  description: string;
  category: CategoryType;
  course_id: string;
  created_at: string;
  builder_fields?: {
    id?: number | null;
    type: string;
    content?: string | null;
    points?: number;
    sort_order: number;
    is_required?: boolean;
    is_locked?: boolean;
    options?: { id?: number | null; label: string; is_correct?: boolean; sort_order: number }[];
  }[];
}

interface ToolboxSidebarProps {
  category: CategoryType;
  courseId?: string;
  subSectionId?: string;
  isSectionLevel?: boolean;
  isAdmin?: boolean;
  onDragStart?: (type: string) => void;
  onAddComponent: (type: string) => void;
  onApplyTemplate: (template: Template) => void;
  onApplyTemplateSuccess?: () => void;
  onDragTemplate?: (templateId: string) => void;
  fill?: boolean;
}

const components: Record<CategoryType, FieldType[]> = {
  quiz: ["single", "multiple", "longtext", "shorttext", "number"],
  article: ["richtext", "image", "video"],
  task: ["longtext", "file"],
};
const icons = {
  single: RiRadioButtonLine, multiple: RiCheckboxLine, longtext: RiAlignLeft, shorttext: RiText,
  number: RiNumber1, file: RiUpload2Line, richtext: RiFileTextLine, image: RiImageLine, video: RiVideoLine,
};
const apiTypes = { quiz: "QUIZ", article: "ARTICLE", task: "ASSIGNMENT" };
const item = "flex min-h-11 w-full cursor-grab items-center gap-2 rounded-lg border border-line bg-slate-50 px-2 py-2.5 text-left text-xs hover:border-navy700 hover:bg-navy50 focus-visible:outline-2 focus-visible:outline-navy700 active:cursor-grabbing";

export default function ToolboxSidebar(props: ToolboxSidebarProps) {
  const { category, isAdmin = true, isSectionLevel, fill = true, onDragStart, onAddComponent, onApplyTemplate } = props;
  const [tab, setTab] = useState("Komponen");
  const [templates, setTemplates] = useState<Template[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, retry] = useState(0);

  useEffect(() => {
    if (tab !== "Template") return;
    let active = true;
    setError(false);
    setTemplates(null);
    const list = isAdmin ? adminTemplates : assistantTemplates;
    list(`type=${apiTypes[category]}`).then(response => {
      const data: Template[] = Array.isArray(response) ? response : response.data;
      if (!Array.isArray(data)) throw new Error();
      if (active) setTemplates(data.map(template => ({ ...template, category })));
    }).catch(() => {
      if (active) setError(true);
    });
    return () => { active = false; };
  }, [category, isAdmin, tab, attempt]);

  return (
    <div className={`rounded-xl border border-line bg-white ${fill ? "w-52" : "w-full"}`}>
      <div className="flex border-b border-line px-3">
        {["Komponen", "Template"].map(name => (
          <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)}
            className={`h-11 flex-1 cursor-pointer border-b-2 text-[13px] hover:bg-navy50 focus-visible:outline-navy700 ${tab === name
              ? "border-navy800 font-bold text-navy800" : "border-transparent text-muted-foreground"}`}>
            {name}
          </button>
        ))}
      </div>
      <div className="max-h-[55vh] space-y-2.5 overflow-y-auto p-4 text-xs text-muted-foreground">
        {tab === "Komponen" ? (
          <>
            {category === "task" && <p className="!text-xs">Seret komponen ke canvas tugas</p>}
            {components[category].map(type => {
              if (type === "longtext" && category === "quiz" && !isSectionLevel) return null;
              const Icon = icons[type as keyof typeof icons];
              return (
                <button key={type} type="button" draggable className={item}
                  onDragStart={event => {
                    event.dataTransfer.setData("component_type", type);
                    onDragStart?.(type);
                  }}
                  onClick={() => onAddComponent(type)}>
                  <RiDraggable size={14} className="shrink-0 text-subtle" aria-hidden />
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-navy100 bg-navy50 text-navy800">
                    <Icon size={16} aria-hidden />
                  </span>
                  <span className="font-semibold text-ink">
                    {FIELD_TYPE_LABELS[type]}
                    {category === "task" && (
                      <span className="mt-0.5 block text-[10.5px] font-normal text-muted-foreground">
                        {type === "file" ? "Lampiran PDF, ZIP, gambar" : "Paragraf soal atau jawaban"}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </>
        ) : error ? (
          <div role="alert">
            Daftar template tidak bisa dimuat. Periksa koneksi dan akses akun.
            <button type="button" className="block h-11 cursor-pointer font-semibold text-navy800 hover:underline focus-visible:outline-navy700"
              onClick={() => retry(attempt + 1)}>Coba Lagi</button>
          </div>
        ) : !templates ? (
          <p role="status">Memuat template...</p>
        ) : templates.length === 0 ? (
          <p>Belum ada template. Pilih Komponen untuk menyusun isi.</p>
        ) : templates.map(template => (
          <button key={template.id} type="button" draggable className={item}
            onDragStart={event => {
              event.dataTransfer.setData("template_id", String(template.id));
              event.dataTransfer.setData("template_data", JSON.stringify(template));
              props.onDragTemplate?.(String(template.id));
            }}
            onClick={() => {
              if (!template.builder_fields?.length) return toast.error("Template belum berisi komponen.");
              try { onApplyTemplate(template); } catch { toast.error("Template gagal diterapkan."); }
            }}>
            <RiDraggable size={14} className="shrink-0 text-subtle" aria-hidden />
            <span className="min-w-0 break-words font-semibold text-ink">
              {template.title}
              <span className="block font-normal text-muted-foreground">{template.description}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
