import { useCallback, useEffect, useRef, useState } from "react";
import { getAdminDetailSection, getAdminDetailSubSection, getAdminDetailSubSubSection } from "@/app/api/admin/course";
import { builderTitleKey, type BuilderLoadState } from "../shared";
import { configFromApi, emptyQuizConfig, fieldsToQuestions, isTemporaryQuizId, type QuizConfig, type QuizDetail, type QuizQuestion } from "./quizModel";

export type QuizBuilderRoute = {
  initialTitle: string;
  courseId?: string;
  itemId?: string;
  subSectionId?: string;
  parentSectionId?: string;
  isSectionLevel: boolean;
  onLoadStateChange?: (state: BuilderLoadState) => void;
};

const fetchDetail = (fetchFn: (id: number) => Promise<unknown>, id: number) => fetchFn(id) as Promise<QuizDetail | null>;

// Kunci localStorage (quiz_builder_*, quiz_config_*, judul builder) adalah kontrak dengan editor admin: jangan diubah.
export function useQuizBuilder({ initialTitle, courseId, itemId, subSectionId, parentSectionId, isSectionLevel, onLoadStateChange }: QuizBuilderRoute) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [quizTitle, setQuizTitle] = useState(initialTitle);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const [config, setConfig] = useState<QuizConfig>(emptyQuizConfig);
  const [isHydrated, setIsHydrated] = useState(false);
  const [loadState, setLoadState] = useState<BuilderLoadState>(itemId ? "loading" : "ready");
  const isFetchingRef = useRef(false);
  const storageKey = itemId || courseId || "";

  useEffect(() => {
    onLoadStateChange?.(loadState);
  }, [loadState, onLoadStateChange]);

  useEffect(() => {
    if (!itemId || isFetchingRef.current) return;
    if (storageKey) {
      const numericItemId = Number(itemId);
      const fetchFn = isSectionLevel ? getAdminDetailSection : parentSectionId ? getAdminDetailSubSubSection : getAdminDetailSubSection;
      const skipApiFetch = localStorage.getItem(`preview_${itemId}`) !== null;

      if (!isTemporaryQuizId(itemId) && numericItemId > 0 && !skipApiFetch) {
        isFetchingRef.current = true;
        setLoadState("loading");
        fetchDetail(fetchFn, numericItemId)
          .then((data) => {
            if (Array.isArray(data?.builder_fields)) {
              setQuestions(fieldsToQuestions(data.builder_fields, { defaultPoints: 2, withFieldId: true, withCorrect: true }));
            }
            if (data?.title) setQuizTitle(data.title);
            if (isSectionLevel && data?.configuration) setConfig(configFromApi(data.configuration));
            setLoadState("ready");
          })
          .catch(() => setLoadState("error"))
          .finally(() => {
            isFetchingRef.current = false;
          });
      } else {
        setLoadState("ready");
        const saved = localStorage.getItem(`quiz_builder_${storageKey}`);
        if (saved) {
          try {
            setQuestions(JSON.parse(saved));
          } catch {
            /* tetap soal awal */
          }
        }
        const savedConfig = isSectionLevel ? localStorage.getItem(`quiz_config_${storageKey}`) : null;
        if (savedConfig) {
          try {
            setConfig(JSON.parse(savedConfig));
          } catch {
            /* tetap konfigurasi bawaan */
          }
        }
      }

      const savedTitle = localStorage.getItem(builderTitleKey("quiz", courseId, storageKey));
      if (savedTitle) setQuizTitle(savedTitle);
    }
    setIsHydrated(true);
  }, [storageKey, itemId, isSectionLevel, subSectionId, parentSectionId, courseId]);

  useEffect(() => {
    if (!storageKey || !isHydrated) return;
    localStorage.setItem(`quiz_builder_${storageKey}`, JSON.stringify(questions));
    localStorage.setItem(builderTitleKey("quiz", courseId, storageKey), quizTitle);
    if (isSectionLevel) localStorage.setItem(`quiz_config_${storageKey}`, JSON.stringify(config));
  }, [questions, quizTitle, config, storageKey, isHydrated, isSectionLevel, courseId]);

  const reloadAfterTemplate = useCallback(() => {
    if (!itemId || isSectionLevel || isTemporaryQuizId(itemId)) return;
    const fetchFn = !parentSectionId || String(subSectionId) === String(parentSectionId) ? getAdminDetailSubSection : getAdminDetailSubSubSection;
    const numericItemId = Number(itemId);
    if (!(numericItemId > 0)) return;
    fetchDetail(fetchFn, numericItemId)
      .then((data) => {
        if (Array.isArray(data?.builder_fields)) {
          const loaded = fieldsToQuestions(data.builder_fields, { defaultPoints: 1, withFieldId: true, withCorrect: true });
          setQuestions(loaded);
          if (loaded.length > 0) setActiveQuestionId(loaded[0].id);
        }
        if (data?.title) setQuizTitle(data.title);
      })
      .catch(() => {});
  }, [itemId, subSectionId, parentSectionId, isSectionLevel]);

  return { questions, setQuestions, quizTitle, setQuizTitle, activeQuestionId, setActiveQuestionId, config, setConfig, loadState, reloadAfterTemplate };
}
