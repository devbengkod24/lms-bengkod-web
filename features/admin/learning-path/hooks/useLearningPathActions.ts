import { useState } from "react";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { archiveLearningPath, removeLearningPath, restoreLearningPath } from "../services/learningPathService";
import { isUnprocessable } from "../utils/learningPathList";
import type { ActionTarget } from "../types";

export function useLearningPathActions(refresh: () => Promise<void>) {
  const [target, setTarget] = useState<ActionTarget>({ id: 0, name: "" });
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [archiveError, setArchiveError] = useState("");
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const openArchive = (id: number, name: string) => {
    setTarget({ id, name });
    setArchiveError("");
    setArchiveOpen(true);
  };

  const closeArchive = () => {
    setArchiveOpen(false);
    setArchiveError("");
  };

  const openRestore = (id: number, name: string) => {
    setTarget({ id, name });
    setRestoreOpen(true);
  };

  const closeRestore = () => setRestoreOpen(false);

  const openDelete = (id: number, name: string) => {
    setTarget({ id, name });
    setDeleteError("");
    setDeleteOpen(true);
  };

  const closeDelete = () => {
    setDeleteOpen(false);
    setDeleteError("");
  };

  const archive = async () => {
    try {
      toast.success(await archiveLearningPath(target.id, target.name));
      refresh();
      closeArchive();
    } catch (error) {
      const message = getApiErrorMessage(error, `Gagal mengarsipkan alur pembelajaran: ${target.name}`);
      if (isUnprocessable(error)) {
        setArchiveError(getApiErrorMessage(error, message));
      } else {
        toast.error(message);
        closeArchive();
      }
    }
  };

  const restore = async () => {
    try {
      toast.success(await restoreLearningPath(target.id, target.name));
      refresh();
      closeRestore();
    } catch (error) {
      toast.error(getApiErrorMessage(error, `Gagal memulihkan alur pembelajaran: ${target.name}`));
    }
  };

  const remove = async () => {
    try {
      toast.success(await removeLearningPath(target.id, target.name));
      refresh();
      closeDelete();
    } catch (error) {
      const message = getApiErrorMessage(error, `Gagal menghapus permanen: ${target.name}`);
      if (isUnprocessable(error)) {
        setDeleteError(getApiErrorMessage(error, message));
      } else {
        toast.error(message);
        closeDelete();
      }
    }
  };

  return {
    targetName: target.name,
    archive: { isOpen: archiveOpen, error: archiveError, open: openArchive, close: closeArchive, confirm: archive },
    restore: { isOpen: restoreOpen, open: openRestore, close: closeRestore, confirm: restore },
    remove: { isOpen: deleteOpen, error: deleteError, open: openDelete, close: closeDelete, confirm: remove },
  };
}
