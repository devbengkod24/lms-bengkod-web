"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import { FieldType, FIELD_TYPE_LABELS } from "@/app/api/admin/course";
import { getListTemplates } from "@/app/api/admin/template-builder";

// Re-export for backwards compatibility
export type QuestionType =
  | "single"
  | "multiple"
  | "longtext"
  | "shorttext"
  | "number"
  | "date";
export type BlockType =
  | "file"
  | "longtext"
  | "richtext"
  | "image"
  | "video"
  | "file_upload"
  | "long_text"
  | "rich_text"
  | "voice";
export type CategoryType = "quiz" | "article" | "task";

interface TemplateOption {
  id?: number | null;
  label: string;
  is_correct?: boolean;
  sort_order: number;
}

interface BuilderField {
  id?: number | null;
  type: string;
  content?: string | null;
  points?: number;
  sort_order: number;
  is_required?: boolean;
  options?: TemplateOption[];
}

interface Template {
  id: string;
  title: string;
  description: string;
  category: CategoryType;
  course_id: string;
  blocks?: any[];
  questions?: any[];
  builder_fields?: BuilderField[];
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

const VoiceIcon = () => (
  <svg
    className="w-5 h-5"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
    <line x1="12" y1="19" x2="12" y2="23" />
    <line x1="8" y1="23" x2="16" y2="23" />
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

const QUIZ_COMPONENTS: ComponentGroup[] = [
  {
    items: [
      {
        type: "single",
        label: FIELD_TYPE_LABELS.single,
        icon: <SingleChoiceIcon />,
      },
      {
        type: "multiple",
        label: FIELD_TYPE_LABELS.multiple,
        icon: <MultipleChoiceIcon />,
      },
      {
        type: "longtext",
        label: FIELD_TYPE_LABELS.longtext,
        icon: <EssayIcon />,
      },
      {
        type: "shorttext",
        label: FIELD_TYPE_LABELS.shorttext,
        icon: <ShortAnswerIcon />,
      },
      { type: "number", label: FIELD_TYPE_LABELS.number, icon: <NumberIcon /> },
    ],
  },
];

const ARTICLE_COMPONENTS: ComponentGroup[] = [
  {
    items: [
      {
        type: "richtext",
        label: FIELD_TYPE_LABELS.richtext,
        icon: <RichTextIcon />,
      },
      { type: "image", label: FIELD_TYPE_LABELS.image, icon: <ImageIcon /> },
      { type: "video", label: FIELD_TYPE_LABELS.video, icon: <VideoIcon /> },
      { type: "voice", label: "Voice", icon: <VoiceIcon /> },
    ],
  },
];

const TUGAS_COMPONENTS: ComponentGroup[] = [
  {
    items: [
      { type: "file", label: FIELD_TYPE_LABELS.file, icon: <FileUploadIcon /> },
      {
        type: "longtext",
        label: FIELD_TYPE_LABELS.longtext,
        icon: <EssayIcon />,
      },
    ],
  },
];

// ==================== TOOLBOX SIDEBAR PROPS ====================
interface ToolboxSidebarProps {
  category: CategoryType;
  courseId?: string;
  subSectionId?: string;
  isSectionLevel?: boolean;
  onDragStart: (type: string) => void;
  onAddComponent: (type: string) => void;
  onApplyTemplate?: (template: Template) => void;
  onApplyTemplateSuccess?: () => void;
  onDragTemplate?: (templateId: string) => void;
}

// ==================== TOOLBOX SIDEBAR COMPONENT ====================
export default function ToolboxSidebar({
  category,
  courseId,
  subSectionId,
  isSectionLevel = false,
  onDragStart,
  onAddComponent,
  onApplyTemplate,
  onApplyTemplateSuccess,
  onDragTemplate,
}: ToolboxSidebarProps) {
  const [activeTab, setActiveTab] = useState<"template" | "komponen">(
    "komponen",
  );
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);

  // Map category to API type
  const getApiType = (cat: CategoryType): string => {
    const mapping: Record<CategoryType, string> = {
      quiz: "QUIZ",
      article: "ARTICLE",
      task: "ASSIGNMENT",
    };
    return mapping[cat] || cat.toUpperCase();
  };

  // Normalize API category (QUIZ/ARTICLE/ASSIGNMENT) to lowercase (quiz/article/task)
  const normalizeCategory = (type: string): CategoryType => {
    const map: Record<string, CategoryType> = {
      QUIZ: "quiz",
      ARTICLE: "article",
      ASSIGNMENT: "task",
    };
    return map[type.toUpperCase()] || "article";
  };

  const fetchTemplates = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch templates filtered by current category prop from API
      const apiType = getApiType(category);
      const response = await getListTemplates(`?type=${apiType}`);
      console.log("[ToolboxSidebar] Response:", response);

      // Handle different response structures
      let templatesData: Template[] = [];
      if (Array.isArray(response)) {
        templatesData = response;
      } else if (response && typeof response === "object") {
        // Handle { data: [...], meta: {...} } or { data: [...] } structure
        templatesData = (response as any).data || (response as any);
      }

      // Normalize categories to lowercase
      const normalized = templatesData.map((t: any) => ({
        ...t,
        category: normalizeCategory(t.type || t.category),
      }));

      setTemplates(normalized);
      console.log("[ToolboxSidebar] Templates loaded:", normalized.length);
    } catch (error) {
      console.error("Failed to fetch templates:", error);
      toast.error("Gagal memuat template");
    } finally {
      setLoading(false);
    }
  }, [category]);

  // Strip template IDs and fill empty content with space to pass backend validation
  const stripTemplateFields = (fields: any[]) => {
    return fields.map(({ id, options, content, ...field }) => ({
      ...field,
      id: null,
      content:
        content !== null && content !== undefined && content.toString().trim() !== ""
          ? content
          : " ",
      options: options?.map(({ id: optId, label, content: optContent, ...opt }) => ({
        ...opt,
        id: null,
        label: label ?? optContent ?? " ",
      })),
    }));
  };

  const handleTemplateClick = async (template: Template) => {
    if (!template || applying) return;

    setApplying(true);
    try {
      // Just pass the template to the callback - QuizFormBuilder will handle conversion
      if (onApplyTemplate) {
        onApplyTemplate(template);
      }
      toast.success("Template berhasil diterapkan");
    } catch (error) {
      console.error("Failed to apply template:", error);
      toast.error("Gagal menerapkan template");
    } finally {
      setApplying(false);
    }
  };

  useEffect(() => {
    if (activeTab === "template") {
      fetchTemplates();
    }
  }, [activeTab, category, fetchTemplates]);

  const getComponentsForCategory = (): ComponentGroup[] => {
    switch (category) {
      case "quiz":
        return QUIZ_COMPONENTS;
      case "article":
        return ARTICLE_COMPONENTS;
      case "task":
        return TUGAS_COMPONENTS;
      default:
        return [];
    }
  };

  const components = getComponentsForCategory();

  return (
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
                {group.items
                  .filter((item) => !(item.type === "longtext" && !isSectionLevel && category === "quiz"))
                  .map((item, iIdx) => (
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
                  Belum ada template untuk section ini
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {templates.map((template) => (
                  <button
                    key={template.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData(
                        "template_id",
                        String(template.id),
                      );
                      e.dataTransfer.setData(
                        "template_data",
                        JSON.stringify(template),
                      );
                      onDragTemplate?.(String(template.id));
                    }}
                    onClick={() => handleTemplateClick(template)}
                    disabled={applying}
                    className="w-full text-left border border-[#e2e8f0] rounded-[8px] p-3 hover:border-primary1/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-grab active:cursor-grabbing"
                  >
                    <p className="text-xs font-bold text-primary1 truncate">
                      {template.title}
                    </p>
                    <p className="text-xs text-[#888888] truncate max-h-8 overflow-hidden mt-1">
                      {template.description}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export type { Template };
