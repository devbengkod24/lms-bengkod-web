"use client";

import { useSearchParams, useParams, type ReadonlyURLSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { useState, useEffect, useCallback, useMemo } from "react";
import ArticleFormBuilder from "@/app/component/kursus/form-builder/ArticleFormBuilder";
import ArticleWorkspace, {
  MaterialDrawer,
  MaterialDrawerButton,
  OutlinePopover,
  useWorkspaceLayout,
  type WorkspaceLayout,
} from "@/app/component/kursus/form-builder/ArticleWorkspace";
import CourseMaterialNav from "@/app/component/kursus/form-builder/CourseMaterialNav";
import {
  materialKey,
  useCourseMaterial,
  type MaterialState,
} from "@/app/component/kursus/form-builder/course-material";
import { useRegisterBreadcrumbLabels } from "@/app/component/dashboard/admin/BreadcrumbLabelContext";
import { entityKey } from "@/app/component/dashboard/admin/breadcrumb/routes";
import ArticleOutline from "@/app/component/kursus/form-builder/article-editor/ArticleOutline";
import type { ArticleEditor } from "@/app/component/kursus/form-builder/article-editor/schema";
import QuizFormBuilder from "@/app/component/kursus/form-builder/QuizFormBuilder";
import TugasFormBuilder from "@/app/component/kursus/form-builder/TugasFormBuilder";
import {
  postAdminSectionCourses,
  putAdminSectionCourses,
  putAdminSubSection,
  putAdminSubSubSection,
  postAdminSubSubSection,
} from "@/app/api/admin/course";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import ConfirmModal from "@/app/component/general/ConfirmModal";

type CategoryType = "article" | "task" | "quiz" | "assignment" | "tugas";

const CategoryBadge = ({ type }: { type: CategoryType }) => {
  const config: Record<
    CategoryType,
    { label: string; bg: string; text: string }
  > = {
    article: { label: "ARTIKEL", bg: "bg-blue-100", text: "text-blue-700" },
    tugas: { label: "TUGAS", bg: "bg-orange-100", text: "text-orange-700" },
    task: { label: "TUGAS", bg: "bg-orange-100", text: "text-orange-700" },
    quiz: { label: "QUIZ", bg: "bg-purple-100", text: "text-purple-700" },
    assignment: {
      label: "TUGAS",
      bg: "bg-orange-100",
      text: "text-orange-700",
    },
  };
  const { label, bg, text } = config[type] ?? config.article;
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${bg} ${text}`}>
      {label}
    </span>
  );
};

function isTemporaryItemId(itemId: string): boolean {
  return itemId.length >= 13 && !isNaN(Number(itemId)) && Number(itemId) > 1e12;
}

function activeMaterialKeyOf(searchParams: ReadonlyURLSearchParams): string {
  const level =
    searchParams.get("fromSection") === "true"
      ? "section"
      : searchParams.get("parentSectionId")
        ? "subsub"
        : "sub";
  return materialKey(level, searchParams.get("itemId") || "");
}

function useMaterialBreadcrumb(
  courseId: string,
  material: MaterialState,
  searchParams: ReadonlyURLSearchParams,
) {
  const itemKey = activeMaterialKeyOf(searchParams);
  const itemName = searchParams.get("name");
  const labels = useMemo(() => {
    const result: Record<string, string | null> =
      material.status === "ready" ? { ...material.labels } : {};
    if (material.status === "ready" && material.courseTitle) {
      result[entityKey("course", courseId)] = material.courseTitle;
    }
    const itemLabel = result[itemKey] || itemName;
    if (itemLabel) result[itemKey] = itemLabel;
    else if (material.status === "ready") result[itemKey] = null;
    return result;
  }, [material, courseId, itemKey, itemName]);
  useRegisterBreadcrumbLabels(labels, material.status === "loading");
}

function useScreenKey(searchParams: ReadonlyURLSearchParams): string {
  const itemId = searchParams.get("itemId") ?? "";
  const otherParams = new URLSearchParams(searchParams.toString());
  otherParams.delete("itemId");
  const context = otherParams.toString();
  const [screen, setScreen] = useState({ itemId, context, key: `${context}#${itemId}` });

  if (screen.itemId === itemId && screen.context === context) return screen.key;
  const keepsScreen = screen.context === context && isTemporaryItemId(screen.itemId);
  const next = { itemId, context, key: keepsScreen ? screen.key : `${context}#${itemId}` };
  setScreen(next);
  return next.key;
}

export default function SubSectionFormBuilderPage() {
  const searchParams = useSearchParams();
  const params = useParams();
  const { ref, layout } = useWorkspaceLayout();
  const screenKey = useScreenKey(searchParams);
  const courseId = typeof params.id === "string" ? params.id : "";
  const material = useCourseMaterial({
    courseId,
    userRole: typeof params.user === "string" ? params.user : "",
  });
  useMaterialBreadcrumb(courseId, material.state, searchParams);

  return (
    <div ref={ref}>
      <FormBuilderScreen
        key={screenKey}
        layout={layout}
        material={material.state}
        onReloadMaterial={material.reload}
      />
    </div>
  );
}

interface FormBuilderScreenProps {
  layout: WorkspaceLayout | null;
  material: MaterialState;
  onReloadMaterial: () => void;
}

function FormBuilderScreen({ layout, material, onReloadMaterial }: FormBuilderScreenProps) {
  const searchParams = useSearchParams();
  const params = useParams();
  const router = useRouter();

  const category = (searchParams.get("category") as CategoryType) || "article";
  const normalizedCategory = category === "assignment" ? "tugas" : category;
  const itemId = searchParams.get("itemId") || "";
  const itemName = searchParams.get("name") || "Untitled";
  const subSectionId = searchParams.get("subSectionId") || "";
  const sectionId = (params.sectionId as string) || "";
  const isFromSection = searchParams.get("fromSection") === "true"; // Check if coming from section-level edit
  const fromPreview = searchParams.get("fromPreview") === "true";
  const isTemporaryId = isTemporaryItemId(itemId);

  const [title, setTitle] = useState(() => {
    // Try to restore title from localStorage on mount (e.g., after coming back from preview)
    if (typeof window !== "undefined") {
      const savedTitle = localStorage.getItem(`title_${itemId}`);
      if (savedTitle) return savedTitle;
    }
    return itemName;
  });
  const [isEditingTitle, setIsEditingTitle] = useState(isFromSection); // Auto-focus edit if from section
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  const [showSaveError, setShowSaveError] = useState(false);
  const [saveErrorMessage, setSaveErrorMessage] = useState("");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [pendingLeaveHref, setPendingLeaveHref] = useState<string | null>(null);
  const [articleEditor, setArticleEditor] = useState<ArticleEditor | null>(null);
  const [isMaterialDrawerOpen, setIsMaterialDrawerOpen] = useState(false);
  const unsavedArticleKey = `unsaved_article_${itemId}`;
  const isArticle = normalizedCategory === "article";
  const activeMaterialKey = activeMaterialKeyOf(searchParams);
  const closeMaterialDrawer = useCallback(() => setIsMaterialDrawerOpen(false), []);

  // Keep localStorage title in sync whenever title changes
  useEffect(() => {
    if (itemId && title) {
      localStorage.setItem(`title_${itemId}`, title);
    }
  }, [title, itemId]);

  useEffect(() => {
    if (normalizedCategory === "article" && fromPreview) {
      setHasUnsavedChanges(localStorage.getItem(unsavedArticleKey) === "1");
    }
  }, [normalizedCategory, fromPreview, unsavedArticleKey]);

  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    const confirmInternalNavigation = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (
        !(anchor instanceof HTMLAnchorElement) ||
        anchor.target === "_blank" ||
        anchor.hasAttribute("download") ||
        anchor.closest("[contenteditable='true']")
      ) {
        return;
      }
      const destination = new URL(anchor.href, window.location.href);
      const isSamePage =
        destination.pathname === window.location.pathname &&
        destination.search === window.location.search;
      if (destination.origin !== window.location.origin || isSamePage) return;

      event.preventDefault();
      event.stopPropagation();
      setPendingLeaveHref(`${destination.pathname}${destination.search}${destination.hash}`);
    };

    window.addEventListener("beforeunload", warnBeforeUnload);
    document.addEventListener("click", confirmInternalNavigation, true);
    return () => {
      window.removeEventListener("beforeunload", warnBeforeUnload);
      document.removeEventListener("click", confirmInternalNavigation, true);
    };
  }, [hasUnsavedChanges]);

  const markArticleUnsaved = () => {
    setHasUnsavedChanges(true);
    localStorage.setItem(unsavedArticleKey, "1");
  };

  const clearUnsavedArticle = () => {
    setHasUnsavedChanges(false);
    localStorage.removeItem(unsavedArticleKey);
  };

  const getBackUrl = () => {
    const courseId = searchParams.get("courseId") || "";
    const userRole = searchParams.get("userRole") || "admin";
    return `/dashboard/${userRole}/kursus/${courseId}/section`;
  };

  const handleCancel = () => {
    if (hasUnsavedChanges) {
      setPendingLeaveHref(getBackUrl());
      return;
    }
    router.push(getBackUrl());
  };

  const leaveWithoutSaving = () => {
    if (!pendingLeaveHref) return;
    clearUnsavedArticle();
    setPendingLeaveHref(null);
    router.push(pendingLeaveHref);
  };

  // Update section name in localStorage (used when editing section name from canvas)
  const updateSectionNameInStorage = (newName: string) => {
    const courseId = searchParams.get("courseId");
    const itemId = searchParams.get("itemId");
    if (!courseId || !itemId) return;

    const storageKey = `section_list_${courseId}`;
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.sections && Array.isArray(parsed.sections)) {
          const sectionIndex = parsed.sections.findIndex(
            (s: any) => s.id === Number(itemId),
          );
          if (sectionIndex !== -1) {
            parsed.sections[sectionIndex].name = newName;
            localStorage.setItem(storageKey, JSON.stringify(parsed));
          }
        }
      }
    } catch (e) {
      
    }
  };

  const handleArticleSave = async (data: { title: string; blocks: any[] }) => {
    // Save to article_builder_${itemId} so ArticleFormBuilder can load it on next edit
    localStorage.setItem(
      `article_builder_${itemId}`,
      JSON.stringify(data.blocks),
    );
    localStorage.setItem(`title_${itemId}`, data.title);
    // Also save in saved_* format for preview
    localStorage.setItem(
      `saved_article_${itemId}`,
      JSON.stringify({ title: data.title, blocks: data.blocks }),
    );
    localStorage.setItem(`saved_title_${itemId}`, data.title);

    

    let articleResponse: any;
    let articleError: any;

    // Update sub-section/sub-sub-section name via API and localStorage
    if (itemId && data.title) {
      try {
        // Validate itemId is a valid number before making API call
        const numericItemId = Number(itemId);
        if (isNaN(numericItemId) || numericItemId <= 0) {
          
          // Don't return early, still save blocks locally
        } else {
          // Determine correct endpoint:
          // - isFromSection=true: itemId is section ID -> putAdminSectionCourses
          // - subSectionId == sectionId: itemId is a direct sub-section (child of section) -> putAdminSubSection
          // - subSectionId != sectionId: itemId is a sub-sub-section (child of sub-section) -> putAdminSubSubSection
          let endpoint = "";
          let apiFn: any = null;
          let isCreateNew = false;
          let apiPayload: any = { title: data.title };

          if (isTemporaryId) {
            if (searchParams.get("parentSectionId")) {
              // Creating new sub-sub-section
              endpoint = `/api/v3/admin/sub-sub-sections`;
              apiFn = postAdminSubSubSection;
              isCreateNew = true;
              apiPayload.sub_section_id = Number(subSectionId);
              apiPayload.course_id = Number(searchParams.get("courseId"));
              apiPayload.type = normalizedCategory.toUpperCase();
            } else {
              // Creating new section
              endpoint = `/api/v3/admin/sections`;
              apiFn = postAdminSectionCourses;
              isCreateNew = true;
              apiPayload.course_id = Number(searchParams.get("courseId"));
              apiPayload.type = normalizedCategory.toUpperCase();
              if (normalizedCategory === "quiz") {
                apiPayload.is_final_quiz = true;
              }
            }
          } else if (searchParams.get("parentSectionId")) {
            // Has parentSectionId = sub-sub-section level
            endpoint = `/api/v3/admin/sub-sub-sections/${itemId}`;
            apiFn = putAdminSubSubSection;
            apiPayload.sub_section_id = Number(subSectionId);
          } else {
            // No parentSectionId = sub-section level (direct child of section)
            endpoint = `/api/v3/admin/sub-sections/${itemId}`;
            apiFn = putAdminSubSection;
            apiPayload.section_id = Number(sectionId);
          }

          // Convert blocks to builder_fields format for article
          if (data.blocks && data.blocks.length > 0) {
            apiPayload.builder_fields = data.blocks.map(
              (block: any, idx: number) => {
                // Ensure content is never null/empty - backend requires content when builder_fields is present
                const rawContent = block.content;
                const strContent = String(rawContent ?? "");
                const safeContent =
                  rawContent != null &&
                    rawContent !== undefined &&
                    strContent.trim() !== "" &&
                    strContent.toLowerCase() !== "null" &&
                    strContent.toLowerCase() !== "undefined"
                    ? rawContent
                    : " ";
                return {
                  type: block.type,
                  content: safeContent,
                  sort_order: idx + 1,
                  is_required: false,
                };
              },
            );
          }

          
          const response = isCreateNew
            ? await apiFn(apiPayload)
            : await apiFn(numericItemId, apiPayload);
          
          articleResponse = response;

          // If created new section, update URL with real ID
          const returnedId = response?.data?.id || response?.id;
          if (isCreateNew && returnedId) {
            
            const newUrl = new URL(window.location.href);
            newUrl.searchParams.set("itemId", String(returnedId));
            router.replace(newUrl.toString());
          }
        }

        // Update localStorage so section list reflects the new title
        const courseId = searchParams.get("courseId");
        if (courseId) {
          const storageKey = `section_list_${courseId}`;
          const stored = localStorage.getItem(storageKey);
          if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed.sections && Array.isArray(parsed.sections)) {
              let found = false;
              for (const section of parsed.sections) {
                // Check if itemId matches a section (fromSection case)
                if (
                  String(section.id) === String(itemId) ||
                  String(section.id) === String(sectionId)
                ) {
                  section.name = data.title;
                  found = true;
                  
                  break;
                }
                // Check if itemId matches a sub-section
                if (section.subSections && Array.isArray(section.subSections)) {
                  const subIdx = section.subSections.findIndex(
                    (sub: any) => String(sub.id) === String(itemId),
                  );
                  if (subIdx !== -1) {
                    section.subSections[subIdx].name = data.title;
                    found = true;
                    
                    break;
                  }
                  // Check if itemId matches an item (sub-sub-section) within sub-sections
                  for (const sub of section.subSections) {
                    if (sub.items && Array.isArray(sub.items)) {
                      const itemIdx = sub.items.findIndex(
                        (it: any) => String(it.id) === String(itemId),
                      );
                      if (itemIdx !== -1) {
                        sub.items[itemIdx].title = data.title;
                        found = true;
                        
                        break;
                      }
                    }
                  }
                  if (found) break;
                }
              }
              if (found) {
                localStorage.setItem(storageKey, JSON.stringify(parsed));
              }
            }
          }
        }
      } catch (err) {
        
        articleError = err;
      }
    }

    if (articleError) {
      const errorMsg = getApiErrorMessage(articleError, "Gagal menyimpan artikel");
      toast.error(errorMsg);
      setSaveErrorMessage(errorMsg);
      setShowSaveError(true);
      return;
    }

    clearUnsavedArticle();
    onReloadMaterial();
    toast.success(getApiSuccessMessage(articleResponse, "Berhasil menyimpan artikel"));
    setShowSaveSuccess(true);
  };

  const handleQuizSave = async (data: { title: string; questions: any[]; config?: any }) => {
    try {
      // Save to quiz_builder_${itemId} so QuizFormBuilder can load it on next edit
      localStorage.setItem(
        `quiz_builder_${itemId}`,
        JSON.stringify(data.questions),
      );
      localStorage.setItem(`title_${itemId}`, data.title);
      // Also save in saved_* format for preview
      localStorage.setItem(
        `saved_quiz_${itemId}`,
        JSON.stringify({ title: data.title, questions: data.questions }),
      );
      localStorage.setItem(`saved_title_${itemId}`, data.title);

      

      let quizResponse: any;

      // Update sub-section/sub-sub-section name via API and localStorage
      if (itemId && data.title) {
        const numericItemId = Number(itemId);
        if (isNaN(numericItemId) || numericItemId <= 0) {
          
        } else {
          let endpoint = "";
          let apiFn: any = null;
          let isCreateNew = false;
          let apiPayload: any = { title: data.title };

          if (isTemporaryId) {
            if (searchParams.get("parentSectionId")) {
              // Creating new sub-sub-section
              endpoint = `/api/v3/admin/sub-sub-sections`;
              apiFn = postAdminSubSubSection;
              isCreateNew = true;
              apiPayload.sub_section_id = Number(subSectionId);
              apiPayload.course_id = Number(searchParams.get("courseId"));
              apiPayload.type = normalizedCategory.toUpperCase();
            } else {
              // Creating new section
              endpoint = `/api/v3/admin/sections`;
              apiFn = postAdminSectionCourses;
              isCreateNew = true;
              apiPayload.course_id = Number(searchParams.get("courseId"));
              apiPayload.type = normalizedCategory.toUpperCase();
              if (normalizedCategory === "quiz") {
                apiPayload.is_final_quiz = true;
              }
            }
          } else if (isFromSection) {
            endpoint = `/api/v3/admin/sections/${itemId}`;
            apiFn = putAdminSectionCourses;
          } else if (searchParams.get("parentSectionId")) {
            // Has parentSectionId = sub-sub-section level
            endpoint = `/api/v3/admin/sub-sub-sections/${itemId}`;
            apiFn = putAdminSubSubSection;
            apiPayload.sub_section_id = Number(subSectionId);
          } else {
            // No parentSectionId = sub-section level (direct child of section)
            endpoint = `/api/v3/admin/sub-sections/${itemId}`;
            apiFn = putAdminSubSection;
            apiPayload.section_id = Number(sectionId);
          }

          // Convert quiz questions to builder_fields format
          if (normalizedCategory === "quiz" && data.questions) {
            apiPayload.builder_fields = data.questions.map(
              (q: any, idx: number) => {
                const field: any = {
                  type: q.type,
                  content: q.question || "Pertanyaan baru",
                  points: q.points || 2,
                  sort_order: idx + 1,
                  is_required: true,
                };
                if (q.options && Array.isArray(q.options)) {
                  field.options = q.options.map((opt: any, optIdx: number) => {
                    const isCorrect = Array.isArray(q.correctAnswer)
                      ? q.correctAnswer.includes(opt.id)
                      : q.correctAnswer === opt.id;
                    return {
                      label: opt.text || "",
                      is_correct: isCorrect,
                      sort_order: optIdx + 1,
                    };
                  });
                }
                if ((q.type === "shorttext" || q.type === "number") && q.correctAnswer) {
                  field.correct_answer_text = q.correctAnswer;
                }
                return field;
              },
            );
          }

          // Add configuration if present (for section level quiz)
          if (data.config && isFromSection) {
            const configPayload: any = {
              max_attempts: data.config.max_attempts ?? null,
              duration_minutes: data.config.duration_minutes ?? null,
              passing_grade: data.config.passing_grade ?? null,
            };
            apiPayload.configuration = configPayload;
          }

          
          
          const response = isCreateNew
            ? await apiFn(apiPayload)
            : await apiFn(numericItemId, apiPayload);
          
          quizResponse = response;

          // If created new section, update URL with real ID
          const returnedId = response?.data?.id || response?.id;
          if (isCreateNew && returnedId) {
            
            // Migrate quiz data from temp ID to real ID storage key
            const tempId = itemId;
            const realId = String(returnedId);
            const tempQuizData = localStorage.getItem(`quiz_builder_${tempId}`);
            const tempTitleData = localStorage.getItem(`title_${tempId}`);
            if (tempQuizData) {
              localStorage.setItem(`quiz_builder_${realId}`, tempQuizData);
              localStorage.setItem(`title_${realId}`, tempTitleData || "");
            }
            const newUrl = new URL(window.location.href);
            newUrl.searchParams.set("itemId", realId);
            router.replace(newUrl.toString());
          }
        }

        // Update localStorage so section list reflects the new title
        const courseId = searchParams.get("courseId");
        if (courseId) {
          const storageKey = `section_list_${courseId}`;
          const stored = localStorage.getItem(storageKey);
          if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed.sections && Array.isArray(parsed.sections)) {
              let found = false;
              for (const section of parsed.sections) {
                if (
                  String(section.id) === String(itemId) ||
                  String(section.id) === String(sectionId)
                ) {
                  section.name = data.title;
                  found = true;
                  
                  break;
                }
                if (section.subSections && Array.isArray(section.subSections)) {
                  const subIdx = section.subSections.findIndex(
                    (sub: any) => String(sub.id) === String(itemId),
                  );
                  if (subIdx !== -1) {
                    section.subSections[subIdx].name = data.title;
                    found = true;
                    
                    break;
                  }
                  for (const sub of section.subSections) {
                    if (sub.items && Array.isArray(sub.items)) {
                      const itemIdx = sub.items.findIndex(
                        (it: any) => String(it.id) === String(itemId),
                      );
                      if (itemIdx !== -1) {
                        sub.items[itemIdx].title = data.title;
                        found = true;
                        
                        break;
                      }
                    }
                  }
                  if (found) break;
                }
              }
              if (found) {
                localStorage.setItem(storageKey, JSON.stringify(parsed));
              }
            }
          }
        }
      }

      onReloadMaterial();
      toast.success(getApiSuccessMessage(quizResponse, "Berhasil menyimpan quiz"));
      setShowSaveSuccess(true);
    } catch (err) {
      
      const errorMsg = getApiErrorMessage(err, "Gagal menyimpan quiz");
      setSaveErrorMessage(errorMsg);
      setShowSaveError(true);
    }
  };

  const mapCategoryToApiType = (category: string): string => {
    switch (category?.toLowerCase()) {
      case "tugas":
        return "ASSIGNMENT";
      case "quiz":
        return "QUIZ";
      case "article":
        return "ARTICLE";
      default:
        return "ARTICLE";
    }
  };

  const handleTugasSave = async (data: {
    title: string;
    blocks: any[];
    config: any;
    startTime: string;
    deadline: string;
  }) => {
    // Save to tugas_builder_${itemId} so TugasFormBuilder can load it on next edit
    localStorage.setItem(
      `tugas_builder_${itemId}`,
      JSON.stringify({ blocks: data.blocks, title: data.title, startTime: data.startTime, deadline: data.deadline }),
    );
    localStorage.setItem(`title_${itemId}`, data.title);
    // Also save in saved_* format for preview
    localStorage.setItem(
      `saved_tugas_${itemId}`,
      JSON.stringify({
        title: data.title,
        blocks: data.blocks,
        config: data.config,
        startTime: data.startTime,
        deadline: data.deadline,
      }),
    );
    localStorage.setItem(`saved_title_${itemId}`, data.title);

    

    let tugasResponse: any;

    // Update sub-section/sub-sub-section name via API and localStorage
    if (itemId && data.title) {
      try {
        // Validate itemId is a valid number before making API call
        const numericItemId = Number(itemId);
        if (isNaN(numericItemId) || numericItemId <= 0) {
          
          // Don't return early, still save blocks locally
        } else {
          // Determine correct endpoint:
          // - isFromSection=true: itemId is section ID -> putAdminSectionCourses
          // - subSectionId == sectionId: itemId is a direct sub-section (child of section) -> putAdminSubSection
          // - subSectionId != sectionId: itemId is a sub-sub-section (child of sub-section) -> putAdminSubSubSection
          let endpoint = "";
          let apiFn: any = null;
          let isCreateNew = false;
          let apiPayload: any = {
            title: data.title,
            start_time: data.startTime || null,
            end_time: data.deadline || null,
          };

          if (isTemporaryId) {
            if (searchParams.get("parentSectionId")) {
              // Creating new sub-sub-section
              endpoint = `/api/v3/admin/sub-sub-sections`;
              apiFn = postAdminSubSubSection;
              isCreateNew = true;
              apiPayload.sub_section_id = Number(subSectionId);
              apiPayload.course_id = Number(searchParams.get("courseId"));
              apiPayload.type = normalizedCategory.toUpperCase();
            } else {
              // Creating new section
              endpoint = `/api/v3/admin/sections`;
              apiFn = postAdminSectionCourses;
              isCreateNew = true;
              apiPayload.course_id = Number(searchParams.get("courseId"));
              apiPayload.type = mapCategoryToApiType(normalizedCategory);
              if (normalizedCategory === "quiz") {
                apiPayload.is_final_quiz = true;
              }
            }
          } else if (isFromSection) {
            endpoint = `/api/v3/admin/sections/${itemId}`;
            apiFn = putAdminSectionCourses;
          } else if (searchParams.get("parentSectionId")) {
            // Has parentSectionId = sub-sub-section level
            endpoint = `/api/v3/admin/sub-sub-sections/${itemId}`;
            apiFn = putAdminSubSubSection;
            apiPayload.sub_section_id = Number(subSectionId);
          } else {
            // No parentSectionId = sub-section level (direct child of section)
            endpoint = `/api/v3/admin/sub-sections/${itemId}`;
            apiFn = putAdminSubSection;
            apiPayload.section_id = Number(sectionId);
            // Always send type to preserve it — backend may otherwise reset it to NULL
            apiPayload.type = mapCategoryToApiType(normalizedCategory);
          }

          // Convert blocks to builder_fields format for tugas - INCLUDE all fields
          if (data.blocks && data.blocks.length > 0) {
            apiPayload.builder_fields = data.blocks.map(
              (block: any, idx: number) => {
                // Ensure content is never null/empty - backend requires content when builder_fields is present
                const rawContent = block.content;
                const strContent = String(rawContent ?? "");
                const safeContent =
                  rawContent != null &&
                    rawContent !== undefined &&
                    strContent.trim() !== "" &&
                    strContent.toLowerCase() !== "null" &&
                    strContent.toLowerCase() !== "undefined"
                    ? rawContent
                    : " ";

                // Parse content JSON for file type to extract top-level fields
                const isFileType = block.type === "file" || block.type === "file_upload";
                let fileConfig: any = {};
                if (isFileType && safeContent && safeContent !== " ") {
                  try {
                    fileConfig = JSON.parse(safeContent);
                  } catch { }
                }

                return {
                  type: block.type,
                  content: isFileType ? (fileConfig.content || safeContent) : safeContent,
                  points: block.points || 0,
                  sort_order: idx + 1,
                  is_required: false,
                  is_locked: block.is_locked ?? false,
                  // File-specific fields (only for file type)
                  ...(isFileType ? {
                    file_url: fileConfig.uploadedFileUrl || null,
                    file_name: fileConfig.uploadedFileName || null,
                    label: fileConfig.label || null,
                    allowed_types: fileConfig.allowedTypes || null,
                    max_size: fileConfig.maxSize || null,
                  } : {}),
                };
              },
            );
          }

          
          const response = isCreateNew
            ? await apiFn(apiPayload)
            : await apiFn(numericItemId, apiPayload);
          
          tugasResponse = response;

          // If created new section, update URL with real ID
          const returnedId = response?.data?.id || response?.id;
          if (isCreateNew && returnedId) {
            
            const newUrl = new URL(window.location.href);
            newUrl.searchParams.set("itemId", String(returnedId));
            router.replace(newUrl.toString());
          }
        }

        // Update localStorage so section list reflects the new title
        const courseId = searchParams.get("courseId");
        if (courseId) {
          const storageKey = `section_list_${courseId}`;
          const stored = localStorage.getItem(storageKey);
          if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed.sections && Array.isArray(parsed.sections)) {
              let found = false;
              for (const section of parsed.sections) {
                // Check if itemId matches a section (fromSection case)
                if (
                  String(section.id) === String(itemId) ||
                  String(section.id) === String(sectionId)
                ) {
                  section.name = data.title;
                  found = true;
                  
                  break;
                }
                // Check if itemId matches a sub-section
                if (section.subSections && Array.isArray(section.subSections)) {
                  const subIdx = section.subSections.findIndex(
                    (sub: any) => String(sub.id) === String(itemId),
                  );
                  if (subIdx !== -1) {
                    section.subSections[subIdx].name = data.title;
                    found = true;
                    
                    break;
                  }
                  // Check if itemId matches an item (sub-sub-section) within sub-sections
                  for (const sub of section.subSections) {
                    if (sub.items && Array.isArray(sub.items)) {
                      const itemIdx = sub.items.findIndex(
                        (it: any) => String(it.id) === String(itemId),
                      );
                      if (itemIdx !== -1) {
                        sub.items[itemIdx].title = data.title;
                        found = true;
                        
                        break;
                      }
                    }
                  }
                  if (found) break;
                }
              }
              if (found) {
                localStorage.setItem(storageKey, JSON.stringify(parsed));
              }
            }
          }
        }
      } catch (err: any) {
        
        const errorMsg = getApiErrorMessage(err, "Gagal menyimpan tugas");
        setSaveErrorMessage(errorMsg);
        setShowSaveError(true);
        return;
      }
    }

    onReloadMaterial();
    toast.success(getApiSuccessMessage(tugasResponse, "Berhasil menyimpan tugas"));
    setShowSaveSuccess(true);
  };

  const handlePreview = () => {
    // Populate saved_* localStorage from draft data before navigating to preview
    const courseId = searchParams.get("courseId") || "";

    if (normalizedCategory === "article") {
      const blocksData = localStorage.getItem(`article_builder_${itemId}`);
      if (blocksData) {
        const blocks = JSON.parse(blocksData);
        localStorage.setItem(
          `saved_article_${itemId}`,
          JSON.stringify({ title: itemName, blocks }),
        );
        localStorage.setItem(`saved_title_${itemId}`, itemName);
      }
    } else if (normalizedCategory === "quiz") {
      const quizData = localStorage.getItem(`quiz_builder_${itemId}`);
      if (quizData) {
        const parsed = JSON.parse(quizData);
        // QuizFormBuilder saves as array directly, not object with questions property
        const questions = Array.isArray(parsed)
          ? parsed
          : parsed.questions || [];
        localStorage.setItem(
          `saved_quiz_${itemId}`,
          JSON.stringify({ title: itemName, questions }),
        );
        localStorage.setItem(`saved_title_${itemId}`, itemName);
      }
    } else if (normalizedCategory === "tugas") {
      const tugasData = localStorage.getItem(`tugas_builder_${itemId}`);
      if (tugasData) {
        const parsed = JSON.parse(tugasData);
        // Handle both array format and object format
        const blocks = Array.isArray(parsed) ? parsed : parsed.blocks || [];
        // Preserve existing startTime and deadline if they exist
        const existingSaved = localStorage.getItem(`saved_tugas_${itemId}`);
        let existingStartTime = "";
        let existingDeadline = "";
        if (existingSaved) {
          try {
            const existingParsed = JSON.parse(existingSaved);
            existingStartTime = existingParsed.startTime || "";
            existingDeadline = existingParsed.deadline || "";
          } catch { }
        }
        // Use NEW values from parsed if available, otherwise fall back to existing
        const startTime = parsed.startTime || existingStartTime;
        const deadline = parsed.deadline || existingDeadline;
        localStorage.setItem(
          `saved_tugas_${itemId}`,
          JSON.stringify({
            title: itemName,
            blocks,
            soal: parsed.soal || "",
            deskripsi: parsed.deskripsi || "",
            config: parsed.config || {},
            startTime,
            deadline,
          }),
        );
        localStorage.setItem(`saved_title_${itemId}`, itemName);
      }
    }

    localStorage.setItem(
      `preview_${itemId}`,
      JSON.stringify({
        category,
        itemName,
        itemId,
        subSectionId,
        timestamp: Date.now(),
      }),
    );
    const parentSectionId = searchParams.get("parentSectionId") || "";
    const parentSectionIdParam = parentSectionId ? `&parentSectionId=${parentSectionId}` : "";
    const isSectionLevel = searchParams.get("isSectionLevel") === "true" || isFromSection;
    const isSectionLevelParam = isSectionLevel ? `&isSectionLevel=true` : "";
    router.push(
      `/dashboard/${searchParams.get("userRole") || "admin"}/kursus/${courseId}/section/${sectionId}/sub/preview?itemId=${itemId}&category=${category}&courseId=${courseId}&subSectionId=${subSectionId}&userRole=${searchParams.get("userRole") || "admin"}${parentSectionIdParam}${isSectionLevelParam}`,
    );
  };

  const handleSaveClick = () => {
    // Get title from localStorage based on category
    let finalTitle = itemName;
    if (normalizedCategory === "article") {
      const storedTitle = localStorage.getItem(`title_${itemId}`);
      if (storedTitle) {
        finalTitle = storedTitle;
      }
    } else if (normalizedCategory === "quiz") {
      const storedTitle = localStorage.getItem(`title_${itemId}`);
      if (storedTitle) {
        finalTitle = storedTitle;
      }
    } else if (normalizedCategory === "tugas") {
      const storedTitle = localStorage.getItem(`title_${itemId}`);
      if (storedTitle) {
        finalTitle = storedTitle;
      }
    }

    if (normalizedCategory === "article") {
      const blocksData = localStorage.getItem(`article_builder_${itemId}`);
      if (blocksData) {
        handleArticleSave({
          title: finalTitle,
          blocks: JSON.parse(blocksData),
        });
      }
    } else if (normalizedCategory === "quiz") {
      const quizData = localStorage.getItem(`quiz_builder_${itemId}`);
      if (quizData) {
        // Load config from localStorage
        const configData = localStorage.getItem(`quiz_config_${itemId}`);
        const config = configData ? JSON.parse(configData) : undefined;
        handleQuizSave({ title: finalTitle, questions: JSON.parse(quizData), config });
      }
    } else if (normalizedCategory === "tugas") {
      const tugasData = localStorage.getItem(`tugas_builder_${itemId}`);
      if (tugasData) {
        const parsed = JSON.parse(tugasData);
        handleTugasSave({
          title: finalTitle,
          blocks: parsed.blocks || [],
          config: parsed.config || {},
          startTime: parsed.startTime || "",
          deadline: parsed.deadline || "",
        });
      }
    }
  };

  return (
    <>
      {isArticle && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-slate-100" />
      )}

      {/* Top Bar with Title, Category, and Action Buttons */}
      <div className="w-full px-2 lg:px-4 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {isArticle && layout === "narrow" && (
              <MaterialDrawerButton onClick={() => setIsMaterialDrawerOpen(true)} />
            )}
            {!isArticle && <h1 className="text-xl font-semibold text-primary1">{itemName}</h1>}
            <CategoryBadge type={normalizedCategory as CategoryType} />
          </div>
          <div className="flex items-center gap-2">
            {hasUnsavedChanges && !(isArticle && layout === "wide") && (
              <span className="mr-1 text-xs text-neutral3">Belum disimpan</span>
            )}
            <button
              type="button"
              onClick={handlePreview}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 bg-white rounded-[8px] text-xs font-medium text-gray-600 hover:bg-gray-50 transition-all"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="16"
                viewBox="0 0 24 24"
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
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 border border-gray-300 bg-white rounded-[8px] text-xs font-medium text-gray-600 hover:bg-gray-50 transition-all"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSaveClick}
              className="flex items-center gap-2 px-4 py-2 bg-primary1 hover:bg-primary2 text-white rounded-[8px] text-xs font-semibold transition-all shadow-sm"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="16"
                viewBox="0 0 24 24"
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
              Simpan
            </button>
          </div>
        </div>
      </div>

      {/* Form Builder - full width */}
      <div className="w-full px-2 lg:px-4 pb-4 pt-4">
        {isArticle && (
          <ArticleWorkspace
            layout={layout}
            navigation={
              <CourseMaterialNav
                state={material}
                activeKey={activeMaterialKey}
                onRetry={onReloadMaterial}
              />
            }
            outline={<ArticleOutline editor={articleEditor} isSaved={!hasUnsavedChanges} />}
          >
            <ArticleFormBuilder
              initialTitle={title}
              itemId={itemId}
              parentSectionId={searchParams.get("parentSectionId")}
              isSectionLevel={isFromSection}
              isAdmin={true}
              onChange={markArticleUnsaved}
              onEditorReady={setArticleEditor}
              toolbarAction={
                layout && layout !== "wide" ? (
                  <OutlinePopover>
                    {(close) => (
                      <ArticleOutline
                        editor={articleEditor}
                        isSaved={!hasUnsavedChanges}
                        onHeadingSelect={close}
                      />
                    )}
                  </OutlinePopover>
                ) : null
              }
            />
          </ArticleWorkspace>
        )}
        {normalizedCategory === "quiz" && (
          <QuizFormBuilder
            initialTitle={title}
            courseId={searchParams.get("courseId") || ""}
            itemId={itemId}
            subSectionId={subSectionId}
            parentSectionId={searchParams.get("parentSectionId")}
            category="quiz"
            isSectionLevel={isFromSection}
            onSave={handleQuizSave}
            onCancel={handleCancel}
            showHeaderButtons={false}
            isAdmin={true}
          />
        )}
        {normalizedCategory === "tugas" && (
          <TugasFormBuilder
            initialTitle={title}
            fromPreview={fromPreview}
            courseId={searchParams.get("courseId") || ""}
            itemId={itemId}
            subSectionId={subSectionId}
            parentSectionId={searchParams.get("parentSectionId")}
            category="task"
            isSectionLevel={isFromSection}
            onSave={handleTugasSave}
            onCancel={handleCancel}
            showHeaderButtons={false}
            isAdmin={true}
          />
        )}
      </div>
      {/* ↑ penutup div Form Builder yang sebelumnya hilang */}

      {isArticle && layout === "narrow" && (
        <MaterialDrawer isOpen={isMaterialDrawerOpen} onClose={closeMaterialDrawer}>
          <CourseMaterialNav
            state={material}
            activeKey={activeMaterialKey}
            onRetry={onReloadMaterial}
            onNavigate={closeMaterialDrawer}
            action={
              <button
                type="button"
                onClick={closeMaterialDrawer}
                autoFocus
                className="rounded-md px-2 py-1 text-xs font-medium text-neutral3 transition-colors hover:bg-neutral5 hover:text-primary1"
              >
                Tutup
              </button>
            }
          />
        </MaterialDrawer>
      )}

      {/* Save Success Modal */}
      <ConfirmModal
        isOpen={showSaveSuccess}
        onClose={() => setShowSaveSuccess(false)}
        variant="success"
        title="Berhasil Disimpan!"
        message="Perubahan berhasil disimpan."
      />

      {/* Save Error Modal */}
      <ConfirmModal
        isOpen={showSaveError}
        onClose={() => setShowSaveError(false)}
        variant="error"
        title="Gagal Menyimpan"
        message={saveErrorMessage || "Terjadi kesalahan saat menyimpan."}
      />

      <ConfirmModal
        isOpen={pendingLeaveHref !== null}
        onClose={() => setPendingLeaveHref(null)}
        onConfirm={leaveWithoutSaving}
        variant="confirm"
        title="Perubahan belum disimpan"
        message="Perubahan pada artikel ini akan hilang jika kamu keluar sekarang."
        confirmText="Keluar tanpa simpan"
        cancelText="Tetap di sini"
      />
    </>
  );
}
