import { useEffect, useState } from "react";
import { loadPreviewDetail } from "../services/previewService";
import { apiPreviewPatch, previewSource, readLocalPreview, unwrapPreviewDetail } from "../utils/previewData";
import type { PreviewCategory, PreviewState } from "../types";

const initial: PreviewState = { title: "", blocks: [], questions: [], quizConfig: null, startTime: "", deadline: "" };

type PreviewRoute = { category: PreviewCategory; itemId: string; itemName: string; courseId: string; parentSectionId: string; isSectionLevel: boolean };

// Draf lokal diterapkan dulu, lalu nilai dari API (bila draf kosong) menimpa kolom yang diisinya.
export function usePreviewData({ category, itemId, itemName, courseId, parentSectionId, isSectionLevel }: PreviewRoute) {
  const [state, setState] = useState<PreviewState>(initial);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      if (!itemId) {
        setLoading(false);
        return;
      }
      const local = readLocalPreview(category, itemId, itemName);
      setState((prev) => ({ ...prev, ...local.patch }));

      const numericItemId = Number(itemId);
      if (!local.hasLocalData && !isNaN(numericItemId) && numericItemId > 0) {
        try {
          const res = await loadPreviewDetail(previewSource(isSectionLevel, parentSectionId), numericItemId);
          if (!isMounted) return;
          const data = unwrapPreviewDetail(res);
          if (data) setState((prev) => ({ ...prev, ...apiPreviewPatch(category, data) }));
        } catch (err) {
          console.error("Failed to fetch preview from API:", err);
        }
      }

      if (isMounted) setLoading(false);
    }

    loadData();
    return () => {
      isMounted = false;
    };
  }, [itemId, category, itemName, courseId, parentSectionId, isSectionLevel]);

  return { ...state, loading };
}
