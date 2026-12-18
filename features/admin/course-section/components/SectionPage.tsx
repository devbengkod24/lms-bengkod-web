"use client";

import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import SkeletonSectionPage from "@/features/shared/skeletons/SkeletonSectionPage";
import { useSectionPage } from "../hooks/useSectionPage";
import { AddContentModal } from "./AddContentModal";
import { AddSectionModal } from "./AddSectionModal";
import { AddSubSectionModal } from "./AddSubSectionModal";
import { DeleteSectionModal } from "./DeleteSectionModal";
import { SectionItem } from "./SectionItem";
import { SectionToolbar } from "./SectionToolbar";
import { UpdateSectionModal } from "./UpdateSectionModal";

export function SectionPage() {
  const page = useSectionPage();
  const { isLoading, error, listSections, hasSections, handleDragEnd } = page;

  if (isLoading) {
    return (
      <div className="bg-[#f7f9fa] min-h-screen">
        <div className="lg:max-w-screen-xl mx-auto px-2 lg:px-4 py-4">
          <SkeletonSectionPage />
        </div>
      </div>
    );
  }

  if (error) return <p>{error}</p>;

  return (
    <>
      <div className="lg:max-w-screen-xl">
        <SectionToolbar page={page} />

        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex flex-row text-sm text-neutral2 bg-gray-100">
            <div className="w-8" />
            <div className="w-full px-6 py-3">Name</div>
            <div className="w-80 px-6 py-3">Action</div>
          </div>

          <Droppable droppableId="sections" type="SECTION">
            {(provided) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className="w-full text-sm text-left text-neutral3 rounded-lg overflow-hidden"
              >
                {hasSections ? (
                  listSections.map((section, sectionIndex) => (
                    <Draggable
                      key={section.id}
                      draggableId={`section-${section.id}`}
                      index={sectionIndex}
                    >
                      {(providedDraggable, snapshot) => <SectionItem page={page} section={section} providedDraggable={providedDraggable} snapshot={snapshot} />}
                    </Draggable>
                  ))
                ) : (
                  <div className="flex flex-col items-center gap-3 py-16">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="48"
                      width="48"
                      viewBox="0 0 24 24"
                      className="opacity-30 fill-current text-gray-400"
                    >
                      <path d="M3 7V5a2 2 0 0 1 2-2h5l2 2h5a2 2 0 0 1 2 2v1M3 7v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9M3 7l1-4h16l1 4" />
                    </svg>
                    <p className="text-gray-400 text-sm">Tidak ada materi untuk kursus ini</p>
                  </div>
                )}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>

      <AddSectionModal page={page} />

      <UpdateSectionModal page={page} />

      <DeleteSectionModal page={page} />

      <AddSubSectionModal page={page} />

      <AddContentModal page={page} />

      <ToastContainer />
    </>
  );
}
