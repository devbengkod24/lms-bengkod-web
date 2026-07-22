"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";
import { toast } from "react-toastify";
import ToolboxSidebar, { type Template } from "./ToolboxSidebar";
import {
  FIELD_TYPE_LABELS,
  FieldType,
  getAdminDetailSubSection,
  getAdminDetailSection,
  getAdminDetailSubSubSection,
} from "@/app/api/admin/course";

export type QuestionType = FieldType;

export interface QuestionOption {
  id: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  question: string;
  options?: QuestionOption[];
  correctAnswer?: string | string[];
  points: number;
}

interface QuizFormBuilderProps {
  initialTitle?: string;
  initialQuestions?: QuizQuestion[];
  courseId?: string;
  itemId?: string;
  subSectionId?: string;
  parentSectionId?: string; // sectionId from URL params - used to determine if this is sub-sub-section
  category?: "quiz" | "article" | "task";
  isSectionLevel?: boolean; // true when editing section-level quiz/assignment
  onSave: (data: {
    title: string;
    questions: QuizQuestion[];
    config?: {
      max_attempts: number | null;
      duration_minutes: number | null;
      passing_grade: number | null;
    };
  }) => void;
  onCancel?: () => void;
  showHeaderButtons?: boolean;
}

const SingleChoiceIcon = () => (
  <>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="4" fill="currentColor" />
  </>
);

const MultipleChoiceIcon = () => (
  <>
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
  </>
);

const LongTextIcon = () => (
  <>
    <line x1="4" y1="6" x2="20" y2="6" />
    <line x1="4" y1="12" x2="20" y2="12" />
    <line x1="4" y1="18" x2="14" y2="18" />
  </>
);

const ShortTextIcon = () => (
  <>
    <line x1="4" y1="9" x2="20" y2="9" />
    <line x1="4" y1="15" x2="14" y2="15" />
  </>
);

const NumberIcon = () => (
  <>
    <path d="M9 7v10M12 7v10M15 7v10" />
    <rect x="5" y="5" width="14" height="14" rx="2" />
  </>
);

const DragHandle = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
    <circle cx="9" cy="5" r="1.5" />
    <circle cx="15" cy="5" r="1.5" />
    <circle cx="9" cy="12" r="1.5" />
    <circle cx="15" cy="12" r="1.5" />
    <circle cx="9" cy="19" r="1.5" />
    <circle cx="15" cy="19" r="1.5" />
  </svg>
);

const TYPE_CONFIG: Record<
  FieldType,
  { label: string; bg: string; text: string }
> = {
  single: {
    label: FIELD_TYPE_LABELS.single,
    bg: "bg-primary5",
    text: "text-primary1",
  },
  multiple: {
    label: FIELD_TYPE_LABELS.multiple,
    bg: "bg-primary5",
    text: "text-primary1",
  },
  longtext: {
    label: FIELD_TYPE_LABELS.longtext,
    bg: "bg-primary5",
    text: "text-primary1",
  },
  shorttext: {
    label: FIELD_TYPE_LABELS.shorttext,
    bg: "bg-primary5",
    text: "text-primary1",
  },
  number: {
    label: FIELD_TYPE_LABELS.number,
    bg: "bg-primary5",
    text: "text-primary1",
  },
  date: {
    label: FIELD_TYPE_LABELS.date,
    bg: "bg-primary5",
    text: "text-primary1",
  },
  file: {
    label: FIELD_TYPE_LABELS.file,
    bg: "bg-primary5",
    text: "text-primary1",
  },
  richtext: {
    label: FIELD_TYPE_LABELS.richtext,
    bg: "bg-primary5",
    text: "text-primary1",
  },
  video: {
    label: FIELD_TYPE_LABELS.video,
    bg: "bg-primary5",
    text: "text-primary1",
  },
  image: {
    label: FIELD_TYPE_LABELS.image,
    bg: "bg-primary5",
    text: "text-primary1",
  },
};

function QuestionPreview({ question }: { question: QuizQuestion }) {
  if (question.type === "single" || question.type === "multiple") {
    const isMultiple = question.type === "multiple";
    const correctAnswer = question.correctAnswer;
    const correctIds = Array.isArray(correctAnswer) ? correctAnswer : correctAnswer ? [correctAnswer] : [];
    return (
      <div className="flex flex-col gap-2 mt-2 min-h-[72px]">
        {(question.options || []).map((o, i) => {
          const isCorrect = correctIds.includes(o.id);
          return (
            <div
              key={i}
              className={`flex items-start gap-2.5 text-xs ${isCorrect ? "text-primary1 font-medium" : "text-[#888888]"}`}
            >
              <div
                className={`w-3.5 h-3.5 mt-0.5 border-2 flex-shrink-0 ${isMultiple ? "rounded" : "rounded-full"} ${isCorrect ? "border-blue-500 bg-white" : "border-gray-300"
                  } flex items-center justify-center`}
              >
                {isCorrect && (
                  <div className={`w-1.5 h-1.5 ${isMultiple ? "rounded-sm" : "rounded-full"} bg-blue-500`} />
                )}
              </div>
              <span className="leading-snug">{o.text || `Opsi ${i + 1}`}</span>
            </div>
          );
        })}
      </div>
    );
  }
  if (question.type === "shorttext") {
    return (
      <div className="h-8 border border-gray-300 rounded-lg px-3 flex items-center mt-2 bg-blue-50 border-blue-200">
        <span className="text-xs text-primary1 font-medium">
          {question.correctAnswer || "Jawaban singkat..."}
        </span>
      </div>
    );
  }
  if (question.type === "longtext") {
    return (
      <div className="min-h-[72px] border border-gray-300 rounded-lg px-3 py-2 text-xs text-gray-400 mt-2">
        Jawaban panjang...
      </div>
    );
  }
  if (question.type === "number") {
    return (
      <div className="h-8 border border-gray-300 rounded-lg px-3 mt-2 flex items-center bg-blue-50 border-blue-200">
        <span className="text-xs text-primary1 font-medium">
          {question.correctAnswer || "Jawaban angka..."}
        </span>
      </div>
    );
  }
  if (question.type === "date") {
    return (
      <div className="min-h-[72px] border border-gray-300 rounded-lg px-3 flex items-center text-sm text-gray-400 mt-2">
        Tanggal...
      </div>
    );
  }
  if (question.type === "richtext") {
    return (
      <div className="h-12 bg-[#f0f5fe] border border-gray-200 rounded-[6px] flex items-center justify-center mt-2 text-[#888888] text-xs gap-1.5">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
          <path d="M4 6h16M4 12h16M4 18h8" />
        </svg>
        <span>Richtext</span>
      </div>
    );
  }
  if (question.type === "image") {
    return (
      <div className="h-12 bg-[#f0f5fe] border border-gray-200 rounded-[6px] flex items-center justify-center mt-2 text-[#888888] text-xs gap-1.5 cursor-pointer hover:bg-blue-100 transition-colors">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
        <span>Klik untuk pilih gambar</span>
      </div>
    );
  }
  if (question.type === "video") {
    return (
      <div className="h-12 bg-[#f0f5fe] border border-gray-200 rounded-[6px] flex items-center justify-center mt-2 text-[#888888] text-xs gap-1.5 cursor-pointer hover:bg-blue-100 transition-colors">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
          <polygon points="5 3 19 12 5 21 5 3" />
        </svg>
        <span>Klik atau paste URL video</span>
      </div>
    );
  }
  return null;
}

const QuizFormBuilder: React.FC<QuizFormBuilderProps> = ({
  initialTitle = "",
  initialQuestions = [],
  courseId,
  itemId,
  subSectionId,
  parentSectionId,
  category = "quiz",
  isSectionLevel = false,
  onSave,
  onCancel,
  showHeaderButtons = true,
}) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>(initialQuestions);
  const [quizTitle, setQuizTitle] = useState(initialTitle);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(
    initialQuestions[0]?.id || null,
  );
  const [isSaving, setIsSaving] = useState(false);
  const [draggingType, setDraggingType] = useState<QuestionType | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [config, setConfig] = useState<{
    max_attempts: number | null;
    duration_minutes: number | null;
    passing_grade: number | null;
  }>({
    max_attempts: null,
    duration_minutes: null,
    passing_grade: null,
  });

  const storageKey = itemId || courseId || "";

  const isFetchingRef = useRef(false);

  const justCameBackFromPreview = useCallback(() => {
    if (typeof window === "undefined") return false;
    const previewFlag = localStorage.getItem(`preview_${itemId}`);
    if (previewFlag) {
      localStorage.removeItem(`preview_${itemId}`);
      return true;
    }
    return false;
  }, [itemId]);

  useEffect(() => {
    if (!itemId || isFetchingRef.current) return;

    if (typeof window !== "undefined" && storageKey) {
      // Check if itemId is a valid numeric ID (not temporary)
      const numericItemId = Number(itemId);
      const isTemporaryId =
        itemId &&
        itemId.length >= 13 &&
        !isNaN(Number(itemId)) &&
        Number(itemId) > 1e12;

      console.log("[QuizFormBuilder] Checking load condition:", {
        itemId,
        numericItemId,
        isTemporaryId,
        storageKey,
        isSectionLevel,
        subSectionId,
        parentSectionId,
      });

      // Determine which API to call based on level
      let fetchFn;
      if (isSectionLevel) {
        fetchFn = getAdminDetailSection;
      } else if (parentSectionId) {
        fetchFn = getAdminDetailSubSubSection;
      } else {
        fetchFn = getAdminDetailSubSection;
      }

      // Skip API fetch if just came back from preview (keep local changes)
      const skipApiFetch =
        typeof window !== "undefined" &&
        localStorage.getItem(`preview_${itemId}`) !== null;

      // Fetch from API if valid numeric itemId AND not just came back from preview
      if (
        itemId &&
        !isTemporaryId &&
        !isNaN(numericItemId) &&
        numericItemId > 0 &&
        !skipApiFetch
      ) {
        console.log(
          "[QuizFormBuilder] Fetching from API for itemId:",
          numericItemId,
          isSectionLevel
            ? "(section level)"
            : !parentSectionId ||
              String(subSectionId) === String(parentSectionId)
              ? "(sub-section level)"
              : "(sub-sub-section level)",
        );
        isFetchingRef.current = true;
        fetchFn(numericItemId)
          .then((res) => {
            console.log("[QuizFormBuilder] API response:", res);
            // createRequest already returns response.data directly
            const data = res;
            if (
              data?.builder_fields &&
              Array.isArray(data.builder_fields)
            ) {
              const loadedQuestions = data.builder_fields.map(
                (f: any, idx: number) => {
                  const isChoiceType = ["single", "multiple"].includes(f.type);
                  const newOptions = isChoiceType
                    ? (f.options || []).map((opt: any, optIdx: number) => ({
                      id: `opt_${Date.now()}_${idx}_${optIdx}`,
                      text: opt.label || "",
                    }))
                    : undefined;
                  // Tentukan correctAnswer berdasarkan LABEL option yang is_correct,
                  // lalu cocokkan dengan id FE yang baru di-generate.
                  // (id BE tidak bisa dipakai karena FE regenerate id baru.)
                  const correctLabels = isChoiceType
                    ? (f.options || [])
                      .filter((opt: any) => opt.is_correct)
                      .map((opt: any) => opt.label)
                    : [];
                  const correctAnswer = isChoiceType
                    ? newOptions && newOptions.length > 0
                      ? f.type === "multiple"
                        ? newOptions
                          .filter((o) => correctLabels.includes(o.text))
                          .map((o) => o.id)
                        : newOptions.find((o) => correctLabels.includes(o.text))
                          ?.id
                      : undefined
                    : undefined;
                  return {
                    id: `q_${Date.now()}_${idx}`,
                    type: f.type,
                    question: f.content || "",
                    options: newOptions,
                    correctAnswer,
                    points: f.points || 2,
                  };
                },
              );
              console.log(
                "[QuizFormBuilder] Loaded questions:",
                loadedQuestions,
              );
              setQuestions(loadedQuestions);
            }
            if (data?.title) {
              setQuizTitle(data.title);
            }
            // Load configuration from API for section level
            if (isSectionLevel && data?.configuration) {
              setConfig({
                max_attempts: data.configuration.max_attempts ?? null,
                duration_minutes: data.configuration.duration_minutes ?? null,
                passing_grade: data.configuration.passing_grade ?? null,
              });
            }
          })
          .catch((err) =>
            console.error("[QuizFormBuilder] Failed to load sub-section:", err),
          )
          .finally(() => {
            isFetchingRef.current = false;
          });
      } else {
        console.log(
          "[QuizFormBuilder] Using localStorage fallback, storageKey:",
          storageKey,
        );
        // Fallback to localStorage for temp IDs
        const saved = localStorage.getItem(`quiz_builder_${storageKey}`);
        if (saved) {
          try {
            setQuestions(JSON.parse(saved));
          } catch {
            /* keep initial questions */
          }
        }
        // Load config from localStorage for section level
        if (isSectionLevel) {
          const savedConfig = localStorage.getItem(`quiz_config_${storageKey}`);
          if (savedConfig) {
            try {
              setConfig(JSON.parse(savedConfig));
            } catch {
              /* keep default config */
            }
          }
        }
      }

      // Always load title from localStorage
      const savedTitle = localStorage.getItem(`title_${storageKey}`);
      if (savedTitle) {
        setQuizTitle(savedTitle);
      }
    }
    setIsHydrated(true);
  }, [storageKey, itemId, isSectionLevel, subSectionId, parentSectionId]);

  useEffect(() => {
    if (typeof window !== "undefined" && storageKey && isHydrated) {
      localStorage.setItem(
        `quiz_builder_${storageKey}`,
        JSON.stringify(questions),
      );
      localStorage.setItem(`title_${storageKey}`, quizTitle);
      // Save config to localStorage for section level
      if (isSectionLevel) {
        localStorage.setItem(`quiz_config_${storageKey}`, JSON.stringify(config));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questions, quizTitle, config, storageKey, isHydrated, isSectionLevel]);

  const activeQuestion = questions.find((q) => q.id === activeQuestionId);
  const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);

  // Callback when template is successfully applied via ToolboxSidebar
  const handleApplyTemplateSuccess = useCallback(() => {
    if (!itemId || isSectionLevel) return;

    const isTempId =
      itemId &&
      itemId.length >= 13 &&
      !isNaN(Number(itemId)) &&
      Number(itemId) > 1e12;
    if (isTempId) return;

    let fetchFn;
    if (!parentSectionId || String(subSectionId) === String(parentSectionId)) {
      fetchFn = getAdminDetailSubSection;
    } else {
      fetchFn = getAdminDetailSubSubSection;
    }

    const numericItemId = Number(itemId);
    if (!isNaN(numericItemId) && numericItemId > 0) {
      fetchFn(numericItemId)
        .then((res) => {
          const data = res;
          if (
            data?.builder_fields &&
            Array.isArray(data.builder_fields)
          ) {
            const loadedQuestions = data.builder_fields.map(
              (f: any, idx: number) => {
                const isChoiceType = ["single", "multiple"].includes(f.type);
                const newOptions = isChoiceType
                  ? (f.options || []).map((o: any, oIdx: number) => ({
                    id: `o_${Date.now()}_${idx}_${oIdx}`,
                    text: o.label || "",
                  }))
                  : undefined;
                const correctLabels = isChoiceType
                  ? (f.options || [])
                    .filter((o: any) => o.is_correct)
                    .map((o: any) => o.label)
                  : [];
                const correctAnswer = isChoiceType
                  ? newOptions && newOptions.length > 0
                    ? f.type === "multiple"
                      ? newOptions
                        .filter((o) => correctLabels.includes(o.text))
                        .map((o) => o.id)
                      : newOptions.find((o) => correctLabels.includes(o.text))
                        ?.id
                    : undefined
                  : undefined;
                return {
                  id: `q_${Date.now()}_${idx}`,
                  type: f.type,
                  question: f.content || "",
                  points: f.points || 1,
                  options: newOptions,
                  correctAnswer,
                };
              },
            );
            setQuestions(loadedQuestions);
            if (loadedQuestions.length > 0) {
              setActiveQuestionId(loadedQuestions[0].id);
            }
          }
          if (data?.title) {
            setQuizTitle(data.title);
          }
          // Load configuration from API for section level
          if (isSectionLevel && data?.configuration) {
            setConfig({
              max_attempts: data.configuration.max_attempts ?? null,
              duration_minutes: data.configuration.duration_minutes ?? null,
              passing_grade: data.configuration.passing_grade ?? null,
            });
          }
        })
        .catch((err) =>
          console.error(
            "[QuizFormBuilder] Failed to reload after template apply:",
            err,
          ),
        );
    }
  }, [itemId, subSectionId, parentSectionId, isSectionLevel]);

  const handleCanvasDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleCanvasDragLeave = () => {
    setIsDragOver(false);
  };

  const handleCanvasDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const templateDataStr = e.dataTransfer.getData("template_data");
    if (templateDataStr) {
      try {
        const template: Template = JSON.parse(templateDataStr);
        if (!template.builder_fields || template.builder_fields.length === 0) {
          toast.error("Template tidak memiliki fields");
          return;
        }

        // Convert builder_fields to quiz questions and update canvas directly
        const loadedQuestions = template.builder_fields.map((f: any, idx: number) => {
          const isChoiceType = ["single", "multiple"].includes(f.type);
          return {
            id: `q_${Date.now()}_${idx}`,
            type: f.type,
            question: f.content || "",
            points: f.points || 1,
            options: isChoiceType
              ? (f.options || []).map((o: any, oIdx: number) => ({
                id: `o_${Date.now()}_${idx}_${oIdx}`,
                text: o.label || "",
              }))
              : undefined,
          };
        });

        // Append template questions to existing questions (not replace)
        const newQuestions = [...questions, ...loadedQuestions];
        setQuestions(newQuestions);
        setActiveQuestionId(loadedQuestions[0]?.id || null);
        toast.success("Template diterapkan ke canvas");
      } catch (error) {
        console.error("Failed to apply template:", error);
        toast.error("Gagal memuat template");
      }
      return;
    }

    if (!draggingType) return;

    const isChoiceType = ["single", "multiple"].includes(draggingType);
    const isLongText = draggingType === "longtext";
    const isShortText = draggingType === "shorttext";

    const newQuestion: QuizQuestion = {
      id: `q_${Date.now()}`,
      type: draggingType,
      question: "",
      options: isChoiceType
        ? [
          { id: `opt_${Date.now()}_1`, text: "Opsi A" },
          { id: `opt_${Date.now()}_2`, text: "Opsi B" },
        ]
        : undefined,
      points: isLongText
        ? 10
        : isShortText || draggingType === "number"
          ? 5
          : 2,
    };
    setQuestions([...questions, newQuestion]);
    setActiveQuestionId(newQuestion.id);
    setDraggingType(null);
    toast.success(`Soal ditambahkan`);
  };

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const srcIdx = result.source.index;
    const dstIdx = result.destination.index;
    if (srcIdx === dstIdx) return;
    const newQuestions = [...questions];
    const [moved] = newQuestions.splice(srcIdx, 1);
    newQuestions.splice(dstIdx, 0, moved);
    setQuestions(newQuestions);
  };

  const handleAddQuestion = (type: QuestionType) => {
    const isChoiceType = ["single", "multiple"].includes(type);
    const newQuestion: QuizQuestion = {
      id: `q_${Date.now()}`,
      type,
      question: "",
      options: isChoiceType
        ? [
          { id: `opt_${Date.now()}_1`, text: "Opsi A" },
          { id: `opt_${Date.now()}_2`, text: "Opsi B" },
        ]
        : undefined,
      points:
        type === "longtext"
          ? 10
          : type === "shorttext" || type === "number"
            ? 5
            : 2,
    };
    setQuestions([...questions, newQuestion]);
    setActiveQuestionId(newQuestion.id);
    toast.success(`Soal ditambahkan`);
  };

  const handleUpdateQuestion = (updated: QuizQuestion) => {
    setQuestions(questions.map((q) => (q.id === updated.id ? updated : q)));
  };

  const handleDeleteQuestion = (id: string) => {
    setQuestions(questions.filter((q) => q.id !== id));
    if (activeQuestionId === id)
      setActiveQuestionId(questions.find((q) => q.id !== id)?.id || null);
    toast.success("Soal dihapus");
  };

  const handleSave = async () => {
    console.log("[handleSave] isSectionLevel:", isSectionLevel, "config:", config);
    if (isSectionLevel) {
      if (!config.passing_grade) {
        toast.error("Passing grade harus diisi");
        return;
      }
      if (!config.duration_minutes) {
        toast.error("Durasi harus diisi");
        return;
      }
    }
    const currentTotalPoints = questions.reduce((sum, q) => sum + (q.points || 0), 0);
    if (currentTotalPoints !== 100) {
      toast.error(`Total poin harus 100 (sekarang: ${currentTotalPoints})`);
      return;
    }
    setIsSaving(true);
    try {
      await onSave({
        title: quizTitle,
        questions,
        config: isSectionLevel ? config : undefined,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      {showHeaderButtons && (
        <div className="flex items-center justify-end mb-4 gap-2">
          <button
            type="button"
            onClick={() => setShowPreview(true)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-[8px] text-xs font-medium text-gray-600 hover:bg-gray-50 transition-all"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="16px"
              viewBox="0 0 24 24"
              width="16px"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            Preview
          </button>
          {onCancel && (
            <button
              onClick={onCancel}
              className="px-4 py-2 border border-gray-300 rounded-[8px] text-xs font-medium text-gray-600 hover:bg-gray-50 transition-all"
            >
              Batal
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={isSaving || questions.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-primary1 hover:bg-primary2 text-white rounded-[8px] text-xs font-semibold transition-all shadow-sm disabled:opacity-50"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="16px"
              viewBox="0 0 24 24"
              width="16px"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
              <polyline points="17 21 17 13 7 13 7 21" />
              <polyline points="7 3 7 8 15 8" />
            </svg>
            {isSaving ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      )}

      <div className="flex gap-4" style={{ height: "calc(100vh - 200px)" }}>
        <ToolboxSidebar
          category={category}
          courseId={courseId}
          subSectionId={subSectionId}
          isSectionLevel={isSectionLevel}
          onDragStart={(type) => setDraggingType(type as QuestionType)}
          onAddComponent={(type) => handleAddQuestion(type as QuestionType)}
          onApplyTemplate={(template) => {
            if (
              template.builder_fields &&
              template.builder_fields.length > 0
            ) {
              const loadedQuestions = template.builder_fields.map(
                (f: any, idx: number) => {
                  const isChoiceType = ["single", "multiple"].includes(f.type);
                  const newOptions = isChoiceType
                    ? (f.options || []).map((o: any, oIdx: number) => ({
                      id: `o_${Date.now()}_${idx}_${oIdx}`,
                      text: o.label || "",
                    }))
                    : undefined;
                  const correctLabels = isChoiceType
                    ? (f.options || [])
                      .filter((o: any) => o.is_correct)
                      .map((o: any) => o.label)
                    : [];
                  const correctAnswer = isChoiceType
                    ? newOptions && newOptions.length > 0
                      ? f.type === "multiple"
                        ? newOptions
                          .filter((o) => correctLabels.includes(o.text))
                          .map((o) => o.id)
                        : newOptions.find((o) => correctLabels.includes(o.text))
                          ?.id
                      : undefined
                    : undefined;
                  return {
                    id: `q_${Date.now()}_${idx}`,
                    type: f.type,
                    question: f.content || "",
                    points: f.points || 1,
                    options: newOptions,
                    correctAnswer,
                  };
                },
              );
              const newQuestions = [...questions, ...loadedQuestions];
              setQuestions(newQuestions);
              setActiveQuestionId(loadedQuestions[0]?.id || null);
              toast.success("Template diterapkan ke canvas");
            }
          }}
          onApplyTemplateSuccess={handleApplyTemplateSuccess}
        />

        <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
          <div className="flex-shrink-0 bg-white rounded-[12px] shadow-sm border border-[#e2e8f0] p-4 mb-3">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-bold text-primary1 text-lg">Canvas Quiz</h3>
                <p className="text-xs text-neutral3 mt-0.5">
                  Seret komponen untuk mengubah urutan
                </p>
              </div>
            </div>
            <input
              type="text"
              value={quizTitle}
              onChange={(e) => setQuizTitle(e.target.value)}
              placeholder="Ketik judul quiz di sini..."
              className="w-full border border-[#e2e8f0] rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors"
            />
          </div>

          <div className="flex-1 overflow-y-auto">
            {questions.length === 0 && (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleCanvasDrop}
                className={`border-2 border-dashed rounded-[12px] py-4 text-center text-xs transition-all ${isDragOver && draggingType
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
                {isDragOver ? "Lepaskan di sini" : "Drag blok ke sini"}
              </div>
            )}

            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="questions">
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    onDragOver={handleCanvasDragOver}
                    onDragLeave={handleCanvasDragLeave}
                    onDrop={handleCanvasDrop}
                    className={`rounded-[12px] transition-all ${isDragOver && draggingType ? "bg-false" : ""}`}
                  >
                    {questions.map((question, index) => {
                      const config = TYPE_CONFIG[question.type];
                      return (
                        <Draggable
                          key={question.id}
                          draggableId={question.id}
                          index={index}
                        >
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              onClick={() => setActiveQuestionId(question.id)}
                              className={`w-full bg-white rounded-[12px] shadow-sm border border-[#e2e8f0] p-4 mb-3 transition-all flex items-start gap-3 ${activeQuestionId === question.id
                                ? "border-blue-500 shadow-md"
                                : "hover:border-blue-500/50"
                                } ${snapshot.isDragging ? "shadow-lg opacity-90" : "cursor-pointer"}`}
                            >
                              <div
                                {...provided.dragHandleProps}
                                className={`cursor-grab active:cursor-grabbing flex-shrink-0 mt-0.5 p-1 rounded hover:bg-gray-100 ${snapshot.isDragging ? "text-blue-500" : "text-gray-400"}`}
                              >
                                <DragHandle />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs font-semibold">
                                      #{index + 1}
                                    </span>
                                    <span className="px-2 py-0.5 rounded text-xs font-semibold bg-blue-100 text-blue-700">
                                      {config?.label || question.type}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs text-[#888888]">
                                      Poin:
                                    </span>
                                    <input
                                      type="number"
                                      value={question.points}
                                      onChange={(e) =>
                                        handleUpdateQuestion({
                                          ...question,
                                          points: parseInt(e.target.value) || 0,
                                        })
                                      }
                                      onClick={(e) => e.stopPropagation()}
                                      className="w-14 px-1 py-0.5 border border-gray-200 rounded text-sm text-center outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                      min="0"
                                    />
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteQuestion(question.id);
                                      }}
                                      className="p-1.5 rounded-md bg-red-50 text-red-500 hover:bg-red-100 transition-all"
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
                                </div>
                                <p className="text-sm font-semibold text-[#0F172A] mt-1.5 leading-snug">
                                  {question.question || "Belum ada pertanyaan..."}
                                </p>
                                <QuestionPreview question={question} />
                              </div>
                            </div>
                          )}
                        </Draggable>
                      );
                    })}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>

            {questions.length > 0 && (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleCanvasDrop}
                className={`border-2 border-dashed rounded-[12px] py-4 text-center text-xs transition-all ${isDragOver && draggingType
                  ? "border-blue-500 bg-blue-50 text-blue-600"
                  : "border-[#e2e8f0] text-[#888888] hover:border-blue-500/50"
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
                {isDragOver ? "Lepaskan di sini" : "Drag blok ke sini"}
              </div>
            )}
          </div> {/* ✅ tutup flex-1 overflow-y-auto */}
        </div> {/* ✅ tutup flex-1 min-w-0 flex flex-col */}

        <div className="w-72 bg-white rounded-[12px] shadow-sm border border-[#e2e8f0] flex-shrink-0 sticky top-0 h-[calc(100vh-140px)] flex flex-col overflow-hidden">
          <div className="px-4 pt-4 pb-3 border-b border-[#e2e8f0]">
            <p className="text-xs font-bold text-[#888888] uppercase tracking-wider">
              Statistik
            </p>
          </div>
          <div className="p-4 border-b border-[#e2e8f0]">
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center bg-primary5 rounded-lg p-3">
                <p className="text-2xl font-bold text-primary1">
                  {questions.length}
                </p>
                <p className="text-xs text-neutral3 mt-1">Total Soal</p>
              </div>
              <div className="text-center bg-primary5 rounded-lg p-3">
                <p className="text-2xl font-bold text-green-600">
                  {totalPoints}
                </p>
                <p className="text-xs text-neutral3 mt-1">Total Poin</p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {/* Tombol kembali ke konfigurasi - hanya tampil kalau isSectionLevel dan ada activeQuestion */}
            {isSectionLevel && activeQuestion && (
              <button
                type="button"
                onClick={() => setActiveQuestionId(null)}
                className="flex items-center gap-1.5 text-xs text-neutral3 hover:text-primary1 mb-4 transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
                Konfigurasi Quiz
              </button>
            )}
            {!activeQuestion && !isSectionLevel ? (
              <div className="flex flex-col items-center text-center pt-6">
                <svg
                  className="w-10 h-10 text-[#e2e8f0] mb-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M9 3v18" />
                  <path d="M15 6" />
                </svg>
                <p className="text-xs text-[#888888] leading-relaxed">
                  Klik soal di canvas untuk mengedit propertinya
                </p>
              </div>
            ) : !activeQuestion && isSectionLevel ? (
              <div className="space-y-3">
                <p className="text-xs font-bold text-[#888888] uppercase tracking-wider mb-3">
                  Konfigurasi Quiz
                </p>
                <div>
                  <label className="text-xs text-[#6b7280] block mb-1">
                    Maks. Percobaan
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={config.max_attempts ?? ""}
                    onChange={(e) =>
                      setConfig((c) => ({
                        ...c,
                        max_attempts: e.target.value ? Number(e.target.value) : null,
                      }))
                    }
                    placeholder="Tak terbatas"
                    className="w-full border border-[#e2e8f0] rounded-[8px] px-3 py-2 text-xs outline-none focus:border-primary1"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#6b7280] block mb-1">
                    Durasi (menit)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={config.duration_minutes ?? ""}
                    onChange={(e) =>
                      setConfig((c) => ({
                        ...c,
                        duration_minutes: e.target.value ? Number(e.target.value) : null,
                      }))
                    }
                    placeholder="Tanpa batas waktu"
                    className="w-full border border-[#e2e8f0] rounded-[8px] px-3 py-2 text-xs outline-none focus:border-primary1"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#6b7280] block mb-1">
                    Passing Grade
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={config.passing_grade ?? ""}
                    onChange={(e) =>
                      setConfig((c) => ({
                        ...c,
                        passing_grade: e.target.value ? Number(e.target.value) : null,
                      }))
                    }
                    placeholder="Contoh: 70"
                    className="w-full border border-[#e2e8f0] rounded-[8px] px-3 py-2 text-xs outline-none focus:border-primary1"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="text-xs font-medium text-[#6b7280] uppercase tracking-wider block mb-1.5">
                  Pertanyaan
                </label>
                <textarea
                  value={activeQuestion.question}
                  onChange={(e) =>
                    handleUpdateQuestion({
                      ...activeQuestion,
                      question: e.target.value,
                    })
                  }
                  placeholder="Ketik pertanyaan di sini..."
                  className="w-full border border-[#e2e8f0] rounded-[8px] px-3 py-2 text-xs text-primary1 outline-none focus:border-primary1 transition-colors resize-none mb-3"
                  rows={3}
                />

                {(activeQuestion.type === "single" ||
                  activeQuestion.type === "multiple") && (
                    <>
                      <label className="text-xs font-medium text-[#6b7280] uppercase tracking-wider block mb-2">
                        Opsi Jawaban
                      </label>
                      <div className="space-y-2">
                        {activeQuestion.options?.map((option, idx) => (
                          <div
                            key={option.id}
                            className="flex items-center gap-2"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                if (activeQuestion.type === "single") {
                                  handleUpdateQuestion({
                                    ...activeQuestion,
                                    correctAnswer: option.id,
                                  });
                                } else {
                                  const currentAnswers = Array.isArray(
                                    activeQuestion.correctAnswer,
                                  )
                                    ? activeQuestion.correctAnswer
                                    : [];
                                  const isCorrect = currentAnswers.includes(
                                    option.id,
                                  );
                                  const newAnswers = isCorrect
                                    ? currentAnswers.filter(
                                      (id: string) => id !== option.id,
                                    )
                                    : [...currentAnswers, option.id];
                                  handleUpdateQuestion({
                                    ...activeQuestion,
                                    correctAnswer: newAnswers,
                                  });
                                }
                              }}
                              className={`w-5 h-5 flex-shrink-0 border-2 ${activeQuestion.type === "single"
                                ? "rounded-full"
                                : "rounded"
                                } ${activeQuestion.type === "single"
                                  ? option.id === activeQuestion.correctAnswer
                                    ? "border-blue-500 bg-white"
                                    : "border-gray-300"
                                  : Array.isArray(activeQuestion.correctAnswer) &&
                                    activeQuestion.correctAnswer.includes(
                                      option.id,
                                    )
                                    ? "border-blue-500 bg-white"
                                    : "border-gray-300"
                                } flex items-center justify-center p-0 box-border`}
                            >
                              {(activeQuestion.type === "single"
                                ? option.id === activeQuestion.correctAnswer
                                : Array.isArray(activeQuestion.correctAnswer) &&
                                activeQuestion.correctAnswer.includes(
                                  option.id,
                                )) && (
                                  <div
                                    className={`w-2 h-2 ${activeQuestion.type === "single" ? "rounded-full" : "rounded-sm"} bg-blue-500`}
                                  />
                                )}
                            </button>
                            <input
                              type="text"
                              value={option.text}
                              onChange={(e) => {
                                const newOptions = [
                                  ...(activeQuestion.options || []),
                                ];
                                newOptions[idx] = {
                                  ...option,
                                  text: e.target.value,
                                };
                                handleUpdateQuestion({
                                  ...activeQuestion,
                                  options: newOptions,
                                });
                              }}
                              className="flex-1 border border-gray-200 rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-blue-500 transition-colors"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if ((activeQuestion.options?.length || 0) <= 2)
                                  return;
                                const newOptions =
                                  activeQuestion.options?.filter(
                                    (_, i) => i !== idx,
                                  ) || [];
                                let newCorrectAnswer =
                                  activeQuestion.correctAnswer;
                                if (activeQuestion.type === "single") {
                                  if (
                                    activeQuestion.correctAnswer === option.id
                                  ) {
                                    newCorrectAnswer = newOptions[0]?.id || null;
                                  }
                                } else {
                                  const ca = Array.isArray(
                                    activeQuestion.correctAnswer,
                                  )
                                    ? activeQuestion.correctAnswer
                                    : [];
                                  newCorrectAnswer = ca.filter(
                                    (id: string) => id !== option.id,
                                  );
                                }
                                handleUpdateQuestion({
                                  ...activeQuestion,
                                  options: newOptions,
                                  correctAnswer: newCorrectAnswer,
                                });
                              }}
                              disabled={
                                (activeQuestion.options?.length || 0) <= 2
                              }
                              className="p-1.5 rounded-md bg-red-50 text-red-500 hover:bg-red-100 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                height="14px"
                                viewBox="0 0 24 24"
                                width="14px"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                              >
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                              </svg>
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            const newOptions = [
                              ...(activeQuestion.options || []),
                              {
                                id: `opt_${Date.now()}`,
                                text: `Opsi ${(activeQuestion.options?.length || 0) + 1}`,
                              },
                            ];
                            handleUpdateQuestion({
                              ...activeQuestion,
                              options: newOptions,
                            });
                          }}
                          className="flex items-center gap-1.5 px-3 py-2 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-[8px] transition-colors"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            height="14px"
                            viewBox="0 0 24 24"
                            width="14px"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                          </svg>
                          Tambah Opsi
                        </button>
                      </div>
                    </>
                  )}

                {activeQuestion.type === "shorttext" && (
                  <>
                    <label className="text-xs font-medium text-[#6b7280] uppercase tracking-wider block mb-1.5">
                      Jawaban Benar
                    </label>
                    <input
                      type="text"
                      value={(activeQuestion.correctAnswer as string) || ""}
                      onChange={(e) =>
                        handleUpdateQuestion({
                          ...activeQuestion,
                          correctAnswer: e.target.value,
                        })
                      }
                      placeholder="Ketik jawaban benar"
                      className="w-full border border-[#e2e8f0] rounded-[8px] px-3 py-2 text-xs text-primary1 outline-none focus:border-primary1 transition-colors"
                    />
                  </>
                )}

                {activeQuestion.type === "number" && (
                  <>
                    <label className="text-xs font-medium text-[#6b7280] uppercase tracking-wider block mb-1.5">
                      Jawaban Benar
                    </label>
                    <input
                      type="number"
                      value={(activeQuestion.correctAnswer as string) || ""}
                      onChange={(e) =>
                        handleUpdateQuestion({
                          ...activeQuestion,
                          correctAnswer: e.target.value,
                        })
                      }
                      placeholder="Ketik jawaban angka"
                      className="w-full border border-[#e2e8f0] rounded-[8px] px-3 py-2 text-xs text-primary1 outline-none focus:border-primary1 transition-colors"
                    />
                  </>
                )}

                {activeQuestion.type === "longtext" && (
                  <p className="text-xs text-[#888888] italic">
                    Soal long text tidak memiliki opsi jawaban.
                  </p>
                )}
              </div>
            )}
          </div>
        </div> {/* ✅ tutup w-72 */}
      </div> {/* ✅ tutup flex gap-4 */}

      {showPreview && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-[12px] w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-[#e2e8f0]">
              <h3 className="text-lg font-bold text-primary1">Preview Quiz</h3>
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="p-2 hover:bg-gray-100 rounded-[8px] transition-colors text-gray-500 hover:text-gray-700"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <h1 className="text-2xl font-bold text-primary1 mb-4">
                {quizTitle || "Tanpa Judul"}
              </h1>
              <div className="space-y-4">
                {questions.length === 0 ? (
                  <p className="text-gray-400 italic">Belum ada soal</p>
                ) : (
                  questions.map((q, index) => (
                    <div key={q.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs font-semibold">
                          #{index + 1}
                        </span>
                        <span className="text-xs text-gray-500">
                          {TYPE_CONFIG[q.type]?.label || q.type}
                        </span>
                        <span className="text-xs text-gray-400">
                          • {q.points} poin
                        </span>
                      </div>
                      <p className="font-medium text-primary1 mb-2">
                        {q.question || "Tanpa pertanyaan"}
                      </p>
                      {(q.type === "single" || q.type === "multiple") &&
                        q.options && (
                          <div className="space-y-2 ml-4">
                            {q.options.map((opt, i) => (
                              <div key={i} className="flex items-center gap-2">
                                <div
                                  className={`w-4 h-4 border-2 ${q.type === "multiple" ? "rounded" : "rounded-full"} border-gray-300`}
                                />
                                <span className="text-sm text-gray-700">
                                  {opt.text}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};



export default QuizFormBuilder;