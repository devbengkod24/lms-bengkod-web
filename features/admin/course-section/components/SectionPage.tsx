"use client";

import { ToastContainer } from "@/features/shared/toast";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import { useSectionPage, type SectionPageState } from "../hooks/useSectionPage";
import { AddContentModal } from "./AddContentModal";
import { AddSectionModal } from "./AddSectionModal";
import { AddSubSectionModal } from "./AddSubSectionModal";
import { DeleteSectionModal } from "./DeleteSectionModal";
import { SectionItem } from "./SectionItem";
import { SectionToolbar } from "./SectionToolbar";
import { UpdateSectionModal } from "./UpdateSectionModal";

export function SectionPage() {
  const page = useSectionPage();
  return (
    <section className="min-w-0 text-ink">
      <SectionToolbar page={page} />
      <SectionContent page={page} />
    </section>
  );
}

function SectionContent({ page }: { page: SectionPageState }) {
  const { isLoading, error, listSections, hasSections, handleDragEnd } = page;

  if (isLoading) return <p role="status" className="rounded-xl border border-line bg-white p-10 text-center text-sm text-muted-foreground">Memuat silabus kursus...</p>;
  if (error) return (
    <div role="alert" className="rounded-xl border border-line bg-white p-6 text-sm">
      <p className="break-words text-danger">{error}</p>
      <p className="mt-2 text-text">Periksa koneksi dan muat ulang halaman.</p>
    </div>
  );

  return (
    <>
      {hasSections ? (
        <DragDropContext onBeforeCapture={page.beforeCapture} onDragEnd={handleDragEnd}>
          <Droppable droppableId="sections" type="SECTION">
            {provided => (
              <div {...provided.droppableProps} ref={provided.innerRef}>
                {listSections.map((section, index) => (
                  <Draggable key={section.id} draggableId={`section-${section.id}`} index={index} isDragDisabled={page.savingOrder}>
                    {(drag, snapshot) => <SectionItem page={page} section={section} providedDraggable={drag} snapshot={snapshot} />}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      ) : (
        <div className="rounded-xl border border-line bg-white px-6 py-16 text-center">
          <h2 className="!text-base font-semibold">Belum ada materi</h2>
          <p className="mt-1 !text-sm text-muted-foreground">Pilih Tambah Bab untuk mulai menyusun silabus.</p>
        </div>
      )}
      <AddSectionModal page={page} />
      <UpdateSectionModal page={page} />
      <DeleteSectionModal page={page} />
      <AddSubSectionModal page={page} />
      <AddContentModal page={page} />
      <ToastContainer position="bottom-right" limit={1} />
    </>
  );
}
