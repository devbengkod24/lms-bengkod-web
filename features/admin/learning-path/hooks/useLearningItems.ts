import { useCallback, useEffect, useState } from "react";
import type { DropResult } from "@hello-pangea/dnd";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import {
  loadLearningItems,
  loadPreviewRoutes,
  removeLearningItem,
  saveLearningItemOrder,
} from "../services/learningItemService";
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

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      const result = await loadLearningItems(pathId);
      if (result) setItems(result);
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

  useEffect(() => {
    loadPreviewRoutes(items).then(routes => {
      if (routes) setPreviewRoutes(routes);
    });
  }, [items]);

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

  const closeSort = () => setSortOpen(false);

  // Batal di modal urutan tidak mengembalikan urutan lokal (perilaku lama, fix/ terpisah).
  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    setItems(reorderItems(items, result.source.index, result.destination.index));
    setSortOpen(true);
  };

  const confirmSort = async () => {
    try {
      toast.success(await saveLearningItemOrder(pathId, items));
      closeSort();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal memperbarui urutan"));
    }
  };

  return {
    items, isLoading, loadError, retry: refresh, previewRoutes, handleDragEnd,
    remove: { isOpen: deleteOpen, open: openDelete, close: closeDelete, confirm: confirmDelete },
    sort: { isOpen: sortOpen, close: closeSort, confirm: confirmSort },
  };
}
