"use client";

import { useState, type DragEvent } from "react";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import { toast } from "react-toastify";
import { BlockCard } from "./BlockCard";
import { moveBlock, totalPoints } from "./tugasModel";
import type { TugasBuilder } from "./useTugasBuilder";

export function TugasCanvas({ builder }: { builder: TugasBuilder }) {
  const { draft, change, upload, uploading, append, applyTemplate } = builder;
  const { title, blocks } = draft;
  const [dragging, setDragging] = useState(false);

  function drop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    const type = event.dataTransfer.getData("component_type");
    const template = event.dataTransfer.getData("template_data");
    if (type === "longtext" || type === "file") append(type);
    else if (template) {
      try { applyTemplate(JSON.parse(template)); }
      catch { toast.error("Template tidak bisa dibaca. Pilih ulang dari tab Template."); }
    }
  }

  return (
    <section aria-labelledby="tugas-canvas-title" onDrop={drop}
      onDragOver={event => {
        event.preventDefault();
        setDragging(!event.dataTransfer.types.includes("Files"));
      }}
      onDragLeave={() => setDragging(false)}
      className={`min-w-0 flex-1 rounded-xl border bg-white px-3 py-4 md:px-5 ${dragging ? "border-navy700 ring-2 ring-navy100" : "border-line"}`}>
      <div className="mb-3 flex flex-wrap items-center gap-2 border-b border-line pb-3">
        <h2 className="!text-sm font-bold text-ink" id="tugas-canvas-title">Canvas Tugas</h2>
        <span className="rounded-md bg-navy50 px-2 py-0.5 text-[11px] font-bold text-navy800">{blocks.length} blok</span>
        <span aria-live="polite" className="rounded-md border border-green-200 bg-green-50 px-2 py-0.5 text-[11px] font-semibold text-success">
          Total: {totalPoints(blocks)} Poin
        </span>
        {blocks.length > 1 && <span className="ml-auto text-xs text-muted-foreground">Seret blok untuk mengubah urutan</span>}
      </div>
      <input aria-label="Judul tugas" placeholder="Judul tugas" required maxLength={255} value={title}
        onChange={event => change({ title: event.target.value })}
        className="h-[46px] w-full rounded-lg border border-lineStrong bg-slate-50 px-4 text-sm font-bold text-ink placeholder:text-muted-foreground focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100" />
      {!blocks.length && (
        <p className="mt-3 rounded-lg border border-dashed border-lineStrong p-6 text-center !text-sm text-muted-foreground">
          Belum ada blok. Pilih Long Text, File Upload, atau template untuk mulai menyusun tugas.
        </p>
      )}
      <DragDropContext onDragEnd={({ source, destination }) => {
        if (destination && destination.index !== source.index) change({ blocks: moveBlock(blocks, source.index, destination.index) });
      }}>
        <Droppable droppableId="canvas-blocks">
          {provided => (
            <div ref={provided.innerRef} {...provided.droppableProps}>
              {blocks.map((block, index) => (
                <Draggable key={block.id} draggableId={block.id} index={index}>
                  {drag => (
                    <div ref={drag.innerRef} {...drag.draggableProps} className="pt-3">
                      <BlockCard block={block} number={index + 1} handle={drag.dragHandleProps}
                        uploading={uploading.includes(block.id)} onUpload={file => upload(block.id, file)}
                        onChange={updated => change({ blocks: blocks.map(item => item.id === block.id ? updated : item) })}
                        onDelete={() => {
                          change({ blocks: blocks.filter(item => item.id !== block.id) });
                          toast.success("Blok dihapus.");
                        }} />
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </section>
  );
}
