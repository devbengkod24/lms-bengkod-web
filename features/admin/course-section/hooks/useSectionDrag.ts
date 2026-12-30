import { useRef, useState } from "react";
import type { BeforeCapture, DropResult } from "@hello-pangea/dnd";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { persistOrder } from "../services/sectionService";
import { acceptsItem, acceptsMaterial, planDrag, type Move } from "../utils/sectionDrag";
import type { SectionTreeState } from "./useSectionTree";

export function useSectionDrag(courseId: string, tree: SectionTreeState) {
  const { sections, setSections, finalQuizSectionId } = tree;
  const busy = useRef(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [dragLevel, setDragLevel] = useState("");

  const saveMove = async (move: Move) => {
    if (busy.current) return;
    const plan = planDrag(sections, finalQuizSectionId, Number(courseId), move);
    if (!plan) return;

    busy.current = true;
    setSavingOrder(true);
    setSections(plan.sections);
    if (plan.changes.length > 1) {
      const target = plan.changes[0].parent;
      const chapter = move.type === "SUBSECTION" ? target
        : sections.find(s => s.subSections.some(sub => sub.id === target))?.id;
      tree.setExpandedSections(prev => ({ ...prev, [chapter]: true }));
      if (move.type === "ITEM") {
        tree.setExpandedSubSections(prev => ({ ...prev, [`${chapter}-${target}`]: true }));
      }
    }
    try {
      const result = await persistOrder(move.type, plan.changes);
      if (result.ok === true) {
        toast.success(result.message);
        return;
      }
      setSections(sections);
      const { status, error, partial, reload } = result;
      const message = status === 404 ? "Materi atau tujuannya tidak ditemukan."
        : status === 422 ? "Urutan atau tujuan materi tidak valid."
        : getApiErrorMessage(error, "Gagal menyimpan urutan. Periksa koneksi dan coba lagi.");
      toast.error(partial ? "Urutan baru tersimpan sebagian. Memuat ulang silabus dari server." : message);
      if (reload) await tree.fetchData();
    } finally {
      busy.current = false;
      setSavingOrder(false);
    }
  };

  // Buka tujuan sebelum pustaka drag mengukur posisi, tanpa mengubah pilihan buka/tutup pengguna.
  const beforeCapture = ({ draggableId }: BeforeCapture) => setDragLevel(draggableId.split("-")[0]);
  const handleDragEnd = (result: DropResult) => {
    setDragLevel("");
    if (result.reason !== "DROP" || !result.destination) return;
    return saveMove(result);
  };

  const moveToNeighbor = (type: "SUBSECTION" | "ITEM", id: number, step: number) => {
    if (dragLevel) return;
    const chapters = sections.filter(s => acceptsMaterial(s, finalQuizSectionId));
    const groups = type === "SUBSECTION"
      ? chapters.map(s => ({ id: s.id, entries: s.subSections }))
      : chapters.flatMap(s => s.subSections.filter(acceptsItem).map(sub => ({ id: sub.id, entries: sub.items })));
    const i = groups.findIndex(g => g.entries.some(entry => entry.id === id));
    if (i < 0 || !groups[i + step]) return;
    const prefix = type === "SUBSECTION" ? "subsections-" : "items-";
    const target = groups[i + step];
    void saveMove({
      type, draggableId: type.toLowerCase() + "-" + id,
      source: { droppableId: prefix + groups[i].id, index: groups[i].entries.findIndex(e => e.id === id) },
      destination: { droppableId: prefix + target.id, index: step > 0 ? 0 : target.entries.length },
    });
  };

  return { handleDragEnd, beforeCapture, dragLevel, savingOrder, moveToNeighbor };
}
