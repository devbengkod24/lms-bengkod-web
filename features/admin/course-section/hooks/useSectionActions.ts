import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { createSection, publishSection, removeContent, removeSection, removeSubSection, renameSection } from "../services/sectionService";
import { toApiSectionType } from "../utils/sectionMapping";
import { saveSectionType } from "../utils/sectionStorage";
import { inList } from "../utils/sectionTree";
import type { SectionDialogs } from "./useSectionDialogs";
import type { SectionTreeState } from "./useSectionTree";

export function useSectionActions(courseId: string, tree: SectionTreeState, dialogs: SectionDialogs) {
  const { sections, setSections, setExpandedSections, fetchData } = tree;

  // Optimistis, dikembalikan bila gagal.
  const handleToggleVisibility = async (sid: number) => {
    const section = sections.find((s) => s.id === sid);
    if (!section) return;
    const published = !section.is_published;
    setSections((prev) => inList.setPublished(prev, sid, published));
    try {
      toast.success(await publishSection(sid, published));
    } catch (error) {
      setSections((prev) => inList.setPublished(prev, sid, !published));
      toast.error(getApiErrorMessage(error, "Gagal mengubah visibilitas"));
    }
  };

  const handlePostSection = async () => {
    if (!dialogs.titleSection.trim()) {
      toast.error("Harap masukkan judul section");
      return;
    }
    const selectedType = dialogs.sectionType;
    const apiType = toApiSectionType(selectedType);
    try {
      const payload: { course_id: number; title: string; type: string; is_final_quiz?: boolean } = {
        course_id: Number(courseId),
        title: dialogs.titleSection,
        type: apiType,
      };
      if (apiType === "QUIZ") payload.is_final_quiz = true;
      const created = await createSection(payload);
      toast.success(created.message);
      dialogs.handleCloseModal();
      saveSectionType(created.id || Date.now(), selectedType);
      await fetchData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal menambahkan section"));
    }
  };

  const handleUpdateSection = async () => {
    if (!dialogs.titleSection.trim()) {
      toast.error("Harap masukkan judul section");
      return;
    }
    try {
      toast.success(await renameSection(Number(dialogs.sectionId), dialogs.titleSection));
      dialogs.handleCloseUpdateModal();
      await fetchData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal mengubah section"));
    }
  };

  const handleDelete = async () => {
    const { deleteType, deleteId, deleteParentId } = dialogs;
    try {
      if (deleteType === "section" && deleteId != null && deleteParentId != null) {
        toast.success(await removeSubSection(deleteId));
        setSections((prev) => inList.removeSubSection(prev, deleteId));
      } else if (deleteType === "section" && deleteId != null) {
        toast.success(await removeSection(deleteId));
        setSections((prev) => inList.removeSection(prev, deleteId));
        setExpandedSections((prev) => {
          const next = { ...prev };
          delete next[deleteId];
          return next;
        });
      }
      if (deleteType === "article" && deleteId != null && deleteParentId != null) {
        toast.success(await removeContent(deleteId));
        setSections((prev) => inList.removeItem(prev, deleteParentId, deleteId));
      }
      dialogs.handleCloseDeleteModal();
      await fetchData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal menghapus"));
    }
  };

  return { handleToggleVisibility, handlePostSection, handleUpdateSection, handleDelete };
}
