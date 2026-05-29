"use client";
import React, { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { TEMPLATE_DUMMY, TemplateData } from "@/app/interface/Template";
import Modal from "@/app/component/general/Modal";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { createTemplate } from "@/app/api/admin/template-builder";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";

// ============================================================
// TYPES
// ============================================================
interface Component {
  id: string;
  type: string;
  label: string;
  hint: string;
  required: boolean;
  options?: string[];
  imageUrl?: string;
  imageAlt?: string;
}

interface Section {
  id: string;
  label: string;
  comps: Component[];
}

// ============================================================
// COMPONENT TYPE DEFINITIONS PER CATEGORY
// ============================================================
const TOOL_ITEMS: Record<
  string,
  { type: string; label: string; svg: React.ReactNode }[]
> = {
  quiz: [
    {
      type: "single_choice",
      label: "Single Choice",
      svg: (
        <>
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="12" r="4" fill="currentColor" />
        </>
      ),
    },
    {
      type: "multiple_choice",
      label: "Multiple Choice",
      svg: (
        <>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
        </>
      ),
    },
    {
      type: "long_text",
      label: "Long Text",
      svg: (
        <>
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="18" x2="14" y2="18" />
        </>
      ),
    },
    {
      type: "short_text",
      label: "Short Text",
      svg: (
        <>
          <line x1="4" y1="9" x2="20" y2="9" />
          <line x1="4" y1="15" x2="14" y2="15" />
        </>
      ),
    },
    {
      type: "number",
      label: "Number",
      svg: (
        <>
          <path d="M9 7v10M12 7v10M15 7v10" />
          <rect x="5" y="5" width="14" height="14" rx="2" />
        </>
      ),
    },
  ],
  tugas: [
    {
      type: "file_upload",
      label: "File Upload",
      svg: (
        <>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </>
      ),
    },
    {
      type: "long_text",
      label: "Long Text",
      svg: (
        <>
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="18" x2="14" y2="18" />
        </>
      ),
    },
  ],
  artikel: [
    {
      type: "rich_text",
      label: "Rich Text",
      svg: (
        <>
          <path d="M4 6h16M4 12h16M4 18h8" />
        </>
      ),
    },
    {
      type: "image",
      label: "Image",
      svg: (
        <>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </>
      ),
    },
    {
      type: "video_embed",
      label: "Video Embedded",
      svg: <polygon points="5 3 19 12 5 21 5 3" />,
    },
  ],
};

const COMP_DEFAULTS: Record<string, Partial<Component>> = {
  single_choice: {
    label: "Pertanyaan Pilihan Tunggal",
    options: ["Opsi A", "Opsi B", "Opsi C"],
  },
  multiple_choice: {
    label: "Pertanyaan Pilihan Ganda",
    options: ["Opsi A", "Opsi B", "Opsi C"],
  },
  short_text: { label: "Pertanyaan Jawaban Singkat" },
  long_text: { label: "Pertanyaan Jawaban Panjang" },
  number: { label: "Pertanyaan Angka" },
  date: { label: "Pertanyaan Tanggal" },
  file_upload: { label: "Upload File" },
  image: { label: "Gambar" },
  rich_text: { label: "Teks Artikel" },
  video_embed: { label: "Video" },
};

// ============================================================
// HELPERS
// ============================================================
let templateCounter = 0;
let compCounter = 0;
let sectionCounter = 0;

function resetCounters() {
  templateCounter = 0;
  compCounter = 0;
  sectionCounter = 0;
}

function makeId(prefix: string) {
  return `${prefix}_${Date.now()}_${++compCounter}`;
}

function makeTemplateId() {
  return `tpl_${Date.now()}_${++templateCounter}`;
}

function getComp(sections: Section[], id: string): Component | undefined {
  for (const s of sections) {
    const c = s.comps.find((x) => x.id === id);
    if (c) return c;
  }
  return undefined;
}

function typeLabel(type: string) {
  return type.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
}

// ============================================================
// COMPONENT PREVIEW
// ============================================================
function CompPreview({ comp }: { comp: Component }) {
  if (comp.type === "single_choice" || comp.type === "multiple_choice") {
    const sq = comp.type === "multiple_choice";
    return (
      <div className="flex flex-col gap-1 mt-2">
        {(comp.options || []).map((o, i) => (
          <div
            key={i}
            className="flex items-center gap-2 text-xs text-[#888888]"
          >
            <div
              className={`w-3.5 h-3.5 border border-[#888888] ${sq ? "rounded" : "rounded-full"}`}
            />
            <span>{o}</span>
          </div>
        ))}
      </div>
    );
  }
  if (comp.type === "short_text" || comp.type === "number") {
    return (
      <div className="border border-[#e2e8f0] rounded-md h-7 px-3 flex items-center text-xs text-[#888888] mt-2">
        {comp.hint || (comp.type === "number" ? "0" : "Jawaban singkat...")}
      </div>
    );
  }
  if (comp.type === "long_text") {
    return (
      <div className="border border-[#e2e8f0] rounded-md h-12 px-3 py-2 text-xs text-[#888888] mt-2">
        {comp.hint || "Jawaban panjang..."}
      </div>
    );
  }
  if (comp.type === "file_upload") {
    return (
      <div className="border-2 border-dashed border-[#e2e8f0] rounded-md px-4 py-3 text-xs text-[#888888] text-center mt-2">
        Klik atau drop file di sini
      </div>
    );
  }
  if (comp.type === "image") {
    return (
      <div className="w-full h-24 bg-[#f0f5fe] rounded-md flex items-center justify-center mt-2 text-[#888888] text-xs">
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
        <span className="ml-2">Klik untuk pilih gambar</span>
      </div>
    );
  }
  return null;
}

// ============================================================
// BUILDER PAGE
// ============================================================
export default function BuilderPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const category = (searchParams.get("category") || "quiz") as
    | "quiz"
    | "tugas"
    | "artikel";
  const editId = searchParams.get("id");
  const existingTemplate = editId
    ? TEMPLATE_DUMMY.find((t) => t.id === editId)
    : null;

  const [sections, setSections] = useState<Section[]>(() => {
    if (existingTemplate) {
      sectionCounter++;
      const secId = makeId("sec");
      return [
        {
          id: secId,
          label: existingTemplate.name,
          comps: (existingTemplate.components as string[]).map((compType) => {
            const defaults = COMP_DEFAULTS[compType] || {};
            return {
              id: makeId("comp"),
              type: compType,
              label: defaults.label || "Komponen",
              hint: "",
              required: false,
              options: defaults.options ? [...defaults.options] : undefined,
            } as Component;
          }),
        },
      ];
    }
    sectionCounter++;
    return [
      { id: makeId("sec"), label: `Bagian ${sectionCounter}`, comps: [] },
    ];
  });

  const [activeCompId, setActiveCompId] = useState<string | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [draggingType, setDraggingType] = useState<string | null>(null);
  const [dragOverSection, setDragOverSection] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState(existingTemplate?.name || "");
  const [formDesc, setFormDesc] = useState("");

  const tools = TOOL_ITEMS[category] || TOOL_ITEMS.quiz;
  const activeComp = activeCompId ? getComp(sections, activeCompId) : null;
  const isCompChoiceType = (comp: Component) =>
    comp.type === "single_choice" || comp.type === "multiple_choice";

  const isChoiceType = activeComp ? isCompChoiceType(activeComp) : false;

  // ── Drag from toolbox ──────────────────────────────────────
  const handleToolDragStart = (type: string) => setDraggingType(type);

  // ── Drop on section ───────────────────────────────────────
  const handleSectionDragOver = (e: React.DragEvent, sid: string) => {
    e.preventDefault();
    setDragOverSection(sid);
  };

  const handleSectionDragLeave = () => setDragOverSection(null);

  const handleSectionDrop = (e: React.DragEvent, sid: string) => {
    e.preventDefault();
    setDragOverSection(null);
    if (!draggingType) return;

    const defaults = COMP_DEFAULTS[draggingType] || {};
    const newComp: Component = {
      id: makeId("comp"),
      type: draggingType,
      label: defaults.label || "Komponen Baru",
      hint: "",
      required: false,
      options: defaults.options ? [...defaults.options] : undefined,
    };

    setSections((prev) =>
      prev.map((s) =>
        s.id === sid ? { ...s, comps: [...s.comps, newComp] } : s,
      ),
    );
    setActiveCompId(newComp.id);
    setDraggingType(null);
  };

  // ── Reorder components via drag & drop ───────────────────
  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const srcIdx = result.source.index;
    const dstIdx = result.destination.index;
    if (srcIdx === dstIdx) return;

    setSections((prev) =>
      prev.map((s) => {
        if (s.id !== sections[0]?.id) return s;
        const comps = [...s.comps];
        const [moved] = comps.splice(srcIdx, 1);
        comps.splice(dstIdx, 0, moved);
        return { ...s, comps };
      }),
    );
  };

  // ── Select component ─────────────────────────────────────
  const handleSelectComp = (id: string) => {
    setActiveCompId(id);
  };

  // ── Remove component ────────────────────────────────────
  const handleRemoveComp = (id: string) => {
    setSections((prev) =>
      prev.map((s) => ({ ...s, comps: s.comps.filter((c) => c.id !== id) })),
    );
    if (activeCompId === id) setActiveCompId(null);
  };

  // ── Update component label ──────────────────────────────
  const handleUpdateLabel = (id: string, value: string) => {
    setSections((prev) =>
      prev.map((s) => ({
        ...s,
        comps: s.comps.map((c) => (c.id === id ? { ...c, label: value } : c)),
      })),
    );
  };

  // ── Update component hint ───────────────────────────────
  const handleUpdateHint = (id: string, value: string) => {
    setSections((prev) =>
      prev.map((s) => ({
        ...s,
        comps: s.comps.map((c) => (c.id === id ? { ...c, hint: value } : c)),
      })),
    );
  };

  // ── Toggle required ───────────────────────────────────────
  const handleToggleRequired = (id: string) => {
    setSections((prev) =>
      prev.map((s) => ({
        ...s,
        comps: s.comps.map((c) =>
          c.id === id ? { ...c, required: !c.required } : c,
        ),
      })),
    );
  };

  // ── Add option ────────────────────────────────────────────
  const handleAddOption = (id: string) => {
    setSections((prev) =>
      prev.map((s) => ({
        ...s,
        comps: s.comps.map((c) => {
          if (c.id !== id) return c;
          const opts = c.options || [];
          const nextLetter = String.fromCharCode(65 + opts.length);
          return { ...c, options: [...opts, `Opsi ${nextLetter}`] };
        }),
      })),
    );
  };

  // ── Update option ────────────────────────────────────────
  const handleUpdateOption = (compId: string, idx: number, value: string) => {
    setSections((prev) =>
      prev.map((s) => ({
        ...s,
        comps: s.comps.map((c) => {
          if (c.id !== compId || !c.options) return c;
          const newOpts = [...c.options];
          newOpts[idx] = value;
          return { ...c, options: newOpts };
        }),
      })),
    );
  };

  // ── Remove option ─────────────────────────────────────────
  const handleRemoveOption = (compId: string, idx: number) => {
    setSections((prev) =>
      prev.map((s) => ({
        ...s,
        comps: s.comps.map((c) => {
          if (c.id !== compId || !c.options || c.options.length <= 2) return c;
          const newOpts = [...c.options];
          newOpts.splice(idx, 1);
          return { ...c, options: newOpts };
        }),
      })),
    );
  };

  // ── Save template ───────────────────────────────────────────
  const handleSaveTemplate = async () => {
    if (!formTitle.trim()) {
      alert("Nama template belum diisi");
      return;
    }

    // Extract component types from sections
    const componentTypes: string[] = [];
    sections.forEach((sec) => {
      sec.comps.forEach((comp) => {
        if (comp.options && comp.options.length > 0) {
          const hintPart = comp.hint ? `|${comp.hint}` : "";
          componentTypes.push(
            `${typeLabel(comp.type)} x${comp.options.length}${hintPart}`,
          );
        } else {
          const hintPart = comp.hint ? `|${comp.hint}` : "";
          componentTypes.push(`${typeLabel(comp.type)}${hintPart}`);
        }
      });
    });

    const newTemplate = {
      id: makeTemplateId(),
      name: formTitle,
      type: sections[0]?.comps[0]?.type || "Mixed",
      category: category,
      icon: category.substring(0, 2),
      color: "#1E3A8A",
      desc: formDesc || "",
      components: componentTypes,
    };

    // Save ke API
    const categoryMap: Record<string, string> = {
      quiz: "QUIZ",
      tugas: "ASSIGNMENT",
      artikel: "ARTICLE",
    };

    const typeMap: Record<string, string> = {
      single_choice: "single",
      multiple_choice: "multiple",
      long_text: "longtext",
      short_text: "shorttext",
      rich_text: "richtext",
      file_upload: "file",
      number: "number",
      video_embed: "video",
      image: "image",
    };

    const payload = {
      title: formTitle,
      type: (categoryMap[category] || "QUIZ") as
        | "QUIZ"
        | "ASSIGNMENT"
        | "ARTICLE",
      description: formDesc,
      builder_fields: sections.flatMap((sec) =>
        sec.comps.map((comp, idx) => ({
          type: typeMap[comp.type] || comp.type,
          content: comp.label,
          points: 0,
          sort_order: idx + 1,
          is_required: false,
          options: comp.options?.map((opt, i) => ({
            label: opt,
            sort_order: i + 1,
            is_correct: false,
          })),
        })),
      ),
    };

    try {
      await createTemplate(payload);
      sessionStorage.setItem("template_saved", "Template berhasil dibuat!");
      router.push("/dashboard/admin/template");
    } catch (err) {
      console.error("Gagal simpan template:", err);
      alert("Gagal menyimpan template. Coba lagi.");
    }
  };

  return (
    <>
      {/* Hapus Template - outside header */}
      <div className="flex justify-end mb-4 gap-3">
        <button
          onClick={handleSaveTemplate}
          className="flex items-center gap-2 bg-[#1E3A8A] text-white fill-white hover:bg-[#152A66] focus:ring-[#1E3A8A]/50 px-4 py-2 lg:px-5 lg:py-2.5 font-medium rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            height="16px"
            viewBox="0 0 24 24"
            width="16px"
            fill="none"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
            <polyline points="17 21 17 13 7 13 7 21" />
            <polyline points="7 3 7 8 15 8" />
          </svg>
          Simpan Template
        </button>
      </div>

      {/* Builder Body */}
      <div className="flex gap-4" style={{ height: "calc(100vh - 180px)" }}>
        {/* LEFT: TOOLBOX - sticky, full height */}
        <div className="w-44 bg-white rounded-[12px] shadow-sm border border-[#e2e8f0] flex-shrink-0 sticky top-0 h-[calc(100vh-180px)] overflow-y-auto">
          <div className="px-4 pt-4 pb-2">
            <p className="text-xs font-bold text-[#888888] uppercase tracking-wider">
              Toolbox
            </p>
            <p className="text-xs text-[#888888] mt-0.5">Drag ke canvas</p>
          </div>
          <div className="border-t border-[#e2e8f0]">
            {tools.map((tool) => (
              <div
                key={tool.type}
                draggable
                onDragStart={() => handleToolDragStart(tool.type)}
                className="flex items-center gap-2.5 px-4 py-3 border-b border-[#e2e8f0] cursor-grab active:cursor-grabbing hover:bg-[#f0f5fe] transition-colors"
              >
                <div className="w-8 h-8 rounded-[8px] bg-[#f0f5fe] flex items-center justify-center flex-shrink-0">
                  <svg
                    className="w-4 h-4 text-[#1E3A8A]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                  >
                    {tool.svg}
                  </svg>
                </div>
                <span className="text-sm font-medium text-[#1E3A8A]">
                  {tool.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* CENTER: CANVAS - scrollable independently */}
        <div className="flex-1 min-w-0 overflow-y-auto">
          <div className="bg-white rounded-[12px] shadow-sm border border-[#e2e8f0] p-4 mb-4">
            <label className="text-xs font-medium text-[#6b7280] uppercase tracking-wider block mb-1.5">
              Nama Template
            </label>
            <input
              type="text"
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="Masukkan nama template..."
              className="w-full border-none outline-none text-sm font-medium text-[#1E3A8A] placeholder-neutral-400 bg-transparent"
            />
            <div className="border-t border-[#e2e8f0] my-3" />
            <label className="text-xs font-medium text-[#6b7280] uppercase tracking-wider block mb-1.5">
              Keterangan
            </label>
            <textarea
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              placeholder="Tambahkan deskripsi singkat jika diperlukan..."
              className="w-full border-none outline-none text-sm text-[#6b7280] placeholder-neutral-400 placeholder:text-xs resize-none bg-transparent"
              rows={2}
            />
          </div>

          {/* Components with drag-and-drop reorder */}
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="canvas">
              {(provided) => (
                <div ref={provided.innerRef} {...provided.droppableProps}>
                  {sections[0]?.comps.map((comp, index) => (
                    <Draggable
                      key={comp.id}
                      draggableId={comp.id}
                      index={index}
                    >
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          onClick={() => handleSelectComp(comp.id)}
                          className={`border rounded-[10px] p-3.5 mb-3 bg-white transition-all flex items-start gap-3 ${
                            activeCompId === comp.id
                              ? "border-[#1E3A8A] shadow-md"
                              : "border-[#e2e8f0] hover:border-[#1E3A8A]/50"
                          } ${snapshot.isDragging ? "shadow-lg opacity-90" : "cursor-pointer"}`}
                        >
                          <div
                            {...provided.dragHandleProps}
                            className="text-[#888888] cursor-grab flex-shrink-0 mt-0.5"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <circle cx="9" cy="5" r="1.5" />
                              <circle cx="15" cy="5" r="1.5" />
                              <circle cx="9" cy="12" r="1.5" />
                              <circle cx="15" cy="12" r="1.5" />
                              <circle cx="9" cy="19" r="1.5" />
                              <circle cx="15" cy="19" r="1.5" />
                            </svg>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="font-medium text-[#1E3A8A] text-sm">
                                  {comp.label}
                                </p>
                                {isCompChoiceType(comp) && comp.hint && (
                                  <p className="text-[10px] text-[#6b7280] mt-0.5">
                                    {comp.hint}
                                  </p>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRemoveComp(comp.id);
                                }}
                                className="w-7 h-7 rounded-[8px] border border-red-300 bg-white flex items-center justify-center hover:bg-red-50 transition-all"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  height="14px"
                                  viewBox="0 0 24 24"
                                  width="14px"
                                  fill="none"
                                  stroke="#ef4444"
                                  strokeWidth="2"
                                >
                                  <polyline points="3 6 5 6 21 6" />
                                  <path d="M19 6l-1 14H6L5 6" />
                                  <path d="M9 6V4h6v2" />
                                </svg>
                              </button>
                            </div>
                            <CompPreview comp={comp} />
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>

          {/* Drop zone */}
          <div
            onDragOver={(e) => handleSectionDragOver(e, sections[0]?.id || "")}
            onDragLeave={handleSectionDragLeave}
            onDrop={(e) => handleSectionDrop(e, sections[0]?.id || "")}
            className={`border-2 border-dashed rounded-[10px] py-5 text-center text-xs transition-all ${
              dragOverSection === sections[0]?.id
                ? "border-[#1E3A8A] bg-[#f0f5fe] text-[#1E3A8A]"
                : "border-[#e2e8f0] text-[#888888] hover:border-[#1E3A8A]/50"
            }`}
          >
            <svg
              className="w-5 h-5 mx-auto mb-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            {dragOverSection === sections[0]?.id
              ? "Lepaskan di sini"
              : "Drag komponen ke sini"}
          </div>
        </div>

        {/* RIGHT: PROPERTIES - sticky, full height */}
        <div className="w-56 bg-white rounded-[12px] shadow-sm border border-[#e2e8f0] flex-shrink-0 sticky top-0 h-[calc(100vh-180px)] flex flex-col overflow-hidden">
          <div className="px-4 pt-4 pb-3 border-b border-[#e2e8f0]">
            <p className="text-xs font-bold text-[#888888] uppercase tracking-wider">
              Komponen
            </p>
            <p className="text-sm font-medium text-[#1E3A8A] mt-0.5 capitalize">
              {activeComp ? typeLabel(activeComp.type) : "Belum dipilih"}
            </p>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {!activeComp ? (
              <div className="flex flex-col items-center text-center pt-6">
                <svg
                  className="w-10 h-10 text-gray-200 mb-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
                </svg>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Klik komponen di canvas untuk mengedit propertinya
                </p>
              </div>
            ) : activeComp.type === "rich_text" ? (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-1.5">
                    Label
                  </label>
                  <input
                    type="text"
                    value={activeComp.label}
                    onChange={(e) =>
                      handleUpdateLabel(activeComp.id, e.target.value)
                    }
                    className="w-full border border-gray-200 rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-1.5">
                    Petunjuk
                  </label>
                  <textarea
                    value={activeComp.hint}
                    onChange={(e) =>
                      handleUpdateHint(activeComp.id, e.target.value)
                    }
                    placeholder="Petunjuk pengisian..."
                    className="w-full border border-gray-200 rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors resize-none"
                    rows={3}
                  />
                </div>
              </div>
            ) : activeComp.type === "image" ? (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-1.5">
                    Label
                  </label>
                  <input
                    type="text"
                    value={activeComp.label}
                    onChange={(e) =>
                      handleUpdateLabel(activeComp.id, e.target.value)
                    }
                    className="w-full border border-gray-200 rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-1.5">
                    URL Gambar
                  </label>
                  <input
                    type="text"
                    value={activeComp.imageUrl || ""}
                    onChange={(e) =>
                      setSections((prev) =>
                        prev.map((s) => ({
                          ...s,
                          comps: s.comps.map((c) =>
                            c.id === activeComp.id
                              ? { ...c, imageUrl: e.target.value }
                              : c,
                          ),
                        })),
                      )
                    }
                    placeholder="https://..."
                    className="w-full border border-gray-200 rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-1.5">
                    Teks Alt
                  </label>
                  <input
                    type="text"
                    value={activeComp.imageAlt || ""}
                    onChange={(e) =>
                      setSections((prev) =>
                        prev.map((s) => ({
                          ...s,
                          comps: s.comps.map((c) =>
                            c.id === activeComp.id
                              ? { ...c, imageAlt: e.target.value }
                              : c,
                          ),
                        })),
                      )
                    }
                    placeholder="Deskripsi gambar untuk aksesibilitas"
                    className="w-full border border-gray-200 rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors"
                  />
                </div>
              </div>
            ) : activeComp.type === "video_embed" ? (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-1.5">
                    Label
                  </label>
                  <input
                    type="text"
                    value={activeComp.label}
                    onChange={(e) =>
                      handleUpdateLabel(activeComp.id, e.target.value)
                    }
                    className="w-full border border-gray-200 rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-1.5">
                    Petunjuk
                  </label>
                  <textarea
                    value={activeComp.hint}
                    onChange={(e) =>
                      handleUpdateHint(activeComp.id, e.target.value)
                    }
                    placeholder="Masukkan URL video YouTube..."
                    className="w-full border border-gray-200 rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors resize-none"
                    rows={2}
                  />
                </div>
              </div>
            ) : activeComp.type === "file_upload" ? (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-1.5">
                    Label
                  </label>
                  <input
                    type="text"
                    value={activeComp.label}
                    onChange={(e) =>
                      handleUpdateLabel(activeComp.id, e.target.value)
                    }
                    className="w-full border border-gray-200 rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-1.5">
                    Instruksi Upload
                  </label>
                  <textarea
                    value={activeComp.hint}
                    onChange={(e) =>
                      handleUpdateHint(activeComp.id, e.target.value)
                    }
                    placeholder="Petunjuk untuk upload file..."
                    className="w-full border border-gray-200 rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors resize-none"
                    rows={3}
                  />
                </div>
              </div>
            ) : isChoiceType ? (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-1.5">
                    Deskripsi / Petunjuk
                  </label>
                  <textarea
                    value={activeComp.hint}
                    onChange={(e) =>
                      handleUpdateHint(activeComp.id, e.target.value)
                    }
                    placeholder="Petunjuk pengisian..."
                    className="w-full border border-gray-200 rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors resize-none"
                    rows={2}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-2">
                    Jumlah Opsi
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSections((prev) =>
                          prev.map((s) => ({
                            ...s,
                            comps: s.comps.map((c) => {
                              if (c.id !== activeComp.id) return c;
                              return { ...c, options: c.options?.slice(0, -1) };
                            }),
                          })),
                        );
                      }}
                      disabled={(activeComp.options || []).length <= 2}
                      className="w-9 h-9 rounded-[8px] border border-gray-200 bg-white flex items-center justify-center hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      <svg
                        className="w-4 h-4 text-primary1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                      >
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                    </button>
                    <span className="text-lg font-bold text-primary1 w-8 text-center">
                      {activeComp.options?.length || 0}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSections((prev) =>
                          prev.map((s) => ({
                            ...s,
                            comps: s.comps.map((c) => {
                              if (c.id !== activeComp.id) return c;
                              const opts = c.options || [];
                              const nextLetter = String.fromCharCode(
                                65 + opts.length,
                              );
                              return {
                                ...c,
                                options: [
                                  ...(c.options || []),
                                  `Opsi ${nextLetter}`,
                                ],
                              };
                            }),
                          })),
                        );
                      }}
                      className="w-9 h-9 rounded-[8px] border border-gray-200 bg-white flex items-center justify-center hover:bg-gray-50 transition-colors"
                    >
                      <svg
                        className="w-4 h-4 text-primary1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                      >
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                    </button>
                  </div>
                </div>
                {(activeComp.options || []).map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) =>
                        handleUpdateOption(activeComp.id, idx, e.target.value)
                      }
                      className="flex-1 border border-gray-200 rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(activeComp.id, idx)}
                      disabled={(activeComp.options || []).length <= 2}
                      className="w-8 h-8 rounded-[8px] border border-red-200 bg-white flex items-center justify-center hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      <svg
                        className="w-4 h-4 text-red-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                      >
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-1.5">
                    Deskripsi / Petunjuk
                  </label>
                  <textarea
                    value={activeComp.hint}
                    onChange={(e) =>
                      handleUpdateHint(activeComp.id, e.target.value)
                    }
                    placeholder="Petunjuk pengisian..."
                    className="w-full border border-gray-200 rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors resize-none"
                    rows={3}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Hapus Template"
      >
        <div className="py-4">
          <p className="text-gray-600">
            Apakah Anda yakin ingin menghapus template ini?
          </p>
          <p className="text-sm text-gray-400 mt-1">
            Tindakan ini tidak dapat dibatalkan.
          </p>
        </div>
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={() => setIsDeleteModalOpen(false)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all"
          >
            Batal
          </button>
          <button
            onClick={() => {
              const stored = localStorage.getItem("bengkod_templates");
              if (stored && editId) {
                const parsed = JSON.parse(stored);
                const filtered = parsed.filter(
                  (t: TemplateData) => t.id !== editId,
                );
                localStorage.setItem(
                  "bengkod_templates",
                  JSON.stringify(filtered),
                );
              }
              sessionStorage.setItem("template_deleted", "true");
              router.push("/dashboard/admin/template");
            }}
            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-all"
          >
            Hapus
          </button>
        </div>
      </Modal>

      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
    </>
  );
}
