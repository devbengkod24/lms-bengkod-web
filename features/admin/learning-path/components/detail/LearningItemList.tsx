"use client";

import { DragDropContext, Draggable, Droppable, type DropResult } from "@hello-pangea/dnd";
import type { LearningItem, LoadErrorKind, PreviewRoutes } from "../../types";
import { LoadErrorNotice } from "../LoadErrorNotice";
import { StatePanel } from "../StatePanel";
import { LearningItemRow } from "./LearningItemRow";

const LOAD_ERROR_COPY: Record<LoadErrorKind, { title: string; description: string }> = {
  connection: {
    title: "Koneksi terputus",
    description:
      "Server tidak bisa dihubungi, jadi daftar kursus belum termuat. Ini bukan berarti belum ada kursus di learning path ini. Periksa koneksi internet, lalu coba lagi.",
  },
  other: {
    title: "Daftar kursus tidak berhasil dimuat",
    description:
      "Server bermasalah atau akun ini tidak punya akses. Ini bukan berarti belum ada kursus di learning path ini. Coba lagi, atau muat ulang halaman.",
  },
};

interface LearningItemListProps {
  items: LearningItem[];
  isLoading: boolean;
  loadError: LoadErrorKind | null;
  onRetry: () => void;
  previewRoutes: PreviewRoutes;
  learningPathId: number;
  onDelete: (itemId: number) => void;
  onDragEnd: (result: DropResult) => void;
}

export function LearningItemList({
  items, isLoading, loadError, onRetry, previewRoutes, learningPathId, onDelete, onDragEnd,
}: LearningItemListProps) {
  if (loadError) return (
    <LoadErrorNotice kind={loadError} {...LOAD_ERROR_COPY[loadError]} busy={isLoading} onRetry={onRetry} />
  );
  if (isLoading && !items.length) return <p role="status">Memuat daftar kursus...</p>;
  if (!items.length) return (
    <StatePanel>
      <h3 className="!text-base font-semibold text-ink">Belum ada kursus</h3>
      <p className="mt-1 !text-sm">Pilih Tambah Kursus untuk mulai menyusun alur belajar.</p>
    </StatePanel>
  );

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Droppable droppableId="learning-items">
        {provided => (
          <div {...provided.droppableProps} ref={provided.innerRef} aria-busy={isLoading} className="aria-busy:opacity-60">
            {items.map((item, index) => (
              <Draggable key={item.id} draggableId={String(item.id)} index={index}>
                {(drag, snapshot) => (
                  <LearningItemRow item={item} index={index} provided={drag} snapshot={snapshot}
                    learningPathId={learningPathId} previewRoutes={previewRoutes} onDelete={onDelete} />
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}
