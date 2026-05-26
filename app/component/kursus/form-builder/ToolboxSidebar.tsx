"use client";

import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { FieldType, FIELD_TYPE_LABELS } from "@/app/api/admin/course";

// Re-export for backwards compatibility
export type QuestionType = "single" | "multiple" | "longtext" | "shorttext" | "number" | "date";
export type BlockType = "file" | "longtext" | "richtext" | "image" | "video" | "file_upload" | "long_text" | "rich_text";
export type CategoryType = "quiz" | "article" | "tugas";

interface Template {
  id: string;
  name: string;
  category: CategoryType;
  course_id: string;
  blocks?: any[];
  questions?: any[];
  created_at: string;
}

// ==================== ICONS ====================
const SingleChoiceIcon = () => (
  <svg
    className="w-4 h-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
  >
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="4" fill="currentColor" />
  </svg>
);

const MultipleChoiceIcon = () => (
  <svg
    className="w-4 h-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
  >
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
  </svg>
);

const EssayIcon = () => (
  <svg
    className="w-4 h-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
  >
    <line x1="4" y1="6" x2="20" y2="6" />
    <line x1="4" y1="12" x2="20" y2="12" />
    <line x1="4" y1="18" x2="14" y2="18" />
  </svg>
);

const ShortAnswerIcon = () => (
  <svg
    className="w-4 h-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
  >
    <line x1="4" y1="9" x2="20" y2="9" />
    <line x1="4" y1="15" x2="14" y2="15" />
  </svg>
);

const NumberIcon = () => (
  <svg
    className="w-4 h-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path d="M9 7v10M12 7v10M15 7v10" />
    <rect x="5" y="5" width="14" height="14" rx="2" />
  </svg>
);

const CalendarIcon = () => (
  <svg
    className="w-4 h-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
  >
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const FileUploadIcon = () => (
  <svg
    className="w-4 h-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

const ImageIcon = () => (
  <svg
    className="w-4 h-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
  >
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </svg>
);

const RichTextIcon = () => (
  <svg
    className="w-4 h-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path d="M4 6h16M4 12h16M4 18h8" />
  </svg>
);

const VideoIcon = () => (
  <svg
    className="w-5 h-5"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
  >
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <polygon points="10 8 16 12 10 16 10 8" fill="currentColor" />
  </svg>
);

// ==================== COMPONENT CONFIGS ====================
interface ComponentItem {
  type: string;
  label: string;
  icon: React.ReactNode;
}

interface ComponentGroup {
  items: ComponentItem[];
}

// Backend field types: shorttext, longtext, single, multiple, date, number, file, richtext, video, image

const QUIZ_COMPONENTS: ComponentGroup[] = [
  {
    items: [
      { type: "single", label: FIELD_TYPE_LABELS.single, icon: <SingleChoiceIcon /> },
      { type: "multiple", label: FIELD_TYPE_LABELS.multiple, icon: <MultipleChoiceIcon /> },
      { type: "longtext", label: FIELD_TYPE_LABELS.longtext, icon: <EssayIcon /> },
      { type: "shorttext", label: FIELD_TYPE_LABELS.shorttext, icon: <ShortAnswerIcon /> },
      { type: "number", label: FIELD_TYPE_LABELS.number, icon: <NumberIcon /> },
    ],
  },
];

const ARTICLE_COMPONENTS: ComponentGroup[] = [
  {
    items: [
      { type: "richtext", label: FIELD_TYPE_LABELS.richtext, icon: <RichTextIcon /> },
      { type: "image", label: FIELD_TYPE_LABELS.image, icon: <ImageIcon /> },
      { type: "video", label: FIELD_TYPE_LABELS.video, icon: <VideoIcon /> },
    ],
  },
];

const TUGAS_COMPONENTS: ComponentGroup[] = [
  {
    items: [
      { type: "file", label: FIELD_TYPE_LABELS.file, icon: <FileUploadIcon /> },
      { type: "longtext", label: FIELD_TYPE_LABELS.longtext, icon: <EssayIcon /> },
    ],
  },
];

// ==================== TOOLBOX SIDEBAR PROPS ====================
interface ToolboxSidebarProps {
  category: CategoryType;
  courseId?: string;
  onDragStart: (type: string) => void;
  onAddComponent: (type: string) => void;
  onApplyTemplate?: (template: Template) => void;
}

// ==================== TOOLBOX SIDEBAR COMPONENT ====================
export default function ToolboxSidebar({
  category,
  courseId,
  onDragStart,
  onAddComponent,
  onApplyTemplate,
}: ToolboxSidebarProps) {
  const [activeTab, setActiveTab] = useState<"template" | "komponen">(
    "komponen",
  );
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingTemplate, setPendingTemplate] = useState<Template | null>(null);

  // Fetch templates on tab change
  useEffect(() => {
    if (activeTab === "template" && courseId) {
      fetchTemplates();
    }
  }, [activeTab, courseId, category]);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        category,
        course_id: courseId || "",
      });
      const res = await fetch(`/api/templates?${params}`);
      if (res.ok) {
        const data = await res.json();
        setTemplates(data.templates || []);
      }
    } catch (error) {
      console.error("Failed to fetch templates:", error);
    } finally {
      setLoading(false);
    }
  };

  const getComponentsForCategory = (): ComponentGroup[] => {
    switch (category) {
      case "quiz":
        return QUIZ_COMPONENTS;
      case "article":
        return ARTICLE_COMPONENTS;
      case "tugas":
        return TUGAS_COMPONENTS;
      default:
        return [];
    }
  };

  const handleTemplateClick = (template: Template) => {
    setPendingTemplate(template);
    setShowConfirmModal(true);
  };

  const confirmApplyTemplate = () => {
    if (pendingTemplate && onApplyTemplate) {
      onApplyTemplate(pendingTemplate);
    }
    setShowConfirmModal(false);
    setPendingTemplate(null);
    toast.success("Template berhasil diterapkan");
  };

  const cancelApplyTemplate = () => {
    setShowConfirmModal(false);
    setPendingTemplate(null);
  };

  const components = getComponentsForCategory();

  return (
    <>
      <div className="w-52 bg-white rounded-[12px] shadow-sm border border-[#e2e8f0] flex-shrink-0 sticky top-0 h-[calc(100vh-140px)] overflow-hidden flex flex-col">
        {/* Tab Bar */}
        <div className="flex border-b border-[#e2e8f0]">
          <button
            type="button"
            onClick={() => setActiveTab("komponen")}
            className={`flex-1 py-3 text-xs font-medium transition-all ${
              activeTab === "komponen"
                ? "text-primary1 border-b-2 border-primary1"
                : "text-[#888888] hover:text-primary1"
            }`}
          >
            + Komponen
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("template")}
            className={`flex-1 py-3 text-xs font-medium transition-all ${
              activeTab === "template"
                ? "text-primary1 border-b-2 border-primary1"
                : "text-[#888888] hover:text-primary1"
            }`}
          >
            Template
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === "komponen" && (
            <div className="py-2">
              {components.map((group, gIdx) => (
                <div key={gIdx}>
                  <p className="px-4 py-2 text-[10px] font-bold text-[#888888] uppercase tracking-wider"></p>
                  {group.items.map((item, iIdx) => (
                    <div
                      key={iIdx}
                      draggable
                      onDragStart={() => onDragStart(item.type)}
                      onClick={() => onAddComponent(item.type)}
                      className="flex items-center gap-2.5 px-4 py-2.5 cursor-grab active:cursor-grabbing hover:bg-primary5 transition-colors border-b border-[#f0f5fe]"
                    >
                      <div className="w-7 h-7 rounded-[6px] bg-[#f0f5fe] flex items-center justify-center flex-shrink-0 text-primary1">
                        {item.icon}
                      </div>
                      <span className="text-xs font-medium text-primary1">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {activeTab === "template" && (
            <div className="p-3">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="w-6 h-6 border-2 border-primary1 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : templates.length === 0 ? (
                <div className="text-center py-8">
                  <svg
                    className="w-10 h-10 text-[#e2e8f0] mx-auto mb-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
                  </svg>
                  <p className="text-xs text-[#888888]">
                    Belum ada template untuk kursus ini
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {templates.map((template) => (
                    <div
                      key={template.id}
                      className="border border-[#e2e8f0] rounded-[8px] p-3 hover:border-primary1/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-primary1 truncate">
                            {template.name}
                          </p>
                          <span
                            className={`inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-medium ${
                              template.category === "quiz"
                                ? "bg-purple-100 text-purple-700"
                                : template.category === "article"
                                  ? "bg-blue-100 text-blue-700"
                                  : "bg-green-100 text-green-700"
                            }`}
                          >
                            {template.category.toUpperCase()}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleTemplateClick(template)}
                        className="w-full mt-2 py-1.5 bg-primary1 hover:bg-primary2 text-white text-xs font-medium rounded-[6px] transition-colors"
                      >
                        Gunakan
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-[12px] p-5 w-80 shadow-xl">
            <h3 className="text-sm font-semibold text-primary1 mb-2">
              Gunakan Template
            </h3>
            <p className="text-xs text-[#888888] mb-4">
              Apakah kamu ingin mengganti konten canvas dengan template ini?
            </p>
            <div className="flex gap-2">
              <button
                onClick={cancelApplyTemplate}
                className="flex-1 py-2 border border-gray-300 rounded-[8px] text-xs font-medium text-gray-600 hover:bg-gray-50 transition-all"
              >
                Batal
              </button>
              <button
                onClick={confirmApplyTemplate}
                className="flex-1 py-2 bg-primary1 hover:bg-primary2 text-white rounded-[8px] text-xs font-medium transition-all"
              >
                Ya, Ganti
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export type { Template };
