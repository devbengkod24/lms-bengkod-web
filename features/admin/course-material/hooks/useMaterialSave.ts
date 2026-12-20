import { useState } from "react";
import type { ReadonlyURLSearchParams } from "next/navigation";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { builderTitleKey } from "@/features/shared/kursus/form-builder/shared";
import { createdId, isCreate, saveMaterial, type SaveResponse } from "../services/materialService";
import { migrateQuizDraft, writeArticleDraft, writeQuizDraft, writeTugasDraft } from "../utils/draftStorage";
import { toArticleFields, toQuizConfiguration, toQuizFields, toTugasFields } from "../utils/materialPayload";
import { INVALID_ID_MESSAGE, missingTitleOrIdMessage, parseItemId, resolveSaveTarget } from "../utils/saveTarget";
import type { ArticleBlockInput, QuizConfigInput, QuizQuestionInput, SaveContext, TugasBlockInput } from "../types";

export type MaterialSaveInput = {
  searchParams: ReadonlyURLSearchParams;
  router: { replace: (href: string) => void };
  itemId: string;
  titleKey: string;
  normalizedCategory: string;
  isTemporaryId: boolean;
  isFromSection: boolean;
  subSectionId: string;
  sectionId: string;
  courseIdParam: string;
  onReloadMaterial: () => void;
  clearUnsavedArticle: () => void;
};

// Tiga handler simpan editor dan modal hasilnya.
export function useMaterialSave(input: MaterialSaveInput) {
  const { searchParams, router, itemId, titleKey, normalizedCategory, isTemporaryId, isFromSection, subSectionId, sectionId, courseIdParam, onReloadMaterial, clearUnsavedArticle } = input;
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  const [showSaveError, setShowSaveError] = useState(false);
  const [saveErrorMessage, setSaveErrorMessage] = useState("");

  const saveContext = (): SaveContext => ({
    category: normalizedCategory,
    isTemporary: isTemporaryId,
    parentSectionId: searchParams.get("parentSectionId"),
    isFromSection,
    subSectionId,
    sectionId,
    courseId: searchParams.get("courseId"),
  });

  const replaceItemIdInUrl = (realId: string) => {
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.set("itemId", realId);
    router.replace(newUrl.toString());
  };

  const handleArticleSave = async (data: { title: string; blocks: ArticleBlockInput[] }) => {
    // Disimpan juga ke localStorage: dibaca ArticleFormBuilder saat edit berikutnya dan oleh preview.
    writeArticleDraft(itemId, titleKey, data.title, data.blocks);

    let articleResponse: SaveResponse;
    let articleError: unknown;

    if (itemId && data.title) {
      try {
        const numericItemId = parseItemId(itemId);
        if (numericItemId === null) {
          throw new Error(INVALID_ID_MESSAGE);
        }
        const target = resolveSaveTarget("article", saveContext());
        const payload = {
          title: data.title,
          ...target.fields,
          ...(data.blocks ? { builder_fields: toArticleFields(data.blocks) } : {}),
        };
        articleResponse = await saveMaterial(target, numericItemId, payload);
        const returnedId = createdId(articleResponse);
        if (isCreate(target) && returnedId) {
          replaceItemIdInUrl(String(returnedId));
        }
      } catch (err) {
        articleError = err;
      }
    } else {
      articleError = new Error(missingTitleOrIdMessage(data.title));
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

  const handleQuizSave = async (data: { title: string; questions: QuizQuestionInput[]; config?: QuizConfigInput }) => {
    try {
      writeQuizDraft(itemId, titleKey, data.title, data.questions);

      let quizResponse: SaveResponse;

      if (itemId && data.title) {
        const numericItemId = parseItemId(itemId);
        if (numericItemId === null) {
          throw new Error(INVALID_ID_MESSAGE);
        }
        const target = resolveSaveTarget("quiz", saveContext());
        const payload = {
          title: data.title,
          ...target.fields,
          ...(normalizedCategory === "quiz" && data.questions ? { builder_fields: toQuizFields(data.questions) } : {}),
          ...(data.config && isFromSection ? { configuration: toQuizConfiguration(data.config) } : {}),
        };
        quizResponse = await saveMaterial(target, numericItemId, payload);
        const returnedId = createdId(quizResponse);
        if (isCreate(target) && returnedId) {
          const realId = String(returnedId);
          migrateQuizDraft(itemId, realId, titleKey, builderTitleKey(normalizedCategory, courseIdParam, realId));
          replaceItemIdInUrl(realId);
        }
      } else {
        throw new Error(missingTitleOrIdMessage(data.title));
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

  const handleTugasSave = async (data: {
    title: string;
    blocks: TugasBlockInput[];
    config: unknown;
    startTime: string;
    deadline: string;
  }) => {
    writeTugasDraft(itemId, titleKey, data);

    let tugasResponse: SaveResponse;

    if (itemId && data.title) {
      try {
        const numericItemId = parseItemId(itemId);
        if (numericItemId === null) {
          throw new Error(INVALID_ID_MESSAGE);
        }
        const target = resolveSaveTarget("tugas", saveContext());
        const payload = {
          title: data.title,
          start_time: data.startTime || null,
          end_time: data.deadline || null,
          ...target.fields,
          ...(data.blocks ? { builder_fields: toTugasFields(data.blocks) } : {}),
        };
        tugasResponse = await saveMaterial(target, numericItemId, payload);
        const returnedId = createdId(tugasResponse);
        if (isCreate(target) && returnedId) {
          replaceItemIdInUrl(String(returnedId));
        }
      } catch (err) {
        const errorMsg = getApiErrorMessage(err, "Gagal menyimpan tugas");
        setSaveErrorMessage(errorMsg);
        setShowSaveError(true);
        return;
      }
    } else {
      setSaveErrorMessage(missingTitleOrIdMessage(data.title));
      setShowSaveError(true);
      return;
    }

    onReloadMaterial();
    clearUnsavedArticle();
    toast.success(getApiSuccessMessage(tugasResponse, "Berhasil menyimpan tugas"));
    setShowSaveSuccess(true);
  };

  return {
    handleArticleSave, handleQuizSave, handleTugasSave,
    showSaveSuccess, setShowSaveSuccess, showSaveError, setShowSaveError, saveErrorMessage,
  };
}
