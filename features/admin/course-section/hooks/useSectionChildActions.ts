import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { createContent, createSubSection } from "../services/sectionService";
import { toApiContentType } from "../utils/sectionMapping";
import { saveRealContentId, saveRealSubSectionId } from "../utils/sectionStorage";
import { inList } from "../utils/sectionTree";
import type { ContentItem, SubSection } from "../types";
import type { SectionDialogs } from "./useSectionDialogs";
import type { SectionTreeState } from "./useSectionTree";

// ID sementara Date.now() tampil dulu, lalu diganti ID asli; pemetaannya disimpan di localStorage.
export function useSectionChildActions(tree: SectionTreeState, dialogs: SectionDialogs) {
  const { sections, setSections } = tree;

  const handlePostSubSubSection = async () => {
    const { subSubSectionName, subSubSectionCategory, subSubSectionParentId, subSubSectionSectionId } = dialogs;
    if (!subSubSectionName.trim()) {
      toast.error("Harap masukkan nama sub section");
      return;
    }
    if (subSubSectionParentId == null) {
      toast.error("Parent sub section tidak ditemukan");
      return;
    }
    const parentId = subSubSectionParentId;
    const newItem: ContentItem = { id: Date.now(), title: subSubSectionName, type: subSubSectionCategory, sort_order: 1 };
    setSections((prev) => inList.addItem(prev, parentId, newItem, subSubSectionCategory));
    try {
      const created = await createContent({
        section_id: subSubSectionSectionId,
        sub_section_id: parentId,
        title: subSubSectionName,
        type: toApiContentType(subSubSectionCategory),
      });
      const realId = created.realId;
      if (realId && realId !== newItem.id) {
        saveRealContentId(newItem.id, realId);
        setSections((prev) => inList.replaceItemId(prev, parentId, newItem, realId));
      }
      toast.success(created.message);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal menambahkan konten"));
      setSections((prev) => inList.removeItem(prev, parentId, newItem.id));
    }
    dialogs.handleCloseModalSubSubSection();
  };

  const handlePostSubSection = async () => {
    const { subSectionName, subSectionCategory, subSectionParentId } = dialogs;
    if (!subSectionName.trim()) {
      toast.error("Harap masukkan nama sub section");
      return;
    }
    if (subSectionParentId == null) {
      toast.error("Section parent tidak ditemukan");
      return;
    }
    const parentId = subSectionParentId;
    const newSubSection: SubSection = {
      id: Date.now(),
      name: subSectionName,
      category: subSectionCategory,
      sort_order: (sections.find((s) => s.id === parentId)?.subSections?.length ?? 0) + 1,
      items: [],
      subSections: [],
    };
    setSections((prev) => inList.addSubSection(prev, parentId, newSubSection));
    try {
      const created = await createSubSection({ section_id: parentId, title: subSectionName, type: toApiContentType(subSectionCategory) });
      const realId = created.realId;
      if (realId && realId !== newSubSection.id) {
        saveRealSubSectionId(newSubSection.id, realId);
        setSections((prev) => inList.replaceSubSectionId(prev, parentId, newSubSection.id, realId));
      }
      toast.success(created.message);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal menambahkan sub section"));
      setSections((prev) => inList.removeSubSection(prev, newSubSection.id));
    }
    dialogs.handleCloseModalSubSection();
  };

  return { handlePostSubSection, handlePostSubSubSection };
}
