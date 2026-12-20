import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import type { ArticleEditor } from "@/features/shared/kursus/form-builder/article-editor/schema";
import type { BuilderLoadState } from "@/features/shared/kursus/form-builder/shared";
import { editorTitleKey, readDraftToSave, syncPreviewDraft, writePreviewMeta } from "../utils/draftStorage";
import { isTemporaryItemId } from "../utils/saveTarget";
import type { CategoryType } from "../types";
import { activeMaterialKeyOf } from "./useEditorRoute";
import { useMaterialSave } from "./useMaterialSave";
import { useUnsavedGuard } from "./useUnsavedGuard";

export function useEditorScreen(onReloadMaterial: () => void) {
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
  const isArticle = normalizedCategory === "article";
  const courseIdParam = searchParams.get("courseId") || "";
  const titleKey = editorTitleKey(normalizedCategory, courseIdParam, itemId);

  const [title] = useState(() => {
    // Draf judul dari localStorage hanya dipakai saat kembali dari preview; selain itu judul dari server (param name).
    if (fromPreview && typeof window !== "undefined") {
      return localStorage.getItem(titleKey) || itemName;
    }
    return itemName;
  });
  const [isTopSaving, setIsTopSaving] = useState(false);
  // Simpan hanya setelah builder selesai memuat data server (atau item baru tanpa data server)
  const [builderLoadState, setBuilderLoadState] = useState<BuilderLoadState>("loading");
  const [articleEditor, setArticleEditor] = useState<ArticleEditor | null>(null);
  const [isMaterialDrawerOpen, setIsMaterialDrawerOpen] = useState(false);
  const activeMaterialKey = activeMaterialKeyOf(searchParams);
  const closeMaterialDrawer = useCallback(() => setIsMaterialDrawerOpen(false), []);
  // Editor artikel baru terbentuk setelah ArticleFormBuilder selesai memuat data server
  const loadState: BuilderLoadState = isArticle ? (articleEditor ? "ready" : "loading") : builderLoadState;

  // Keep localStorage title in sync whenever title changes
  useEffect(() => {
    if (itemId && title) {
      localStorage.setItem(titleKey, title);
    }
  }, [title, itemId, titleKey]);

  const {
    hasUnsavedChanges,
    pendingLeaveHref,
    setPendingLeaveHref,
    markUnsaved: markArticleUnsaved,
    clearUnsaved: clearUnsavedArticle,
  } = useUnsavedGuard(itemId, (isArticle || normalizedCategory === "tugas") && fromPreview, normalizedCategory === "tugas");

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

  const save = useMaterialSave({
    searchParams, router, itemId, titleKey, normalizedCategory, isTemporaryId, isFromSection,
    subSectionId, sectionId, courseIdParam, onReloadMaterial, clearUnsavedArticle,
  });
  const { handleArticleSave, handleQuizSave, handleTugasSave } = save;

  const handlePreview = () => {
    const courseId = searchParams.get("courseId") || "";
    syncPreviewDraft(normalizedCategory, itemId, itemName);
    writePreviewMeta(itemId, { category, itemName, subSectionId });
    const parentSectionId = searchParams.get("parentSectionId") || "";
    const parentSectionIdParam = parentSectionId ? `&parentSectionId=${parentSectionId}` : "";
    const isSectionLevel = searchParams.get("isSectionLevel") === "true" || isFromSection;
    const isSectionLevelParam = isSectionLevel ? `&isSectionLevel=true` : "";
    router.push(
      `/dashboard/${searchParams.get("userRole") || "admin"}/kursus/${courseId}/section/${sectionId}/sub/preview?itemId=${itemId}&category=${category}&courseId=${courseId}&subSectionId=${subSectionId}&userRole=${searchParams.get("userRole") || "admin"}${parentSectionIdParam}${isSectionLevelParam}`,
    );
  };

  const handleSaveClick = async () => {
    if (isTopSaving || loadState !== "ready") return;
    setIsTopSaving(true);
    try {
      await saveFromStorage();
    } finally {
      setIsTopSaving(false);
    }
  };

  const saveFromStorage = async () => {
    const draft = readDraftToSave(normalizedCategory, itemId, titleKey, itemName);
    if (draft?.kind === "article") await handleArticleSave(draft.data);
    else if (draft?.kind === "quiz") await handleQuizSave(draft.data);
    else if (draft?.kind === "tugas") await handleTugasSave(draft.data);
  };

  return {
    searchParams, category, normalizedCategory, itemId, itemName, subSectionId, isFromSection, fromPreview, isArticle,
    title, isTopSaving, setBuilderLoadState, articleEditor, setArticleEditor, isMaterialDrawerOpen, setIsMaterialDrawerOpen,
    activeMaterialKey, closeMaterialDrawer, loadState, hasUnsavedChanges, pendingLeaveHref, setPendingLeaveHref,
    markArticleUnsaved, handleCancel, leaveWithoutSaving, handlePreview, handleSaveClick, handleQuizSave, handleTugasSave,
    showSaveSuccess: save.showSaveSuccess, setShowSaveSuccess: save.setShowSaveSuccess,
    showSaveError: save.showSaveError, setShowSaveError: save.setShowSaveError, saveErrorMessage: save.saveErrorMessage,
  };
}

export type EditorScreenState = ReturnType<typeof useEditorScreen>;
