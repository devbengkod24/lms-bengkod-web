import { useCallback, useEffect, useRef, useState } from "react";
import type { DropResult } from "@hello-pangea/dnd";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import {
  loadLearningItems,
  loadPreviewRoutes,
  removeLearningItem,
  saveLearningItemOrder,
} from "../services/learningItemService";
import { commitItemOrder } from "../utils/itemOrder";
import { reorderItems } from "../utils/learningItem";
import { loadErrorKind } from "../utils/loadError";
import type { LearningItem, LoadErrorKind, PreviewRoutes } from "../types";

export function useLearningItems(pathId: number) {
  const [items, setItems] = useState<LearningItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<LoadErrorKind | null>(null);
  const [previewRoutes, setPreviewRoutes] = useState<PreviewRoutes>({});
  const [deleteId, setDeleteId] = useState(0);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const savedOrder = useRef<LearningItem[]>([]);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      const result = await loadLearningItems(pathId);
      if (result) {
        setItems(result);
        savedOrder.current = result;
      }
      setLoadError(result ? null : "other");
    } catch (error) {
      setLoadError(loadErrorKind(error));
    } finally {
      setIsLoading(false);
    }
  }, [pathId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Bergantung pada daftar kursus, bukan items: mengubah urutan tidak memuat ulang pohon section.
  const courseKey = items.map(item => item.course?.id ?? "").join(",");
  useEffect(() => {
    let cancelled = false;
    const courseIds = courseKey.split(",").map(Number).filter(Boolean);
    loadPreviewRoutes(courseIds).then(routes => {
      if (routes && !cancelled) setPreviewRoutes(routes);
    });
    return () => {
      cancelled = true;
    };
  }, [courseKey]);

  const openDelete = (itemId: number) => {
    setDeleteOpen(true);
    setDeleteId(itemId);
  };

  const closeDelete = () => setDeleteOpen(false);

  const confirmDelete = async () => {
    try {
      toast.success(await removeLearningItem(pathId, deleteId));
      closeDelete();
      await refresh();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal menghapus item"));
    }
  };

  const cancelSort = () => {
    setItems(savedOrder.current);
    setSortOpen(false);
  };

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination || result.destination.index === result.source.index) return;
    setItems(reorderItems(items, result.source.index, result.destination.index));
    setSortOpen(true);
  };

  const confirmSort = async () => {
    const outcome = await commitItemOrder(items, savedOrder.current, next => saveLearningItemOrder(pathId, next));
    savedOrder.current = outcome.saved;
    setItems(outcome.items);
    setSortOpen(false);
    if (outcome.ok) toast.success(outcome.message);
    else toast.error(outcome.message);
  };

  return {
    items, isLoading, loadError, retry: refresh, previewRoutes, handleDragEnd,
    remove: { isOpen: deleteOpen, open: openDelete, close: closeDelete, confirm: confirmDelete },
    sort: { isOpen: sortOpen, close: cancelSort, confirm: confirmSort },
  };
}
