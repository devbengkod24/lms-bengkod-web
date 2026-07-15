"use client";

import { useSearchParams, useParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import ArticleFormBuilder from "@/app/component/kursus/form-builder/ArticleFormBuilder";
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

export default function SubSectionFormBuilderPage() {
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
  const isTemporaryId =
    itemId.length >= 13 && !isNaN(Number(itemId)) && Number(itemId) > 1e12;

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

  // Keep localStorage title in sync whenever title changes
  useEffect(() => {
    if (itemId && title) {
      localStorage.setItem(`title_${itemId}`, title);
    }
  }, [title, itemId]);

  const getBackUrl = () => {
    const courseId = searchParams.get("courseId") || "";
    const userRole = searchParams.get("userRole") || "admin";
    return `/dashboard/${userRole}/kursus/${courseId}/section`;
  };

  const handleCancel = () => router.push(getBackUrl());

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
      console.error("Failed to update section name in storage:", e);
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

    console.log("Saving article:", data, {
      subSectionId,
      itemId,
      isFromSection,
    });

    // Update sub-section/sub-sub-section name via API and localStorage
    if (itemId && data.title) {
      try {
        // Validate itemId is a valid number before making API call
        const numericItemId = Number(itemId);
        if (isNaN(numericItemId) || numericItemId <= 0) {
          console.warn(
            "Invalid itemId:",
            itemId,
            "- skipping title update. This might be a temp ID.",
          );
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
          } else {
            // No parentSectionId = sub-section level (direct child of section)
            endpoint = `/api/v3/admin/sub-sections/${itemId}`;
            apiFn = putAdminSubSection;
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

          console.log("Updating article via API:", {
            itemId,
            isFromSection,
            isTemporaryId,
            isCreateNew,
            endpoint,
            apiPayload,
          });
          const response = isCreateNew
            ? await apiFn(apiPayload)
            : await apiFn(numericItemId, apiPayload);
          console.log("API response:", response);

          // If created new section, update URL with real ID
          const returnedId = response?.data?.id || response?.id;
          if (isCreateNew && returnedId) {
            console.log(
              "Created new article section with ID:",
              returnedId,
              "- updating URL...",
            );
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
                  console.log("Updated section name in storage:", section.id);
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
                    console.log("Updated sub-section name in storage:", subIdx);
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
                        console.log(
                          "Updated item (sub-sub-section) title in storage:",
                          itemIdx,
                        );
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
        console.error("Failed to update title:", err);
      }
    }

    toast.success("Berhasil menyimpan artikel");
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

      console.log("Saving quiz:", data, {
        subSectionId,
        itemId,
        isFromSection,
      });

      // Update sub-section/sub-sub-section name via API and localStorage
      if (itemId && data.title) {
        const numericItemId = Number(itemId);
        if (isNaN(numericItemId) || numericItemId <= 0) {
          console.warn(
            "Invalid itemId:",
            itemId,
            "- skipping title update. This might be a temp ID.",
          );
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
          } else {
            // No parentSectionId = sub-section level (direct child of section)
            endpoint = `/api/v3/admin/sub-sections/${itemId}`;
            apiFn = putAdminSubSection;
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

          console.log("Updating via API:", {
            itemId,
            isFromSection,
            isTemporaryId,
            isCreateNew,
            endpoint,
            apiPayload,
          });
          console.log(">>> CALL STACK:", new Error().stack);
          const response = isCreateNew
            ? await apiFn(apiPayload)
            : await apiFn(numericItemId, apiPayload);
          console.log("API response:", response);

          // If created new section, update URL with real ID
          const returnedId = response?.data?.id || response?.id;
          if (isCreateNew && returnedId) {
            console.log(
              "Created new section with ID:",
              returnedId,
              "- migrating localStorage from temp ID to real ID...",
            );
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
                  console.log("Updated section name in storage:", section.id);
                  break;
                }
                if (section.subSections && Array.isArray(section.subSections)) {
                  const subIdx = section.subSections.findIndex(
                    (sub: any) => String(sub.id) === String(itemId),
                  );
                  if (subIdx !== -1) {
                    section.subSections[subIdx].name = data.title;
                    found = true;
                    console.log("Updated sub-section name in storage:", subIdx);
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
                        console.log(
                          "Updated item (sub-sub-section) title in storage:",
                          itemIdx,
                        );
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

      toast.success("Berhasil menyimpan quiz");
      setShowSaveSuccess(true);
    } catch (err) {
      console.error("Failed to save quiz:", err);
      const errorData = err?.data?.error;
      const errorMsg = typeof errorData === "object"
        ? Object.entries(errorData).map(([k, v]) => `${k}: ${(v as string[]).join(", ")}`).join(" | ")
        : errorData || err?.message || "Gagal menyimpan quiz";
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

    console.log("Saving tugas:", data, { subSectionId, itemId, isFromSection });

    // Update sub-section/sub-sub-section name via API and localStorage
    if (itemId && data.title) {
      try {
        // Validate itemId is a valid number before making API call
        const numericItemId = Number(itemId);
        if (isNaN(numericItemId) || numericItemId <= 0) {
          console.warn(
            "Invalid itemId:",
            itemId,
            "- skipping title update. This might be a temp ID.",
          );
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
          } else {
            // No parentSectionId = sub-section level (direct child of section)
            endpoint = `/api/v3/admin/sub-sections/${itemId}`;
            apiFn = putAdminSubSection;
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

          console.log("Updating tugas via API:", {
            itemId,
            isFromSection,
            isTemporaryId,
            isCreateNew,
            endpoint,
            apiPayload,
          });
          const response = isCreateNew
            ? await apiFn(apiPayload)
            : await apiFn(numericItemId, apiPayload);
          console.log("API response:", response);

          // If created new section, update URL with real ID
          const returnedId = response?.data?.id || response?.id;
          if (isCreateNew && returnedId) {
            console.log(
              "Created new article section with ID:",
              returnedId,
              "- updating URL...",
            );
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
                  console.log("Updated section name in storage:", section.id);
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
                    console.log("Updated sub-section name in storage:", subIdx);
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
                        console.log(
                          "Updated item (sub-sub-section) title in storage:",
                          itemIdx,
                        );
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
        console.error("Failed to save tugas:", err);
        const errorData = err?.data?.error;
        const errorMsg = typeof errorData === "object"
          ? Object.entries(errorData).map(([k, v]) => `${k}: ${(v as string[]).join(", ")}`).join(" | ")
          : errorData || err?.message || "Gagal menyimpan tugas";
        setSaveErrorMessage(errorMsg);
        setShowSaveError(true);
        return;
      }
    }

    toast.success("Berhasil menyimpan tugas");
    setShowSaveSuccess(true);
  };

  const handlePreview = () => {
    // Populate saved_* localStorage from draft data before navigating to preview
    const courseId = searchParams.get("courseId") || "";

    if (normalizedCategory === "article") {
      // Try itemId first, then courseId (same logic as ArticleFormBuilder)
      const blocksDataByItem = localStorage.getItem(
        `article_builder_${itemId}`,
      );
      const blocksDataByCourse = localStorage.getItem(
        `article_builder_${courseId}`,
      );
      const blocksData = blocksDataByItem || blocksDataByCourse;
      if (blocksData) {
        const blocks = JSON.parse(blocksData);
        localStorage.setItem(
          `saved_article_${itemId}`,
          JSON.stringify({ title: itemName, blocks }),
        );
        localStorage.setItem(`saved_title_${itemId}`, itemName);
      }
    } else if (normalizedCategory === "quiz") {
      const quizDataByItem = localStorage.getItem(`quiz_builder_${itemId}`);
      const quizDataByCourse = localStorage.getItem(`quiz_builder_${courseId}`);
      const quizData = quizDataByItem || quizDataByCourse;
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
      const tugasDataByItem = localStorage.getItem(`tugas_builder_${itemId}`);
      const tugasDataByCourse = localStorage.getItem(
        `tugas_builder_${courseId}`,
      );
      const tugasData = tugasDataByItem || tugasDataByCourse;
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
    router.push(
      `/dashboard/${searchParams.get("userRole") || "admin"}/kursus/${courseId}/section/${sectionId}/sub/preview?itemId=${itemId}&category=${category}&courseId=${courseId}&subSectionId=${subSectionId}&userRole=${searchParams.get("userRole") || "admin"}`,
    );
  };

  const handleSaveClick = () => {
    // Get title from localStorage based on category
    let finalTitle = itemName;
    if (normalizedCategory === "article") {
      const storedTitle =
        localStorage.getItem(`title_${itemId}`) ||
        localStorage.getItem(`title_${searchParams.get("courseId")}`);
      if (storedTitle) {
        finalTitle = storedTitle;
        console.log("Using article title from localStorage:", finalTitle);
      }
    } else if (normalizedCategory === "quiz") {
      const storedTitle =
        localStorage.getItem(`title_${itemId}`) ||
        localStorage.getItem(`title_${searchParams.get("courseId")}`);
      if (storedTitle) {
        finalTitle = storedTitle;
        console.log("Using quiz title from localStorage:", finalTitle);
      }
    } else if (normalizedCategory === "tugas") {
      const storedTitle =
        localStorage.getItem(`title_${itemId}`) ||
        localStorage.getItem(`title_${searchParams.get("courseId")}`);
      if (storedTitle) {
        finalTitle = storedTitle;
        console.log("Using tugas title from localStorage:", finalTitle);
      }
    }

    if (normalizedCategory === "article") {
      const blocksDataByItem = localStorage.getItem(
        `article_builder_${itemId}`,
      );
      const blocksDataByCourse = localStorage.getItem(
        `article_builder_${searchParams.get("courseId")}`,
      );
      const blocksData = blocksDataByItem || blocksDataByCourse;
      if (blocksData) {
        handleArticleSave({
          title: finalTitle,
          blocks: JSON.parse(blocksData),
        });
      }
    } else if (normalizedCategory === "quiz") {
      const quizDataByItem = localStorage.getItem(`quiz_builder_${itemId}`);
      const quizDataByCourse = localStorage.getItem(
        `quiz_builder_${searchParams.get("courseId")}`,
      );
      const quizData = quizDataByItem || quizDataByCourse;
      if (quizData) {
        // Load config from localStorage
        const configDataByItem = localStorage.getItem(`quiz_config_${itemId}`);
        const configDataByCourse = localStorage.getItem(`quiz_config_${searchParams.get("courseId")}`);
        const configData = configDataByItem || configDataByCourse;
        const config = configData ? JSON.parse(configData) : undefined;
        handleQuizSave({ title: finalTitle, questions: JSON.parse(quizData), config });
      }
    } else if (normalizedCategory === "tugas") {
      const tugasDataByItem = localStorage.getItem(`tugas_builder_${itemId}`);
      const tugasDataByCourse = localStorage.getItem(
        `tugas_builder_${searchParams.get("courseId")}`,
      );
      const tugasData = tugasDataByItem || tugasDataByCourse;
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
      {/* Header with Title, Badge, and Action Buttons in ONE row */}
      <div className="lg:max-w-screen-xl mx-auto px-2 lg:px-4 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-primary1">{itemName}</h1>
            <CategoryBadge type={normalizedCategory as CategoryType} />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePreview}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-[8px] text-xs font-medium text-gray-600 hover:bg-gray-50 transition-all"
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
              className="px-4 py-2 border border-gray-300 rounded-[8px] text-xs font-medium text-gray-600 hover:bg-gray-50 transition-all"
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
      <div className="lg:max-w-screen-xl mx-auto px-2 lg:px-4 pb-4 pt-4">
        {normalizedCategory === "article" && (
          <ArticleFormBuilder
            initialTitle={title}
            courseId={searchParams.get("courseId") || ""}
            itemId={itemId}
            subSectionId={subSectionId}
            parentSectionId={searchParams.get("parentSectionId")}
            category="article"
            isSectionLevel={isFromSection}
            onSave={handleArticleSave}
            onCancel={handleCancel}
            showHeaderButtons={false}
          />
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
          />
        )}
      </div>
      {/* ↑ penutup div Form Builder yang sebelumnya hilang */}

      {/* Save Success Modal */}
      {showSaveSuccess && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100]">
          <div className="bg-white rounded-xl w-full max-w-sm mx-4 overflow-hidden shadow-2xl">
            <div className="p-6">
              <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-green-100 rounded-full">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="24"
                  width="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-center text-gray-900 mb-2">
                Berhasil Disimpan!
              </h3>
              <p className="text-sm text-center text-gray-500 mb-6">
                Perubahan berhasil disimpan.
              </p>
              <button
                onClick={() => setShowSaveSuccess(false)}
                className="w-full px-4 py-2.5 bg-primary1 hover:bg-primary2 text-white rounded-lg text-sm font-medium transition-colors"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Save Error Modal */}
      {showSaveError && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100]">
          <div className="bg-white rounded-xl w-full max-w-sm mx-4 overflow-hidden shadow-2xl">
            <div className="p-6">
              <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="24"
                  width="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="15" y1="9" x2="9" y2="15" />
                  <line x1="9" y1="9" x2="15" y2="15" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-center text-gray-900 mb-2">
                Gagal Menyimpan
              </h3>
              <p className="text-sm text-center text-gray-500 mb-6">
                {saveErrorMessage}
              </p>
              <button
                onClick={() => setShowSaveError(false)}
                className="w-full px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
