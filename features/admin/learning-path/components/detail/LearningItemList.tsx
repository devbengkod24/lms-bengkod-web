import Link from "next/link";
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
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-medium text-slate-800">Alur Belajar Kursus</h2>
          <p className="text-xs font-normal text-slate-400 mt-0.5">Tarik dan lepas item untuk mengatur urutan langkah pembelajaran</p>
        </div>
        <Link
          href={`${learningPathId}/tambah`}
          className="inline-flex items-center justify-center gap-2 bg-[#1E3A8A] hover:bg-[#162d6b] text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-normal transition-all shadow-sm hover:shadow"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Tambah Kursus
        </Link>
      </div>

      {loadError ? (
        <StatePanel>
          <LoadErrorNotice kind={loadError} {...LOAD_ERROR_COPY[loadError]} busy={isLoading} onRetry={onRetry} />
        </StatePanel>
      ) : isLoading && items.length === 0 ? (
        <StatePanel>
          <p>Memuat daftar kursus...</p>
        </StatePanel>
      ) : (
        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="learning-items">
            {(provided) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className="flex flex-col gap-3"
              >
                {items && items.length > 0 ? (
                  items.map((item, index) => (
                    <Draggable
                      key={item.id}
                      draggableId={item.id.toString()}
                      index={index}
                    >
                      {(provided, snapshot) => (
                        <LearningItemRow
                          item={item}
                          index={index}
                          provided={provided}
                          snapshot={snapshot}
                          learningPathId={learningPathId}
                          previewRoutes={previewRoutes}
                          onDelete={onDelete}
                        />
                      )}
                    </Draggable>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-14 px-4 bg-white border border-slate-200/70 rounded-xl text-center gap-2.5">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1E3A8A]">
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-slate-800">Belum Ada Kursus</h4>
                      <p className="text-xs font-normal text-slate-400 mt-0.5 max-w-sm">
                        Tambahkan kursus ke learning path ini untuk menyusun alur pembelajaran siswa.
                      </p>
                    </div>
                    <Link
                      href={`${learningPathId}/tambah`}
                      className="mt-1.5 inline-flex items-center gap-1.5 bg-[#1E3A8A] hover:bg-[#162d6b] text-white px-3.5 py-1.5 rounded-lg text-xs font-normal transition-all shadow-sm"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                      Tambah Kursus Pertama
                    </Link>
                  </div>
                )}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      )}
    </div>
  );
}
