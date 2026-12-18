"use client";

import React, { useState } from "react";
import {
  RiAddBoxLine,
  RiArrowDownSLine,
  RiArrowUpSLine,
  RiDeleteBinLine,
  RiDraggable,
} from "@remixicon/react";
import type { BuilderComponent, BuilderComponentType } from "../../types/builder";
import { getComponentIcon } from "./TemplateToolbox";

interface TemplateCanvasProps {
  components: BuilderComponent[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAddComponent: (type: BuilderComponentType) => void;
  onMoveComponent: (fromIndex: number, toIndex: number) => void;
  onRemoveComponent: (id: string) => void;
}

const TYPE_LABELS: Record<BuilderComponentType, string> = {
  single_choice: "Single Choice",
  multiple_choice: "Multiple Choice",
  long_text: "Text",
  short_text: "Short Text",
  file_upload: "File Upload",
  rich_text: "Rich Text",
  image: "Image",
  video_embed: "Video Embedded",
};

export function TemplateCanvas({
  components,
  selectedId,
  onSelect,
  onAddComponent,
  onMoveComponent,
  onRemoveComponent,
}: TemplateCanvasProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDropOnCanvas = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);

    const toolboxType = e.dataTransfer.getData("application/x-toolbox-type") as BuilderComponentType;
    if (toolboxType) {
      onAddComponent(toolboxType);
    }
  };

  const handleItemDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.dataTransfer.setData("application/x-canvas-index", String(index));
    e.dataTransfer.effectAllowed = "move";
  };

  const handleItemDrop = (e: React.DragEvent<HTMLDivElement>, targetIndex: number) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const rawIndex = e.dataTransfer.getData("application/x-canvas-index");
    if (rawIndex !== "") {
      const fromIndex = Number(rawIndex);
      if (!Number.isNaN(fromIndex) && fromIndex !== targetIndex) {
        onMoveComponent(fromIndex, targetIndex);
      }
      return;
    }

    const toolboxType = e.dataTransfer.getData("application/x-toolbox-type") as BuilderComponentType;
    if (toolboxType) {
      onAddComponent(toolboxType);
    }
  };

  return (
    <section className="rounded-xl border border-line bg-white p-4 flex-1 flex flex-col min-h-[380px]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="!text-[14px] !font-semibold text-ink">Canvas</h3>
          <span className="inline-flex items-center rounded-md bg-[#F3F4F6] px-2 py-0.5 !text-[11px] !font-medium text-muted-foreground">
            {components.length} komponen
          </span>
        </div>
        <span className="!text-[11px] !font-normal text-muted-foreground">
          Seret komponen untuk mengubah urutan
        </span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDropOnCanvas}
        className={`mt-3 flex-1 rounded-xl border transition-colors ${
          components.length === 0
            ? `border-dashed p-8 flex flex-col items-center justify-center text-center ${
                isDragOver ? "border-navy800 bg-navy50/40" : "border-lineStrong bg-[#F9FAFB]"
              }`
            : `p-3 space-y-2.5 ${
                isDragOver ? "border-navy800 bg-navy50/20" : "border-line bg-[#F9FAFB]/60"
              }`
        }`}
      >
        {components.length === 0 ? (
          <>
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF2FF] text-navy900">
              <RiAddBoxLine size={18} />
            </div>
            <span className="!text-[14px] !font-semibold text-ink">
              Drag komponen ke sini
            </span>
            <span className="mt-1 max-w-[300px] !text-[12px] !font-normal leading-relaxed text-muted-foreground">
              Tarik komponen dari panel Toolbox di sebelah kiri untuk mulai menyusun struktur template
            </span>
          </>
        ) : (
          components.map((comp, idx) => {
            const isSelected = comp.id === selectedId;
            return (
              <div
                key={comp.id}
                draggable
                onDragStart={(e) => handleItemDragStart(e, idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleItemDrop(e, idx)}
                onClick={() => onSelect(comp.id)}
                className={`group rounded-lg border bg-white p-3.5 transition-all cursor-pointer ${
                  isSelected
                    ? "border-navy800 ring-1 ring-navy800/20"
                    : "border-line hover:border-lineStrong"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <RiDraggable
                      size={15}
                      className="mt-0.5 text-[#9CA3AF] shrink-0 cursor-grab"
                    />
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#EEF2FF] text-navy900">
                      {getComponentIcon(comp.type, 13)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="!text-[11px] !font-medium text-navy800 bg-navy50 px-1.5 py-0.5 rounded">
                          {TYPE_LABELS[comp.type]}
                        </span>
                        {comp.required && (
                          <span className="!text-[11px] !font-medium text-danger bg-[#FEF2F2] px-1.5 py-0.5 rounded">
                            Wajib
                          </span>
                        )}
                      </div>
                      <div className="mt-1 !text-[13px] !font-medium text-ink break-words">
                        {comp.label || "Tanpa label"}
                      </div>
                      {comp.hint && (
                        <div className="mt-0.5 !text-[11px] !font-normal text-muted-foreground break-words">
                          {comp.hint}
                        </div>
                      )}
                      {comp.options && comp.options.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {comp.options.map((opt, optIdx) => (
                            <span
                              key={optIdx}
                              className="inline-flex items-center rounded border border-line bg-[#F9FAFB] px-2 py-0.5 !text-[11px] text-muted-foreground"
                            >
                              {opt}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-1 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => onMoveComponent(idx, idx - 1)}
                      title="Pindah ke atas"
                      className="rounded p-1 text-muted-foreground hover:bg-canvas hover:text-ink disabled:opacity-30"
                    >
                      <RiArrowUpSLine size={15} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === components.length - 1}
                      onClick={() => onMoveComponent(idx, idx + 1)}
                      title="Pindah ke bawah"
                      className="rounded p-1 text-muted-foreground hover:bg-canvas hover:text-ink disabled:opacity-30"
                    >
                      <RiArrowDownSLine size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveComponent(comp.id)}
                      title="Hapus komponen"
                      className="rounded p-1 text-danger/80 hover:bg-[#FEF2F2] hover:text-danger"
                    >
                      <RiDeleteBinLine size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
