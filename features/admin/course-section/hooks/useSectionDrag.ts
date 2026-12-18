import type { DropResult } from "@hello-pangea/dnd";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { reorderContent, reorderSections, reorderSubSections } from "../services/sectionService";
import { inList, moveAndRenumber, sectionOfSubSection, toOrderPayload } from "../utils/sectionTree";
import type { SectionTreeState } from "./useSectionTree";

// Urutan diterapkan dulu, dikembalikan bila API gagal.
export function useSectionDrag(courseId: string, tree: SectionTreeState) {
  const { sections, setSections } = tree;

  const handleDragEnd = async (result: DropResult) => {
    const { source, destination, type } = result;
    if (!destination) return;
    const prevSections = sections;

    if (type === "SECTION") {
      if (source.index === destination.index) return;
      const reordered = moveAndRenumber(sections, source.index, destination.index);
      setSections(reordered);
      try {
        toast.success(await reorderSections(Number(courseId), toOrderPayload(reordered)));
      } catch (error) {
        setSections(prevSections);
        toast.error(getApiErrorMessage(error, "Gagal mengurutkan section"));
      }
      return;
    }

    if (type === "SUBSECTION") {
      const sid = Number(source.droppableId.replace("subsections-", ""));
      const subs = sections.find((s) => s.id === sid)?.subSections ?? [];
      const reordered = moveAndRenumber(subs, source.index, destination.index);
      setSections(inList.setSubSections(sections, sid, reordered));
      try {
        toast.success(await reorderSubSections(sid, toOrderPayload(reordered)));
      } catch (error) {
        setSections(prevSections);
        toast.error(getApiErrorMessage(error, "Gagal mengurutkan sub section"));
      }
    }

    if (type === "ITEM") {
      const subId = Number(source.droppableId.replace("items-", ""));
      const sub = sectionOfSubSection(sections, subId)?.subSections.find((s) => s.id === subId);
      if (!sub) return;
      const reordered = moveAndRenumber(sub.items ?? [], source.index, destination.index);
      setSections(inList.setItems(sections, subId, reordered));
      const order = toOrderPayload(reordered);
      if (order.length === 0) return;
      try {
        toast.success(await reorderContent(subId, order));
      } catch (error) {
        setSections(prevSections);
        toast.error(getApiErrorMessage(error, "Gagal mengurutkan item"));
      }
    }
  };

  return { handleDragEnd };
}
